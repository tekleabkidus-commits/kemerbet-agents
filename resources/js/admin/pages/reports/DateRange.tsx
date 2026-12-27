import { useSearchParams } from 'react-router-dom';
import { addisDate } from '@/format';

/** Query string for the chosen dates, e.g. "range=7d". */
export function useRangeQuery(): string {
    const [params] = useSearchParams();
    const range = params.get('range') ?? '7d';
    const from = params.get('from');
    const to = params.get('to');
    if (range === 'custom') {
        return from && to && from <= to ? `range=custom&from=${from}&to=${to}` : 'range=7d';
    }
    return `range=${range}`;
}

export default function DateRange() {
    const [params, setParams] = useSearchParams();
    const range = params.get('range') ?? '7d';

    function set(values: Record<string, string>) {
        const next = new URLSearchParams(params);
        Object.entries(values).forEach(([key, value]) => next.set(key, value));
        setParams(next, { replace: true });
    }

    function choose(value: string) {
        if (value === 'custom') {
            set({ range: value, from: addisDate(6), to: addisDate() });
            return;
        }
        const next = new URLSearchParams(params);
        next.set('range', value);
        next.delete('from');
        next.delete('to');
        setParams(next, { replace: true });
    }

    return (
        <div className="filter-row">
            <select className="filter-select" aria-label="Dates" value={range} onChange={(e) => choose(e.target.value)}>
                <option value="today">Today</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="custom">Choose dates</option>
            </select>
            {range === 'custom' && (
                <>
                    <input type="date" className="date-input" aria-label="From" max={params.get('to') ?? undefined}
                        value={params.get('from') ?? ''} onChange={(e) => set({ from: e.target.value })} />
                    <input type="date" className="date-input" aria-label="To" min={params.get('from') ?? undefined}
                        value={params.get('to') ?? ''} onChange={(e) => set({ to: e.target.value })} />
                </>
            )}
        </div>
    );
}
