import { useEffect, useRef, useState } from 'react';
import type { NoticeItem } from '../types';
import { hasNoticeHtml, sanitizeNoticeHtml } from '../noticeHtml';

const SEEN_KEY = 'kemerbet_notice_seen_versions';
const NEVER_KEY = 'kemerbet_notice_never';

export function noticeVersionKey(notice: NoticeItem): string {
  return `${notice.id}:${notice.updated_at ?? notice.created_at}`;
}

function readKeys(storageKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []);
  } catch {
    return new Set();
  }
}

function writeKeys(storageKey: string, keys: Set<string>): void {
  localStorage.setItem(storageKey, JSON.stringify([...keys]));
}

export function isNoticeDismissed(notice: NoticeItem): boolean {
  if (readKeys(NEVER_KEY).has(String(notice.id))) return true;
  return readKeys(SEEN_KEY).has(noticeVersionKey(notice));
}

function httpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return trimmed;
  } catch {
    return null;
  }
  return null;
}

function NoticeBody({ body }: { body: string }) {
  if (!hasNoticeHtml(body)) {
    return <p className="nb-rich">{body}</p>;
  }
  return <div className="nb-rich" dangerouslySetInnerHTML={{ __html: sanitizeNoticeHtml(body) }} />;
}

function acknowledge(notices: NoticeItem[], neverChecked: Record<number, boolean>): void {
  const seen = readKeys(SEEN_KEY);
  const never = readKeys(NEVER_KEY);
  notices.forEach((notice) => {
    if (notice.popup_dont_show_again && neverChecked[notice.id]) {
      never.add(String(notice.id));
    } else {
      seen.add(noticeVersionKey(notice));
    }
  });
  writeKeys(SEEN_KEY, seen);
  writeKeys(NEVER_KEY, never);
}

export default function AgentNoticePopup({
  notices,
  openSignal = 0,
}: {
  notices: NoticeItem[];
  /** Increment to reopen from the top-bar bell, even after dismissal. */
  openSignal?: number;
}) {
  const [open, setOpen] = useState(false);
  const [manual, setManual] = useState(false);
  const [index, setIndex] = useState(0);
  const [neverChecked, setNeverChecked] = useState<Record<number, boolean>>({});
  const signalRef = useRef(openSignal);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<() => void>(() => {});

  const pendingKey = notices
    .filter((notice) => !isNoticeDismissed(notice))
    .map(noticeVersionKey)
    .join('|');

  useEffect(() => {
    if (pendingKey === '') return;
    setManual(false);
    setIndex(0);
    setNeverChecked({});
    setOpen(true);
  }, [pendingKey]);

  useEffect(() => {
    if (openSignal === signalRef.current) return;
    signalRef.current = openSignal;
    if (notices.length === 0) return;
    setManual(true);
    setIndex(0);
    setNeverChecked({});
    setOpen(true);
  }, [openSignal, notices.length]);

  const shown = (manual ? notices : notices.filter((notice) => !isNoticeDismissed(notice)));
  const current = shown[Math.min(index, Math.max(shown.length - 1, 0))];
  const visible = open && Boolean(current);

  useEffect(() => {
    // A refresh can remove the last pending popup while dismissed notices remain.
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [visible]);

  function close() {
    acknowledge(shown, neverChecked);
    setOpen(false);
  }
  closeRef.current = close;

  if (!open || !current) return null;

  const width = current.popup_min_width ?? 480;
  const height = current.popup_min_height ?? 600;
  const radius = current.popup_border_radius ?? 0;
  const overlay = current.popup_overlay !== false;
  const actionLabel = current.button_label?.trim();
  const actionHref = httpUrl(current.button_url);
  const showAction = Boolean(actionLabel && actionHref);

  return (
    <div
      className={overlay ? 'nb-backdrop' : 'nb-backdrop is-clear'}
      onClick={close}
    >
      <div
        ref={(element) => {
          dialogRef.current = element;
          if (!element) return;
          element.style.setProperty('--nb-w', `${width}px`);
          element.style.setProperty('--nb-h', `${height}px`);
          element.style.setProperty('--nb-r', `${radius}px`);
        }}
        className="nb-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nb-popup-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="nb-popup-bar">
          <span className="nb-popup-kicker">
            {current.priority === 'urgent' ? '📣 Urgent' : '📌 Notice'}
          </span>
          {shown.length > 1 && (
            <span className="nb-popup-count">{index + 1} of {shown.length}</span>
          )}
          <button type="button" className="nb-popup-x" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>

        <div className="nb-popup-body">
          {current.title ? <h3 id="nb-popup-title">{current.title}</h3> : <h3 id="nb-popup-title">Notice</h3>}
          <NoticeBody body={current.body} />
          {showAction && (
            <a className="nb-btn" href={actionHref!} target="_blank" rel="noopener noreferrer">
              {actionLabel} →
            </a>
          )}
        </div>

        {shown.length > 1 && (
          <div className="nb-pager">
            <button type="button" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
              Prev
            </button>
            <div className="nb-dots">
              {shown.map((notice, dot) => (
                <button
                  key={notice.id}
                  type="button"
                  className={dot === index ? 'on' : ''}
                  aria-label={`Notice ${dot + 1}`}
                  onClick={() => setIndex(dot)}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIndex((value) => Math.min(shown.length - 1, value + 1))}
              disabled={index >= shown.length - 1}
            >
              Next
            </button>
          </div>
        )}

        <div className="nb-popup-foot">
          {current.popup_dont_show_again && (
            <label className="nb-never">
              <input
                type="checkbox"
                checked={Boolean(neverChecked[current.id])}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setNeverChecked((prev) => ({ ...prev, [current.id]: checked }));
                }}
              />
              Don&apos;t show again
            </label>
          )}
          <button type="button" className="nb-ok" onClick={close}>
            OK, got it
          </button>
        </div>
      </div>
    </div>
  );
}
