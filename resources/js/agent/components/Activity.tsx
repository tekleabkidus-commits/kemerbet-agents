import type { ActivityEvent } from '../types';
import { formatEatClock, isSameEatDay } from '../format';

interface Props {
  events: ActivityEvent[];
}

const DOT: Record<string, string> = {
  went_online: 'on',
  extended: 'ex',
  went_offline: 'of',
  session_expired: 'of',
};

export default function Activity({ events }: Props) {
  const today = events.filter((event) => isSameEatDay(event.created_at));
  const shown = today.length > 0 ? today : events;
  const label = today.length > 0 ? 'today' : events.length > 0 ? 'latest' : 'today';

  return (
    <section className="o2-card" aria-label="Recent activity">
      <div className="o2-ch">
        <h3>Recent activity</h3>
        <span>{label}</span>
      </div>
      {shown.length === 0 ? (
        <p className="o2-empty">No activity yet</p>
      ) : (
        <ul className="o2-act">
          {shown.map((event, index) => (
            <li key={`${event.event_type}-${event.created_at}-${index}`}>
              <i className={`dt ${DOT[event.event_type] ?? 'of'}`} aria-hidden="true" />
              <span>{event.description || event.event_type}</span>
              <time dateTime={event.created_at}>{formatEatClock(event.created_at, false)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
