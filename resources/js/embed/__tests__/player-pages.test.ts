import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PublicAgent, PublicAgentsResponse } from '../types';

// Drives the whole widget the way a player does: main.ts mounts itself on
// #kemerbet-agents and loads the (stubbed) public API.

const DEP_VIDEO = 'https://www.youtube.com/watch?v=depositGuide';
const WD_VIDEO = 'https://www.youtube.com/watch?v=withdrawGuide';

const tele = [{ slug: 'telebirr', display_name: 'TeleBirr' }];

function agent(id: number, extra: Partial<PublicAgent> = {}): PublicAgent {
  return { id, telegram_username: `agent_${id}`, status: 'live', payment_methods: tele, ...extra };
}

type Settings = PublicAgentsResponse['settings'];

function response(settings: Partial<Settings> = {}, agents?: PublicAgent[]): PublicAgentsResponse {
  return {
    cached_at: '2026-12-27T00:00:00Z',
    live_count: 2,
    agents: agents ?? [
      agent(1, { accepts_withdrawals: true, withdrawal_max: 50000, withdrawal_id: 'W-ONE', withdrawal_methods: tele }),
      agent(2, { accepts_withdrawals: true, withdrawal_max: 3000, withdrawal_id: 'W-TWO', withdrawal_methods: tele }),
      agent(3, { status: 'recently_offline', last_seen_at: new Date(Date.now() - 12 * 60_000).toISOString() }),
    ],
    directory: [
      { id: 1, display_number: 71, telegram_username: 'agent_1', online: true, accepts_withdrawals: true, withdrawal_max: 50000, has_withdrawal_id: true },
    ],
    notices: [],
    settings: {
      chat_prefilled_message: '',
      show_offline_agents: true,
      shuffle_live_agents: false,
      onboarding_video_url: '',
      withdrawals_enabled: true,
      withdrawal_min: 200,
      withdrawal_quick_amounts: [200, 5000, 100000],
      withdrawal_redirect_path: '/sport/popup/withdrawal',
      withdrawal_howto_video_url: WD_VIDEO,
      deposit_howto_video_url: DEP_VIDEO,
      withdrawal_no_match_behavior: 'closest',
      withdrawal_bank_options: ['TeleBirr'],
      withdrawal_require_payout_details: true,
      withdrawal_message_with_amount: 'To {withdrawal_id}: {amount} ETB',
      withdrawal_message_no_amount: '',
      deposit_quick_amounts: [200, 1000],
      deposit_message: 'I want to deposit {amount} ETB.\nMy Player ID: {player_id}',
      recents_enabled: true,
      recents_count: 5,
      ...settings,
    },
  };
}

let shadow: ShadowRoot;
let data: PublicAgentsResponse;
let clicks: { url: string; body: Record<string, unknown> }[];

const $ = <T extends Element = HTMLElement>(sel: string): T => shadow.querySelector<T & Element>(sel) as T;
const active = () => $('.screen.active');
const tap = (sel: string) => $<HTMLElement>(sel).click();

function type(sel: string, value: string): void {
  const input = $<HTMLInputElement>(sel);
  input.value = value;
  input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'));
}

async function open(d: PublicAgentsResponse): Promise<void> {
  data = d;
  document.body.innerHTML = '<div id="kemerbet-agents" data-api="https://widget.test"></div>';
  vi.resetModules();
  await import('../main');
  shadow = document.getElementById('kemerbet-agents')!.shadowRoot!;
  await vi.waitFor(() => expect($('#liveGrid .wait')).toBeNull());
}

function toDepositList(amount = '1000'): void {
  tap('[data-intent-choice="deposit"]');
  type('#depAmtInput', amount);
  type('#depPidInput', 'P123');
  tap('#depGo');
}

function toResults(amount: string): void {
  tap('[data-intent-choice="withdraw"]');
  type('#amtInput', amount);
  type('#pfPlayerId', 'P123');
  type('#pfName', 'Sample Player');
  type('#pfBank', 'TeleBirr');
  type('#pfAccount', '000');
  tap('#amtGo');
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('kemerbet_lang', 'en');
  clicks = [];
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url.includes('/click')) clicks.push({ url, body: JSON.parse(String(init?.body)) });
    return { ok: true, json: async () => data };
  }));
  vi.stubGlobal('open', vi.fn());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('how-to videos', () => {
  const titles = () => Array.from(active().querySelectorAll('.videobox')).map((v) => v.getAttribute('data-title'));

  it('shows only the withdrawal video on Home, as the big card', async () => {
    await open(response());
    expect(active().id).toBe('screenHome');
    expect(titles()).toEqual(['How to withdraw']);
    expect(active().querySelector('.videobox')).toHaveClass('card');
  });

  it('shows the matching thin video first on every other page', async () => {
    await open(response());
    const expectStrip = (screen: string, title: string) => {
      expect(active().id).toBe(screen);
      expect(titles()).toEqual([title]);
      const video = active().querySelector('.top .videobox')!;
      expect(video).toHaveClass('strip');
      expect(video.previousElementSibling).toHaveClass('row');
    };
    tap('[data-intent-choice="deposit"]');
    expectStrip('screenDepAsk', 'How to deposit');
    type('#depAmtInput', '500');
    type('#depPidInput', 'P123');
    tap('#depGo');
    expectStrip('screenDeposit', 'How to deposit');
    tap('#screenDeposit [data-nav]');
    tap('#screenDepAsk [data-nav="home"]');
    tap('[data-intent-choice="withdraw"]');
    expectStrip('screenAmount', 'How to withdraw');
    tap('#screenAmount [data-nav="home"]');
    toResults('5000');
    expectStrip('screenResults', 'How to withdraw');
  });

  it.each([
    ['deposit', { deposit_howto_video_url: '' }, 1, 0],
    ['withdrawal', { withdrawal_howto_video_url: '' }, 0, 1],
  ])('shows no box when there is no %s video', async (_n, settings, home, dep) => {
    await open(response(settings));
    expect(titles()).toHaveLength(home);
    toDepositList();
    expect(titles()).toHaveLength(dep);
    tap('#screenDeposit [data-nav]');
    expect(titles()).toHaveLength(dep);
    tap('#screenDepAsk [data-nav="home"]');
    toResults('5000');
    expect(titles()).toHaveLength(home);
  });

  it('keeps a playing video running when the page refreshes itself', async () => {
    await open(response());
    tap('#howtoWrap .v-open');
    const player = $('#howtoWrap iframe');
    expect(player).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/withdrawGuide?autoplay=1&rel=0');
    const calls = vi.mocked(fetch).mock.calls.length;
    vi.spyOn(document, 'hidden', 'get').mockReturnValueOnce(true);
    document.dispatchEvent(new Event('visibilitychange'));
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.waitFor(() => expect(vi.mocked(fetch).mock.calls.length).toBeGreaterThan(calls));
    await new Promise((r) => setTimeout(r));
    expect($('#howtoWrap iframe')).toBe(player);
  });

  it('uses the new-player video on the deposit list only when there is no deposit video', async () => {
    const onboarding = 'https://youtu.be/newPlayer';
    await open(response({ onboarding_video_url: onboarding }));
    toDepositList();
    expect(active().querySelector('.videobox')).toHaveAttribute('data-video', DEP_VIDEO);
    await open(response({ onboarding_video_url: onboarding, deposit_howto_video_url: '' }));
    toDepositList();
    expect(active().querySelector('.videobox')).toHaveAttribute('data-video', onboarding);
  });
});

describe('amount box', () => {
  it('has a cursor, a pencil and a hint, and accepts typing or a ready amount', async () => {
    await open(response());
    tap('[data-intent-choice="deposit"]');
    const box = $('#screenDepAsk .edit');
    expect(box.querySelector('.caret')).not.toBeNull();
    expect(box.querySelector('.ico')).not.toBeNull();
    expect(active()).toHaveTextContent('Type an amount or choose below');
    type('#depAmtInput', '25000');
    expect($<HTMLInputElement>('#depAmtInput').value).toBe('25,000');
    tap('[data-dep-quick="1000"]');
    expect($<HTMLInputElement>('#depAmtInput').value).toBe('1,000');
    expect($('[data-dep-quick="1000"]')).toHaveAttribute('aria-pressed', 'true');
    expect($('[data-dep-quick="200"]')).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps the cursor in place when a digit in the middle is changed', async () => {
    await open(response());
    tap('[data-intent-choice="deposit"]');
    const input = $<HTMLInputElement>('#depAmtInput');
    input.value = '19,00';
    input.setSelectionRange(2, 2);
    input.dispatchEvent(new Event('input'));
    expect(input.value).toBe('1,900');
    expect(input.selectionStart).toBe(3);
  });

  it('keeps the amount when the player goes back with Change, and clears it from Home', async () => {
    await open(response());
    toDepositList('700');
    tap('#screenDeposit .chosen button');
    expect($<HTMLInputElement>('#depAmtInput').value).toBe('700');
    tap('#screenDepAsk [data-nav="home"]');
    tap('[data-intent-choice="deposit"]');
    expect($<HTMLInputElement>('#depAmtInput').value).toBe('');
    expect($<HTMLButtonElement>('#depGo').disabled).toBe(true);
  });
});

describe('deposit', () => {
  it('opens Telegram with the amount and Player ID and counts one deposit click', async () => {
    await open(response());
    toDepositList('1500');
    expect($('#depTop')).toHaveTextContent('1,500 ETB');
    expect($('#liveHeading')).toHaveTextContent('2 agents online');
    const link = $<HTMLAnchorElement>('#liveGrid [data-agent-id="1"]');
    link.addEventListener('click', (e) => e.preventDefault());
    link.click();
    expect(decodeURIComponent(link.href)).toBe('https://telegram.me/agent_1?text=I want to deposit 1,500 ETB.\nMy Player ID: `P123`');
    expect(clicks).toHaveLength(1);
    expect(clicks[0].url).toContain('/agents/1/click');
  });

  it('warns before an offline agent', async () => {
    await open(response());
    toDepositList();
    tap('#offlineGrid [data-agent-id="3"]');
    expect($('#offlineWarnModal')).toHaveClass('show');
    expect(clicks).toHaveLength(0);
    tap('#confirmDepositBtn');
    expect(window.open).toHaveBeenCalledWith(expect.stringContaining('telegram.me/agent_3'), '_blank', 'noopener');
    expect(clicks).toHaveLength(1);
    expect($('#offlineWarnModal')).not.toHaveClass('show');
  });

  it('says so when nobody is online', async () => {
    await open(response({}, [agent(3, { status: 'recently_offline' })]));
    toDepositList();
    expect($('#liveGrid')).toHaveTextContent('No agents online right now');
    expect($('#liveGrid')).toHaveTextContent('Check below');
    expect($('#liveHeading')).toBeEmptyDOMElement();
  });
});

describe('withdrawal', () => {
  it('lists only agents who can pay the amount', async () => {
    await open(response());
    toResults('5000');
    expect(active()).toHaveTextContent('5,000 ETB');
    expect(active()).toHaveTextContent('W-ONE');
    expect(active()).not.toHaveTextContent('W-TWO');
  });

  it('offers the closest agents when nobody can pay it all', async () => {
    await open(response());
    toResults('90000');
    expect(active()).toHaveTextContent('No agent can pay this full amount right now');
    expect(active().querySelectorAll('[data-withdraw-here]')).toHaveLength(2);
    expect(active()).toHaveTextContent('Withdraw partial');
  });

  it('blocks an amount under the minimum', async () => {
    await open(response());
    tap('[data-intent-choice="withdraw"]');
    type('#amtInput', '100');
    expect($('#amtHint')).toHaveClass('err');
    expect($<HTMLButtonElement>('#amtGo').disabled).toBe(true);
  });

  it('still asks for the Player ID when bank details are not required', async () => {
    await open(response({ withdrawal_require_payout_details: false }));
    tap('[data-intent-choice="withdraw"]');
    expect($('#pfName')).toBeNull();
    type('#amtInput', '5000');
    type('#pfPlayerId', 'P123');
    expect($<HTMLButtonElement>('#amtGo').disabled).toBe(false);
  });

  it('still offers accounts saved before the redesign, above the form', async () => {
    // Exactly what the old widget stored, the oldest entry without a Player ID.
    localStorage.setItem('kemerbet_payout_accounts', JSON.stringify([
      { name: 'Old Player', bank: 'TeleBirr', account: '111', playerId: 'P777', ts: 2 },
      { name: 'Older Player', bank: 'TeleBirr', account: '222', ts: 1 },
    ]));
    await open(response());
    tap('[data-intent-choice="withdraw"]');
    const saved = $('#payoutSaved');
    expect(saved.querySelectorAll('.psug')).toHaveLength(2);
    expect(saved).toHaveTextContent('111');
    expect(saved).toHaveTextContent('222');
    expect(saved.compareDocumentPosition($('#pfPlayerId')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    type('#amtInput', '5000');
    tap('[data-sug="0"] .psug-use');
    expect($<HTMLInputElement>('#pfName').value).toBe('Old Player');
    expect($<HTMLSelectElement>('#pfBank').value).toBe('TeleBirr');
    expect($<HTMLInputElement>('#pfAccount').value).toBe('111');
    expect($<HTMLInputElement>('#pfPlayerId').value).toBe('P777');
    tap('#amtGo');
    expect(active().id).toBe('screenResults');
    expect(JSON.parse(localStorage.getItem('kemerbet_payout_accounts')!)).toHaveLength(2);
  });

  it('keeps the amount when a saved account is deleted', async () => {
    localStorage.setItem('kemerbet_payout_accounts', JSON.stringify([{ name: 'Sample Player', bank: 'TeleBirr', account: '000', ts: 1 }]));
    await open(response());
    tap('[data-intent-choice="withdraw"]');
    type('#amtInput', '5000');
    tap('#payoutSaved .psug-use');
    expect($<HTMLInputElement>('#pfName').value).toBe('Sample Player');
    tap('#payoutSaved [data-del]');
    expect($('#payoutSaved')).toBeNull();
    expect($<HTMLInputElement>('#amtInput').value).toBe('5,000');
  });
});

describe('short pages', () => {
  it('does not show how many agents are online on Home, only on the agent list', async () => {
    await open(response());
    expect(active().id).toBe('screenHome');
    expect(active()).not.toHaveTextContent(/agents online/i);
    toDepositList();
    expect(active()).toHaveTextContent('2 agents online');
  });

  it('names the page instead of using the sentence, and keeps notices to one line under the button', async () => {
    const d = response();
    d.notices = [{ id: 9, title: 'Hello', body: 'Check your Player ID.', priority: 'info', video_url: null }];
    await open(d);
    for (const [choice, name, button] of [['deposit', 'Deposit', '#depGo'], ['withdraw', 'Withdraw', '#amtGo']]) {
      tap(`[data-intent-choice="${choice}"]`);
      expect(active().querySelector('.ttl')).toHaveTextContent(name);
      expect(active()).not.toHaveTextContent('I want to');
      const notice = active().querySelector('.notice.line')!;
      expect(notice.querySelector('summary')).toHaveTextContent('Hello: Check your Player ID.');
      expect($(button).compareDocumentPosition(notice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      active().querySelector<HTMLElement>('[data-nav="home"]')!.click();
    }
  });
});

describe('language and settings', () => {
  it('switches the open page and keeps what was typed', async () => {
    await open(response());
    tap('[data-intent-choice="deposit"]');
    type('#depAmtInput', '1200');
    type('#depPidInput', 'P123');
    tap('#screenDepAsk [data-lang="am"]');
    expect(active()).toHaveTextContent('መጠኑን ይጻፉ ወይም ከታች ይምረጡ');
    expect(active()).toHaveTextContent('እንዴት ገንዘብ ማስገባት እንደሚቻል');
    expect($<HTMLInputElement>('#depAmtInput').value).toBe('1,200');
    expect($<HTMLInputElement>('#depPidInput').value).toBe('P123');
    expect($('#screenHome')).toHaveTextContent('ምን ማድረግ ይፈልጋሉ?');
  });

  it('switches the agents who can pay without changing the list', async () => {
    await open(response());
    toResults('5000');
    tap('#screenResults [data-lang="am"]');
    expect(active()).toHaveTextContent('እዚህ ያውጡ');
    expect(active()).toHaveTextContent('W-ONE');
  });

  it('starts on the deposit page without a back arrow when withdrawals are off', async () => {
    await open(response({ withdrawals_enabled: false }));
    expect(active().id).toBe('screenDepAsk');
    expect(active().querySelector('[data-nav]')).toBeNull();
    expect(active().querySelector('.logo')).not.toBeNull();
  });

  it('opens the page tapped before the first load finished', async () => {
    let finish = () => {};
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => {
      finish = () => resolve({ ok: true, json: async () => response() });
    })));
    sessionStorage.setItem('kemerbet_visited', '1');
    document.body.innerHTML = '<div id="kemerbet-agents" data-api="https://widget.test"></div>';
    vi.resetModules();
    await import('../main');
    shadow = document.getElementById('kemerbet-agents')!.shadowRoot!;
    tap('[data-intent-choice="withdraw"]');
    expect(active().id).toBe('screenHome');
    finish();
    await vi.waitFor(() => expect(active().id).toBe('screenAmount'));
  });

  it('shows recent agents without their number', async () => {
    localStorage.setItem('kemerbet_recent_agents', JSON.stringify([{ agent_id: 1, intent: 'deposit', ts: Date.now() }]));
    await open(response());
    expect($('#recentsGrid')).toHaveTextContent('Agent');
    expect($('#recentsGrid')).not.toHaveTextContent('71');
  });
});

describe('background refresh', () => {
  const asks = () => vi.mocked(fetch).mock.calls.filter(([url]) => String(url).includes('/api/public/agents?')).length;

  it('asks for the agent list every 30 seconds', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      await open(response());
      expect(asks()).toBe(1);
      await vi.advanceTimersByTimeAsync(29_000);
      expect(asks()).toBe(1);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(asks()).toBe(2);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(asks()).toBe(3);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('previous agents', () => {
  const listUrl = () => vi.mocked(fetch).mock.calls.map(([url]) => String(url)).filter((u) => u.includes('/api/public/agents?')).at(-1);

  it('sends no ids for a player without previous agents', async () => {
    await open(response());
    expect(listUrl()).not.toContain('recent=');
  });

  it('sends the remembered ids, newest first, and shows the agent although it is not in the list', async () => {
    localStorage.setItem('kemerbet_recent_agents', JSON.stringify([
      { agent_id: 7, intent: 'deposit', ts: 100 },
      { agent_id: 42, intent: 'deposit', ts: 200 },
      { agent_id: '9&x=1', intent: 'deposit', ts: 300 },
    ]));
    const d = response();
    d.directory.push({ id: 42, display_number: 9, telegram_username: 'my_agent', online: false, accepts_withdrawals: false, withdrawal_max: null, has_withdrawal_id: false });
    await open(d);

    expect(new URL(listUrl()!).searchParams.get('recent')).toBe('42,7');
    expect($('#recentsWrap').style.display).toBe('');
    tap('[data-recent-contact][data-agent-id="42"]');
    expect(vi.mocked(window.open).mock.calls[0][0]).toBe('https://telegram.me/my_agent');
  });

  it('shows the last 5 only, newest first, even if the server allows more', async () => {
    localStorage.setItem('kemerbet_recent_agents', JSON.stringify(
      [11, 12, 13, 14, 15, 16, 17].map((id) => ({ agent_id: id, intent: 'deposit', ts: id })),
    ));
    const d = response({ recents_count: 10 });
    d.directory = [11, 12, 13, 14, 15, 16, 17].map((id) => ({
      id, display_number: id, telegram_username: `agent_${id}`, online: true, accepts_withdrawals: false, withdrawal_max: null, has_withdrawal_id: false,
    }));
    await open(d);

    const shown = Array.from(shadow.querySelectorAll('[data-recent-contact]')).map((b) => b.getAttribute('data-agent-id'));
    expect(shown).toEqual(['17', '16', '15', '14', '13']);
  });

  const history = () => JSON.parse(localStorage.getItem('kemerbet_recent_agents') ?? '[]').map((e: { agent_id: number; intent: string }) => [e.agent_id, e.intent]);

  it('leaves the history as it is when the player only contacts an agent', async () => {
    localStorage.setItem('kemerbet_recent_agents', JSON.stringify([
      { agent_id: 2, intent: 'deposit', ts: 200 },
      { agent_id: 1, intent: 'withdrawal', ts: 100 },
    ]));
    await open(response());
    tap('[data-recent-contact][data-agent-id="1"]');

    expect(history()).toEqual([[2, 'deposit'], [1, 'withdrawal']]);
    expect(clicks.map((c) => c.body.intent)).toEqual(['contact']); // still counted in reports
  });

  it('puts a new withdrawal first, so the oldest of the 5 drops off', async () => {
    localStorage.setItem('kemerbet_recent_agents', JSON.stringify(
      [15, 14, 13, 12, 11].map((id) => ({ agent_id: id, intent: 'contact', ts: id })),
    ));
    const d = response();
    d.directory.push(...[11, 12, 13, 14, 15].map((id) => ({
      id, display_number: id, telegram_username: `agent_${id}`, online: true, accepts_withdrawals: false, withdrawal_max: null, has_withdrawal_id: false,
    })));
    await open(d);
    const shown = () => Array.from(shadow.querySelectorAll('[data-recent-contact]')).map((b) => b.getAttribute('data-agent-id'));
    expect(shown()).toEqual(['15', '14', '13', '12', '11']); // older saved contacts stay

    toResults('5000');
    tap('#screenResults [data-agent-id="1"]');
    expect(history()[0]).toEqual([1, 'withdrawal']);
    await open(d);
    expect(shown()).toEqual(['1', '15', '14', '13', '12']);
  });
});
