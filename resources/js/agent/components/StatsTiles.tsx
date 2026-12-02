import type { AgentMetrics } from '../types';
import { EMPTY } from '../format';

interface Props {
  metrics: AgentMetrics;
}

function LiveTime({ minutes }: { minutes: number | null }) {
  if (minutes == null || Number.isNaN(minutes)) return <>{EMPTY}</>;

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours <= 0) {
    return (
      <>
        {remainder}
        <small>m</small>
      </>
    );
  }

  if (remainder === 0) {
    return (
      <>
        {hours}
        <small>h</small>
      </>
    );
  }

  return (
    <>
      {hours}h {remainder}
      <small>m</small>
    </>
  );
}

export default function StatsTiles({ metrics }: Props) {
  const today = metrics.clicks_today;
  const yesterday = metrics.clicks_yesterday;
  const delta = today != null && yesterday != null ? today - yesterday : null;
  const sessions = metrics.sessions_today;
  const sessionLabel =
    sessions == null ? EMPTY : `${sessions} session${sessions === 1 ? '' : 's'}`;

  return (
    <div className="o2-stats">
      <div className="o2-tile g">
        <div className="ti" aria-hidden="true">
          {'\u23F1'}
        </div>
        <label>Online today</label>
        <b>
          <LiveTime minutes={metrics.live_time_today_minutes} />
        </b>
        <em>{sessionLabel}</em>
      </div>
      <div className={delta != null && delta < 0 ? 'o2-tile b' : 'o2-tile'}>
        <div className="ti" aria-hidden="true">
          {'\uD83D\uDC46'}
        </div>
        <label>Taps today</label>
        <b>{today == null ? EMPTY : today}</b>
        {delta != null && yesterday != null && (
          <em className={delta === 0 ? 'm' : undefined}>
            {delta === 0
              ? `0 vs yesterday (${yesterday})`
              : `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} vs yesterday (${yesterday})`}
          </em>
        )}
      </div>
    </div>
  );
}
