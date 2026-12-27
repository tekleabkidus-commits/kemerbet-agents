import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '@/api';
import AgentCell from '@/components/AgentCell';
import Meter from '@/components/Meter';
import Stat from '@/components/Stat';
import { addisDate, formatMinutes } from '@/format';

interface Agent {
    id: number;
    display_number: number;
    telegram_username: string;
    status: string;
    computed_status: 'live' | 'offline' | 'disabled';
    seconds_remaining: number | null;
}

interface SiteDay {
    unique_visitors: number;
    deposit_clicks: number;
}

export interface AgentWork {
    agent_id: number;
    display_number: number;
    telegram_username: string;
    deposit_clicks: number;
    minutes_live: number;
    clicks_per_hour_online: number | null;
}

interface Withdrawals {
    total_requests: number;
    total_amount: number;
}

interface HomeData {
    agents: Agent[];
    today: SiteDay;
    work: AgentWork[];
    withdrawals: Withdrawals;
}

/** Under one hour online the clicks-per-hour figure is mostly noise. */
const FAIR_MIN_MINUTES = 60;

function listAgents(agents: Array<{ display_number: number }>): string {
    const shown = agents.slice(0, 8).map((a) => a.display_number).join(', ');
    const more = agents.length - 8;
    return `Agent${agents.length === 1 ? '' : 's'} ${shown}${more > 0 ? ` and ${more} more` : ''}`;
}

/** Short list of things the owner may want to act on, from today's numbers. */
export function findAttention(agents: Agent[], work: AgentWork[]): Array<{ title: string; detail: string }> {
    const active = agents.filter((a) => a.status === 'active');
    const live = active.filter((a) => a.computed_status === 'live');
    const items: Array<{ title: string; detail: string }> = [];

    if (active.length > 0 && live.length === 0) {
        items.push({ title: 'No agent is online now', detail: 'Players cannot deposit through an agent.' });
    }

    const compared = work.filter((w) => w.minutes_live >= FAIR_MIN_MINUTES);
    const hours = compared.reduce((sum, w) => sum + w.minutes_live / 60, 0);
    const average = hours > 0 ? compared.reduce((sum, w) => sum + w.deposit_clicks, 0) / hours : 0;

    const busy = compared.filter((w) => average > 0 && (w.clicks_per_hour_online ?? 0) >= average * 2);
    if (busy.length > 0) {
        items.push({ title: 'Much more work than the others', detail: `${listAgents(busy)}: at least twice the average per hour.` });
    }

    const waiting = compared.filter((w) => w.deposit_clicks === 0);
    if (waiting.length > 0) {
        items.push({ title: 'Online, but no work today', detail: `${listAgents(waiting)}: online an hour or more, no clicks.` });
    }

    const worked = new Set(work.filter((w) => w.minutes_live > 0).map((w) => w.agent_id));
    const absent = active.filter((a) => a.computed_status !== 'live' && !worked.has(a.id));
    if (absent.length > 0) {
        items.push({ title: 'Not online today', detail: `${listAgents(absent)}.` });
    }

    return items;
}

export default function HomePage() {
    const navigate = useNavigate();
    const [data, setData] = useState<HomeData | null>(null);
    const [yesterday, setYesterday] = useState<SiteDay | null>(null);
    const [error, setError] = useState(false);

    const load = useCallback(async () => {
        try {
            const [agents, today, work, withdrawals] = await Promise.all([
                api.get('/api/admin/agents?per_page=100'),
                api.get('/api/admin/stats/overview?range=today'),
                api.get('/api/admin/stats/agent-performance?range=today'),
                api.get('/api/admin/stats/withdrawal-demand?range=today'),
            ]);
            setData({
                agents: agents.data.data,
                today: today.data.data,
                work: work.data.data.agents,
                withdrawals: withdrawals.data.data,
            });
            setError(false);
        } catch {
            setError(true);
        }
    }, []);

    useEffect(() => {
        const day = addisDate(1);
        api.get(`/api/admin/stats/overview?range=custom&from=${day}&to=${day}`)
            .then((res) => setYesterday(res.data.data))
            .catch(() => {});

        void load();
        const refresh = () => { if (!document.hidden) void load(); };
        const timer = setInterval(refresh, 30_000);
        document.addEventListener('visibilitychange', refresh);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, [load]);

    const errorBox = error && (
        <div className="dash-error" role="alert">
            <span>Could not load today&apos;s numbers.</span>
            <button className="btn btn-sm btn-secondary" onClick={() => void load()}>Retry</button>
        </div>
    );

    if (!data) {
        return errorBox || <div className="dash-loading">Loading…</div>;
    }

    const { agents, today, work, withdrawals } = data;
    const active = agents.filter((a) => a.status === 'active');
    const byId = new Map(agents.map((a) => [a.id, a]));
    const liveCount = active.filter((a) => a.computed_status === 'live').length;
    const attention = findAttention(agents, work);

    const rows = work
        .filter((w) => w.minutes_live > 0 || byId.get(w.agent_id)?.computed_status === 'live')
        .sort((a, b) => b.minutes_live - a.minutes_live);
    const maxRate = Math.max(0, ...rows.map((r) => r.clicks_per_hour_online ?? 0));

    return (
        <>
            {errorBox}

            <div className="page-head">
                <h1>Today</h1>
                <button className="btn btn-primary" onClick={() => navigate('/admin/agents?new=1')}>
                    <Plus size={18} /> Add agent
                </button>
            </div>

            <div className="stats">
                <Stat label="Agents online" value={`${liveCount} of ${active.length}`} note="right now" />
                <Stat
                    label="Deposit clicks"
                    value={today.deposit_clicks.toLocaleString()}
                    note={yesterday ? `${yesterday.deposit_clicks.toLocaleString()} yesterday` : undefined}
                />
                <Stat
                    label="Withdrawal requests"
                    value={withdrawals.total_requests.toLocaleString()}
                    note={`${Math.round(withdrawals.total_amount).toLocaleString()} ETB asked`}
                />
                <Stat
                    label="Visitors"
                    value={today.unique_visitors.toLocaleString()}
                    note={yesterday ? `${yesterday.unique_visitors.toLocaleString()} yesterday` : undefined}
                />
            </div>

            <div className="split">
                <section className="panel">
                    <div className="panel-head">
                        <h2 className="panel-title">Is the work shared fairly?</h2>
                        <span className="muted">Deposit clicks today. Similar bars mean fair.</span>
                    </div>
                    {rows.length === 0 ? (
                        <div className="empty-state">
                            <h3>No agent has been online today</h3>
                            <p>Agents appear here when they go online.</p>
                        </div>
                    ) : (
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Agent</th>
                                        <th className="hide-phone">Now</th>
                                        <th className="num">Online</th>
                                        <th className="num">Clicks</th>
                                        <th className="num">Per hour</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((w) => {
                                        const agent = byId.get(w.agent_id);
                                        const live = agent?.computed_status === 'live';
                                        return (
                                            <tr key={w.agent_id}>
                                                <td><AgentCell number={w.display_number} username={w.telegram_username} /></td>
                                                <td className="hide-phone">
                                                    <span className={`status-pill ${live ? 'live' : 'offline'}`}>
                                                        {live ? `${formatMinutes(Math.ceil((agent?.seconds_remaining ?? 0) / 60))} left` : 'Offline'}
                                                    </span>
                                                </td>
                                                <td className="num">{formatMinutes(w.minutes_live)}</td>
                                                <td className="num">{w.deposit_clicks}</td>
                                                <td><Meter value={w.clicks_per_hour_online} max={maxRate} /></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="panel split-first">
                    <div className="panel-head"><h2 className="panel-title">Needs attention</h2></div>
                    {attention.length === 0 ? (
                        <div className="empty-state"><h3>All good</h3><p>Nothing needs you right now.</p></div>
                    ) : (
                        <ul className="todo">
                            {attention.map((item) => (
                                <li key={item.title}><strong>{item.title}</strong><span>{item.detail}</span></li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}
