import { useCallback, useEffect, useState, type ReactNode } from 'react';
import api from '@/api';

/**
 * Loads several report endpoints together. `placeholder` is the loading or
 * error box to show until `data` is ready.
 */
export function useReport<T extends unknown[]>(urls: string[]): { data: T | null; placeholder: ReactNode } {
    const [data, setData] = useState<T | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const key = urls.join('|');

    useEffect(() => {
        let cancelled = false;
        setData(null);
        setFailed(false);
        Promise.all(key.split('|').map((url) => api.get(url)))
            .then((res) => { if (!cancelled) setData(res.map((r) => r.data.data) as T); })
            .catch(() => { if (!cancelled) setFailed(true); });
        return () => { cancelled = true; };
    }, [key, attempt]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);

    const placeholder = failed ? (
        <div className="dash-error" role="alert">
            <span>Could not load this report.</span>
            <button className="btn btn-sm btn-secondary" onClick={retry}>Retry</button>
        </div>
    ) : <div className="dash-loading">Loading…</div>;

    return { data, placeholder };
}
