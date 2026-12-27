import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage, { findAttention } from '../pages/HomePage';

vi.mock('@/api', () => ({ default: { get: vi.fn() } }));

import api from '@/api';

const mockedGet = vi.mocked(api.get);

const agent = (n: number, status: 'live' | 'offline' = 'offline') => ({
    id: n, display_number: n, telegram_username: `agent${n}`, status: 'active', computed_status: status,
    seconds_remaining: status === 'live' ? 4560 : null,
});
const work = (n: number, minutes: number, clicks: number) => ({
    agent_id: n, display_number: n, telegram_username: `agent${n}`, deposit_clicks: clicks, minutes_live: minutes,
    clicks_per_hour_online: minutes > 0 ? clicks / (minutes / 60) : null,
});

function setup(agents = [agent(7, 'live'), agent(9)], rows = [work(7, 380, 8), work(9, 0, 0)]) {
    mockedGet.mockImplementation((url: string) => {
        if (url.includes('/agents')) return Promise.resolve({ data: { data: agents } });
        if (url.includes('range=custom')) return Promise.resolve({ data: { data: { unique_visitors: 40, deposit_clicks: 21 } } });
        if (url.includes('overview')) return Promise.resolve({ data: { data: { unique_visitors: 50, deposit_clicks: 212 } } });
        if (url.includes('agent-performance')) return Promise.resolve({ data: { data: { agents: rows } } });
        if (url.includes('withdrawal-demand')) return Promise.resolve({ data: { data: { total_requests: 6, total_amount: 61000 } } });
        return Promise.reject(new Error(`unexpected url: ${url}`));
    });
}

const renderPage = () => render(<MemoryRouter><HomePage /></MemoryRouter>);

beforeEach(() => vi.clearAllMocks());

describe('HomePage', () => {
    it('shows today, next to yesterday', async () => {
        setup();
        renderPage();
        expect(await screen.findByText('1 of 2')).toBeInTheDocument();
        expect(screen.getByText('212')).toBeInTheDocument();
        expect(await screen.findByText('21 yesterday')).toBeInTheDocument();
        expect(screen.getByText('61,000 ETB asked')).toBeInTheDocument();
    });

    it('lists only agents who worked today, with clicks per hour', async () => {
        setup();
        renderPage();
        const table = await screen.findByRole('table');
        expect(within(table).getByText('Agent 7')).toBeInTheDocument();
        expect(within(table).getByText('6h 20m')).toBeInTheDocument();
        expect(within(table).getByText('1.3')).toBeInTheDocument();
        expect(within(table).queryByText('Agent 9')).not.toBeInTheDocument();
    });

    it('shows an error with a retry button when loading fails', async () => {
        mockedGet.mockRejectedValue(new Error('down'));
        renderPage();
        expect(await screen.findByText('Retry')).toBeInTheDocument();
    });
});

describe('findAttention', () => {
    const titles = (...args: Parameters<typeof findAttention>) => findAttention(...args).map((i) => i.title);

    it('finds overworked agents, agents without work, and absent agents', () => {
        const agents = [agent(1, 'live'), agent(2, 'live'), agent(3, 'live'), agent(4)];
        expect(findAttention(agents, [work(1, 120, 20), work(2, 120, 1), work(3, 120, 0)])).toEqual([
            { title: 'Much more work than the others', detail: 'Agent 1: at least twice the average per hour.' },
            { title: 'Online, but no work today', detail: 'Agent 3: online an hour or more, no clicks.' },
            { title: 'Not online today', detail: 'Agent 4.' },
        ]);
    });

    it('says when nobody is online', () => {
        expect(titles([agent(1)], [work(1, 90, 2)])).toEqual(['No agent is online now']);
    });

    it('does not judge agents online for less than an hour', () => {
        expect(titles([agent(1, 'live'), agent(2, 'live')], [work(1, 10, 5), work(2, 40, 0)])).toEqual([]);
    });

    it('is empty when the work is shared evenly', () => {
        expect(titles([agent(1, 'live'), agent(2, 'live')], [work(1, 120, 4), work(2, 60, 2)])).toEqual([]);
    });
});
