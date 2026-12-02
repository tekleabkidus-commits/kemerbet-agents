import { useEffect, useState } from 'react';
import { EMPTY } from '../format';

interface Props {
  isLive: boolean;
  available: number[];
  recommended: number | null;
  onSelectDuration: (minutes: number) => void;
  onGoOffline: () => void;
  isProcessing: boolean;
}

const DURATIONS = [15, 30, 45, 60, 120];

function cutoffHint(available: number[]): string {
  if (available.includes(120)) return 'Up to 120 min until 10:59 PM EAT';
  if (available.length === 0) return 'No durations available right now';
  const max = Math.max(...available);
  return `Up to ${max} min until 6:59 AM EAT`;
}

function initialSelection(available: number[], recommended: number | null): number | null {
  if (recommended !== null && available.includes(recommended)) return recommended;
  if (available.length === 0) return null;
  return Math.max(...available);
}

export default function SessionControls({
  isLive,
  available,
  recommended,
  onSelectDuration,
  onGoOffline,
  isProcessing,
}: Props) {
  const [selected, setSelected] = useState<number | null>(() =>
    initialSelection(available, recommended),
  );

  useEffect(() => {
    setSelected((current) => {
      if (current !== null && available.includes(current)) return current;
      return initialSelection(available, recommended);
    });
  }, [available, recommended]);

  const canSubmit = selected !== null && available.includes(selected) && !isProcessing;

  return (
    <section className="o2-card" aria-label={isLive ? 'Extend session' : 'Go online'}>
      <div className="o2-ch">
        <h3>{isLive ? 'Extend session' : 'Go online'}</h3>
        <span>{cutoffHint(available)}</span>
      </div>

      <div className="o2-seg" role="group" aria-label="Session length">
        {DURATIONS.map((value) => {
          const isAvailable = available.includes(value);
          const isSelected = value === selected;
          return (
            <button
              key={value}
              type="button"
              className={isSelected ? 'sel' : undefined}
              aria-pressed={isSelected}
              aria-label={`${value} minutes`}
              disabled={!isAvailable || isProcessing}
              onClick={() => setSelected(value)}
            >
              {value}
              <small>MIN</small>
            </button>
          );
        })}
      </div>

      <p className="o2-note">
        {isLive ? (
          <>
            Tap a length, then extend. This <b>resets</b> the timer to the length you pick — it
            isn&apos;t added to the time left.
          </>
        ) : (
          <>Choose how long you&apos;ll be live. You can extend any time while online.</>
        )}
      </p>

      <div className={isLive ? 'o2-actions' : 'o2-actions single'}>
        <button
          type="button"
          className={isLive ? 'o2-btn pri' : 'o2-btn go'}
          disabled={!canSubmit}
          onClick={() => selected !== null && onSelectDuration(selected)}
        >
          {isLive ? (
            <>
              <span aria-hidden="true">⟳</span>
              Reset to {selected ?? EMPTY} min
            </>
          ) : (
            <>
              <span aria-hidden="true">⏻</span>
              Go online for {selected ?? EMPTY} min
            </>
          )}
        </button>
        {isLive && (
          <button type="button" className="o2-btn dan" disabled={isProcessing} onClick={onGoOffline}>
            Go offline
          </button>
        )}
      </div>
    </section>
  );
}
