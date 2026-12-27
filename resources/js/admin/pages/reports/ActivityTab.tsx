import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import api from '@/api';
import { addisDate } from '@/format';

// --- Types ---

interface AgentEmbed {
    id: number;
    display_number: number;
    telegram_username: string;
    status: string;
    deleted_at: string | null;
}

interface AdminEmbed {
    id: number;
    name: string;
    email: string;
}

interface ActivityEvent {
    id: number;
    agent_id: number;
    agent: AgentEmbed | null;
    admin_id: number | null;
    admin: AdminEmbed | null;
    event_type: string;
    duration_minutes: number | null;
    ip_address: string | null;
    created_at: string;
}

interface Meta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

// --- Constants ---

const EVENT_TYPE_OPTIONS: { value: string; label: string; group: 'agent' | 'admin' | 'destructive' }[] = [
    { value: 'went_online', label: 'Went online', group: 'agent' },
    { value: 'went_offline', label: 'Went offline', group: 'agent' },
    { value: 'extended', label: 'Extended session', group: 'agent' },
    { value: 'session_expired', label: 'Session expired', group: 'agent' },
    { value: 'created_by_admin', label: 'Created', group: 'admin' },
    { value: 'enabled_by_admin', label: 'Re-enabled', group: 'admin' },
    { value: 'token_regenerated', label: 'New link', group: 'admin' },
    { value: 'restored_by_admin', label: 'Restored', group: 'admin' },
    { value: 'disabled_by_admin', label: 'Disabled', group: 'destructive' },
    { value: 'deleted_by_admin', label: 'Deleted', group: 'destructive' },
    { value: 'rank_set_by_admin', label: 'Level changed', group: 'admin' },
    { value: 'rank_reset_by_admin', label: 'Level reset', group: 'admin' },
];

const DOT_CLASS: Record<string, string> = {
    went_online: 'online',
    went_offline: 'offline',
    extended: 'extend',
    session_expired: 'offline',
    created_by_admin: 'admin',
    enabled_by_admin: 'admin',
    token_regenerated: 'admin',
    restored_by_admin: 'admin',
    disabled_by_admin: 'admin',
    deleted_by_admin: 'admin',
    rank_set_by_admin: 'admin',
    rank_reset_by_admin: 'admin',
};

// --- Helpers ---

function agentLabel(agent: AgentEmbed | null): string {
    if (!agent) return 'Unknown agent';
    return `Agent ${agent.display_number}`;
}

function formatDescription(event: ActivityEvent): { text: string; isDeleted: boolean } {
    const agent = agentLabel(event.agent);
    const admin = event.admin?.name ?? 'Admin';
    const isDeleted = event.agent?.deleted_at !== null && event.agent?.deleted_at !== undefined;

    let text: string;
    switch (event.event_type) {
        case 'went_online':
            text = `${agent} went online`;
            break;
        case 'went_offline':
            text = `${agent} went offline`;
            break;
        case 'session_expired':
            text = `${agent} session expired`;
            break;
        case 'extended':
            text = event.duration_minutes
                ? `${agent} extended session (+${event.duration_minutes} min)`
                : `${agent} extended session`;
            break;
        case 'created_by_admin':
            text = `${admin} created ${agent}`;
            break;
        case 'disabled_by_admin':
            text = `${admin} disabled ${agent}`;
            break;
        case 'enabled_by_admin':
            text = `${admin} re-enabled ${agent}`;
            break;
        case 'token_regenerated':
            text = `${admin} made a new link for ${agent}`;
            break;
        case 'restored_by_admin':
            text = `${admin} restored ${agent}`;
            break;
        case 'deleted_by_admin':
            text = `${admin} deleted ${agent}`;
            break;
        case 'rank_set_by_admin':
            text = `${admin} changed the level of ${agent}`;
            break;
        case 'rank_reset_by_admin':
            text = `${admin} set ${agent} back to level 5`;
            break;
        default:
            text = `${agent}: ${event.event_type}`;
    }

    return { text, isDeleted };
}

function formatEventTime(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Addis_Ababa' });
}

function formatDayLabel(dateStr: string): string {
    const date = new Date(dateStr + 'T12:00:00');
    const todayStr = addisDate();
    const yesterdayStr = addisDate(1);

    if (dateStr === todayStr) {
        return `Today \u00b7 ${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;
    }
    if (dateStr === yesterdayStr) {
        return `Yesterday \u00b7 ${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;
    }
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function groupByDay(events: ActivityEvent[]): Array<{ label: string; dateKey: string; events: ActivityEvent[] }> {
    const groups: Map<string, ActivityEvent[]> = new Map();
    for (const event of events) {
        const dateKey = new Date(event.created_at).toLocaleDateString('en-CA', { timeZone: 'Africa/Addis_Ababa' });
        const group = groups.get(dateKey);
        if (group) {
            group.push(event);
        } else {
            groups.set(dateKey, [event]);
        }
    }
    return Array.from(groups.entries()).map(([dateKey, evts]) => ({
        label: formatDayLabel(dateKey),
        dateKey,
        events: evts,
    }));
}

function formatMeta(event: ActivityEvent): string | null {
    const parts: string[] = [];
    if (event.duration_minutes) {
        parts.push(event.duration_minutes >= 60
            ? `${Math.floor(event.duration_minutes / 60)}h${event.duration_minutes % 60 > 0 ? ` ${event.duration_minutes % 60}m` : ''}`
            : `${event.duration_minutes}m`);
    }
    if (event.agent?.telegram_username) {
        parts.push(`@${event.agent.telegram_username}`);
    }
    return parts.length > 0 ? parts.join(' \u00b7 ') : null;
}

// --- Sub-components ---

function FilterBar({
    eventType,
    dateFrom,
    dateTo,
    onEventType,
    onDateFrom,
    onDateTo,
    showing,
    total,
}: {
    eventType: string;
    dateFrom: string;
    dateTo: string;
    onEventType: (v: string) => void;
    onDateFrom: (v: string) => void;
    onDateTo: (v: string) => void;
    showing: number;
    total: number;
}) {
    const agentOptions = EVENT_TYPE_OPTIONS.filter((o) => o.group === 'agent');
    const adminOptions = EVENT_TYPE_OPTIONS.filter((o) => o.group === 'admin');
    const destructiveOptions = EVENT_TYPE_OPTIONS.filter((o) => o.group === 'destructive');

    return (
        <div className="panel-head panel-head-clean">
            <div className="filter-row">
                <select className="filter-select" aria-label="Event" value={eventType} onChange={(e) => onEventType(e.target.value)}>
                    <option value="">All events</option>
                    <optgroup label="Agent actions">
                        {agentOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </optgroup>
                    <optgroup label="Admin actions">
                        {adminOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </optgroup>
                    <optgroup label="Disabled or deleted">
                        {destructiveOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </optgroup>
                </select>
                <input
                    type="date"
                    className="date-input"
                    value={dateFrom}
                    onChange={(e) => onDateFrom(e.target.value)}
                    aria-label="From"
                />
                <input
                    type="date"
                    className="date-input"
                    value={dateTo}
                    onChange={(e) => onDateTo(e.target.value)}
                    aria-label="To"
                />
            </div>
            <div className="results-count">
                Showing {showing} of {total} events
            </div>
        </div>
    );
}

function TimelineEvent({ event }: { event: ActivityEvent }) {
    const dotClass = DOT_CLASS[event.event_type] ?? 'admin';
    const { text, isDeleted } = formatDescription(event);
    const meta = formatMeta(event);

    return (
        <li className="tl-row">
            <div className="tl-time">{formatEventTime(event.created_at)}</div>
            <div className={`tl-dot ${dotClass}`} />
            <div className="tl-body">
                <div className="tl-text">
                    {text}
                    {isDeleted && <span className="tl-meta"> (deleted)</span>}
                    {meta && <span className="tl-meta"> {meta}</span>}
                </div>
                {event.ip_address && (
                    <div className="tl-detail">IP {event.ip_address}</div>
                )}
            </div>
        </li>
    );
}

// --- Main page ---

export default function ActivityTab() {
    const [params, setParams] = useSearchParams();
    const [events, setEvents] = useState<ActivityEvent[]>([]);
    const [meta, setMeta] = useState<Meta>({ current_page: 1, last_page: 1, per_page: 50, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const eventType = params.get('event_type') ?? '';
    const agentId = params.get('agent_id') ?? '';
    const dateFrom = params.get('date_from') ?? '';
    const dateTo = params.get('date_to') ?? '';
    const page = parseInt(params.get('page') ?? '1', 10);

    const updateParam = useCallback((key: string, value: string, resetPage = true) => {
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) {
                next.set(key, value);
            } else {
                next.delete(key);
            }
            if (resetPage) next.delete('page');
            return next;
        });
    }, [setParams]);

    // Fetch activity
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        const q = new URLSearchParams();
        if (eventType) q.set('event_type[]', eventType);
        if (agentId) q.set('agent_id', agentId);
        if (dateFrom) q.set('date_from', dateFrom);
        if (dateTo) q.set('date_to', dateTo);
        if (page > 1) q.set('page', String(page));
        q.set('per_page', '50');

        api.get(`/api/admin/activity?${q}`)
            .then((res) => { if (!cancelled) { setEvents(res.data.data); setMeta(res.data.meta); } })
            .catch(() => { if (!cancelled) setError('Failed to load activity. Try refreshing.'); })
            .finally(() => { if (!cancelled) setLoading(false); });

        return () => { cancelled = true; };
    }, [eventType, agentId, dateFrom, dateTo, page]);

    const hasFilters = eventType || agentId || dateFrom || dateTo;

    const filteredAgent = agentId && events.length > 0 && events[0].agent
        ? `Agent ${events[0].agent.display_number} (@${events[0].agent.telegram_username})`
        : agentId ? `Agent #${agentId}` : null;
    const clearFilters = () => setParams({ tab: 'activity' });
    const goToPage = (p: number) => updateParam('page', p > 1 ? String(p) : '', false);

    const dayGroups = groupByDay(events);

    return (
        <>
            {/* Filters */}
            <div className="panel">
                <FilterBar
                    eventType={eventType} dateFrom={dateFrom} dateTo={dateTo}
                    onEventType={(v) => updateParam('event_type', v)}
                    onDateFrom={(v) => updateParam('date_from', v)}
                    onDateTo={(v) => updateParam('date_to', v)}
                    showing={events.length} total={meta.total}
                />
            </div>

            {filteredAgent && (
                <div className="filter-banner">
                    <span>Showing activity for {filteredAgent}</span>
                    <button
                        type="button"
                        className="filter-banner-clear"
                        onClick={() => updateParam('agent_id', '')}
                    >
                        Show all events
                    </button>
                </div>
            )}

            {error && (
                <div className="dash-error">
                    <span>{error}</span>
                    <button className="btn btn-sm btn-danger" onClick={() => window.location.reload()}>Retry</button>
                </div>
            )}

            {loading ? (
                <div className="panel">
                    <div className="empty-state">
                        <Loader2 size={28} className="loader-spin" />
                    </div>
                </div>
            ) : events.length === 0 ? (
                <div className="panel">
                    <div className="empty-state">
                        <h3>{hasFilters ? 'No events match your filters' : 'No activity yet'}</h3>
                        <p>{hasFilters ? 'Try adjusting your filters.' : 'Events will appear here as agents and admins take actions.'}</p>
                        {hasFilters && (
                            <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <>
                    {dayGroups.map((group) => (
                        <div className="panel" key={group.dateKey}>
                            <div className="panel-head">
                                <div className="panel-title">{group.label}</div>
                            </div>
                            <ul className="timeline">
                                {group.events.map((event) => (
                                    <TimelineEvent key={event.id} event={event} />
                                ))}
                            </ul>
                        </div>
                    ))}

                    {meta.last_page > 1 && (
                        <div className="pagination-bar">
                            <div>Page {meta.current_page} of {meta.last_page}</div>
                            <div className="pagination-actions">
                                <button
                                    className="btn btn-ghost btn-sm"
                                    disabled={meta.current_page <= 1}
                                    onClick={() => goToPage(meta.current_page - 1)}
                                >
                                    &larr; Previous
                                </button>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    disabled={meta.current_page >= meta.last_page}
                                    onClick={() => goToPage(meta.current_page + 1)}
                                >
                                    Next &rarr;
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </>
    );
}
