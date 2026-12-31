import { isRandomList } from './draw';
import { getDepositMessage } from './flow';
import { I18N, getLang } from './i18n';
import { renderCard, renderEmpty } from './card';
import type { PublicAgentsResponse } from './types';

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function renderPage(data: PublicAgentsResponse, shadow: ShadowRoot): void {
  const lang = getLang();
  const t = I18N[lang];

  const liveAgents = data.agents.filter((a) => a.status === 'live');
  const offlineAgents = data.agents
    .filter((a) => a.status === 'recently_offline')
    .sort((a, b) => {
      // Most recent first (defensive sort — API already sorts)
      const aTime = a.last_seen_at ? new Date(a.last_seen_at).getTime() : 0;
      const bTime = b.last_seen_at ? new Date(b.last_seen_at).getTime() : 0;
      return bTime - aTime;
    });

  // Pinned agents keep their API order (pinned first); shuffle only applies
  // to the unpinned remainder so pins always stay at the top.
  const pinnedLive = liveAgents.filter((a) => a.is_pinned);
  const unpinnedLive = liveAgents.filter((a) => !a.is_pinned);
  const displayLive = [
    ...pinnedLive,
    ...(data.settings.shuffle_live_agents && !data.settings.server_ranked_agents ? shuffleArray(unpinnedLive) : unpinnedLive),
  ];
  const composed = getDepositMessage(data);
  const prefillMsg = composed
    || data.settings?.chat_prefilled_message
    || 'Hi Kemerbet agent, I want to deposit';

  const anyOnline = data.settings.pair_mode_enabled ? !!data.agents_available : liveAgents.length > 0;
  const liveHeading = shadow.getElementById('liveHeading');
  if (liveHeading) {
    liveHeading.textContent = !anyOnline
      ? ''
      : data.settings.pair_mode_enabled
        ? t.agents_online_plain
        : `${liveAgents.length} ${t.agents_online}`;
  }

  const offlineWrap = shadow.getElementById('offlineWrap');
  // PAIR RULE: the player's own agents are fetched and painted by flow.ts
  // (renderDepositPicks). The full list never reaches the browser, so here we
  // only show a count-free heading and leave the agent grid alone.
  if (data.settings.pair_mode_enabled) {
    if (offlineWrap) offlineWrap.style.display = 'none';
    return;
  }

  // RANDOM LIST: drawn when the player opens it, painted by flow.ts. The short
  // list in this data is only a fallback.
  if (isRandomList(data)) {
    if (offlineWrap) offlineWrap.style.display = 'none';
    return;
  }

  const liveGrid = shadow.getElementById('liveGrid');
  if (liveGrid) {
    liveGrid.innerHTML = liveAgents.length === 0
      ? renderEmpty(t.no_agents_title, offlineAgents.length > 0 ? t.no_agents_desc : t.pair_none_desc)
      : displayLive.map((a) => renderCard(a, prefillMsg, lang)).join('');
  }

  const offlineGrid = shadow.getElementById('offlineGrid');
  if (offlineWrap && offlineGrid) {
    offlineWrap.style.display = offlineAgents.length > 0 ? '' : 'none';
    offlineGrid.innerHTML = offlineAgents.map((a) => renderCard(a, prefillMsg, lang)).join('');
  }
}
