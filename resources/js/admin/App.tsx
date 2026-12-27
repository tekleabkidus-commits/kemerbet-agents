import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import PublicOnlyRoute from '@/components/PublicOnlyRoute';
import AdminLayout from '@/components/AdminLayout';
import LoginPage from '@/pages/LoginPage';
import HomePage from '@/pages/HomePage';
import AgentsPage from '@/pages/AgentsPage';
import ReportsPage from '@/pages/ReportsPage';
import SettingsPage from '@/pages/SettingsPage';
import NoticesPage from '@/pages/NoticesPage';

/** Old addresses (bookmarks) open the matching tab, with their filters. */
function OldLink({ to, tab }: { to: string; tab: string }) {
    const params = new URLSearchParams(useLocation().search);
    params.set('tab', tab);
    return <Navigate to={`${to}?${params}`} replace />;
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route element={<PublicOnlyRoute />}>
                        <Route path="/admin/login" element={<LoginPage />} />
                    </Route>
                    <Route element={<ProtectedRoute />}>
                        <Route element={<AdminLayout />}>
                            <Route path="/admin" element={<HomePage />} />
                            <Route path="/admin/agents" element={<AgentsPage />} />
                            <Route path="/admin/reports" element={<ReportsPage />} />
                            <Route path="/admin/notices" element={<NoticesPage />} />
                            <Route path="/admin/settings" element={<SettingsPage />} />

                            <Route path="/admin/analytics" element={<OldLink to="/admin/reports" tab="players" />} />
                            <Route path="/admin/analytics/overview" element={<OldLink to="/admin/reports" tab="players" />} />
                            <Route path="/admin/analytics/customers" element={<OldLink to="/admin/reports" tab="players" />} />
                            <Route path="/admin/analytics/coverage" element={<OldLink to="/admin/reports" tab="players" />} />
                            <Route path="/admin/analytics/agents" element={<OldLink to="/admin/reports" tab="agents" />} />
                            <Route path="/admin/analytics/withdrawals" element={<OldLink to="/admin/reports" tab="withdrawals" />} />
                            <Route path="/admin/activity" element={<OldLink to="/admin/reports" tab="activity" />} />
                            <Route path="/admin/payment-methods" element={<OldLink to="/admin/settings" tab="methods" />} />
                        </Route>
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
