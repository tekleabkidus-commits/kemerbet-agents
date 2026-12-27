import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Pencil, Pin, Plus, RotateCcw } from 'lucide-react';
import api from '@/api';
import AgentCell from '@/components/AgentCell';
import ConfirmModal from '@/components/ConfirmModal';
import EditAgentModal from '@/components/EditAgentModal';
import Modal from '@/components/Modal';
import NewAgentModal from '@/components/NewAgentModal';
import TokenReveal from '@/components/TokenReveal';

// --- Types ---

interface PaymentMethod {
    id: number;
    slug: string;
    display_name: string;
}

interface Agent {
    id: number;
    display_number: number;
    telegram_username: string;
    status: string;
    computed_status: 'live' | 'offline' | 'disabled';
    live_until: string | null;
    seconds_remaining: number | null;
    last_status_change_at: string | null;
    is_pinned: boolean;
    pinned_at: string | null;
    effective_rank: number;
    rank_override_expires_at: string | null;
    payment_methods: PaymentMethod[];
    notes: string | null;
    clicks_today: number;
    clicks_total: number;
    created_at: string;
}

interface Meta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface RestoredAgent {
    display_number: number;
    telegram_username: string;
    active_token_url: string | null;
}

// --- Helpers ---

function formatLastSeen(iso: string | null): string {
    if (!iso) return '\u2014';
    const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    const remMin = minutes % 60;
    if (hours < 24) return remMin > 0 ? `${hours}h ${remMin}m ago` : `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

// --- Sub-components ---

interface FilterBarProps {
    search: string;
    status: string;
    paymentMethod: string;
    sort: string;
    onSearch: (v: string) => void;
    onStatus: (v: string) => void;
    onPayment: (v: string) => void;
    onSort: (v: string) => void;
    methods: PaymentMethod[];
}

function FilterBar({ search, status, paymentMethod, sort, methods, onSearch, onStatus, onPayment, onSort }: FilterBarProps) {
    return (
        <div className="panel-head">
            <div className="filter-row">
                <div className="search-bar">
                    <input type="search" aria-label="Search agents" placeholder="Search number or username" value={search} onChange={(e) => onSearch(e.target.value)} />
                </div>
                <select className="filter-select" aria-label="Status" value={status} onChange={(e) => onStatus(e.target.value)}>
                    <option value="all">All agents</option>
                    <option value="live">Online now</option>
                    <option value="offline">Offline</option>
                    <option value="disabled">Disabled</option>
                    <option value="deleted">Deleted</option>
                </select>
                <select className="filter-select" aria-label="Payment method" value={paymentMethod} onChange={(e) => onPayment(e.target.value)}>
                    <option value="">All payment methods</option>
                    {methods.map((pm) => <option key={pm.slug} value={pm.slug}>{pm.display_name}</option>)}
                </select>
                <select className="filter-select" aria-label="Order" value={sort} onChange={(e) => onSort(e.target.value)}>
                    <option value="number">By number</option>
                    <option value="last_seen">Last seen first</option>
                </select>
            </div>
        </div>
    );
}

function AgentRow({ agent: a, onEdit, isDeletedView, onRestore, onTogglePin, isPinning }: {
    agent: Agent;
    onEdit: (id: number) => void;
    isDeletedView: boolean;
    onRestore: (id: number) => void;
    onTogglePin: (agent: Agent) => void;
    isPinning: boolean;
}) {
    const extra = a.payment_methods.length - 3;
    const statusLabel = a.computed_status === 'live' ? 'Online' : a.computed_status === 'disabled' ? 'Disabled' : 'Offline';

    return (
        <tr>
            <td><AgentCell number={a.display_number} username={a.telegram_username} /></td>
            <td><span className={`status-pill ${a.computed_status}`}>{statusLabel}</span></td>
            <td className="hide-phone"><span className="rank-cell-pill" title={a.rank_override_expires_at ? `Until ${new Date(a.rank_override_expires_at).toLocaleString()}` : 'Normal'}>{a.effective_rank ?? 5}{a.rank_override_expires_at && ' (for now)'}</span></td>
            <td className="hide-phone">
                <div className="bank-tags">
                    {a.payment_methods.slice(0, 3).map((pm) => <span key={pm.id} className="bank-tag">{pm.display_name}</span>)}
                    {extra > 0 && <span className="bank-tag">+{extra}</span>}
                </div>
            </td>
            <td className="num">{a.clicks_today.toLocaleString()}</td>
            <td className="num hide-phone">{a.clicks_total.toLocaleString()}</td>
            <td className={`cell-time hide-phone ${a.computed_status === 'live' ? 'live' : ''}`}>
                {a.computed_status === 'live' ? 'Online now' : formatLastSeen(a.last_status_change_at)}
            </td>
            <td>
                <div className="cell-actions">
                    {isDeletedView ? (
                        <button className="btn btn-secondary btn-sm" onClick={() => onRestore(a.id)}>
                            <RotateCcw size={12} /> Restore
                        </button>
                    ) : (
                        <>
                            <button
                                className={`icon-btn${a.is_pinned ? ' is-on' : ''}`}
                                onClick={() => onTogglePin(a)}
                                disabled={isPinning || (a.computed_status !== 'live' && !a.is_pinned)}
                                title={
                                    a.is_pinned
                                        ? 'Unpin from top of lists'
                                        : a.computed_status !== 'live'
                                            ? 'Agent must be online to pin'
                                            : 'Pin to top of lists'
                                }
                            >
                                <Pin size={16} fill={a.is_pinned ? 'currentColor' : 'none'} />
                            </button>
                            <button className="icon-btn" title="Edit" onClick={() => onEdit(a.id)}><Pencil size={16} /></button>
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
}

// --- Main page ---

export default function AgentsPage() {
    const [params, setParams] = useSearchParams();
    const [agents, setAgents] = useState<Agent[]>([]);
    const [meta, setMeta] = useState<Meta>({ current_page: 1, last_page: 1, per_page: 20, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editingAgentId, setEditingAgentId] = useState<number | null>(null);
    const [isNewAgentOpen, setIsNewAgentOpen] = useState(false);
    const [agentsVersion, setAgentsVersion] = useState(0);
    const [methods, setMethods] = useState<PaymentMethod[]>([]);
    const [pinningAgentId, setPinningAgentId] = useState<number | null>(null);

    // Restore flow
    const [restoringAgentId, setRestoringAgentId] = useState<number | null>(null);
    const [isRestoring, setIsRestoring] = useState(false);
    const [restoreError, setRestoreError] = useState<string | null>(null);
    const [restoredAgent, setRestoredAgent] = useState<RestoredAgent | null>(null);
    const [copied, setCopied] = useState(false);

    const search = params.get('search') ?? '';
    const status = params.get('status') ?? 'all';
    const paymentMethod = params.get('payment_method') ?? '';
    const sort = params.get('sort') ?? 'number';
    const page = parseInt(params.get('page') ?? '1', 10);

    useEffect(() => {
        api.get('/api/admin/payment-methods')
            .then((res) => setMethods(res.data.data))
            .catch(() => setMethods([]));
    }, []);

    useEffect(() => {
        if (params.get('new') !== '1') return;
        setIsNewAgentOpen(true);
        setParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('new');
            return next;
        }, { replace: true });
    }, [params, setParams]);

    // Debounced search: local input state that syncs to URL params after 300ms
    const [searchInput, setSearchInput] = useState(search);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const updateParam = useCallback((key: string, value: string, resetPage = true) => {
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value && value !== 'all' && value !== 'number') {
                next.set(key, value);
            } else {
                next.delete(key);
            }
            if (resetPage) next.delete('page');
            return next;
        });
    }, [setParams]);

    const handleSearchChange = useCallback((value: string) => {
        setSearchInput(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            updateParam('search', value);
        }, 300);
    }, [updateParam]);

    // Sync searchInput when URL search param changes externally (e.g. back/forward)
    useEffect(() => {
        setSearchInput(search);
    }, [search]);

    // Fetch agents
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        const q = new URLSearchParams();
        if (search) q.set('search', search);
        if (status !== 'all') q.set('status', status);
        if (paymentMethod) q.set('payment_method', paymentMethod);
        if (sort !== 'number') q.set('sort', sort);
        if (page > 1) q.set('page', String(page));
        api.get(`/api/admin/agents?${q}`)
            .then((res) => { if (!cancelled) { setAgents(res.data.data); setMeta(res.data.meta); } })
            .catch(() => { if (!cancelled) setError('Failed to load agents. Try refreshing.'); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [search, status, paymentMethod, sort, page, agentsVersion]);

    const hasFilters = search || status !== 'all' || paymentMethod || sort !== 'number';
    const clearFilters = () => { setParams({}); setSearchInput(''); };
    const goToPage = (p: number) => updateParam('page', p > 1 ? String(p) : '', false);
    const isDeletedView = status === 'deleted';

    const restoringAgent = restoringAgentId ? agents.find((a) => a.id === restoringAgentId) : null;

    const handleTogglePin = useCallback((agent: Agent) => {
        setPinningAgentId(agent.id);
        api.post(`/api/admin/agents/${agent.id}/pin`)
            .then(() => setAgentsVersion((v) => v + 1))
            .catch(() => setError(`Failed to ${agent.is_pinned ? 'unpin' : 'pin'} agent. Try again.`))
            .finally(() => setPinningAgentId(null));
    }, []);

    function handleRestore() {
        if (!restoringAgentId) return;
        setIsRestoring(true);
        setRestoreError(null);

        api.post(`/api/admin/agents/${restoringAgentId}/restore`)
            .then((res) => {
                const d = res.data.data;
                setRestoringAgentId(null);
                setRestoredAgent({
                    display_number: d.display_number,
                    telegram_username: d.telegram_username,
                    active_token_url: d.active_token_url,
                });
            })
            .catch((err) => {
                const msg = err?.response?.data?.message ?? 'Failed to restore agent.';
                setRestoreError(msg);
            })
            .finally(() => setIsRestoring(false));
    }

    function handleRestoreRevealClose() {
        setRestoredAgent(null);
        setCopied(false);
        setAgentsVersion((v) => v + 1);
    }

    function handleCopyToken(url: string) {
        navigator.clipboard.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }

    return (
        <>
            <div className="page-head">
                <h1>Agents{meta.total > 0 && ` (${meta.total})`}</h1>
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => setIsNewAgentOpen(true)}>
                        <Plus size={18} /> Add agent
                    </button>
                </div>
            </div>

            <div className="panel">
                <FilterBar
                    search={searchInput} status={status} paymentMethod={paymentMethod} sort={sort}
                    onSearch={handleSearchChange}
                    onStatus={(v) => updateParam('status', v)}
                    onPayment={(v) => updateParam('payment_method', v)}
                    onSort={(v) => updateParam('sort', v)}
                    methods={methods}
                />

                {error && (
                    <div className="alert-pad">
                        <div className="alert alert-error">{error}</div>
                    </div>
                )}

                {loading ? (
                    <div className="empty-state">
                        <Loader2 size={28} className="loader-spin" />
                    </div>
                ) : agents.length === 0 ? (
                    <div className="empty-state">
                        <h3>{hasFilters ? 'No agents match your filters' : 'No agents yet'}</h3>
                        <p>{hasFilters ? 'Try adjusting your search or filters.' : 'Create your first agent to get started.'}</p>
                        {hasFilters && (
                            <button className="btn btn-secondary btn-sm empty-clear-btn" onClick={clearFilters}>
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Agent</th>
                                        <th>Status</th>
                                        <th className="hide-phone">Level</th>
                                        <th className="hide-phone">Payment methods</th>
                                        <th className="num">Today</th>
                                        <th className="num hide-phone">All clicks</th>
                                        <th className="hide-phone">Last seen</th>
                                        <th />
                                    </tr>
                                </thead>
                                <tbody>
                                    {agents.map((agent) => (
                                        <AgentRow key={agent.id} agent={agent} onEdit={setEditingAgentId} isDeletedView={isDeletedView} onRestore={setRestoringAgentId} onTogglePin={handleTogglePin} isPinning={pinningAgentId === agent.id} />
                                    ))}
                                </tbody>
                            </table>
                        </div>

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
            </div>

            <EditAgentModal
                agentId={editingAgentId}
                onClose={() => setEditingAgentId(null)}
                onSaved={() => setAgentsVersion((v) => v + 1)}
            />

            <NewAgentModal
                isOpen={isNewAgentOpen}
                onClose={() => setIsNewAgentOpen(false)}
                onCreated={() => setAgentsVersion((v) => v + 1)}
            />

            <ConfirmModal
                isOpen={restoringAgentId !== null}
                onClose={() => { setRestoringAgentId(null); setRestoreError(null); }}
                onConfirm={handleRestore}
                title={`Restore Agent ${restoringAgent?.display_number ?? ''}`}
                message="The agent will be restored as disabled. Their previous secret link will be reactivated."
                confirmLabel="Restore"
                confirmStyle="warning"
                isProcessing={isRestoring}
                error={restoreError ?? undefined}
            />

            <Modal
                isOpen={restoredAgent !== null}
                onClose={handleRestoreRevealClose}
                title="Agent Restored"
                subtitle={restoredAgent ? `Agent ${restoredAgent.display_number}` : undefined}
                footer={
                    <button type="button" className="btn btn-primary" onClick={handleRestoreRevealClose}>
                        Done
                    </button>
                }
            >
                {restoredAgent?.active_token_url && (
                    <TokenReveal
                        tokenUrl={restoredAgent.active_token_url}
                        telegramUsername={restoredAgent.telegram_username}
                        onCopy={() => handleCopyToken(restoredAgent.active_token_url!)}
                        copied={copied}
                        onDismiss={handleRestoreRevealClose}
                        warning="This is the agent's previous link, now reactivated. Resend it to the agent if needed."
                    />
                )}
            </Modal>
        </>
    );
}
