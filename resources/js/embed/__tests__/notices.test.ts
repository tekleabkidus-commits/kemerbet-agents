import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  renderAmountScreen,
  renderDepAskScreen,
  renderHomeExtras,
  renderResultsScreen,
  type FlowDeps,
} from '../flow';
import { setLang } from '../i18n';
import type { PlayerNotice, PublicAgentsResponse } from '../types';

const notice: PlayerNotice = {
  id: 1,
  title: 'Before continuing',
  body: 'Check your details before continuing.',
  priority: 'info',
  video_url: null,
};

function response(): PublicAgentsResponse {
  return {
    cached_at: '2026-12-21T00:00:00Z',
    live_count: 0,
    agents: [],
    directory: [],
    notices: [{ ...notice }],
    settings: {
      chat_prefilled_message: '',
      show_offline_agents: true,
      shuffle_live_agents: false,
      onboarding_video_url: '',
      withdrawals_enabled: true,
      withdrawal_min: 200,
      withdrawal_quick_amounts: [200, 500, 1000],
      withdrawal_redirect_path: '/sport/popup/withdrawal',
      withdrawal_howto_video_url: 'https://www.youtube.com/watch?v=withdrawGuide',
      deposit_howto_video_url: 'https://www.youtube.com/watch?v=depositGuide',
      withdrawal_no_match_behavior: 'empty',
      withdrawal_bank_options: ['Test bank'],
      withdrawal_require_payout_details: true,
      withdrawal_message_with_amount: '',
      withdrawal_message_no_amount: '',
      recents_enabled: false,
      recents_count: 5,
    },
  };
}

let data: PublicAgentsResponse;
let shadow: ShadowRoot;
let deps: FlowDeps;

beforeEach(() => {
  localStorage.clear();
  setLang('en');
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Unexpected network request')));
  Element.prototype.scrollIntoView = vi.fn();
  document.body.innerHTML = '<div id="notice-test-host"></div>';
  shadow = document.getElementById('notice-test-host')!.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <div id="screenHome" class="screen active"><div id="noticeWrap" data-player-notices></div><div id="howtoWrap"></div></div>
    <div id="screenDepAsk" class="screen"></div>
    <div id="screenDeposit" class="screen"><div class="backrow"></div><div id="noticeWrapDep" data-player-notices></div><div id="depHowtoWrap"></div></div>
    <div id="screenAmount" class="screen"></div>
    <div id="screenResults" class="screen"></div>`;
  data = response();
  deps = {
    shadow,
    apiBase: 'https://widget.test',
    getData: () => data,
    trackClick: vi.fn(),
    openOfflineModal: vi.fn(),
    onPairDisabled: vi.fn(),
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('player notices on direct payment screens', () => {
  it.each([
    ['deposit questionnaire', 'screenDepAsk', () => renderDepAskScreen(deps)],
    ['withdrawal form', 'screenAmount', () => renderAmountScreen(deps)],
    ['withdrawal results', 'screenResults', () => renderResultsScreen(deps, 500)],
  ] as const)('places an inline board above the existing video on %s', (_name, id, render) => {
    render();
    const screen = shadow.getElementById(id)!;
    const board = screen.querySelector('.player-notice-board')!;
    const video = Array.from(screen.children).find((child) => child.classList.contains('videobox'))!;
    expect(board).toHaveTextContent(notice.body);
    expect(video).not.toBeNull();
    expect(board.compareDocumentPosition(video) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.firstElementChild).toHaveClass('backrow');
    expect(screen.querySelector('[role="dialog"], .modal-backdrop')).toBeNull();
    expect(deps.trackClick).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('also shows the board above the home videos and deposit agent-list video', () => {
    renderHomeExtras(deps);
    const home = shadow.getElementById('noticeWrap')!;
    const deposit = shadow.getElementById('noticeWrapDep')!;
    expect(home).toHaveTextContent(notice.body);
    expect(deposit).toHaveTextContent(notice.body);
    expect(deposit.nextElementSibling?.id).toBe('depHowtoWrap');
  });

  it('shows the board directly above the existing form when no video is configured', () => {
    data.settings.withdrawal_howto_video_url = '';
    renderAmountScreen(deps);
    const container = shadow.querySelector('#screenAmount [data-player-notices]')!;
    expect(container.nextElementSibling).toHaveClass('payout');
    expect(shadow.getElementById('ownAgentBtn')).toHaveTextContent('My own agent');
  });

  it('keeps long notices expanded and leaves entered withdrawal details and video intact during refresh', () => {
    data.notices![0].body = 'Review your details carefully. '.repeat(15);
    renderAmountScreen(deps);
    const details = shadow.querySelector<HTMLDetailsElement>('#screenAmount details')!;
    const amount = shadow.getElementById('amtInput') as HTMLInputElement;
    const playerId = shadow.getElementById('pfPlayerId') as HTMLInputElement;
    const video = shadow.querySelector('#screenAmount > .videobox');
    expect(video).not.toBeNull();
    expect(details.open).toBe(false);
    details.querySelector('summary')!.click();
    expect(details.open).toBe(true);
    amount.value = '500';
    amount.dispatchEvent(new Event('input'));
    playerId.value = 'test-player';
    playerId.dispatchEvent(new Event('input'));
    playerId.focus();

    renderHomeExtras(deps);
    expect(shadow.querySelector('#screenAmount details')).toBe(details);
    expect(details.open).toBe(true);

    data.notices![0].body += 'The notice was updated.';
    renderHomeExtras(deps);
    expect(shadow.querySelector<HTMLDetailsElement>('#screenAmount details')!.open).toBe(true);
    expect(shadow.getElementById('amtInput')).toBe(amount);
    expect(amount.value).toBe('500');
    expect(playerId.value).toBe('test-player');
    expect(shadow.activeElement).toBe(playerId);
    expect(shadow.querySelector('#screenAmount > .videobox')).toBe(video);
  });

  it('retains rich notice content while removing executable markup and unsafe action links', () => {
    data.notices![0] = {
      ...notice,
      title: '<img src=x>',
      body: '<p><strong>Important</strong><script>window.bad = true</script><img src=x onerror="bad()"><a href="javascript:bad()">Details</a></p>',
      button_label: 'Unsafe action',
      button_url: 'javascript:bad()',
    };
    renderDepAskScreen(deps);
    const board = shadow.querySelector('#screenDepAsk .player-notice-board')!;
    expect(board.querySelector('strong')).toHaveTextContent('Important');
    expect(board).toHaveTextContent('<img src=x>');
    expect(board.querySelector('script, img, [onerror], .nb-action, a')).toBeNull();
  });

  it('uses the default Amharic notice labels after changing language', () => {
    data.notices![0] = { ...notice, title: null, body: 'Message. '.repeat(40) };
    renderAmountScreen(deps);
    setLang('am');
    renderHomeExtras(deps);
    const board = shadow.querySelector('#screenAmount .player-notice-board')!;
    expect(board).toHaveAttribute('aria-label', 'ማስታወቂያ');
    expect(board.querySelector('summary')).toHaveTextContent('ተጨማሪ ያንብቡ');
  });

  it('separates paragraphs and list items in a collapsed rich-text notice', () => {
    data.notices![0].body = '<p>First paragraph.</p><p>Second paragraph.</p><ul><li>First item.</li><li>Second item.</li></ul>'
      + '<p>' + 'Additional details. '.repeat(12) + '</p>';
    renderDepAskScreen(deps);
    const snippet = shadow.querySelector('#screenDepAsk .nb-snippet')!;
    expect(snippet).toHaveTextContent('First paragraph. Second paragraph. First item. Second item.');
  });

  it('keeps a notice video playable after a language refresh replaces its board', () => {
    data.notices![0].video_url = 'https://www.youtube.com/watch?v=noticeGuide';
    renderDepAskScreen(deps);
    const initialVideo = shadow.querySelector('#screenDepAsk .player-notice-board .videobox')!;
    setLang('am');
    renderHomeExtras(deps);
    const board = shadow.querySelector('#screenDepAsk .player-notice-board')!;
    const video = board.querySelector<HTMLElement>('.videobox')!;
    expect(video).not.toBe(initialVideo);
    board.querySelector('summary')!.click();
    video.click();
    expect(video.querySelector('iframe')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/noticeGuide?autoplay=1&rel=0');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('removes expired notices without leaving an empty card or resetting a form', () => {
    renderAmountScreen(deps);
    const amount = shadow.getElementById('amtInput') as HTMLInputElement;
    amount.value = '700';
    data.notices = [];
    renderHomeExtras(deps);
    expect(shadow.querySelector('.player-notice-board')).toBeNull();
    expect(shadow.querySelector('#screenAmount [data-player-notices]')!.innerHTML).toBe('');
    expect(amount.value).toBe('700');
  });
});
