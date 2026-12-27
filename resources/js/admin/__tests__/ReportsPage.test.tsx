import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ReportsPage from '../pages/ReportsPage';

vi.mock('recharts', async () => {
    const actual = await vi.importActual('recharts');
    return { ...(actual as object), ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div> };
});
vi.mock('@/api', () => ({ default: { get: vi.fn() } }));

import api from '@/api';

const mockedGet = vi.mocked(api.get);
const called = (part: string) => mockedGet.mock.calls.some(([url]) => String(url).includes(part));

const row = (n: number, minutes: number, clicks: number) => ({
    agent_id: n, display_number: n, telegram_username: `agent${n}`, deposit_clicks: clicks, minutes_live: minutes,
    clicks_per_hour_online: clicks / (minutes / 60), uptime_days: 0.5,
});
const funnel = { total_visits: 500, unique_visitors: 400, deposit_clicks: 120, unique_clickers: 90 };

const RESPONSES: Record<string, unknown> = {
    'agent-performance': { agents: [row(3, 60, 30), row(12, 600, 10)] },
    funnel: { current: funnel, previous: { ...funnel, unique_visitors: 300 } },
    timeline: [],
    coverage: { live_matrix: [], clicks_matrix: [], gap_hours: [0, 3, 4].map((hour) => ({ date: '2026-05-09', hour })) },
    traffic: { referrers: [], devices: { mobile: 9, desktop: 1, other: 0 }, new_vs_returning: { new: 5, returning: 5 } },
    'clicks-insights': { offline_click_attempts: 14 },
    'withdrawal-demand': { total_requests: 6, total_amount: 61000, avg_amount: 10166.67, unmet: 2, by_amount: [], by_hour: [] },
};

const renderPage = (search = '') => render(
    <MemoryRouter initialEntries={[`/admin/reports${search}`]}><ReportsPage /></MemoryRouter>,
);
const agentOrder = () => within(screen.getByRole('table')).getAllByText(/^Agent \d+$/).map((el) => el.textContent);

beforeEach(() => {
    vi.clearAllMocks();
    mockedGet.mockImplementation((url: string) => {
        if (url.includes('/activity')) return Promise.resolve({ data: { data: [], meta: { current_page: 1, last_page: 1, per_page: 50, total: 0 } } });
        const name = /stats\/([\w-]+)/.exec(url)?.[1] ?? '';
        return name in RESPONSES ? Promise.resolve({ data: { data: RESPONSES[name] } }) : Promise.reject(new Error(url));
    });
});

describe('ReportsPage', () => {
    it('opens on agents, ranked by time online for the last 7 days', async () => {
        renderPage();
        await screen.findByText('Who stayed online most');
        expect(agentOrder()).toEqual(['Agent 12', 'Agent 3']);
        expect(called('agent-performance?range=7d')).toBe(true);
    });

    it('sorts by another column', async () => {
        renderPage();
        await userEvent.click(await screen.findByRole('button', { name: 'Clicks' }));
        expect(agentOrder()).toEqual(['Agent 3', 'Agent 12']);
    });

    it('keeps the chosen dates when switching tabs', async () => {
        renderPage();
        await userEvent.selectOptions(screen.getByLabelText('Dates'), '30d');
        await waitFor(() => expect(called('agent-performance?range=30d')).toBe(true));
        await userEvent.click(screen.getByRole('tab', { name: 'Withdrawals' }));
        expect(await screen.findByText('61,000 ETB')).toBeInTheDocument();
        expect(called('withdrawal-demand?range=30d')).toBe(true);
    });

    it('reads custom dates from the address', async () => {
        renderPage('?tab=withdrawals&range=custom&from=2026-05-01&to=2026-05-09');
        await screen.findByText('61,000 ETB');
        expect(called('range=custom&from=2026-05-01&to=2026-05-09')).toBe(true);
    });

    it('shows player numbers and hours without an agent', async () => {
        renderPage('?tab=players');
        expect(await screen.findByText('300 the period before')).toBeInTheDocument();
        expect(screen.getByText('23%')).toBeInTheDocument();
        expect(screen.getByText('14')).toBeInTheDocument();
        expect(screen.getByText('00:00 to 01:00, 03:00 to 05:00')).toBeInTheDocument();
    });

    it('offers a retry when a report fails', async () => {
        mockedGet.mockRejectedValue(new Error('down'));
        renderPage();
        expect(await screen.findByText('Retry')).toBeInTheDocument();
    });

    it('shows the activity tab with its own filters', async () => {
        renderPage('?tab=activity&agent_id=7');
        expect(await screen.findByText('No events match your filters')).toBeInTheDocument();
        expect(called('agent_id=7')).toBe(true);
        expect(screen.queryByLabelText('Dates')).not.toBeInTheDocument();
    });
});
