import { useState, useEffect, useRef } from 'react';

interface CountdownResult {
  hours: number;
  minutes: number;
  seconds: number;
  /** Remaining time as a percentage of the current session length. 0 when the length is unknown. */
  progressPercent: number;
}

const ZERO: CountdownResult = { hours: 0, minutes: 0, seconds: 0, progressPercent: 0 };

export function computeCountdown(
  liveUntil: string | null,
  totalDurationMinutes: number | null,
  nowMs = Date.now(),
): CountdownResult {
  if (!liveUntil) return ZERO;

  const endMs = new Date(liveUntil).getTime();
  if (Number.isNaN(endMs)) return ZERO;

  const remainingMs = endMs - nowMs;
  if (remainingMs <= 0) return ZERO;

  const totalSeconds = Math.floor(remainingMs / 1000);
  const totalMs =
    totalDurationMinutes && totalDurationMinutes > 0 ? totalDurationMinutes * 60_000 : null;

  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    progressPercent: totalMs ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0,
  };
}

export default function useCountdown(
  liveUntil: string | null,
  totalDurationMinutes: number | null,
  onExpired: () => void,
): CountdownResult {
  const [result, setResult] = useState<CountdownResult>(() =>
    computeCountdown(liveUntil, totalDurationMinutes),
  );
  const onExpiredRef = useRef(onExpired);
  onExpiredRef.current = onExpired;

  useEffect(() => {
    if (!liveUntil || Number.isNaN(new Date(liveUntil).getTime())) {
      setResult(ZERO);
      return;
    }

    function tick() {
      const next = computeCountdown(liveUntil, totalDurationMinutes);
      const endMs = new Date(liveUntil as string).getTime();

      if (endMs - Date.now() <= 0) {
        setResult(ZERO);
        onExpiredRef.current();
        return false;
      }

      setResult(next);
      return true;
    }

    if (!tick()) return;

    const id = setInterval(() => {
      if (!tick()) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
  }, [liveUntil, totalDurationMinutes]);

  return result;
}
