import { useState, useRef, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const passwordRef = useRef<HTMLInputElement>(null);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const result = await login(email.trim(), password);

        if (result.ok) {
            navigate('/admin', { replace: true });
        } else {
            setError(result.error ?? 'Login failed.');
            setIsSubmitting(false);
            passwordRef.current?.focus();
            passwordRef.current?.select();
        }
    }

    return (
        <div className="login-body">
            <div className="login-wrap">
                <div className="app-logo">KEMER</div>
                <div className="login-card">
                    <h1>Back office</h1>
                    {error && <div className="alert alert-error" role="alert">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <label className="form-label" htmlFor="admin-login-email">Email</label>
                            <input
                                type="email"
                                id="admin-login-email"
                                className="form-input"
                                autoComplete="username"
                                required
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                            />
                        </div>
                        <div className="form-row">
                            <label className="form-label" htmlFor="admin-login-password">Password</label>
                            <input
                                ref={passwordRef}
                                type="password"
                                id="admin-login-password"
                                className="form-input"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
