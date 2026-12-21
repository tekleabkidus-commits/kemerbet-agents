import { useEffect, useId, useRef, useState } from 'react';
import type { NoticeItem } from '../types';
import { hasNoticeHtml, sanitizeNoticeHtml } from '../noticeHtml';

const SWIPE_THRESHOLD_PX = 40;
const EXCERPT_LENGTH = 180;

function actionUrl(value: string | null | undefined): string | null {
  const url = value?.trim();
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function BoardBody({ body }: { body: string }) {
  const [expanded, setExpanded] = useState(false);
  const bodyId = useId();
  const rich = hasNoticeHtml(body);
  const html = rich ? sanitizeNoticeHtml(body) : '';
  const plain = rich
    ? new DOMParser().parseFromString(html.replace(/<\/(?:p|li)>|<br\s*\/?>/gi, ' '), 'text/html').body.textContent ?? ''
    : body;
  const compact = plain.replace(/\s+/g, ' ').trim();
  const long = compact.length > EXCERPT_LENGTH || (body.match(/\n|<\/(?:p|li)>/gi)?.length ?? 0) > 4;
  const excerpt = compact.length > EXCERPT_LENGTH
    ? compact.slice(0, EXCERPT_LENGTH).replace(/\s+\S*$/, '') + '…'
    : compact;

  return (
    <>
      <div id={bodyId} className="notif-desc notice-board-body">
        {long && !expanded ? (
          <p className="notice-board-excerpt">{excerpt}</p>
        ) : rich ? (
          <div className="nb-rich" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <p className="notice-board-plain">{body}</p>
        )}
      </div>
      {long && (
        <button
          type="button"
          className="notice-board-more"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </>
  );
}

export default function NoticeBoard({ notices }: { notices: NoticeItem[] }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const count = notices.length;
  const safeIndex = index >= count ? 0 : index;
  const current = notices[safeIndex];

  // Clamp when the polled list shrinks. Notices move only on interaction.
  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  if (!current) return null;

  const goTo = (i: number) => {
    setIndex(((i % count) + count) % count);
  };
  const href = actionUrl(current.button_url);
  const label = current.button_label?.trim();

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    goTo(delta < 0 ? safeIndex + 1 : safeIndex - 1);
  };

  return (
    <section
      className="notif-banner notice-board"
      aria-label="Agent notice board"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {count > 1 && (
        <button type="button" className="notice-nav" aria-label="Previous notice" onClick={() => goTo(safeIndex - 1)}>
          ‹
        </button>
      )}
      <div className="notice-viewport">
        <div className="notice-track" aria-live="polite">
          <div
            key={current.id}
            className={current.priority === 'urgent' ? 'notice-slide urgent' : 'notice-slide'}
          >
            <div className="notif-icon" aria-hidden="true">{current.priority === 'urgent' ? '📣' : '📢'}</div>
            <div className="notif-text">
              <div className="notif-title">{current.title || 'Notice board'}</div>
              <BoardBody body={current.body} />
              {label && href && (
                <a className="notice-board-action" href={href} target="_blank" rel="noopener noreferrer">
                  {label} →
                </a>
              )}
            </div>
          </div>
        </div>
        {count > 1 && (
          <div className="notice-dots">
            {notices.map((notice, i) => (
              <button
                key={notice.id}
                type="button"
                className={i === safeIndex ? 'notice-dot active' : 'notice-dot'}
                aria-label={`Notice ${i + 1}`}
                aria-pressed={i === safeIndex}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        )}
      </div>
      {count > 1 && (
        <button type="button" className="notice-nav" aria-label="Next notice" onClick={() => goTo(safeIndex + 1)}>
          ›
        </button>
      )}
    </section>
  );
}
