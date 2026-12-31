import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PublicAgent, PublicAgentsResponse } from '../types';

// The limited list: the server draws the agents, the page keeps them in place
// and remembers who was shown. Drives the whole widget like a player does.

const tele = [{ slug: 'telebirr', display_name: 'TeleBirr' }];
const agent = (id: number): PublicAgent => ({
  id, telegram_username: `agent_${id}`, status: 'live', payment_methods: tele,
  accepts_withdrawals: true, withdrawal_max: 50000, withdrawal_id: `W-${id}`, withdrawal_methods: tele,
});

function page(limited = true): PublicAgentsResponse {
  return {
    cached_at: '', live_count: 2, agents: [agent(1), agent(2)], directory: [], notices: [],
    settings: {
      chat_prefilled_message: '', show_offline_agents: true, shuffle_live_agents: true, server_ranked_agents: true,
      onboarding_video_url: '', withdrawals_enabled: true, withdrawal_min: 200, withdrawal_quick_amounts: [],
      withdrawal_redirect_path: '/w', withdrawal_howto_video_url: '', withdrawal_no_match_behavior: 'closest',
      withdrawal_bank_options: ['TeleBirr'], withdrawal_require_payout_details: true,
      withdrawal_message_with_amount: '{amount}', withdrawal_message_no_amount: '',
      deposit_message: 'Deposit {amount}, ID {player_id}', recents_enabled: true, recents_count: 5,
      normal_list_limit_enabled: limited,
    },
  };
}

type Answer = { enabled: boolean; agents: PublicAgent[]; partial?: boolean; memory?: { seen: number[]; last: number[]; since: number } };

let shadow: ShadowRoot;
let data: PublicAgentsResponse;
let listeners: EventListener[] = []; // of every widget mounted so far, all on one document
let draws: Record<string, unknown>[];
let answer: (body: Record<string, any>) => Answer | Promise<Answer> | null; // null = the request fails
const $ = <T extends Element = HTMLElement>(sel: string): T => shadow.querySelector<T & Element>(sel) as T;
const shown = (grid = '#liveGrid') => Array.from(shadow.querySelectorAll(`${grid} [data-agent-id]`)).map((e) => Number((e as HTMLElement).dataset.agentId));
const drawn = (...ids: number[]): Answer => ({ enabled: true, agents: ids.map(agent), partial: false, memory: { seen: ids, last: ids, since: 1700 } });

function type(sel: string, value: string): void {
  const input = $<HTMLInputElement>(sel);
  input.value = value;
  input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'));
}

async function open(d: PublicAgentsResponse): Promise<void> {
  data = d;
  document.body.innerHTML = '<div id="kemerbet-agents" data-api="https://widget.test"></div>';
  vi.resetModules();
  listeners.splice(0).forEach((fn) => document.removeEventListener('visibilitychange', fn));
  const add = vi.spyOn(document, 'addEventListener');
  await import('../main');
  add.mock.calls.forEach(([name, fn]) => name === 'visibilitychange' && listeners.push(fn as EventListener));
  add.mockRestore();
  shadow = document.getElementById('kemerbet-agents')!.shadowRoot!;
  await vi.waitFor(() => expect($('#liveHeading').textContent).not.toBe(''));
}

function openDeposit(): void {
  $('[data-intent-choice="deposit"]').click();
  type('#depAmtInput', '1000');
  type('#depPidInput', 'P123');
  $('#depGo').click();
}

function openWithdrawal(): void {
  $('[data-intent-choice="withdraw"]').click();
  type('#amtInput', '5000');
  type('#pfPlayerId', 'P123');
  type('#pfName', 'Sample');
  type('#pfBank', 'TeleBirr');
  type('#pfAccount', '000');
  $('#amtGo').click();
}

/** What happens when the player comes back to the page, and every 30 seconds. */
async function refresh(): Promise<void> {
  const pageCalls = () => vi.mocked(fetch).mock.calls.filter(([u]) => String(u).includes('/api/public/agents?')).length;
  const before = pageCalls();
  for (const hidden of [true, false]) {
    Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }
  await vi.waitFor(() => expect(pageCalls()).toBeGreaterThan(before));
  await new Promise((r) => setTimeout(r, 5));
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('kemerbet_lang', 'en');
  draws = [];
  answer = () => drawn(5, 9, 7);
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('open', vi.fn());
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (!url.includes('/api/public/draw')) return { ok: true, json: async () => data };
    const body = JSON.parse(String(init?.body));
    draws.push(body);
    const a = await answer(body);
    return a ? { ok: true, json: async () => a } : { ok: false, status: 500, json: async () => ({}) };
  }));
});

afterEach(() => {
  delete (document as unknown as { hidden?: boolean }).hidden;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('deposit', () => {
  it('draws nothing until the list is opened, then shows the drawn agents in their order', async () => {
    await open(page());
    expect(draws).toEqual([]);
    openDeposit();
    expect($('#liveGrid .wait')).not.toBeNull();
    await vi.waitFor(() => expect(shown()).toEqual([5, 9, 7]));
    expect(draws).toEqual([expect.objectContaining({ intent: 'deposit', amount: 1000, bank: null, keep: [], seen: [], last: [], since: 0 })]);
    expect(draws[0].device_id).toBe(localStorage.getItem('kemerbet_device_id'));
  });

  it('sends what the player was shown before, so the next opening brings others', async () => {
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect(shown()).toEqual([5, 9, 7]));
    answer = () => drawn(3, 4);
    openDeposit();
    await vi.waitFor(() => expect(shown()).toEqual([3, 4]));
    expect(draws[1]).toMatchObject({ seen: [5, 9, 7], last: [5, 9, 7], since: 1700, keep: [] });

    // Remembered on the phone, for the next visit too. Withdrawals have their own.
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect(draws).toHaveLength(3));
    expect(draws[2]).toMatchObject({ seen: [3, 4], last: [3, 4] });
    openWithdrawal();
    await vi.waitFor(() => expect(draws).toHaveLength(4));
    expect(draws[3]).toMatchObject({ intent: 'withdrawal', seen: [], last: [] });
  });

  it('keeps the cards in place on a refresh and tells the server which are on screen', async () => {
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect(shown()).toEqual([5, 9, 7]));
    answer = (b) => drawn(...b.keep.filter((id: number) => id !== 9), 8);
    await refresh();
    expect(draws[1].keep).toEqual([5, 9, 7]);
    expect(shown()).toEqual([5, 7, 8]);

    answer = () => null;
    await refresh();
    expect(shown()).toEqual([5, 7, 8]);
  });

  it('does not draw again on a refresh when the list is closed or still loading', async () => {
    await open(page());
    await refresh();
    expect(draws).toHaveLength(0);

    let arrive: (a: Answer) => void = () => {};
    answer = () => new Promise<Answer>((r) => { arrive = r; });
    openDeposit();
    await refresh();
    expect(draws).toHaveLength(1);
    arrive(drawn(5));
    await vi.waitFor(() => expect(shown()).toEqual([5]));
  });

  it('falls back to the agents that came with the page when the draw fails', async () => {
    answer = () => null;
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect(shown()).toEqual([1, 2]));
  });

  it('says so when nobody is online, also after switching language', async () => {
    answer = () => drawn();
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect($('#liveGrid')).toHaveTextContent('No agents online right now'));
    $('.lang-btn[data-lang="am"]').click();
    expect($('#liveGrid')).toHaveTextContent('ምንም ኤጀንት አሁን ኦንላይን የለም');
  });

  it('opens Telegram with the amount and Player ID, and remembers the agent in the history', async () => {
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect(shown()).toEqual([5, 9, 7]));
    const link = $<HTMLAnchorElement>('#liveGrid [data-agent-id="9"]');
    link.addEventListener('click', (e) => e.preventDefault());
    link.click();
    expect(decodeURIComponent(link.href)).toContain('agent_9?text=Deposit 1,000, ID `P123`');
    expect(JSON.parse(localStorage.getItem('kemerbet_recent_agents')!)[0]).toMatchObject({ agent_id: 9, intent: 'deposit' });
  });

  it('survives a damaged memory', async () => {
    localStorage.setItem('kemerbet_shown_agents', '{"deposit":{"seen":["x",4,-1,2.5],"last":"no","since":"x"}}');
    await open(page());
    openDeposit();
    await vi.waitFor(() => expect(shown()).toEqual([5, 9, 7]));
    expect(draws[0]).toMatchObject({ seen: [4], last: [], since: 0 });
  });
});

describe('withdrawal', () => {
  it('asks for agents who can pay this amount to this bank, not only the short list on the phone', async () => {
    await open(page());
    openWithdrawal();
    await vi.waitFor(() => expect(shown('#resList')).toEqual([5, 9, 7]));
    expect(draws).toEqual([expect.objectContaining({ intent: 'withdrawal', amount: 5000, bank: 'TeleBirr' })]);
    expect($('#screenResults')).toHaveTextContent('W-9');
  });

  it('shows the closest agents with the message that nobody covers it all', async () => {
    answer = () => ({ enabled: true, agents: [agent(3)], partial: true, memory: { seen: [], last: [], since: 0 } });
    await open(page());
    openWithdrawal();
    await vi.waitFor(() => expect(shown('#resList')).toEqual([3]));
    expect($('#screenResults')).toHaveTextContent('No agent can pay this full amount right now');
  });

  it('falls back to the agents that came with the page when the draw fails', async () => {
    answer = () => null;
    await open(page());
    openWithdrawal();
    await vi.waitFor(() => expect(shown('#resList').sort()).toEqual([1, 2]));
  });
});

describe('setting', () => {
  it('shows the full list without a draw when the limit is off', async () => {
    await open(page(false));
    openDeposit();
    expect(shown().sort()).toEqual([1, 2]);
    openWithdrawal();
    expect(shown('#resList').sort()).toEqual([1, 2]);
    expect(draws).toEqual([]);
  });

  it('goes back to the full list when the limit is switched off while the page is open', async () => {
    await open(page());
    data = page(false);
    answer = () => ({ enabled: false, agents: [] });
    openDeposit();
    await vi.waitFor(() => expect(shown().sort()).toEqual([1, 2]));
  });
});
