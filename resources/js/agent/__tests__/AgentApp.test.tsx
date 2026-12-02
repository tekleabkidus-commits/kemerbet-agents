import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AgentApp from '../AgentApp';
import { extend, fetchState, goOffline, goOnline } from '../api';
import { formatEatClock } from '../format';
import type { AgentState, DisabledAgentState, NoticeItem } from '../types';

vi.mock('../api', () => ({
  fetchState: vi.fn(),
  goOnline: vi.fn(),
  extend: vi.fn(),
  goOffline: vi.fn(),
  updateWithdrawal: vi.fn(),
  subscribe: vi.fn(),
  unsubscribe: vi.fn(),
}));

const TOKEN = 'agent-token';

function notice(): NoticeItem {
  return {
    id: 1,
    title: 'Join the agents Telegram group',
    body: 'All payout updates and daily reminders are moving to the group.',
    priority: 'urgent',
    button_label: 'Join Telegram group',
    button_url: 'https://t.me/kemerbet_agents',
    created_at: new Date().toISOString(),
  };
}

function makeState(overrides: Partial<AgentState> = {}): AgentState {
  const liveUntil = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const base: AgentState = {
    agent: { display_number: 7, telegram_username: 'agent07', is_disabled: false },
    status: {
      is_live: true,
      live_until: liveUntil,
      total_duration_minutes: 120,
    },
    metrics: {
      clicks_today: 38,
      clicks_yesterday: 31,
      live_time_today_minutes: 222,
      sessions_today: 4,
    },
    recent_activity: [
      {
        event_type: 'went_online',
        description: '2 hour session',
        created_at: new Date().toISOString(),
      },
      {
        event_type: 'went_offline',
        description: 'Session ended',
        created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      },
      {
        event_type: 'extended',
        description: 'Extended to 1 hour',
        created_at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      },
    ],
    available_durations: [15, 30, 45, 60, 120],
    recommended_duration: 120,
    token_suffix: 'a91c',
    withdrawal: {
      accepts_withdrawals: true,
      withdrawal_max: 10000,
      withdrawal_id: 'KB-4821',
      global_min: 1000,
      global_max_default: 30000,
    },
    notices: [],
  };

  return {
    ...base,
    ...overrides,
    agent: { ...base.agent, ...overrides.agent },
    status: { ...base.status, ...overrides.status },
    metrics: { ...base.metrics, ...overrides.metrics },
    withdrawal: { ...base.withdrawal, ...overrides.withdrawal },
  };
}

function buttonNamed(name: string) {
  return screen.getByRole('button', {
    name: (value) => value.replace(/\s+/g, ' ').trim() === name,
  });
}

describe('Agent dashboard', () => {
  beforeEach(() => {
    vi.stubGlobal('Notification', {
      permission: 'granted',
      requestPermission: vi.fn().mockResolvedValue('granted'),
    });
    vi.mocked(fetchState).mockReset();
    vi.mocked(goOnline).mockReset();
    vi.mocked(extend).mockReset();
    localStorage.clear();
    vi.mocked(goOffline).mockReset();
    vi.mocked(goOnline).mockImplementation(async () => makeState());
    vi.mocked(extend).mockImplementation(async () => makeState());
    vi.mocked(goOffline).mockImplementation(async () =>
      makeState({
        status: { is_live: false, live_until: null, total_duration_minutes: null },
      }),
    );
  });

  it('shows the online dashboard and resets the timer to the picked length', async () => {
    const user = userEvent.setup();
    const state = makeState({ notices: [notice()] });
    vi.mocked(fetchState).mockResolvedValue(state);

    render(<AgentApp token={TOKEN} />);

    expect(await screen.findByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByText('Agent #07')).toBeInTheDocument();
    expect(screen.getByText('VISIBLE TO PLAYERS')).toBeInTheDocument();
    expect(screen.getByText(/time remaining of your 2 hour session/)).toBeInTheDocument();
    expect(screen.getByText(/^\d+:\d{2}:\d{2}$/)).toBeInTheDocument();

    const ends = document.querySelector('.o2-ends');
    expect(ends?.textContent).toContain('ends');
    expect(ends?.textContent).toContain(formatEatClock(state.status.live_until as string, true));

    const bar = screen.getByRole('progressbar', { name: 'Session time remaining' });
    expect(Number(bar.getAttribute('aria-valuenow'))).toBeGreaterThan(90);
    expect(screen.getByText(/\d+% left/)).toBeInTheDocument();
    expect(screen.getByText(/Started /)).toBeInTheDocument();

    const online = screen.getByText('Online today').closest('.o2-tile');
    expect(online?.querySelector('b')?.textContent).toBe('3h 42m');
    expect(online?.querySelector('em')?.textContent).toBe('4 sessions');

    const taps = screen.getByText('Taps today').closest('.o2-tile');
    expect(taps?.querySelector('b')?.textContent).toBe('38');
    expect(taps?.querySelector('em')?.textContent).toBe('▲ 7 vs yesterday (31)');

    expect(screen.getByText('2 hour session').closest('li')?.querySelector('.on')).toBeTruthy();
    expect(screen.getByText('Session ended')).toBeInTheDocument();
    expect(screen.getByText('Extended to 1 hour').closest('li')?.querySelector('.ex')).toBeTruthy();
    expect(screen.getByText('today')).toBeInTheDocument();

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Join the agents Telegram group')).toBeInTheDocument();
    const noticeButton = screen.getByRole('button', { name: 'Notices, 1' });
    expect(noticeButton).toHaveClass('ag-notice-bell');
    expect(document.querySelector('.o2-right')?.contains(noticeButton)).toBe(true);

    expect(screen.getByText('KB-4821')).toBeInTheDocument();
    expect(screen.getByText(/Range 1,000/)).toBeInTheDocument();
    expect(screen.getByText(/Only an admin can change this ID/)).toBeInTheDocument();
    expect(buttonNamed('Save withdrawal settings')).toBeDisabled();
    expect(screen.getByText(/Enabled/)).toBeInTheDocument();
    expect(screen.getByText(/a91c/)).toBeInTheDocument();
    expect(screen.getByText(/isn't added to the time left/)).toBeInTheDocument();
    expect(screen.getByText('Up to 120 min until 10:59 PM EAT')).toBeInTheDocument();

    expect(buttonNamed('120 minutes')).toHaveAttribute('aria-pressed', 'true');
    await user.click(buttonNamed('45 minutes'));
    expect(extend).not.toHaveBeenCalled();
    expect(goOnline).not.toHaveBeenCalled();
    expect(buttonNamed('Reset to 45 min')).toBeInTheDocument();

    await user.click(buttonNamed('Reset to 45 min'));
    await waitFor(() => expect(extend).toHaveBeenCalledWith(TOKEN, 45));
    expect(goOnline).not.toHaveBeenCalled();

    const sheet = document.querySelector('.modal-backdrop');
    expect(sheet).not.toHaveClass('show');
    await user.click(buttonNamed('Go offline'));
    expect(sheet).toHaveClass('show');
    expect(screen.getByText('Go offline now?')).toBeInTheDocument();
    await user.click(buttonNamed('Stay live'));
    expect(sheet).not.toHaveClass('show');
    expect(goOffline).not.toHaveBeenCalled();

    await user.click(buttonNamed('Go offline'));
    await user.click(buttonNamed('Yes, go offline'));
    await waitFor(() => expect(goOffline).toHaveBeenCalledWith(TOKEN));
  });

  it('shows the offline dashboard and goes online for the picked length', async () => {
    const user = userEvent.setup();
    const lastLive = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    vi.mocked(fetchState).mockResolvedValue(
      makeState({
        status: { is_live: false, live_until: null, total_duration_minutes: null },
        metrics: {
          clicks_today: 29,
          clicks_yesterday: 31,
          live_time_today_minutes: 171,
          sessions_today: 3,
        },
        recent_activity: [
          { event_type: 'went_offline', description: 'Session ended', created_at: lastLive },
          {
            event_type: 'went_online',
            description: '1 hour session',
            created_at: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
          },
          {
            event_type: 'session_expired',
            description: 'Session expired',
            created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          },
        ],
      }),
    );

    render(<AgentApp token={TOKEN} />);

    expect(await screen.findByText('YOU ARE OFFLINE')).toBeInTheDocument();
    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByText(/Players can't see you/)).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    const ends = document.querySelector('.o2-ends');
    expect(ends?.textContent).toContain('last live');
    expect(ends?.textContent).toContain(formatEatClock(lastLive, true));

    const online = screen.getByText('Online today').closest('.o2-tile');
    expect(online?.querySelector('b')?.textContent).toBe('2h 51m');
    expect(online?.querySelector('em')?.textContent).toBe('3 sessions');
    const taps = screen.getByText('Taps today').closest('.o2-tile');
    expect(taps?.classList.contains('b')).toBe(true);
    expect(taps?.querySelector('em')?.textContent).toBe('▼ 2 vs yesterday (31)');

    expect(screen.getByText('Session expired').closest('li')?.querySelector('.of')).toBeTruthy();
    expect(screen.getByText(/Choose how long you'll be live/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: (value) => value.trim() === 'Go offline' })).not.toBeInTheDocument();

    await user.click(buttonNamed('Go online for 120 min'));
    await waitFor(() => expect(goOnline).toHaveBeenCalledWith(TOKEN, 120));
    expect(extend).not.toHaveBeenCalled();
  });

  it('hides 120 minutes after the 11 PM cutoff and still extends by resetting', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchState).mockResolvedValue(
      makeState({
        available_durations: [15, 30, 45, 60],
        recommended_duration: null,
      }),
    );

    render(<AgentApp token={TOKEN} />);

    expect(await screen.findByText('Up to 60 min until 6:59 AM EAT')).toBeInTheDocument();
    expect(buttonNamed('120 minutes')).toBeDisabled();
    expect(buttonNamed('60 minutes')).toHaveAttribute('aria-pressed', 'true');

    await user.click(buttonNamed('60 minutes'));
    expect(extend).not.toHaveBeenCalled();
    await user.click(buttonNamed('Reset to 60 min'));
    await waitFor(() => expect(extend).toHaveBeenCalledWith(TOKEN, 60));
  });

  it('shows an em dash when stat values are null and an empty activity list', async () => {
    vi.mocked(fetchState).mockResolvedValue(
      makeState({
        metrics: {
          clicks_today: null,
          clicks_yesterday: null,
          live_time_today_minutes: null,
          sessions_today: null,
        },
        recent_activity: [],
      }),
    );

    render(<AgentApp token={TOKEN} />);

    expect(await screen.findByText('VISIBLE TO PLAYERS')).toBeInTheDocument();

    const online = screen.getByText('Online today').closest('.o2-tile');
    expect(online?.querySelector('b')?.textContent).toBe('—');
    expect(online?.querySelector('em')?.textContent).toBe('—');

    const taps = screen.getByText('Taps today').closest('.o2-tile');
    expect(taps?.querySelector('b')?.textContent).toBe('—');
    expect(taps?.querySelector('em')).toBeNull();

    expect(screen.getByText('No activity yet')).toBeInTheDocument();
  });

  it('shows the disabled state without session controls', async () => {
    const disabled: DisabledAgentState = {
      agent: { display_number: 7, telegram_username: 'agent07', is_disabled: true },
    };
    vi.mocked(fetchState).mockResolvedValue(disabled);

    render(<AgentApp token={TOKEN} />);

    expect(await screen.findByRole('heading', { name: 'Account disabled' })).toBeInTheDocument();
    expect(screen.getByText('Agent #07')).toBeInTheDocument();
    expect(screen.getByText(/@agent07/)).toBeInTheDocument();
    expect(screen.getByText(/contact admin/i)).toBeInTheDocument();
    expect(screen.queryByText('VISIBLE TO PLAYERS')).not.toBeInTheDocument();
    expect(screen.queryByText('YOU ARE OFFLINE')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Go online/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reset to/ })).not.toBeInTheDocument();
  });

  it('asks for notification permission from the header bell', async () => {
    const user = userEvent.setup();
    const requestPermission = vi.fn().mockResolvedValue('granted');
    vi.stubGlobal('Notification', { permission: 'default', requestPermission });
    vi.mocked(fetchState).mockResolvedValue(makeState());

    render(<AgentApp token={TOKEN} />);

    expect(await screen.findByRole('button', { name: 'Enable' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(requestPermission).toHaveBeenCalled();
    expect(await screen.findByText(/Enabled/)).toBeInTheDocument();
  });
});
