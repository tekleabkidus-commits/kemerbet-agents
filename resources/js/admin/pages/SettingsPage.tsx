import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import api from '@/api';
import { Tabs, useTab } from '@/components/Tabs';
import PasswordTab from '@/pages/settings/PasswordTab';
import PaymentMethodsTab from '@/pages/settings/PaymentMethodsTab';
import { AgentListTab, DepositsTab, WebsiteTab, WithdrawalsTab } from '@/pages/settings/tabs';
import { DEFAULT_SETTINGS, type Settings } from '@/pages/settings/values';

const TABS = [
    { id: 'deposits', label: 'Deposits' },
    { id: 'withdrawals', label: 'Withdrawals' },
    { id: 'list', label: 'Agent list' },
    { id: 'methods', label: 'Payment methods' },
    { id: 'website', label: 'Website' },
    { id: 'password', label: 'Password' },
] as const;

interface SettingsResponse {
    settings: Partial<Settings>;
    embed_base_url: string;
}

/** Missing or empty (null) settings fall back to the defaults. */
function withDefaults(settings: Partial<Settings>): Settings {
    const known = Object.entries(settings).filter(([key, value]) => key in DEFAULT_SETTINGS && value !== null);
    return { ...DEFAULT_SETTINGS, ...Object.fromEntries(known) };
}

export default function SettingsPage() {
    const tab = useTab(TABS);
    const [saved, setSaved] = useState<Settings | null>(null);
    const [form, setForm] = useState<Settings>(DEFAULT_SETTINGS);
    const [baseUrl, setBaseUrl] = useState('');
    const [loadError, setLoadError] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [justSaved, setJustSaved] = useState(false);

    const apply = useCallback((data: SettingsResponse) => {
        const settings = withDefaults(data.settings);
        setSaved(settings);
        setForm(settings);
        setBaseUrl(data.embed_base_url);
    }, []);

    const load = useCallback(() => {
        setLoadError(false);
        api.get('/api/admin/settings')
            .then((res) => apply(res.data.data))
            .catch(() => setLoadError(true));
    }, [apply]);

    useEffect(() => { load(); }, [load]);

    const changed = saved === null
        ? []
        : (Object.keys(form) as (keyof Settings)[]).filter((key) => JSON.stringify(form[key]) !== JSON.stringify(saved[key]));
    const isDirty = changed.length > 0;

    useEffect(() => {
        if (!isDirty) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [isDirty]);

    function update<K extends keyof Settings>(key: K, value: Settings[K]) {
        setForm((prev) => ({ ...prev, [key]: value }));
        setSaveError(null);
    }

    async function save() {
        setSaving(true);
        setSaveError(null);
        try {
            const res = await api.patch('/api/admin/settings', Object.fromEntries(changed.map((key) => [key, form[key]])));
            apply(res.data.data);
            setJustSaved(true);
            setTimeout(() => setJustSaved(false), 3000);
        } catch (err: unknown) {
            const resp = (err as { response?: { data?: { message?: string } } }).response;
            setSaveError(resp?.data?.message ?? 'Could not save. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    const needsSettings = tab !== 'methods' && tab !== 'password';

    return (
        <>
            <div className="page-head"><h1>Settings</h1></div>
            <Tabs items={TABS} active={tab} />

            {needsSettings && !saved && (loadError ? (
                <div className="dash-error" role="alert">
                    <span>Could not load the settings.</span>
                    <button className="btn btn-sm btn-secondary" onClick={load}>Retry</button>
                </div>
            ) : <div className="dash-loading">Loading…</div>)}

            {saved && tab === 'deposits' && <DepositsTab form={form} update={update} />}
            {saved && tab === 'withdrawals' && <WithdrawalsTab form={form} update={update} />}
            {saved && tab === 'list' && <AgentListTab form={form} update={update} />}
            {saved && tab === 'website' && <WebsiteTab form={form} update={update} baseUrl={baseUrl} />}
            {tab === 'methods' && <PaymentMethodsTab />}
            {tab === 'password' && <PasswordTab />}

            {isDirty && (
                <div className="save-bar">
                    <span role={saveError ? 'alert' : undefined}>{saveError ?? 'You have changes that are not saved.'}</span>
                    <div className="row-actions">
                        <button className="btn btn-ghost" onClick={() => { setForm(saved!); setSaveError(null); }} disabled={saving}>Undo</button>
                        <button className="btn btn-primary" onClick={save} disabled={saving}>
                            {saving ? <><Loader2 size={16} className="loader-spin" /> Saving…</> : 'Save'}
                        </button>
                    </div>
                </div>
            )}
            {justSaved && <div className="toast" role="status"><Check size={20} /> Saved</div>}
        </>
    );
}
