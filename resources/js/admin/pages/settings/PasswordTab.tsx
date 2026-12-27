import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import api from '@/api';

export default function PasswordTab() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [success, setSuccess] = useState(false);

    const canSubmit = currentPassword.length > 0 && newPassword.length > 0 && confirmPassword.length > 0 && !submitting;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});
        setSuccess(false);

        try {
            await api.post('/api/admin/auth/change-password', {
                current_password: currentPassword,
                new_password: newPassword,
                new_password_confirmation: confirmPassword,
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSuccess(true);
            setTimeout(() => setSuccess(false), 5000);
        } catch (err: unknown) {
            const resp = (err as { response?: { data?: { errors?: Record<string, string[]> } } }).response;
            if (resp?.data?.errors) {
                setErrors(resp.data.errors);
            } else {
                setErrors({ current_password: ['Something went wrong. Please try again.'] });
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="panel">
            <div className="panel-head">
                <h2 className="panel-title">Change password</h2>
            </div>
            <form onSubmit={handleSubmit}>
                <div className="panel-body">
                    <div className="form-grid">
                        <div className="form-row">
                            <label className="form-label" htmlFor="current-password">Current password</label>
                            <input
                                id="current-password"
                                type="password"
                                className={`form-input${errors.current_password ? ' error' : ''}`}
                                value={currentPassword}
                                onChange={(e) => { setCurrentPassword(e.target.value); setErrors({}); }}
                                autoComplete="current-password"
                            />
                            {errors.current_password && (
                                <div className="form-error">{errors.current_password[0]}</div>
                            )}
                        </div>
                        <div className="form-row">
                            <label className="form-label" htmlFor="new-password">New password</label>
                            <input
                                id="new-password"
                                type="password"
                                className={`form-input${errors.new_password ? ' error' : ''}`}
                                value={newPassword}
                                onChange={(e) => { setNewPassword(e.target.value); setErrors({}); }}
                                autoComplete="new-password"
                            />
                            {errors.new_password && (
                                <div className="form-error">{errors.new_password[0]}</div>
                            )}
                            <div className="form-help">Minimum 8 characters.</div>
                        </div>
                        <div className="form-row">
                            <label className="form-label" htmlFor="confirm-password">Repeat new password</label>
                            <input
                                id="confirm-password"
                                type="password"
                                className={`form-input${errors.new_password_confirmation ? ' error' : ''}`}
                                value={confirmPassword}
                                onChange={(e) => { setConfirmPassword(e.target.value); setErrors({}); }}
                                autoComplete="new-password"
                            />
                        </div>
                    </div>
                    {success && (
                        <p className="agent-ranking-success" role="status">Password updated successfully.</p>
                    )}
                </div>
                <div className="panel-foot">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={!canSubmit}
                    >
                        {submitting ? <><Loader2 size={14} className="loader-spin" /> Saving&hellip;</> : 'Change password'}
                    </button>
                </div>
            </form>
        </div>
    );
}
