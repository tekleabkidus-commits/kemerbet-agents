import { useState } from 'react';
import type { NoticeItem } from '../types';

function httpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return null;
  }
  return null;
}

function buttonFor(notice: NoticeItem): { label: string; href: string } | null {
  const label = notice.button_label?.trim();
  const href = httpUrl(notice.button_url);
  if (!label || !href) return null;
  return { label, href };
}

function NoticeButton({
  notice,
  variant,
}: {
  notice: NoticeItem;
  variant: 'hero' | 'chip' | 'ghost';
}) {
  const action = buttonFor(notice);
  if (!action) return null;

  let className = 'nb-btn';
  if (variant === 'chip') className = 'nb-chip';
  if (variant === 'ghost') className = 'nb-btn ghost';

  return (
    <a className={className} href={action.href} target="_blank" rel="noopener noreferrer">
      {action.label} →
    </a>
  );
}

function HeroNotice({ notice }: { notice: NoticeItem }) {
  const urgent = notice.priority === 'urgent';

  return (
    <article className="nb-hero">
      <div className="tag">{urgent ? '📣 Urgent' : '📌 Notice'}</div>
      {notice.title ? <h3>{notice.title}</h3> : null}
      <p>{notice.body}</p>
      <NoticeButton notice={notice} variant="hero" />
    </article>
  );
}

function CompactNotice({ notice, expanded }: { notice: NoticeItem; expanded: boolean }) {
  const urgent = notice.priority === 'urgent';

  return (
    <article className="nb-compact">
      <div className="tag">{urgent ? '📣 Urgent' : '📌 Notice'}</div>
      {notice.title ? <h3>{notice.title}</h3> : <h3>{notice.body}</h3>}
      {notice.title && expanded ? <p className="snip">{notice.body}</p> : null}
      <NoticeButton notice={notice} variant={expanded ? 'ghost' : 'chip'} />
    </article>
  );
}

export default function AgentNoticeZone({ notices }: { notices: NoticeItem[] }) {
  const [open, setOpen] = useState(false);

  if (!notices || notices.length === 0) return null;

  // The state payload already puts urgent notices first. The first one is the hero.
  const [hero, ...rest] = notices;
  const expandable = notices.length > 2;
  const expanded = open || !expandable;

  return (
    <section
      className={expanded ? 'nb-board is-open' : 'nb-board'}
      aria-label="Notice board"
    >
      <div className="nb-head">
        <h2>📣 Notice board</h2>
        <span className="nb-badge">{notices.length} new</span>
      </div>

      <HeroNotice notice={hero} />

      {rest.length > 0 && (
        <div className="nb-list">
          {rest.map((notice) => (
            <CompactNotice key={notice.id} notice={notice} expanded={expanded} />
          ))}
        </div>
      )}

      {expandable && (
        <button
          type="button"
          className="nb-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Show less' : `Show all (${notices.length})`}
        </button>
      )}
    </section>
  );
}
