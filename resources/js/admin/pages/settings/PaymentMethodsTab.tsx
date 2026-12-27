import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '@/api';
import Modal from '@/components/Modal';
import ConfirmModal from '@/components/ConfirmModal';
import { Toggle, ToggleRow } from '@/components/Toggle';

// --- Types ---

interface PaymentMethod {
    id: number;
    slug: string;
    display_name: string;
    display_order: number;
    is_active: boolean;
    icon_url: string | null;
    agents_count: number;
}

// --- Helpers ---

function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 50);
}

// --- Sub-components ---

function MethodRow({
    method,
    isFirst,
    isLast,
    onMoveUp,
    onMoveDown,
    onEdit,
    onToggleActive,
    onDelete,
}: {
    method: PaymentMethod;
    isFirst: boolean;
    isLast: boolean;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onEdit: () => void;
    onToggleActive: () => void;
    onDelete: () => void;
}) {
    return (
        <tr>
            <td>
                <div className="filter-row">
                    <button className="icon-btn" disabled={isFirst} onClick={onMoveUp} title="Move up"><ChevronUp size={18} /></button>
                    <button className="icon-btn" disabled={isLast} onClick={onMoveDown} title="Move down"><ChevronDown size={18} /></button>
                </div>
            </td>
            <td><strong>{method.display_name}</strong></td>
            <td className="hide-phone">{method.agents_count} agent{method.agents_count !== 1 ? 's' : ''}</td>
            <td>
                <Toggle label={method.is_active ? 'Turn off' : 'Turn on'} value={method.is_active} onChange={onToggleActive} />
            </td>
            <td>
                <div className="cell-actions">
                    <button className="icon-btn" title="Edit" onClick={onEdit}><Pencil size={16} /></button>
                    <button
                        className="icon-btn danger"
                        title={method.agents_count > 0 ? 'Cannot delete: agents use it' : 'Delete'}
                        onClick={onDelete}
                        disabled={method.agents_count > 0}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </td>
        </tr>
    );
}

// --- Main Component ---

export default function PaymentMethodsTab() {
    const [methods, setMethods] = useState<PaymentMethod[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    // Form state
    const [formName, setFormName] = useState('');
    const [formSlug, setFormSlug] = useState('');
    const [formIconUrl, setFormIconUrl] = useState('');
    const [formActive, setFormActive] = useState(true);
    const [slugTouched, setSlugTouched] = useState(false);

    // Delete state
    const [deletingMethod, setDeletingMethod] = useState<PaymentMethod | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const fetchMethods = useCallback(() => {
        setLoading(true);
        setError(null);
        api.get('/api/admin/payment-methods?include_inactive=true')
            .then((res) => setMethods(res.data.data))
            .catch(() => setError('Failed to load payment methods'))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        fetchMethods();
    }, [fetchMethods]);

    // --- Modal handlers ---

    function openAddModal() {
        setEditingMethod(null);
        setFormName('');
        setFormSlug('');
        setFormIconUrl('');
        setFormActive(true);
        setSlugTouched(false);
        setSaveError(null);
        setModalOpen(true);
    }

    function openEditModal(method: PaymentMethod) {
        setEditingMethod(method);
        setFormName(method.display_name);
        setFormSlug(method.slug);
        setFormIconUrl(method.icon_url ?? '');
        setFormActive(method.is_active);
        setSlugTouched(true);
        setSaveError(null);
        setModalOpen(true);
    }

    function closeModal() {
        if (isSaving) return;
        setModalOpen(false);
        setEditingMethod(null);
        setSaveError(null);
    }

    async function handleSave() {
        setIsSaving(true);
        setSaveError(null);
        try {
            const data: Record<string, unknown> = {
                display_name: formName,
                slug: formSlug,
                is_active: formActive,
            };
            if (formIconUrl) data.icon_url = formIconUrl;

            if (editingMethod) {
                await api.put(`/api/admin/payment-methods/${editingMethod.id}`, data);
            } else {
                await api.post('/api/admin/payment-methods', data);
            }
            closeModal();
            fetchMethods();
        } catch (err: unknown) {
            const resp = (err as { response?: { data?: { message?: string } } }).response;
            setSaveError(resp?.data?.message ?? 'Failed to save. Please check your input.');
        } finally {
            setIsSaving(false);
        }
    }

    function handleNameChange(value: string) {
        setFormName(value);
        if (!slugTouched) {
            setFormSlug(slugify(value));
        }
    }

    // --- Toggle active ---

    async function handleToggleActive(method: PaymentMethod) {
        const newActive = !method.is_active;
        // Optimistic update
        setMethods((prev) =>
            prev.map((m) => (m.id === method.id ? { ...m, is_active: newActive } : m)),
        );
        try {
            await api.put(`/api/admin/payment-methods/${method.id}`, { is_active: newActive });
        } catch {
            // Rollback
            setMethods((prev) =>
                prev.map((m) => (m.id === method.id ? { ...m, is_active: method.is_active } : m)),
            );
        }
    }

    // --- Reorder ---

    async function handleMove(index: number, direction: -1 | 1) {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= methods.length) return;

        const reordered = [...methods];
        const [moved] = reordered.splice(index, 1);
        reordered.splice(newIndex, 0, moved);
        setMethods(reordered);

        try {
            await api.post('/api/admin/payment-methods/reorder', {
                ids: reordered.map((m) => m.id),
            });
        } catch {
            fetchMethods(); // Rollback by refetching
        }
    }

    // --- Delete ---

    async function handleDelete() {
        if (!deletingMethod) return;
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await api.delete(`/api/admin/payment-methods/${deletingMethod.id}`);
            setDeletingMethod(null);
            fetchMethods();
        } catch (err: unknown) {
            const resp = (err as { response?: { data?: { message?: string } } }).response;
            setDeleteError(resp?.data?.message ?? 'Failed to delete');
        } finally {
            setIsDeleting(false);
        }
    }

    // --- Render ---

    return (
        <>
            {error && (
                <div className="dash-error">
                    <span>{error}</span>
                    <button className="btn btn-sm btn-danger" onClick={fetchMethods}>Retry</button>
                </div>
            )}

            {/* Main Panel */}
            <div className="panel">
                <div className="panel-head">
                    <h2 className="panel-title">Payment methods</h2>
                    <button className="btn btn-primary btn-sm" onClick={openAddModal}><Plus size={16} /> Add method</button>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <Loader2 size={28} className="loader-spin" />
                    </div>
                ) : methods.length === 0 ? (
                    <div className="empty-state">
                        <h3>No payment methods</h3>
                        <p>Add a payment method to get started.</p>
                    </div>
                ) : (
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Order</th>
                                        <th>Method</th>
                                        <th className="hide-phone">Used by</th>
                                        <th>On</th>
                                        <th />
                                    </tr>
                                </thead>
                                <tbody>
                                    {methods.map((m, i) => (
                                        <MethodRow
                                            key={m.id}
                                            method={m}
                                            isFirst={i === 0}
                                            isLast={i === methods.length - 1}
                                            onMoveUp={() => handleMove(i, -1)}
                                            onMoveDown={() => handleMove(i, 1)}
                                            onEdit={() => openEditModal(m)}
                                            onToggleActive={() => handleToggleActive(m)}
                                            onDelete={() => { setDeleteError(null); setDeletingMethod(m); }}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={closeModal}
                title={editingMethod ? 'Edit payment method' : 'Add payment method'}
                size="small"
                showCloseButton={!isSaving}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={closeModal} disabled={isSaving}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
                            {isSaving ? (
                                <><Loader2 size={14} className="loader-spin" /> Saving&hellip;</>
                            ) : (
                                'Save'
                            )}
                        </button>
                    </>
                }
            >
                <div className="form-grid">
                    <div className="form-row">
                        <label className="form-label">
                            Name<span className="req">*</span>
                        </label>
                        <input
                            type="text"
                            className="form-input"
                            value={formName}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="e.g., Hibret Bank"
                        />
                        <div className="form-help">Shown on agent cards and in admin forms</div>
                    </div>

                    <div className="form-row">
                        <label className="form-label">
                            Short code<span className="req">*</span>
                            {' '}<span className="hint">lowercase, underscores only</span>
                        </label>
                        <input
                            type="text"
                            className="form-input"
                            value={formSlug}
                            onChange={(e) => { setSlugTouched(true); setFormSlug(e.target.value); }}
                            placeholder="hibret_bank"
                            disabled={!!editingMethod}
                        />
                        {editingMethod && (
                            <div className="form-help">The code cannot be changed later</div>
                        )}
                    </div>

                    <div className="form-row">
                        <label className="form-label">
                            Icon URL <span className="hint">optional</span>
                        </label>
                        <input
                            type="url"
                            className="form-input"
                            value={formIconUrl}
                            onChange={(e) => setFormIconUrl(e.target.value)}
                            placeholder="https://example.com/icon.png"
                        />
                    </div>

                    <div className="form-row">
                        <ToggleRow title="On" desc="Agents can use this method" value={formActive} onChange={setFormActive} />
                    </div>

                    {saveError && (
                        <div className="alert alert-error">{saveError}</div>
                    )}
                </div>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmModal
                isOpen={!!deletingMethod}
                onClose={() => setDeletingMethod(null)}
                onConfirm={handleDelete}
                title="Delete payment method"
                message={`Are you sure you want to delete "${deletingMethod?.display_name}"? This action cannot be undone.`}
                confirmLabel="Delete"
                confirmStyle="danger"
                isProcessing={isDeleting}
                error={deleteError ?? undefined}
            />
        </>
    );
}
