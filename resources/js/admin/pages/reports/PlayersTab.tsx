import Stat from '@/components/Stat';
import { formatShortDate, pad } from '@/format';
import { BarList, Columns, WeekGrid } from './charts';
import { useRangeQuery } from './DateRange';
import { useReport } from './useReport';

interface FunnelMetrics {
    total_visits: number;
    unique_visitors: number;
    deposit_clicks: number;
    unique_clickers: number;
}

type Data = [
    { current: FunnelMetrics; previous: FunnelMetrics },
    Array<{ date: string; total_visits: number; deposit_clicks: number }>,
    {
        live_matrix: Array<{ day: number; hour: number; avg_agents_live: number }>;
        clicks_matrix: Array<{ day: number; hour: number; count: number }>;
        gap_hours: Array<{ date: string; hour: number }>;
    },
    {
        referrers: Array<{ source: string; count: number }>;
        devices: { mobile: number; desktop: number; other: number };
        new_vs_returning: { new: number; returning: number };
    },
    { offline_click_attempts: number },
];

/** Joins hours in a row: 0,1,2,22,23 becomes "00:00 to 03:00, 22:00 to 24:00". */
export function gapRanges(gaps: Array<{ date: string; hour: number }>): Array<{ date: string; text: string }> {
    const days = new Map<string, number[]>();
    gaps.forEach((g) => days.set(g.date, [...(days.get(g.date) ?? []), g.hour]));
    return [...days].sort(([a], [b]) => b.localeCompare(a)).map(([date, hours]) => {
        const ranges: Array<[number, number]> = [];
        hours.sort((a, b) => a - b).forEach((h) => {
            const last = ranges[ranges.length - 1];
            if (last && last[1] === h) last[1] = h + 1;
            else ranges.push([h, h + 1]);
        });
        return { date, text: ranges.map(([from, to]) => `${pad(from)}:00 to ${pad(to)}:00`).join(', ') };
    });
}

/** Newest days shown; longer ranges say how many more there are. */
const MAX_GAP_DAYS = 21;

function share(part: number, whole: number): string {
    return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%';
}

export default function PlayersTab() {
    const query = useRangeQuery();
    const { data, placeholder } = useReport<Data>(
        ['funnel', 'timeline', 'coverage', 'traffic', 'clicks-insights'].map((name) => `/api/admin/stats/${name}?${query}`),
    );

    if (!data) return <>{placeholder}</>;

    const [{ current, previous }, timeline, coverage, traffic, insights] = data;
    const gaps = coverage.gap_hours;
    const gapDays = gapRanges(gaps);

    return (
        <>
            <div className="stats">
                <Stat label="Visitors" value={current.unique_visitors.toLocaleString()} note={`${previous.unique_visitors.toLocaleString()} the period before`} />
                <Stat label="Deposit clicks" value={current.deposit_clicks.toLocaleString()} note={`${previous.deposit_clicks.toLocaleString()} the period before`} />
                <Stat label="Visitors who clicked" value={share(current.unique_clickers, current.unique_visitors)} note={`${current.unique_clickers.toLocaleString()} players`} />
                <Stat label="Clicks on offline agents" value={insights.offline_click_attempts.toLocaleString()} note="agent was not online" />
            </div>

            <div className="half">
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">Visits per day</h2></div>
                    <div className="panel-body"><Columns unit="visits" data={timeline.map((d) => ({ label: formatShortDate(d.date), value: d.total_visits }))} /></div>
                </section>
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">Deposit clicks per day</h2></div>
                    <div className="panel-body"><Columns unit="clicks" data={timeline.map((d) => ({ label: formatShortDate(d.date), value: d.deposit_clicks }))} /></div>
                </section>
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">When players click</h2><span className="muted">Brighter means more</span></div>
                    <div className="panel-body"><WeekGrid unit="clicks" cells={coverage.clicks_matrix.map((c) => ({ ...c, value: c.count }))} /></div>
                </section>
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">When agents are online</h2><span className="muted">Brighter means more</span></div>
                    <div className="panel-body"><WeekGrid unit="agents" cells={coverage.live_matrix.map((c) => ({ ...c, value: c.avg_agents_live }))} /></div>
                </section>
            </div>

            <section className="panel">
                <div className="panel-head">
                    <h2 className="panel-title">Hours with no agent online</h2>
                    <span className="muted">{gaps.length.toLocaleString()} {gaps.length === 1 ? 'hour' : 'hours'}</span>
                </div>
                <div className="panel-body">
                    {gaps.length === 0 ? 'None. There was always an agent online.' : (
                        <>
                            <dl className="gaps">
                                {gapDays.slice(0, MAX_GAP_DAYS).map((g) => (
                                    <div key={g.date}><dt>{formatShortDate(g.date)}</dt><dd>{g.text}</dd></div>
                                ))}
                            </dl>
                            {gapDays.length > MAX_GAP_DAYS && (
                                <p className="form-help">and {gapDays.length - MAX_GAP_DAYS} earlier days</p>
                            )}
                        </>
                    )}
                </div>
            </section>

            <div className="half">
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">Where visitors come from</h2><span className="muted">visits</span></div>
                    <div className="panel-body"><BarList empty="No visits in these dates" rows={traffic.referrers.map((r) => ({ name: r.source, count: r.count }))} /></div>
                </section>
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">Phone or computer</h2><span className="muted">visits</span></div>
                    <div className="panel-body">
                        <BarList empty="No visits in these dates" rows={[
                            { name: 'Phone', count: traffic.devices.mobile },
                            { name: 'Computer', count: traffic.devices.desktop },
                            { name: 'Other', count: traffic.devices.other },
                        ]} />
                    </div>
                </section>
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">New or returning</h2><span className="muted">visitors</span></div>
                    <div className="panel-body">
                        <BarList empty="No visitors in these dates" rows={[
                            { name: 'New', count: traffic.new_vs_returning.new },
                            { name: 'Returning', count: traffic.new_vs_returning.returning },
                        ]} />
                    </div>
                </section>
            </div>
        </>
    );
}
