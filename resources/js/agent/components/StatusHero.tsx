import type { AgentState } from '../types';
import useCountdown from '../useCountdown';
import { EMPTY, formatDurationPhrase, formatEatClock, sessionStartIso } from '../format';

interface Props {
  state: AgentState;
  onTimerExpired: () => void;
}

function lastEndedAt(state: AgentState): string | null {
  const event = state.recent_activity.find(
    (item) => item.event_type === 'went_offline' || item.event_type === 'session_expired',
  );
  return event?.created_at ?? null;
}

export default function StatusHero({ state, onTimerExpired }: Props) {
  const isLive = state.status.is_live;
  const duration = state.status.total_duration_minutes;
  const phrase = formatDurationPhrase(duration);

  const { hours, minutes, seconds, progressPercent } = useCountdown(
    isLive ? state.status.live_until : null,
    isLive ? duration : null,
    onTimerExpired,
  );

  const countText = `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const showBar = isLive && !!state.status.live_until && phrase !== null;
  const pct = Math.round(progressPercent);
  const startIso =
    showBar && state.status.live_until && duration
      ? sessionStartIso(state.status.live_until, duration)
      : null;
  const endsLabel = state.status.live_until ? formatEatClock(state.status.live_until, true) : EMPTY;
  const lastLive = lastEndedAt(state);
  const lastLiveLabel = lastLive ? formatEatClock(lastLive, true) : EMPTY;

  return (
    <section className={isLive ? 'o2-hero' : 'o2-hero off'} aria-label="Your status">
      <div className="r1">
        <span className={isLive ? 'o2-live' : 'o2-live off'}>
          <i aria-hidden="true" />
          {isLive ? 'VISIBLE TO PLAYERS' : 'YOU ARE OFFLINE'}
        </span>
        <span className="o2-ends">
          {isLive ? 'ends ' : 'last live '}
          <b>{isLive ? endsLabel : lastLiveLabel}</b>
        </span>
      </div>

      {isLive ? (
        <div className="o2-time">{countText}</div>
      ) : (
        <div className="o2-time off">Offline</div>
      )}

      <div className="o2-tl">
        {isLive
          ? phrase
            ? `time remaining of your ${phrase} session`
            : 'time remaining'
          : "Players can't see you. Pick a duration to come back."}
      </div>

      {showBar && (
        <>
          <div
            className="o2-bar"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Session time remaining"
          >
            <span className="o2-bar-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="o2-barl">
            <span>{startIso ? `Started ${formatEatClock(startIso, true)}` : `Started ${EMPTY}`}</span>
            <span>{pct}% left</span>
          </div>
        </>
      )}
    </section>
  );
}
