import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from '../pages/SettingsPage';

vi.mock('@/api', () => ({ default: { get: vi.fn(), patch: vi.fn(), post: vi.fn() } }));

import api from '@/api';

const mockedGet = vi.mocked(api.get);
const mockedPatch = vi.mocked(api.patch);
const mockedPost = vi.mocked(api.post);

const stored: Record<string, unknown> = {
    prefill_message: 'Hi agent, I want to deposit',
    deposit_quick_amounts: [200, 500],
    withdrawal_bank_options: ['TeleBirr'],
    onboarding_video_url: null,
    shuffle_live_agents: true,
    pair_mode_enabled: false,
    // Still stored, but nothing on the site reads them.
    agent_hide_after_hours: 12,
    warn_on_offline_click: true,
};

function setup(tab: string, overrides: Record<string, unknown> = {}) {
    const settings = { ...stored, ...overrides };
    mockedGet.mockResolvedValue({ data: { data: { settings, embed_base_url: 'http://localhost:8001' } } });
    mockedPatch.mockImplementation(async (_url: string, body?: unknown) => ({
        data: { data: { settings: { ...settings, ...(body as object) }, embed_base_url: 'http://localhost:8001' } },
    }));
    render(<MemoryRouter initialEntries={[`/admin/settings?tab=${tab}`]}><SettingsPage /></MemoryRouter>);
}

const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));
const expectSaved = (body: object) => waitFor(() => expect(mockedPatch).toHaveBeenCalledWith('/api/admin/settings', body));

beforeEach(() => vi.clearAllMocks());

describe('SettingsPage', () => {
    it('shows the save bar only after a change, and Undo puts things back', async () => {
        setup('deposits');
        const box = await screen.findByLabelText(/Short message/);
        expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
        await userEvent.type(box, '!');
        expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
        await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
        expect(box).toHaveValue('Hi agent, I want to deposit');
        expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    });

    it('sends only what changed', async () => {
        setup('deposits');
        const box = await screen.findByLabelText(/Short message/);
        await userEvent.clear(box);
        await userEvent.type(box, 'New message');
        await save();
        await expectSaved({ prefill_message: 'New message' });
        expect(await screen.findByText('Saved')).toBeInTheDocument();
    });

    it('keeps changes from two tabs in one save', async () => {
        setup('deposits');
        await userEvent.type(await screen.findByLabelText(/Short message/), '!');
        await userEvent.click(screen.getByRole('tab', { name: 'Agent list' }));
        await userEvent.click(screen.getByRole('switch', { name: 'Mix the order of online agents' }));
        await save();
        await expectSaved({ prefill_message: 'Hi agent, I want to deposit!', shuffle_live_agents: false });
    });

    it('shows why a save failed', async () => {
        setup('deposits');
        mockedPatch.mockRejectedValue({ response: { data: { message: 'Too long.' } } });
        await userEvent.type(await screen.findByLabelText(/Short message/), '!');
        await save();
        expect(await screen.findByText('Too long.')).toBeInTheDocument();
    });

    it('lets you type a new amount after a comma', async () => {
        setup('deposits');
        const box = await screen.findByLabelText('Quick amounts (ETB)');
        await userEvent.type(box, ', 1000');
        expect(box).toHaveValue('200, 500, 1000');
        await save();
        await expectSaved({ deposit_quick_amounts: [200, 500, 1000] });
    });

    it('lets you type a new bank on a new line', async () => {
        setup('withdrawals');
        await userEvent.type(await screen.findByLabelText('Banks players can choose'), '{enter}Awash Bank');
        await save();
        await expectSaved({ withdrawal_bank_options: ['TeleBirr', 'Awash Bank'] });
    });

    it('marks a video link that will not work', async () => {
        setup('website');
        const box = await screen.findByLabelText('Video for new players');
        await userEvent.type(box, 'https://example.com/x');
        expect(screen.getByText(/This link will not work/)).toBeInTheDocument();
        await userEvent.clear(box);
        await userEvent.type(box, 'https://youtu.be/abc123');
        await save();
        await expectSaved({ onboarding_video_url: 'https://youtu.be/abc123' });
    });

    it('shows the code for the site', async () => {
        setup('website');
        expect(await screen.findByText(/localhost:8001\/embed\/embed\.js/)).toBeInTheDocument();
    });

    it('does not show settings that do nothing', async () => {
        setup('list');
        await screen.findByText('Agents that players see');
        expect(screen.queryByText(/hide offline agents after/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/warn players/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/not yet/i)).not.toBeInTheDocument();
    });

    it('shows the server error when the password change fails', async () => {
        setup('password');
        mockedPost.mockRejectedValue({ response: { data: { errors: { current_password: ['Current password is incorrect.'] } } } });
        await userEvent.type(screen.getByLabelText('Current password'), 'aaaa');
        await userEvent.type(screen.getByLabelText('New password'), 'bbbb');
        await userEvent.type(screen.getByLabelText('Repeat new password'), 'bbbb');
        await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
        expect(await screen.findByText('Current password is incorrect.')).toBeInTheDocument();
    });
});

describe('Fixed agents per player', () => {
    const pairSwitch = 'Each player keeps the same agents';

    it('hides its options while it is off', async () => {
        setup('list');
        expect(await screen.findByRole('switch', { name: pairSwitch })).toHaveAttribute('aria-checked', 'false');
        expect(screen.queryByLabelText('Agents for each player')).not.toBeInTheDocument();
    });

    it('saves the switch, the number of agents and the change time', async () => {
        setup('list', { player_id_storage_key: 'player.id' });
        await userEvent.click(await screen.findByRole('switch', { name: pairSwitch }));
        expect(screen.queryByText(/Player ID is not set up/)).not.toBeInTheDocument();
        const count = screen.getByLabelText('Agents for each player');
        await userEvent.clear(count);
        await userEvent.type(count, '3');
        await userEvent.click(screen.getByRole('switch', { name: 'Change the agents after some time' }));
        const hours = screen.getByLabelText('Change after (hours)');
        await userEvent.clear(hours);
        await userEvent.type(hours, '36');
        await save();
        await expectSaved({ pair_mode_enabled: true, pair_size: 3, pair_reset_enabled: true, pair_reset_hours: 36 });
    });

    it('warns when the player ID is not set up', async () => {
        setup('list', { pair_mode_enabled: true });
        expect(await screen.findByText(/Player ID is not set up/)).toBeInTheDocument();
    });
});
