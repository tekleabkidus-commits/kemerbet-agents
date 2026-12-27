import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AgentCell from '@/components/AgentCell';
import Meter from '@/components/Meter';
import type { AgentWork } from '@/pages/HomePage';
import { formatMinutes } from '@/format';
import { useRangeQuery } from './DateRange';
import { useReport } from './useReport';

interface Row extends AgentWork {
    /** Share of the days in the range the agent was online, 0 to 1. */
    uptime_days: number;
}

type SortKey = 'minutes_live' | 'uptime_days' | 'deposit_clicks' | 'clicks_per_hour_online';

const COLUMNS: Array<{ key: SortKey; label: string; wide?: boolean }> = [
    { key: 'minutes_live', label: 'Online time' },
    { key: 'uptime_days', label: 'Days online', wide: true },
    { key: 'deposit_clicks', label: 'Clicks' },
    { key: 'clicks_per_hour_online', label: 'Per hour' },
];

export default function AgentsTab() {
    const query = useRangeQuery();
    const navigate = useNavigate();
    const [sort, setSort] = useState<SortKey>('minutes_live');
    const { data, placeholder } = useReport<[{ agents: Row[] }]>([`/api/admin/stats/agent-performance?${query}`]);

    if (!data) return <>{placeholder}</>;

    const rows = [...data[0].agents].sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1) || a.display_number - b.display_number);
    const maxRate = Math.max(0, ...rows.map((r) => r.clicks_per_hour_online ?? 0));

    return (
        <section className="panel">
            <div className="panel-head">
                <h2 className="panel-title">{sort === 'minutes_live' ? 'Who stayed online most' : 'Agent ranking'}</h2>
                <span className="muted">Tap a column to sort by it</span>
            </div>
            {rows.length === 0 ? (
                <div className="empty-state"><h3>No agents yet</h3></div>
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th className="hide-phone" aria-label="Place" />
                                <th>Agent</th>
                                {COLUMNS.map((c) => (
                                    <th key={c.key} className={c.wide ? 'num hide-phone' : 'num'} aria-sort={sort === c.key ? 'descending' : undefined}>
                                        <button type="button" className={sort === c.key ? 'is-sorted' : ''} onClick={() => setSort(c.key)}>
                                            {c.label}{sort === c.key ? ' ↓' : ''}
                                        </button>
                                    </th>
                                ))}
                                <th className="hide-phone" />
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r, i) => (
                                <tr key={r.agent_id}>
                                    <td className="hide-phone"><strong>{i + 1}</strong></td>
                                    <td><AgentCell number={r.display_number} username={r.telegram_username} /></td>
                                    <td className="num">{formatMinutes(r.minutes_live)}</td>
                                    <td className="num hide-phone">{Math.round(r.uptime_days * 100)}%</td>
                                    <td className="num">{r.deposit_clicks.toLocaleString()}</td>
                                    <td><Meter value={r.clicks_per_hour_online} max={maxRate} /></td>
                                    <td className="num hide-phone">
                                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/admin/reports?tab=activity&agent_id=${r.agent_id}`)}>
                                            Activity
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
