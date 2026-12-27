import { esc } from './util';
import { I18N } from './i18n';
import { DOTS, icon } from './ui';
import type { AgentPaymentMethod, Lang, PublicAgent } from './types';

// Agent card markup, shared by the classic list and the pair-rule list.
// Players never see agent numbers: every card is simply "Agent" with a person
// icon in the avatar.

export const FACE = `<span class="face">${icon('person', 25)}</span>`;

/** "TeleBirr · M-Pesa" */
export function bankNames(methods: AgentPaymentMethod[] | undefined): string {
  return (methods ?? []).map((m) => `<span class="bank">${esc(m.display_name)}</span>`).join(' · ');
}

/** White card shown in place of agents. */
export function renderEmpty(title: string, text: string): string {
  return `<div class="none"><h3>${title}</h3><p>${text}</p></div>`;
}

export function formatLastSeen(isoTimestamp: string, lang: Lang): string {
  const t = I18N[lang];
  const secondsAgo = Math.max(0, Math.floor((Date.now() - new Date(isoTimestamp).getTime()) / 1000));

  if (secondsAgo < 60) return `${t.last_seen} ${t.just_now}`;

  const m = Math.floor(secondsAgo / 60);
  if (m < 60) return `${t.last_seen} ${m} ${t.min_ago_suffix}`;

  const h = Math.floor(m / 60);
  const remM = m % 60;
  if (h < 24) {
    if (lang === 'am') {
      return remM > 0
        ? `${t.last_seen} ${h} ${t.hour_unit} ${remM} ደቂቃ ${t.ago}`
        : `${t.last_seen} ${h} ${t.hour_unit} ${t.ago}`;
    }
    return remM > 0
      ? `${t.last_seen} ${h}${t.hour_unit} ${remM}m ${t.ago}`
      : `${t.last_seen} ${h}${t.hour_unit} ${t.ago}`;
  }

  const days = Math.floor(h / 24);
  if (lang === 'am') return `${t.last_seen} ${days} ${t.day_unit} ${t.ago}`;
  return `${t.last_seen} ${days}${t.day_unit} ${t.ago}`;
}

export function renderCard(agent: PublicAgent, prefillMsg: string, lang: Lang): string {
  const t = I18N[lang];
  const isLive = agent.status === 'live';
  const username = esc(agent.telegram_username);
  const depositUrl = `https://telegram.me/${username}?text=${encodeURIComponent(prefillMsg)}`;
  const methodsAttr = esc(JSON.stringify((agent.payment_methods || []).map((m) => m.slug)));
  const attrs = `data-agent-id="${agent.id}" data-tg-user="${username}" data-payment-methods="${methodsAttr}"`;

  const status = isLive
    ? `<small class="true">${DOTS}${t.truly_online}</small>`
    : `<small>${agent.last_seen_at ? formatLastSeen(agent.last_seen_at, lang) : t.recents_offline}</small>`;

  const button = isLive
    ? `<a href="${depositUrl}" class="send" target="_blank" rel="noopener" ${attrs}>${t.deposit}${icon('send', 18)}</a>`
    : `<button type="button" class="send line" ${attrs} data-deposit-url="${esc(depositUrl)}" data-offline="true">${t.deposit}</button>`;

  return `
    <div class="agent-card ${isLive ? 'live' : 'offline'}">
      ${FACE}
      <div><b>${t.agent}</b>${status}<small>${bankNames(agent.payment_methods)}</small></div>
      ${button}
    </div>
  `;
}
