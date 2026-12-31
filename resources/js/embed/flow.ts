import { I18N, getLang } from './i18n';
import { esc } from './util';
import { noticeBodyHtml } from '../agent/noticeHtml';
import { resolveRecents } from './recents';
import {
  fillTemplate,
  withdrawHere,
  withdrawWithoutAgent,
  buildWithdrawalCashierUrl,
  type PayoutDetails,
} from './withdrawal';
import { savePayout, suggestForBank, recentSaved, deletePayout } from './payouts';
import { savePlayerId, deletePlayerId, suggestPlayerIds } from './playerids';
import { detectPlayerId } from './autodetect';
import { FACE, bankNames, renderCard, renderEmpty } from './card';
import { fetchDraw, isRandomList } from './draw';
import { fetchPair, syncLogin, displayOrder } from './pairing';
import {
  DOTS,
  amountRowHtml,
  chosenRow,
  fmt,
  icon,
  isPlayable,
  markQuick,
  paint,
  quickHtml,
  readAmount,
  setAmount,
  topHtml,
  videoCardHtml,
  videoStripHtml,
  wireVideoBoxes,
} from './ui';
import type { Lang, PublicAgent, PublicAgentsResponse } from './types';

// ---------------------------------------------------------------------------
// Flow controller for the player pages rendered inside the shadow root:
//   - home     (#screenHome)     : deposit or withdraw, video, notices, recents
//   - depask   (#screenDepAsk)   : deposit amount and Player ID
//   - deposit  (#screenDeposit)  : agent list; the cards come from render.ts
//   - amount   (#screenAmount)   : withdrawal amount and payout details
//   - results  (#screenResults)  : agents who can pay that amount
// ---------------------------------------------------------------------------

export type ScreenName = 'home' | 'depask' | 'deposit' | 'amount' | 'results';

export interface FlowDeps {
  shadow: ShadowRoot;
  apiBase: string;
  getData: () => PublicAgentsResponse | null;
  trackClick: (
    agentId: number,
    intent: 'deposit' | 'withdrawal' | 'contact',
    opts?: { amount?: number; source?: string; paymentMethods?: string[] },
  ) => void;
  openOfflineModal: (depositUrl: string, agentId: number, methods: string[]) => void;
  /** Pair rule was switched off while the page was open: reload the widget data. */
  onPairDisabled: () => void;
}

let currentAmount = 0;
let currentPayout: PayoutDetails = { name: '', bank: '', account: '' };
let currentWPlayerId = '';
let currentDeposit = { amount: 0, playerId: '' };

function autoPlayerId(data: PublicAgentsResponse): string | null {
  return detectPlayerId({
    storageKey: data.settings.player_id_storage_key || undefined,
    domSelector: data.settings.player_id_dom_selector || undefined,
  });
}

/** The logged-in player's ID detected on the host page, or null. */
export function detectedPlayerId(data: PublicAgentsResponse): string | null {
  return autoPlayerId(data);
}

// ---- PAIR RULE ---------------------------------------------------------------
// When on, the player only sees their own agents (fetched from the server),
// and the Player ID comes ONLY from the logged-in account — it can't be typed
// or edited. No ID detected = the player can't continue.

function isPairMode(data: PublicAgentsResponse): boolean {
  return data.settings.pair_mode_enabled === true;
}

// Agents the server chose for the open deposit list (pair rule or random list).
let depAgents: PublicAgent[] = [];
let depSeq = 0;
let depOpening = false; // a freshly opened list is still on its way
let resSeq = 0;

/** Locked (read-only) Player ID, or the "not detected" block with a retry. */
function pidBlockHtml(t: (typeof I18N)[Lang], detectedId: string | null, retryId: string): string {
  if (detectedId) {
    return `<div class="field wide">${t.pid_locked_label}<div class="pf pf-locked">${esc(detectedId)}${icon('lock', 18)}</div></div>`;
  }
  return `
    <div class="pid-missing wide">
      <b>${t.pid_missing_title}</b>
      <span>${t.pid_missing_desc}</span>
      <button type="button" class="retry" id="${retryId}">${t.pid_retry}</button>
    </div>`;
}

/** Text or number input with its label above it. */
function fieldHtml(id: string, label: string, value: string, cls = '', mode = 'text'): string {
  return `<label class="field ${cls}">${label}<input class="pf" id="${id}" type="text" inputmode="${mode}" autocomplete="off" value="${esc(value)}" /></label>`;
}

/** Player ID input: filled from the login when possible, else typed. */
function pidFieldHtml(t: (typeof I18N)[Lang], id: string, value: string, detected: boolean, chips: string): string {
  const label = detected ? t.pid_auto_label : `${t.player_id_ph}<small>${t.pid_login_hint}</small>`;
  return fieldHtml(id, label, value, 'wide') + chips;
}

let deepLinkHandled = false;
let hashListenerAttached = false;

/**
 * True when the host page URL asks to open the withdrawal screen directly:
 * either a "#withdraw" hash or a "?withdraw=1"/"?intent=withdraw" query param.
 */
function wantsWithdrawDeepLink(): boolean {
  try {
    if (window.location.hash.toLowerCase() === '#withdraw') return true;
    const qs = new URLSearchParams(window.location.search);
    return qs.get('withdraw') === '1' || qs.get('intent') === 'withdraw';
  } catch {
    return false;
  }
}

export function showScreen(shadow: ShadowRoot, name: ScreenName): void {
  ['Home', 'DepAsk', 'Deposit', 'Amount', 'Results'].forEach((s) => {
    const el = shadow.getElementById('screen' + s);
    if (el) el.classList.toggle('active', s.toLowerCase() === name);
  });
  const id = name === 'depask' ? 'screenDepAsk'
    : 'screen' + name.charAt(0).toUpperCase() + name.slice(1);
  // Only when the top of the new page is out of view: a player who pressed a
  // button at the bottom of a long page must not land in the middle of the next.
  const el = shadow.getElementById(id);
  if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
}

function noticeButtonHtml(label: string | null | undefined, url: string | null | undefined): string {
  const text = label?.trim();
  const raw = url?.trim();
  if (!text || !raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
  } catch {
    return '';
  }
  return `<a class="nb-action" href="${esc(raw)}" target="_blank" rel="noopener noreferrer">${esc(text)}${icon('go', 20)}</a>`;
}

/** Refresh only notice boards so polling never resets a player's form. */
function renderPlayerNoticeBoards(shadow: ShadowRoot, data: PublicAgentsResponse): void {
  const t = I18N[getLang()];
  const boards = (line: boolean) => (data.notices ?? []).map((notice) => {
    const body = noticeBodyHtml(notice.body);
    const text = new DOMParser()
      .parseFromString(body.replace(/<\/(?:p|li)>|<br\s*\/?>/gi, ' '), 'text/html')
      .body.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    const characters = Array.from(text);
    const isLong = characters.length > 180;
    const preview = characters.slice(0, 180).join('') + (isLong ? '…' : '');
    const media = videoStripHtml(t.video_watch, notice.video_url);
    const action = noticeButtonHtml(notice.button_label, notice.button_url);
    const title = notice.title?.trim();
    if (line) {
      return `<article class="notice line player-notice-board" data-notice-id="${notice.id}" aria-label="${esc(t.notice_board)}">
        <details class="nb-details">
          <summary>${icon('news', 20)}<span class="nb-snippet">${esc(title ? `${title}: ${preview}` : preview)}</span><b class="nb-close-label">${esc(title || t.notice_board)}</b>${icon('more', 18)}</summary>
          ${body}${media}${action}
        </details>
      </article>`;
    }
    const content = isLong || media
      ? `<details class="nb-details">
          <summary><span class="nb-snippet">${esc(preview)}</span><span class="nb-more nb-open-label">${t.notice_read_more}</span><span class="nb-more nb-close-label">${t.notice_show_less}</span></summary>
          ${body}${media}${action}
        </details>`
      : body + action;
    return `<article class="notice player-notice-board" data-notice-id="${notice.id}" aria-label="${esc(t.notice_board)}">
      ${icon('news', 24)}
      <div>
        <div class="nb-tag">${esc(title || t.notice_board)}</div>
        ${content}
      </div>
    </article>`;
  }).join('');
  const full = boards(false);
  const oneLine = boards(true);

  shadow.querySelectorAll<HTMLElement>('[data-player-notices]').forEach((container) => {
    const markup = container.dataset.playerNotices === 'line' ? oneLine : full;
    const expanded = new Set(Array.from(container.querySelectorAll('details[open]'))
      .map((details) => details.closest('[data-notice-id]')?.getAttribute('data-notice-id')));
    if (!paint(container, markup)) return;
    container.querySelectorAll<HTMLDetailsElement>('details').forEach((details) => {
      details.open = expanded.has(details.closest('[data-notice-id]')?.getAttribute('data-notice-id'));
    });
  });
  wireVideoBoxes(shadow);
}

// ---- toast -----------------------------------------------------------------

function toast(shadow: ShadowRoot, html: string): void {
  let el = shadow.getElementById('wToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'wToast';
    el.className = 'wtoast';
    shadow.appendChild(el);
  }
  el.innerHTML = html;
  el.classList.add('show');
  window.setTimeout(() => el && el.classList.remove('show'), 4500);
}

// ---- HOME: recents + intent ------------------------------------------------

export function renderHomeExtras(deps: FlowDeps): void {
  const { shadow, getData } = deps;
  const data = getData();
  if (!data) return;
  const lang = getLang();
  const t = I18N[lang];

  // MASTER SWITCH — withdrawals disabled: no intent chooser, the player lands
  // directly on the deposit questionnaire, which then has no back arrow. Player
  // notices stay visible on both the questionnaire and the agent list.
  const withdrawalsOn = data.settings.withdrawals_enabled !== false;
  if (!withdrawalsOn) {
    // Land on the deposit questionnaire unless the player already moved past it.
    const active = shadow.querySelector('.screen.active') as HTMLElement | null;
    if (!active || active.id === 'screenHome') {
      renderDepAskScreen(deps);
      showScreen(shadow, 'depask');
    }
  }

  // Deep link: open the withdrawal screen directly (one click from anywhere on
  // the host site via "#withdraw"). Only once per page load, only when the
  // master switch is on.
  if (withdrawalsOn && !deepLinkHandled && wantsWithdrawDeepLink()) {
    deepLinkHandled = true;
    renderAmountScreen(deps);
    showScreen(shadow, 'amount');
  }

  // Also react to the hash changing WHILE the page is open (a "Withdraw"
  // button on the same page as the widget), not just on page load.
  if (!hashListenerAttached) {
    hashListenerAttached = true;
    window.addEventListener('hashchange', () => {
      const d = deps.getData();
      const on = d && d.settings.withdrawals_enabled !== false;
      if (on && window.location.hash.toLowerCase() === '#withdraw') {
        renderAmountScreen(deps);
        showScreen(deps.shadow, 'amount');
      }
    });
  }

  // Player notices are always inline, including direct deposit/withdrawal entry.
  renderPlayerNoticeBoards(shadow, data);
  renderDepositTop(deps);

  // Home shows only the withdrawal video, big.
  const howtoWrap = shadow.getElementById('howtoWrap');
  if (howtoWrap) {
    paint(howtoWrap, withdrawalsOn ? videoCardHtml(t.howto_wd_title, data.settings.withdrawal_howto_video_url) : '');
    wireVideoBoxes(shadow);
  }

  const recentsWrap = shadow.getElementById('recentsWrap');
  if (recentsWrap) {
    if (data.settings.recents_enabled && !isPairMode(data)) {
      const recents = resolveRecents(data.directory ?? [], data.settings.recents_count ?? 5);
      if (recents.length === 0) {
        recentsWrap.style.display = 'none';
      } else {
        recentsWrap.style.display = '';
        const rows = recents
          .map((r) => {
            const a = r.agent;
            const online = a.online;
            const sub = online ? t.recents_online : t.recents_offline;
            // Which transaction button: match the intent they last used.
            const isWithdraw = r.entry.intent === 'withdrawal';
            const mainLabel = isWithdraw ? t.intent_withdraw : t.deposit;
            const line = online ? '' : ' line';
            return `
              <div class="agent-card ${online ? 'live' : 'offline'}">
                ${FACE}
                <div><b>${t.agent}</b><small>${sub}</small></div>
                <div class="pair-btns">
                  <button type="button" class="send${line}" data-recent-main data-agent-id="${a.id}" data-intent="${r.entry.intent}">${mainLabel}</button>
                  <button type="button" class="send line" data-recent-contact data-agent-id="${a.id}">${t.recents_contact}</button>
                </div>
              </div>`;
          })
          .join('');
        const grid = shadow.getElementById('recentsGrid');
        if (grid) grid.innerHTML = rows;
      }
    } else {
      recentsWrap.style.display = 'none';
    }
  }
}

/**
 * Yellow top of the deposit agent list: what the player chose, and the deposit
 * video. The admin's "video for new players" fills in for a new player when
 * there is no deposit video.
 */
export function renderDepositTop(deps: FlowDeps): void {
  const { shadow, getData } = deps;
  const data = getData();
  const wrap = shadow.getElementById('depTop');
  if (!data || !wrap) return;
  const t = I18N[getLang()];
  const newPlayer = isNewVisitor();
  const howto = data.settings.deposit_howto_video_url;
  const video = isPlayable(howto) ? howto : newPlayer ? data.settings.onboarding_video_url : '';
  paint(wrap, topHtml({
    title: t.intent_deposit,
    back: 'depask',
    video: videoStripHtml(t.howto_dep_title, video),
    body: chosenRow(currentDeposit.amount, `ID ${currentDeposit.playerId.trim()}`, 'depask'),
  }));
  wireVideoBoxes(shadow);
}

const FIRST_SEEN_KEY = 'kemerbet_first_seen_at';

/** New = first opened these pages on this phone less than 24 hours ago. */
function isNewVisitor(): boolean {
  try {
    const firstSeen = parseInt(localStorage.getItem(FIRST_SEEN_KEY) ?? '', 10);
    if (isNaN(firstSeen)) {
      localStorage.setItem(FIRST_SEEN_KEY, String(Date.now()));
      return true;
    }
    return Date.now() - firstSeen < 24 * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

// ---- AMOUNT ----------------------------------------------------------------


/** Compose the deposit Telegram message from the questionnaire, or null. */
export function getDepositMessage(data: PublicAgentsResponse): string | null {
  if (!currentDeposit.playerId.trim() || currentDeposit.amount <= 0) return null;
  const template = data.settings.deposit_message
    || 'Hi Kemerbet agent, I want to deposit {amount} ETB. My Player ID: {player_id}';
  return fillTemplate(template, {
    amount: currentDeposit.amount,
    player_id: currentDeposit.playerId,
  });
}

function playerIdChips(ids: string[], inputId: string): string {
  if (ids.length === 0) return '';
  return `<div class="pid-row wide" data-pid-input="${inputId}">${ids
    .map((id) => `<span class="pid-chip"><button type="button" class="pid-use" data-pid="${esc(id)}">${esc(id)}</button><button type="button" class="del pid-x" data-pid-del="${esc(id)}" aria-label="Delete ${esc(id)}">${icon('x', 16)}</button></span>`)
    .join('')}</div>`;
}

function wirePlayerIdChips(root: HTMLElement, rerender: () => void, onPick: (id: string) => void): void {
  root.querySelectorAll('.pid-row .pid-use').forEach((b) =>
    b.addEventListener('click', () => onPick((b as HTMLElement).dataset.pid || '')),
  );
  root.querySelectorAll('.pid-row .pid-x').forEach((b) =>
    b.addEventListener('click', () => {
      deletePlayerId((b as HTMLElement).dataset.pidDel || '');
      rerender();
    }),
  );
}

export function renderDepAskScreen(deps: FlowDeps, opts: { keepAmount?: boolean } = {}): void {
  const { shadow, getData } = deps;
  const data = getData();
  if (!data) return;
  const lang = getLang();
  const t = I18N[lang];
  const wrap = shadow.getElementById('screenDepAsk');
  if (!wrap) return;
  const pair = isPairMode(data);

  // Amount is never remembered — every visit from Home starts empty. Coming back
  // from the list with "Change", switching language or "Try again" keeps it.
  if (!opts.keepAmount) currentDeposit.amount = 0;

  // Auto-detect the player ID from the host page. The CURRENT session's ID is
  // authoritative: it always wins over remembered values (players can log out
  // and back in with a different account). Classic mode: still editable.
  // Pair mode: the detected ID is the ONLY source — locked, never typed.
  const detectedId = autoPlayerId(data);
  if (pair) {
    currentDeposit.playerId = detectedId ?? '';
    if (detectedId) syncLogin(deps.apiBase, detectedId);
  } else if (detectedId) {
    currentDeposit.playerId = detectedId;
  }

  // ID suggestions: deposit's own history first, topped up with IDs stored
  // inside saved withdrawal accounts (deduped), max 4. Never in pair mode.
  const depIds: string[] = detectedId || pair ? [] : suggestPlayerIds('deposit');
  if (!detectedId && !pair) {
    for (const p of recentSaved(8)) {
      if (depIds.length >= 4) break;
      const pid = (p.playerId ?? '').trim();
      if (pid && !depIds.includes(pid)) depIds.push(pid);
    }
  }

  const hasHome = data.settings.withdrawals_enabled !== false;
  wrap.innerHTML = `
    ${topHtml({
      title: t.intent_deposit,
      back: hasHome ? 'home' : null,
      video: videoStripHtml(t.howto_dep_title, data.settings.deposit_howto_video_url),
      body: amountRowHtml('depAmtInput', t.depask_title, currentDeposit.amount)
        + `<p class="hint">${t.amount_hint}</p>`
        + quickHtml(data.settings.deposit_quick_amounts ?? [], 'dep-quick', 'four'),
    })}
    <div class="in fit-page">
      <div class="form">
        ${pair
          ? pidBlockHtml(t, detectedId, 'depPidRetry')
          : pidFieldHtml(t, 'depPidInput', currentDeposit.playerId, !!detectedId, playerIdChips(depIds.slice(0, 4), 'depPidInput'))}
      </div>
      <button type="button" class="go" id="depGo" disabled>${t.depask_see_agents}${icon('go')}</button>
      <div data-player-notices="line"></div>
    </div>
  `;

  renderPlayerNoticeBoards(shadow, data);
  const amt = shadow.getElementById('depAmtInput') as HTMLInputElement | null;
  const pid = shadow.getElementById('depPidInput') as HTMLInputElement | null;
  const go = shadow.getElementById('depGo') as HTMLButtonElement | null;

  const recompute = () => {
    if (!amt || !go) return;
    currentDeposit.amount = readAmount(amt);
    markQuick(wrap, currentDeposit.amount);
    // Pair mode has no ID input: the detected ID set above stays untouched.
    if (!pair) currentDeposit.playerId = pid?.value ?? '';
    go.disabled = !(currentDeposit.amount > 0 && currentDeposit.playerId.trim() !== '');
  };
  amt?.addEventListener('input', recompute);
  pid?.addEventListener('input', recompute);
  shadow.querySelectorAll('#screenDepAsk [data-dep-quick]').forEach((b) =>
    b.addEventListener('click', () => {
      if (amt) setAmount(amt, parseInt((b as HTMLElement).dataset.depQuick!, 10));
      recompute();
    }),
  );
  wirePlayerIdChips(wrap, () => renderDepAskScreen(deps, { keepAmount: true }), (id) => {
    if (pid) pid.value = id;
    recompute();
  });
  // Pair mode, ID not detected: re-check after the player logs in.
  shadow.getElementById('depPidRetry')?.addEventListener('click', () =>
    renderDepAskScreen(deps, { keepAmount: true }),
  );
  wireVideoBoxes(shadow);
  recompute();
  go?.addEventListener('click', () => {
    if (currentDeposit.amount > 0 && currentDeposit.playerId.trim() !== '') {
      renderDepositTop(deps);
      if (!pair) savePlayerId(currentDeposit.playerId, 'deposit');
      showScreen(shadow, 'deposit');
      renderDepositPicks(deps, true);
    }
  });
}

/** Grey rows shown while agents are being fetched. */
export function loadingHtml(text: string): string {
  return `<h2 role="status">${text}</h2>${'<div class="wait"></div>'.repeat(4)}`;
}

function errorHtml(t: (typeof I18N)[Lang], retryId: string): string {
  return `<div class="none"><h3>${t.pair_error}</h3><button type="button" class="retry" id="${retryId}">${t.pid_retry}</button></div>`;
}

// ---- DEPOSIT LIST CHOSEN BY THE SERVER ----------------------------------------
// Pair rule: the player's own agents. Random list: a new draw at every opening.

/**
 * Fetch and paint this player's deposit agents. fresh=true when the player
 * opens the list (loading state, new agents or order); fresh=false for the
 * background refresh (cards keep their places, errors keep the last list).
 * Does nothing in the classic list, which render.ts paints.
 */
export function renderDepositPicks(deps: FlowDeps, fresh: boolean): void {
  const { shadow, getData } = deps;
  const data = getData();
  if (!data) return;
  if (isPairMode(data)) renderDepositPair(deps, data, fresh);
  else if (isRandomList(data)) loadDepositPicks(deps, fresh);
}

function renderDepositPair(deps: FlowDeps, data: PublicAgentsResponse, fresh: boolean): void {
  const { shadow } = deps;

  // The ID must be the one detected from the login RIGHT NOW (never a typed
  // one — e.g. if the admin switched the pair rule on mid-session). If the
  // player switched accounts, send them back to the questionnaire. A detection
  // blip during a background refresh just skips that refresh.
  const detected = autoPlayerId(data);
  const playerId = currentDeposit.playerId.trim();
  if (!fresh && !detected) return;
  if (!playerId || !detected || detected !== playerId) {
    renderDepAskScreen(deps);
    showScreen(shadow, 'depask');
    return;
  }

  loadDepositPicks(deps, fresh, playerId);
}

/** playerId is given in pair mode only; without it the list is a random draw. */
function loadDepositPicks(deps: FlowDeps, fresh: boolean, playerId?: string): void {
  const { shadow, apiBase, getData } = deps;
  const t = I18N[getLang()];
  const grid = shadow.getElementById('liveGrid');
  if (!grid) return;

  // A refresh now would draw a second list on top of the one being fetched.
  if (!fresh && depOpening && !playerId) return;
  if (fresh) {
    depOpening = true;
    depAgents = [];
    grid.innerHTML = loadingHtml(playerId ? t.pair_loading : t.loading);
  }
  const shownIds = depAgents.map((a) => a.id);

  const seq = ++depSeq;
  const request = playerId
    ? fetchPair(apiBase, { playerId, intent: 'deposit' })
    : fetchDraw(apiBase, { intent: 'deposit', amount: currentDeposit.amount, keep: shownIds });
  request
    .then((res) => {
      if (seq !== depSeq) return;
      depOpening = false;
      if (!res.enabled) {
        deps.onPairDisabled();
        return;
      }
      // A draw already comes in display order, with the shown agents first.
      depAgents = playerId ? displayOrder(res.agents, fresh ? null : shownIds) : res.agents;
      paintDepositPicks(deps);
    })
    .catch(() => {
      if (seq !== depSeq) return;
      depOpening = false;
      if (!fresh && depAgents.length > 0) return; // keep the last good list
      if (!playerId) {
        // The short list that came with the page still lets them deposit.
        depAgents = (getData()?.agents ?? []).filter((a) => a.status === 'live');
        if (depAgents.length > 0) {
          paintDepositPicks(deps);
          return;
        }
      }
      grid.innerHTML = errorHtml(t, 'depPairRetry');
      shadow.getElementById('depPairRetry')?.addEventListener('click', () => renderDepositPicks(deps, true));
    });
}

function paintDepositPicks(deps: FlowDeps): void {
  const data = deps.getData();
  if (!data) return;
  const lang = getLang();
  const t = I18N[lang];
  const grid = deps.shadow.getElementById('liveGrid');
  if (!grid) return;

  if (depAgents.length === 0) {
    grid.innerHTML = renderEmpty(t.no_agents_title, t.pair_none_desc);
    return;
  }

  // Same cards as the classic list (live only). The click handler in main.ts
  // swaps in the questionnaire message (amount + player ID) on tap.
  const prefill = getDepositMessage(data) || data.settings.chat_prefilled_message || '';
  grid.innerHTML = depAgents.map((a) => renderCard(a, prefill, lang)).join('');
}

/**
 * Called on every background poll (refetch=true) and on language change
 * (refetch=false) — keeps an open deposit list chosen by the server up to date.
 */
export function refreshPicks(deps: FlowDeps, refetch: boolean): void {
  const data = deps.getData();
  if (!data || !(isPairMode(data) || isRandomList(data))) return;
  const active = deps.shadow.querySelector('.screen.active');
  if (active?.id !== 'screenDeposit') return;
  if (refetch) renderDepositPicks(deps, false);
  else if (!depOpening) paintDepositPicks(deps);
}

export function renderAmountScreen(deps: FlowDeps, opts: { keepAmount?: boolean } = {}): void {
  const { shadow, getData } = deps;
  const data = getData();
  if (!data) return;
  const lang = getLang();
  const t = I18N[lang];
  const min = data.settings.withdrawal_min ?? 200;

  const wrap = shadow.getElementById('screenAmount');
  if (!wrap) return;

  const requirePayout = data.settings.withdrawal_require_payout_details !== false;
  const banks = data.settings.withdrawal_bank_options ?? [];
  const bankOpts = ['<option value="">' + t.payout_bank_ph + '</option>']
    .concat(banks.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`))
    .join('');

  // As on the deposit page: every visit starts empty, a repaint keeps the amount.
  if (!opts.keepAmount) currentAmount = 0;

  // Current session's ID is authoritative (see deposit screen note). Pair
  // mode: the detected ID is the only source — locked, never typed.
  const pair = isPairMode(data);
  const detectedId = autoPlayerId(data);
  if (pair) {
    currentWPlayerId = detectedId ?? '';
    if (detectedId) syncLogin(deps.apiBase, detectedId);
  } else if (detectedId) {
    currentWPlayerId = detectedId;
  }

  const saved = requirePayout ? recentSaved(4) : [];
  // Separate ID-only chips: ONLY deposit-derived IDs, only to top up while
  // fewer than 4 saved accounts exist. A full 4 shows no separate ID chips.
  const savedIds = saved.map((p) => (p.playerId ?? '').trim()).filter(Boolean);
  const wdIdChips = (pair || detectedId || saved.length >= 4)
    ? []
    : suggestPlayerIds('deposit')
        .filter((id) => !savedIds.includes(id))
        .slice(0, 4 - saved.length);
  const savedHtml = saved.length
    ? `<div class="saved" id="payoutSaved">${saved
        .map(
          (s, i) =>
            `<div class="psug" data-sug="${i}"><button type="button" class="psug-use" aria-label="${esc(`${s.name}, ${s.bank}, ${s.account}`)}"><b>${esc(s.bank)}</b><small>${esc(s.account)}</small></button><button type="button" class="del" data-del="${i}" aria-label="Delete ${esc(s.bank)} ${esc(s.account)}">${icon('x', 16)}</button></div>`,
        )
        .join('')}</div>`
    : '';

  const pidHtml = pair
    ? pidBlockHtml(t, detectedId, 'wdPidRetry')
    : fieldHtml('pfPlayerId', t.player_id_ph, currentWPlayerId, requirePayout ? '' : 'wide');
  const pidChips = playerIdChips(wdIdChips, 'pfPlayerId');

  // The Player ID is always needed to continue, so it is always asked for, also
  // when the admin does not require the bank details.
  // Accounts saved on this phone come first: one tap fills the whole form.
  const payoutHtml = `
    <h2>${requirePayout ? t.payout_title : t.player_id_ph}</h2>
    ${savedHtml}
    <div class="form">
      ${pidHtml}
      ${requirePayout
        ? `<label class="field${pair ? ' wide' : ''}">${t.payout_bank_label}<select class="pf" id="pfBank">${bankOpts}</select></label>
      ${pidChips}
      ${fieldHtml('pfName', t.payout_name_ph, currentPayout.name)}
      ${fieldHtml('pfAccount', t.payout_account_ph, currentPayout.account, '', 'numeric')}`
        : pidChips}
    </div>`;

  wrap.innerHTML = `
    ${topHtml({
      title: t.intent_withdraw,
      back: 'home',
      video: videoStripHtml(t.howto_wd_title, data.settings.withdrawal_howto_video_url),
      body: amountRowHtml('amtInput', t.withdraw_amount_label, currentAmount, `<small class="min" id="amtHint">${t.withdraw_min_prefix} ${fmt(min)}</small>`)
        + quickHtml(data.settings.withdrawal_quick_amounts ?? [], 'wq'),
    })}
    <div class="in fit-page">
      ${payoutHtml}
      <button type="button" class="go" id="amtGo" disabled>${t.withdraw_see_agents}${icon('go')}</button>
      ${ownAgentHtml(t, 'ownAgentBtn')}
      <div data-player-notices="line"></div>
    </div>
  `;

  renderPlayerNoticeBoards(shadow, data);
  const input = shadow.getElementById('amtInput') as HTMLInputElement | null;
  const hint = shadow.getElementById('amtHint');
  const go = shadow.getElementById('amtGo') as HTMLButtonElement | null;
  const pfPlayerId = shadow.getElementById('pfPlayerId') as HTMLInputElement | null;
  const pfName = shadow.getElementById('pfName') as HTMLInputElement | null;
  const pfBank = shadow.getElementById('pfBank') as HTMLSelectElement | null;
  const pfAccount = shadow.getElementById('pfAccount') as HTMLInputElement | null;

  // restore previously-selected bank
  if (pfBank && currentPayout.bank) pfBank.value = currentPayout.bank;

  const payoutComplete = (): boolean => {
    if (currentWPlayerId.trim() === '') return false;
    if (!requirePayout) return true;
    return (
      currentPayout.name.trim() !== '' &&
      currentPayout.bank.trim() !== '' &&
      currentPayout.account.trim() !== ''
    );
  };

  const syncPayout = () => {
    // Pair mode has no ID input: keep the detected ID.
    if (pfPlayerId) currentWPlayerId = pfPlayerId.value;
    currentPayout = {
      name: pfName?.value ?? '',
      bank: pfBank?.value ?? '',
      account: pfAccount?.value ?? '',
    };
  };

  const recompute = () => {
    if (!input || !hint || !go) return;
    currentAmount = readAmount(input);
    markQuick(wrap, currentAmount);
    const amountOk = currentAmount >= min;
    hint.classList.toggle('err', currentAmount > 0 && !amountOk);
    go.disabled = !(amountOk && payoutComplete());
  };

  input?.addEventListener('input', recompute);
  shadow.querySelectorAll('#screenAmount [data-wq]').forEach((b) =>
    b.addEventListener('click', () => {
      if (input) setAmount(input, parseInt((b as HTMLElement).dataset.wq!, 10));
      recompute();
    }),
  );
  pfPlayerId?.addEventListener('input', () => { syncPayout(); recompute(); });
  pfName?.addEventListener('input', () => { syncPayout(); recompute(); });
  pfAccount?.addEventListener('input', () => { syncPayout(); recompute(); });
  pfBank?.addEventListener('change', () => {
    syncPayout();
    // When the player picks a bank they've used before, prefill name+account.
    const s = suggestForBank(currentPayout.bank);
    if (s) {
      if (pfName && !pfName.value.trim()) pfName.value = s.name;
      if (pfAccount && !pfAccount.value.trim()) pfAccount.value = s.account;
      syncPayout();
    }
    recompute();
  });

  wirePlayerIdChips(wrap, () => renderAmountScreen(deps, { keepAmount: true }), (pid) => {
    if (pfPlayerId) pfPlayerId.value = pid;
    syncPayout();
    recompute();
  });
  // Pair mode, ID not detected: re-check after the player logs in.
  shadow.getElementById('wdPidRetry')?.addEventListener('click', () => renderAmountScreen(deps, { keepAmount: true }));

  // Saved-account suggestions: clicking a card fills ALL three fields,
  // replacing whatever was there. The ✕ deletes that saved account instead.
  shadow.querySelectorAll('#screenAmount .psug').forEach((b) => {
    b.addEventListener('click', (e) => {
      const idx = parseInt((b as HTMLElement).dataset.sug!, 10);
      const s = saved[idx];
      if (!s) return;
      const target = e.target as HTMLElement;
      if (target.closest('[data-del]')) {
        // delete this saved account, then re-render the screen
        e.stopPropagation();
        deletePayout(s.bank, s.account);
        renderAmountScreen(deps, { keepAmount: true });
        return;
      }
      if (pfName) pfName.value = s.name;
      if (pfBank) pfBank.value = s.bank;
      if (pfAccount) pfAccount.value = s.account;
      if (pfPlayerId && s.playerId && !detectedId) pfPlayerId.value = s.playerId;
      syncPayout();
      recompute();
    });
  });

  go?.addEventListener('click', () => {
    if (currentAmount >= min && payoutComplete()) {
      if (requirePayout) savePayout({ ...currentPayout, playerId: currentWPlayerId });
      renderResultsScreen(deps, currentAmount);
      showScreen(shadow, 'results');
    }
  });
  shadow.getElementById('ownAgentBtn')?.addEventListener('click', () => {
    const path = data.settings.withdrawal_redirect_path;
    toast(shadow, cashierToastMsg(path));
    withdrawWithoutAgent(path);
  });
  wireVideoBoxes(shadow);
  recompute();
}

/** "My own agent": straight to the site's own withdrawal page. */
function ownAgentHtml(t: (typeof I18N)[Lang], id: string): string {
  return `<button type="button" class="own" id="${id}"><span>${t.withdraw_own_agent}<small>${t.withdraw_own_agent_desc}</small></span>${icon('go')}</button>`;
}

/** Copy text to the clipboard (secure-context API with a fallback). */
function copyText(text: string): void {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      void navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch {
    /* clipboard unavailable — chip still shows the ID for manual copy */
  }
}

function cashierToastMsg(path: string): string {
  const url = buildWithdrawalCashierUrl(path);
  return `Opening the cashier withdrawals — pick <b>AgentEpos</b> and withdraw directly. <br><small>${esc(url)}</small>`;
}

// ---- RESULTS ---------------------------------------------------------------

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function renderResultsScreen(deps: FlowDeps, amount: number): void {
  const { getData } = deps;
  const data = getData();
  if (!data) return;

  // PAIR RULE: the server picks this player's withdrawal agents (their own
  // agents first, if they can pay the amount to the chosen bank).
  if (isPairMode(data)) {
    // Only ever the ID detected from the login right now (see deposit note).
    const detected = autoPlayerId(data);
    if (!detected || detected !== currentWPlayerId.trim()) {
      renderAmountScreen(deps);
      showScreen(deps.shadow, 'amount');
      return;
    }
    const seq = ++resSeq;
    paintResults(deps, amount, [], false, 'loading');
    fetchPair(deps.apiBase, {
      playerId: currentWPlayerId.trim(),
      intent: 'withdrawal',
      amount,
      bank: currentPayout.bank || undefined,
    })
      .then((res) => {
        if (seq !== resSeq) return;
        if (!res.enabled) {
          deps.onPairDisabled();
          return;
        }
        const list = displayOrder(res.agents, null);
        paintResults(deps, amount, list, res.partial || list.length === 0);
      })
      .catch(() => {
        if (seq !== resSeq) return;
        paintResults(deps, amount, [], false, 'error');
      });
    return;
  }

  // RANDOM LIST: the server draws from every online agent who can pay this
  // amount to the chosen bank, not only from the short list on this phone.
  if (isRandomList(data)) {
    const seq = ++resSeq;
    paintResults(deps, amount, [], false, 'loading');
    fetchDraw(deps.apiBase, { intent: 'withdrawal', amount, bank: currentPayout.bank || undefined })
      .then((res) => {
        if (seq !== resSeq) return;
        if (!res.enabled) {
          deps.onPairDisabled();
          renderResultsFromPage(deps, data, amount);
          return;
        }
        paintResults(deps, amount, res.agents, res.partial || res.agents.length === 0);
      })
      .catch(() => {
        if (seq === resSeq) renderResultsFromPage(deps, data, amount);
      });
    return;
  }

  renderResultsFromPage(deps, data, amount);
}

/** Withdrawal agents picked on the phone from the list the page already has. */
function renderResultsFromPage(deps: FlowDeps, data: PublicAgentsResponse, amount: number): void {
  // Only LIVE, withdrawal-capable agents whose WITHDRAWAL banks include the
  // player's chosen bank. Matching is case- and space-insensitive so a
  // settings-list name like "Telebirr" still matches the catalog's "TeleBirr".
  const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '');
  const chosenBank = norm(currentPayout.bank);
  const bankMatches = (a: PublicAgent): boolean => {
    if (!chosenBank) return true; // no bank chosen (payout not required) → no bank filter
    return (a.withdrawal_methods ?? []).some(
      (m) => norm(m.display_name) === chosenBank || norm(m.slug) === chosenBank,
    );
  };

  const liveWithdrawers = data.agents.filter(
    (a) =>
      a.status === 'live' &&
      a.accepts_withdrawals &&
      a.withdrawal_id &&
      bankMatches(a),
  );
  const covering = shuffle(
    liveWithdrawers.filter((a) => (a.withdrawal_max ?? 0) >= amount),
  );

  let list: PublicAgent[];
  let showNone = false;
  if (covering.length > 0) {
    list = covering;
  } else if (data.settings.withdrawal_no_match_behavior === 'closest') {
    showNone = true;
    list = [...liveWithdrawers]
      .sort((a, b) => (b.withdrawal_max ?? 0) - (a.withdrawal_max ?? 0))
      .slice(0, 3);
  } else {
    showNone = true;
    list = [];
  }

  paintResults(deps, amount, list, showNone);
}

type ResultsState = 'ready' | 'loading' | 'error';
let lastResults: [amount: number, list: PublicAgent[], showNone: boolean, state: ResultsState] | null = null;

/** Paint the withdrawal results screen (both modes) and wire its buttons. */
function paintResults(
  deps: FlowDeps,
  amount: number,
  list: PublicAgent[],
  showNone: boolean,
  state: ResultsState = 'ready',
): void {
  const { shadow, getData } = deps;
  const data = getData();
  if (!data) return;
  const lang = getLang();
  const t = I18N[lang];

  const wrap = shadow.getElementById('screenResults');
  if (!wrap) return;
  lastResults = [amount, list, showNone, state];

  const cards = list
    .map((a) => {
      const covers = (a.withdrawal_max ?? 0) >= amount;
      const label = covers ? t.results_withdraw_here : t.results_withdraw_partial;
      return `
        <div class="agent-card live pay">
          ${FACE}
          <div><b>${t.agent}</b><small class="true">${DOTS}${t.results_ready}</small><small>${bankNames(a.withdrawal_methods)}</small></div>
          <span class="cap"><small>${t.results_cap_prefix}</small>${fmt(a.withdrawal_max ?? 0)}</span>
          <button type="button" class="idchip" data-copy-id="${esc(a.withdrawal_id ?? '')}"><span>${t.results_id_label}: <b>${esc(a.withdrawal_id ?? '')}</b></span>${icon('copy', 20)}</button>
          <button type="button" class="send" data-withdraw-here data-agent-id="${a.id}">${label}${icon('send', 18)}</button>
        </div>`;
    })
    .join('');

  const heading = state !== 'ready'
    ? ''
    : showNone
      ? renderEmpty(t.results_none_title, list.length > 0 ? t.results_none_desc : t.pair_none_desc)
      : `<h2>${t.results_title}</h2>`;
  const listHtml = state === 'loading'
    ? loadingHtml(t.pair_loading)
    : state === 'error'
      ? errorHtml(t, 'resPairRetry')
      : cards;

  wrap.innerHTML = `
    ${topHtml({
      title: t.intent_withdraw,
      back: 'amount',
      video: videoStripHtml(t.howto_wd_title, data.settings.withdrawal_howto_video_url),
      body: chosenRow(amount, currentPayout.bank, 'amount'),
    })}
    <div class="in">
      <div data-player-notices></div>
      ${heading}
      <div class="agent-grid" id="resList">${listHtml}</div>
      ${ownAgentHtml(t, 'ownAgentBtn2')}
    </div>
  `;

  renderPlayerNoticeBoards(shadow, data);
  // wiring
  shadow.getElementById('resPairRetry')?.addEventListener('click', () => renderResultsScreen(deps, amount));
  shadow.getElementById('ownAgentBtn2')?.addEventListener('click', () => {
    const path = data.settings.withdrawal_redirect_path;
    toast(shadow, cashierToastMsg(path));
    withdrawWithoutAgent(path);
  });
  shadow.querySelectorAll('#screenResults .idchip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const idText = (chip as HTMLElement).dataset.copyId ?? '';
      if (!idText) return;
      copyText(idText);
      toast(shadow, `${t.results_id_copied} <b>${esc(idText)}</b>`);
    });
  });
  wireVideoBoxes(shadow);
  shadow.querySelectorAll('#screenResults [data-withdraw-here]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = parseInt((btn as HTMLElement).dataset.agentId!, 10);
      const agent = list.find((a) => a.id === id);
      if (!agent) return;
      const covers = (agent.withdrawal_max ?? 0) >= amount;
      deps.trackClick(id, 'withdrawal', { amount, source: covers ? 'list' : 'partial' });
      if (agent.withdrawal_id) copyText(agent.withdrawal_id);
      toast(shadow, `${t.results_id_copied} <b>${esc(agent.withdrawal_id ?? '')}</b> \u00b7 ` + cashierToastMsg(data.settings.withdrawal_redirect_path));
      withdrawHere({
        agent,
        amount,
        messageTemplate: data.settings.withdrawal_message_with_amount,
        redirectPath: data.settings.withdrawal_redirect_path,
        payout: currentPayout,
        playerId: currentWPlayerId,
      });
    });
  });
}

// ---- recents actions (called from main via delegation) ---------------------

export function handleRecentMain(deps: FlowDeps, agentId: number, intent: string): void {
  const { shadow, getData } = deps;
  const data = getData();
  if (!data) return;
  const dirEntry = (data.directory ?? []).find((d) => d.id === agentId);
  if (!dirEntry) return;

  if (intent === 'withdrawal') {
    // Recent withdrawal → go through the amount page (needs amount + max check).
    renderAmountScreen(deps);
    showScreen(shadow, 'amount');
    return;
  }

  // Recent deposit → through the questionnaire (amount + player ID are
  // required before any deposit), then the agent list.
  renderDepAskScreen(deps);
  showScreen(shadow, 'depask');
}

export function handleRecentContact(deps: FlowDeps, agentId: number): void {
  const data = deps.getData();
  if (!data) return;
  const dirEntry = (data.directory ?? []).find((d) => d.id === agentId);
  if (!dirEntry) return;
  // Contact = open Telegram with an EMPTY message box. No gating, even offline.
  deps.trackClick(agentId, 'contact', { source: 'recent' });
  window.open(`https://telegram.me/${encodeURIComponent(dirEntry.telegram_username)}`, '_blank', 'noopener');
}

// ---- language ----------------------------------------------------------------

/**
 * Rewrite every page already built in the newly chosen language, keeping what
 * the player typed and the agents on screen.
 */
export function relocalize(deps: FlowDeps): void {
  const { shadow } = deps;
  if (shadow.querySelector('#screenDepAsk .top')) renderDepAskScreen(deps, { keepAmount: true });
  if (shadow.querySelector('#screenAmount .top')) renderAmountScreen(deps, { keepAmount: true });
  if (lastResults && shadow.querySelector('#screenResults .top')) paintResults(deps, ...lastResults);
}
