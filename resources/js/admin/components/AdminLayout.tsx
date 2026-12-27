import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, Home, LogOut, Megaphone, Settings2, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const PAGES = [
    { label: 'Home', to: '/admin', icon: Home, end: true },
    { label: 'Agents', to: '/admin/agents', icon: Users, end: false },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3, end: false },
    { label: 'Notices', to: '/admin/notices', icon: Megaphone, end: false },
    { label: 'Settings', to: '/admin/settings', icon: Settings2, end: false },
];

function PageLinks() {
    return (
        <>
            {PAGES.map(({ label, to, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={({ isActive }) => `app-link${isActive ? ' is-active' : ''}`}>
                    <Icon size={20} aria-hidden="true" />
                    {label}
                </NavLink>
            ))}
        </>
    );
}

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState('');

    async function handleLogout() {
        if (loggingOut) return;
        setLoggingOut(true);
        setLogoutError('');
        try {
            await logout();
            navigate('/admin/login', { replace: true });
        } catch {
            setLogoutError('Could not sign out. Please try again.');
        } finally {
            setLoggingOut(false);
        }
    }

    const signOut = (
        <button type="button" className="app-link" onClick={handleLogout} disabled={loggingOut}>
            <LogOut size={20} aria-hidden="true" />
            {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
    );

    return (
        <div className="app">
            <aside className="app-side">
                <NavLink to="/admin" className="app-logo">KEMER</NavLink>
                <nav className="app-nav" aria-label="Main">
                    <PageLinks />
                </nav>
                <div className="app-user">
                    <div className="app-user-name">{user?.name ?? 'Admin'}</div>
                    {logoutError && <p className="app-error" role="alert">{logoutError}</p>}
                    {signOut}
                </div>
            </aside>

            <header className="app-top">
                <NavLink to="/admin" className="app-logo">KEMER</NavLink>
                {signOut}
            </header>

            <main className="main">
                <Outlet />
            </main>

            <nav className="app-bottom" aria-label="Main">
                <PageLinks />
            </nav>
        </div>
    );
}
