import { STYLES } from './styles';
import { I18N, getLang, setLang } from './i18n';
import { renderPage } from './render';
import { recentAgentIds, recordRecent } from './recents';
import { buildTelegramUrl } from './withdrawal';
import {
  showScreen,
  renderHomeExtras,
  renderAmountScreen,
  renderDepAskScreen,
  getDepositMessage,
  handleRecentMain,
  handleRecentContact,
  loadingHtml,
  refreshPicks,
  relocalize,
  detectedPlayerId,
  type FlowDeps,
} from './flow';
import { getDeviceId, syncLogin } from './pairing';
import { icon, topHtml } from './ui';
import type { Lang, PublicAgentsResponse } from './types';

// How often an open page asks for the agent list again.
const POLL_MS = 30_000;

function getApiBase(container: HTMLElement): string {
  const explicit = container.dataset.api;
  if (explicit) return explicit;

  const scripts = document.querySelectorAll('script[src*="embed.js"]');
  const lastScript = scripts[scripts.length - 1] as HTMLScriptElement | undefined;
  if (lastScript?.src) {
    try {
      return new URL(lastScript.src).origin;
    } catch {
      // invalid URL
    }
  }

  return window.location.origin;
}

function init(): void {
  const container = document.getElementById('kemerbet-agents');
  if (!container) return;

  const apiBase = getApiBase(container);
  const shadow = container.attachShadow({ mode: 'open' });

  // Inject styles
  const style = document.createElement('style');
  style.textContent = STYLES;
  shadow.appendChild(style);

  // Set initial lang attribute on shadow host
  const lang = getLang();
  container.setAttribute('lang', lang);

  const wrapper = document.createElement('div');
  wrapper.innerHTML = buildShellHTML(lang);
  shadow.appendChild(wrapper);

  // --- Visit tracking (once per browser session) ---
  if (!sessionStorage.getItem('kemerbet_visited')) {
    sessionStorage.setItem('kemerbet_visited', '1');
    fetch(`${apiBase}/api/public/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ referrer: document.referrer || null }),
    }).catch(() => {});
  }

  // --- State ---
  let lastApiData: PublicAgentsResponse | null = null;
  let pendingDepositUrl: string | null = null;
  let pendingAgentId: string | null = null;
  let pendingPaymentMethods: string[] | null = null;
  let pollTimer: number | null = null;
  let earlyChoice: string | null = null; // tapped before the first load finished

  // --- Click tracking (fire-and-forget) ---
  function trackClick(agentId: string, paymentMethods?: string[]): void {
    fetch(`${apiBase}/api/public/agents/${agentId}/click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referrer: window.location.href,
        payment_methods: paymentMethods && paymentMethods.length > 0 ? paymentMethods : null,
      }),
      keepalive: true,
    }).catch(() => {});
  }

  // --- Flow controller deps (Phase 2) ---
  const flowDeps: FlowDeps = {
    shadow,
    apiBase,
    getData: () => lastApiData,
    trackClick: (agentId, intent, opts) => {
      // The history holds deposits and withdrawals only. Contact just opens a
      // chat with an agent already in it, so it changes nothing there.
      if (intent !== 'contact') recordRecent(agentId, intent);
      fetch(`${apiBase}/api/public/agents/${agentId}/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referrer: window.location.href,
          intent,
          amount: opts?.amount ?? null,
          source: opts?.source ?? null,
          payment_methods:
            opts?.paymentMethods && opts.paymentMethods.length > 0
              ? opts.paymentMethods
              : null,
        }),
        keepalive: true,
      }).catch(() => {});
    },
    openOfflineModal: (depositUrl, agentId, methods) => {
      pendingDepositUrl = depositUrl;
      pendingAgentId = String(agentId);
      pendingPaymentMethods = methods;
      showModal();
    },
    // Pair rule switched off by admin while the page was open: reload data;
    // the classic list takes over on the next render.
    onPairDisabled: () => {
      void fetchAndRender();
    },
  };

  // --- Fetch + render ---
  async function fetchAndRender(): Promise<void> {
    try {
      const recent = recentAgentIds().join(',');
      const res = await fetch(
        `${apiBase}/api/public/agents?viewer_id=${encodeURIComponent(getDeviceId())}${recent ? `&recent=${recent}` : ''}`,
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: PublicAgentsResponse = await res.json();
      lastApiData = data;
      renderPage(data, shadow);
      renderHomeExtras(flowDeps);
      if (earlyChoice) {
        const choice = earlyChoice;
        earlyChoice = null;
        if (shadow.getElementById('screenHome')?.classList.contains('active')) chooseIntent(choice);
      }
      if (data.settings.pair_mode_enabled) {
        // Pair rule: a detected login links this device to the player ID on
        // the server (once per device + ID).
        const pid = detectedPlayerId(data);
        if (pid) syncLogin(apiBase, pid);
      }
      // An open deposit list chosen by the server is checked again, so it only
      // ever shows online agents.
      refreshPicks(flowDeps, true);
    } catch {
      console.warn('[kemerbet-agents] fetch failed, retrying in 30s');
    }
  }

  // --- Polling (chained setTimeout) ---
  function schedulePoll(): void {
    pollTimer = window.setTimeout(async () => {
      if (!document.hidden) {
        await fetchAndRender();
      }
      // Re-check after async work — tab may have been hidden during fetch
      if (!document.hidden) {
        schedulePoll();
      } else {
        pollTimer = null;
      }
    }, POLL_MS);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (pollTimer !== null) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
    } else if (pollTimer === null) {
      fetchAndRender();
      schedulePoll();
    }
  });

  // --- Modal ---
  function showModal(): void {
    shadow.getElementById('offlineWarnModal')?.classList.add('show');
  }

  function closeModal(): void {
    shadow.getElementById('offlineWarnModal')?.classList.remove('show');
    pendingDepositUrl = null;
    pendingAgentId = null;
    pendingPaymentMethods = null;
  }

  // Modal: confirm button
  shadow.getElementById('confirmDepositBtn')?.addEventListener('click', () => {
    if (pendingAgentId) {
      trackClick(pendingAgentId, pendingPaymentMethods ?? undefined);
      recordRecent(parseInt(pendingAgentId, 10), 'deposit');
    }
    if (pendingDepositUrl) window.open(pendingDepositUrl, '_blank', 'noopener');
    closeModal();
  });

  // Modal: cancel button
  shadow.getElementById('cancelWarnBtn')?.addEventListener('click', () => {
    closeModal();
  });

  // Modal: backdrop click
  shadow.getElementById('offlineWarnModal')?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).id === 'offlineWarnModal') closeModal();
  });

  // Modal: ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = shadow.getElementById('offlineWarnModal');
      if (modal?.classList.contains('show')) closeModal();
    }
  });

  // --- Deposit click delegation ---
  // Only the deposit list's cards. (Withdraw buttons on the results screen and
  // the recents buttons also carry data-agent-id; they track their own clicks
  // and must not ALSO be counted as deposits.)
  shadow.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const btn = target.closest('#liveGrid [data-agent-id], #offlineGrid [data-agent-id]') as HTMLElement | null;
    if (!btn) return;

    const agentId = btn.dataset.agentId!;
    const methods: string[] = JSON.parse(btn.dataset.paymentMethods || '[]');

    const tgUser = btn.dataset.tgUser || '';
    const d = lastApiData;
    const composed = d ? getDepositMessage(d) : null;

    if (btn.dataset.offline === 'true') {
      e.preventDefault();
      pendingDepositUrl = composed && tgUser
        ? buildTelegramUrl(tgUser, composed)
        : (btn.dataset.depositUrl || null);
      pendingAgentId = agentId;
      pendingPaymentMethods = methods;
      showModal();
    } else {
      // Live link: rewrite href with the questionnaire message (amount +
      // player ID, tap-to-copy) just before the browser follows it.
      if (composed && tgUser) {
        (btn as HTMLAnchorElement).href = buildTelegramUrl(tgUser, composed);
      }
      trackClick(agentId, methods);
      recordRecent(parseInt(agentId, 10), 'deposit');
    }
  });

  // --- Intent choice, navigation, recents ---
  function chooseIntent(choice: string): void {
    if (!lastApiData) {
      earlyChoice = choice; // opened as soon as the settings have arrived
      return;
    }
    if (choice === 'withdraw') {
      renderAmountScreen(flowDeps);
      showScreen(shadow, 'amount');
    } else {
      // Deposit questionnaire first (amount + player ID), then the list.
      renderDepAskScreen(flowDeps);
      showScreen(shadow, 'depask');
    }
  }

  shadow.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;

    const intentBtn = target.closest('[data-intent-choice]') as HTMLElement | null;
    if (intentBtn) {
      chooseIntent(intentBtn.dataset.intentChoice!);
      return;
    }

    // Back arrows and "Change" links
    const nav = target.closest('[data-nav]') as HTMLElement | null;
    if (nav) {
      const to = nav.dataset.nav as 'home' | 'depask' | 'amount';
      if (to === 'depask') renderDepAskScreen(flowDeps, { keepAmount: true });
      showScreen(shadow, to);
      return;
    }

    const recentMain = target.closest('[data-recent-main]') as HTMLElement | null;
    if (recentMain) {
      handleRecentMain(flowDeps, parseInt(recentMain.dataset.agentId!, 10), recentMain.dataset.intent!);
      return;
    }

    const recentContact = target.closest('[data-recent-contact]') as HTMLElement | null;
    if (recentContact) {
      handleRecentContact(flowDeps, parseInt(recentContact.dataset.agentId!, 10));
      return;
    }
  });

  // --- Language toggle ---
  shadow.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('.lang-btn') as HTMLElement | null;
    if (!btn) return;
    const newLang = btn.dataset.lang as Lang;
    setLang(newLang);
    applyLang(newLang, shadow, container!);
    if (lastApiData) {
      renderPage(lastApiData, shadow);
      renderHomeExtras(flowDeps);
      refreshPicks(flowDeps, false);
      relocalize(flowDeps);
    }
  });

  // --- Init: fetch + poll ---
  fetchAndRender();
  schedulePoll();
}

function applyLang(lang: Lang, shadow: ShadowRoot, host: HTMLElement): void {
  const t = I18N[lang];
  host.setAttribute('lang', lang);

  shadow.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = (el as HTMLElement).dataset.i18n as keyof typeof t;
    if (t[key] !== undefined) el.textContent = t[key];
  });

  shadow.querySelectorAll('.lang-btn').forEach((btn) => {
    const btnEl = btn as HTMLElement;
    btnEl.classList.toggle('active', btnEl.dataset.lang === lang);
    btnEl.setAttribute('aria-pressed', String(btnEl.dataset.lang === lang));
  });
}

function buildShellHTML(lang: Lang): string {
  const t = I18N[lang];
  return `
    <div class="modal-backdrop" id="offlineWarnModal">
      <div class="modal-warn" role="dialog" aria-modal="true" aria-labelledby="warnTitle">
        <span class="warn">${icon('warn', 34)}</span>
        <h3 id="warnTitle" data-i18n="warn_title">${t.warn_title}</h3>
        <p data-i18n="warn_desc">${t.warn_desc}</p>
        <button type="button" class="go" id="confirmDepositBtn"><span data-i18n="continue">${t.continue}</span>${icon('send', 20)}</button>
        <button type="button" class="no" id="cancelWarnBtn" data-i18n="cancel">${t.cancel}</button>
      </div>
    </div>

    <div class="agents-wrapper">
      <!-- ============ HOME ============ -->
      <div class="screen active" id="screenHome">
        ${topHtml({
          body: `<p class="say" data-i18n="intent_question">${t.intent_question}</p>`,
        })}
        <div class="in">
          <button type="button" class="act dep" data-intent-choice="deposit">
            <b data-i18n="intent_deposit">${t.intent_deposit}</b>
            <span data-i18n="intent_deposit_desc">${t.intent_deposit_desc}</span>
            ${icon('down', 44)}
          </button>
          <button type="button" class="act wd" data-intent-choice="withdraw">
            <b data-i18n="intent_withdraw">${t.intent_withdraw}</b>
            <span data-i18n="intent_withdraw_desc">${t.intent_withdraw_desc}</span>
            ${icon('up', 34)}
          </button>
          <div id="howtoWrap"></div>
          <!-- player notice board (admin-managed) -->
          <div id="noticeWrap" data-player-notices></div>
          <div class="stack" id="recentsWrap" style="display:none">
            <h2><span data-i18n="recents_title">${t.recents_title}</span><small data-i18n="recents_only_you">${t.recents_only_you}</small></h2>
            <div class="agent-grid" id="recentsGrid"></div>
          </div>
        </div>
      </div>

      <!-- ============ DEPOSIT: amount, then the agent list ============ -->
      <div class="screen" id="screenDepAsk"></div>

      <div class="screen" id="screenDeposit">
        <div id="depTop"></div>
        <div class="in">
          <div id="noticeWrapDep" data-player-notices></div>
          <h2 id="liveHeading"></h2>
          <div class="agent-grid" id="liveGrid">${loadingHtml(t.loading)}</div>
          <div class="stack" id="offlineWrap" style="display:none">
            <h2 data-i18n="recently_online">${t.recently_online}</h2>
            <div class="agent-grid" id="offlineGrid"></div>
          </div>
        </div>
      </div>

      <!-- ============ WITHDRAWAL: amount, then who can pay it ============ -->
      <div class="screen" id="screenAmount"></div>
      <div class="screen" id="screenResults"></div>
    </div>
  `;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
