import { useEffect, useState } from 'react';

interface Props {
  displayNumber: number;
  isLive: boolean;
  showBellAlert?: boolean;
  onBellClick?: () => void;
  noticeCount?: number;
  onNoticesClick?: () => void;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function addisTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Addis_Ababa',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

export default function TopBar({
  displayNumber,
  isLive,
  showBellAlert = false,
  onBellClick,
  noticeCount = 0,
  onNoticesClick,
}: Props) {
  const [clock, setClock] = useState(addisTime());
  const number = pad(displayNumber);

  useEffect(() => {
    const id = setInterval(() => setClock(addisTime()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="o2-head" data-live={isLive ? 'yes' : 'no'}>
      <div className="o2-who">
        <div className="o2-av" aria-hidden="true">
          {number}
        </div>
        <div>
          <small>Welcome back</small>
          <b>Agent #{number}</b>
        </div>
      </div>
      <div className="o2-right">
        {clock && <span>EAT {clock}</span>}
        {noticeCount > 0 && onNoticesClick && (
          <button
            type="button"
            className="ag-bell ag-notice-bell"
            aria-label={`Notices, ${noticeCount}`}
            onClick={onNoticesClick}
          >
            {'\uD83D\uDCE3'}
            <span className="ag-notice-count">{noticeCount}</span>
          </button>
        )}
        {onBellClick && (
          <button
            type="button"
            className={`ag-bell${showBellAlert ? ' alert' : ''}`}
            aria-label="Notifications"
            onClick={onBellClick}
          >
            {'\uD83D\uDD14'}
          </button>
        )}
      </div>
    </header>
  );
}
