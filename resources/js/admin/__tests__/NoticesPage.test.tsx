import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import NoticesPage from '../pages/NoticesPage';

// Mock api
vi.mock('@/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}));

import api from '@/api';

const mockedGet = vi.mocked(api.get);
const mockedPost = vi.mocked(api.post);
const mockedPut = vi.mocked(api.put);

// --- Mock data ---

const mockNotices = [
    {
        id: 1,
        title: 'Payout change',
        body: 'Payouts move to Fridays.',
        priority: 'urgent',
        is_active: true,
        starts_at: null,
        ends_at: null,
        send_push: false,
        status: 'active',
        created_at: '2026-08-14T10:00:00+03:00',
    },
    {
        id: 2,
        title: null,
        body: 'Old maintenance window notice.',
        priority: 'info',
        is_active: true,
        starts_at: null,
        ends_at: '2026-08-01T00:00:00+03:00',
        send_push: false,
        status: 'expired',
        created_at: '2026-07-20T10:00:00+03:00',
    },
];

function setupMocks() {
    mockedGet.mockResolvedValue({
        data: {
            data: mockNotices,
            meta: { current_page: 1, last_page: 1, per_page: 100, total: 2 },
        },
    });
}

function renderPage() {
    return render(
        <MemoryRouter>
            <NoticesPage />
        </MemoryRouter>,
    );
}

beforeEach(() => {
    vi.clearAllMocks();
});

describe('NoticesPage', () => {
    // 1. Renders list of notices from API with badges
    it('renders list of notices from API', async () => {
        setupMocks();

        renderPage();

        await waitFor(() => {
            expect(screen.getByText('Payout change')).toBeInTheDocument();
        });

        expect(screen.getByText('Payouts move to Fridays.')).toBeInTheDocument();
        expect(screen.getByText('Old maintenance window notice.')).toBeInTheDocument();
        expect(screen.getByText('Urgent')).toBeInTheDocument();
        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('Expired')).toBeInTheDocument();
    });

    // 2. Creates a notice via the modal
    it('creates a notice', async () => {
        setupMocks();
        mockedPost.mockResolvedValue({ data: { data: { ...mockNotices[0], id: 3 } } });

        const user = userEvent.setup();

        renderPage();

        await waitFor(() => {
            expect(screen.getByText('Payout change')).toBeInTheDocument();
        });

        await user.click(screen.getByRole('button', { name: 'New notice' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByRole('combobox', { name: 'Agent display' })).toHaveValue('board');
        expect(screen.getByText('Notice board preview')).toBeInTheDocument();
        expect(screen.queryByText('Agent popup settings')).not.toBeInTheDocument();
        expect(screen.queryByText('OK, got it')).not.toBeInTheDocument();

        await user.type(
            screen.getByRole('textbox', { name: 'Message' }),
            'System maintenance tonight',
        );
        await user.type(screen.getByPlaceholderText('Join Telegram group'), 'Join Telegram group');
        await user.type(
            screen.getByPlaceholderText('https://t.me/kemerbet_agents'),
            'https://t.me/kemerbet_agents',
        );
        await user.click(screen.getByText('Send push notification to agents'));
        await user.click(screen.getByText('Save'));

        await waitFor(() => {
            expect(mockedPost).toHaveBeenCalledWith('/api/admin/notices', {
                title: null,
                body: 'System maintenance tonight',
                priority: 'info',
                audience: 'agent',
                agent_display_mode: 'board',
                video_url: null,
                button_label: 'Join Telegram group',
                button_url: 'https://t.me/kemerbet_agents',
                popup_min_width: 480,
                popup_min_height: 600,
                popup_border_radius: 0,
                popup_overlay: true,
                popup_dont_show_again: false,
                is_active: true,
                starts_at: null,
                ends_at: null,
                send_push: true,
            });
        });
    });

    it('lets an admin choose an agent popup for a notice shared with players', async () => {
        setupMocks();
        mockedPost.mockResolvedValue({ data: { data: { ...mockNotices[0], id: 3 } } });
        const user = userEvent.setup();
        renderPage();
        await screen.findByText('Payout change');

        await user.click(screen.getByRole('button', { name: 'New notice' }));
        await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Shared announcement');
        await user.selectOptions(screen.getByRole('combobox', { name: /Audience/ }), 'both');
        await user.selectOptions(screen.getByRole('combobox', { name: 'Agent display' }), 'popup');

        expect(screen.getByText(/Players always see a notice board above the how-to video/)).toBeInTheDocument();
        expect(screen.getByText('Agent popup settings')).toBeInTheDocument();
        expect(screen.getByText('Agent popup preview')).toBeInTheDocument();
        expect(screen.getByText('OK, got it')).toBeInTheDocument();

        await user.click(screen.getByText('Save'));
        await waitFor(() => expect(mockedPost).toHaveBeenCalledWith('/api/admin/notices', expect.objectContaining({
            audience: 'both',
            agent_display_mode: 'popup',
            body: 'Shared announcement',
        })));
    });

    it('shows players a board preview even when the retained agent mode is popup', async () => {
        setupMocks();
        mockedPost.mockResolvedValue({ data: { data: { ...mockNotices[0], id: 3 } } });
        const user = userEvent.setup();
        renderPage();
        await screen.findByText('Payout change');

        await user.click(screen.getByRole('button', { name: 'New notice' }));
        await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Player announcement');
        await user.selectOptions(screen.getByRole('combobox', { name: 'Agent display' }), 'popup');
        await user.selectOptions(screen.getByRole('combobox', { name: /Audience/ }), 'player');

        expect(screen.queryByRole('combobox', { name: 'Agent display' })).not.toBeInTheDocument();
        expect(screen.queryByText('Agent popup settings')).not.toBeInTheDocument();
        expect(screen.queryByText('Agent popup preview')).not.toBeInTheDocument();
        expect(screen.queryByText('OK, got it')).not.toBeInTheDocument();
        expect(screen.getByText('Notice board preview')).toBeInTheDocument();
        expect(screen.getByText(/The popup option applies only to agents/)).toBeInTheDocument();

        await user.click(screen.getByText('Save'));
        await waitFor(() => expect(mockedPost).toHaveBeenCalledWith('/api/admin/notices', expect.objectContaining({
            audience: 'player',
            body: 'Player announcement',
        })));
    });

    it.each([
        ['board', 'board'],
        ['popup', 'popup'],
        [undefined, 'popup'],
    ])('preserves an existing %s agent display mode when editing', async (storedMode, expectedMode) => {
        mockedGet.mockResolvedValue({ data: { data: [{ ...mockNotices[0], agent_display_mode: storedMode }] } });
        mockedPut.mockResolvedValue({ data: { data: mockNotices[0] } });
        const user = userEvent.setup();
        renderPage();
        await screen.findByText('Payout change');

        await user.click(screen.getByTitle('Edit'));
        expect(screen.getByRole('combobox', { name: 'Agent display' })).toHaveValue(expectedMode);
        if (expectedMode === 'board') {
            expect(screen.queryByText('Agent popup settings')).not.toBeInTheDocument();
        } else {
            expect(screen.getByText('Agent popup settings')).toBeInTheDocument();
        }
        await user.click(screen.getByText('Save'));

        await waitFor(() => expect(mockedPut).toHaveBeenCalledWith('/api/admin/notices/1', expect.objectContaining({
            agent_display_mode: expectedMode,
        })));
    });

    it('switches an existing popup notice to a board without changing its popup options', async () => {
        mockedGet.mockResolvedValue({ data: { data: [{
            ...mockNotices[0],
            agent_display_mode: 'popup',
            popup_min_width: 620,
            popup_min_height: 700,
            popup_border_radius: 16,
            popup_overlay: false,
            popup_dont_show_again: true,
        }] } });
        mockedPut.mockResolvedValue({ data: { data: mockNotices[0] } });
        const user = userEvent.setup();
        renderPage();
        await screen.findByText('Payout change');

        await user.click(screen.getByTitle('Edit'));
        await user.selectOptions(screen.getByRole('combobox', { name: 'Agent display' }), 'board');
        expect(screen.queryByText('Agent popup settings')).not.toBeInTheDocument();
        expect(screen.queryByText('OK, got it')).not.toBeInTheDocument();
        expect(screen.getByText('Notice board preview')).toBeInTheDocument();
        await user.click(screen.getByText('Save'));

        await waitFor(() => expect(mockedPut).toHaveBeenCalledWith('/api/admin/notices/1', expect.objectContaining({
            agent_display_mode: 'board',
            popup_min_width: 620,
            popup_min_height: 700,
            popup_border_radius: 16,
            popup_overlay: false,
            popup_dont_show_again: true,
        })));
    });
});
