import { describe, it, expect, beforeEach } from 'vitest';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AgentNoticePopup from '../components/AgentNoticePopup';
import TopBar from '../components/TopBar';
import type { NoticeItem } from '../types';

function notice(overrides: Partial<NoticeItem> & Pick<NoticeItem, 'id' | 'body'>): NoticeItem {
  return {
    title: null,
    priority: 'info',
    button_label: null,
    button_url: null,
    popup_min_width: 480,
    popup_min_height: 600,
    popup_border_radius: 0,
    popup_overlay: true,
    popup_dont_show_again: false,
    created_at: '2026-12-02T09:00:00+03:00',
    updated_at: '2026-12-02T09:00:00+03:00',
    ...overrides,
  };
}

const first = notice({
  id: 1,
  title: 'Join the agents Telegram group',
  body: 'Please <strong>join</strong> today.',
  priority: 'urgent',
  button_label: 'Join Telegram group',
  button_url: 'https://t.me/kemerbet_agents',
  popup_dont_show_again: true,
});

const second = notice({
  id: 2,
  title: 'New TeleBirr limits',
  body: 'The daily cap is 15,000 ETB.',
  popup_overlay: false,
});

function Harness({ notices }: { notices: NoticeItem[] }) {
  const [signal, setSignal] = useState(0);
  return (
    <>
      <TopBar
        displayNumber={7}
        isLive
        noticeCount={notices.length}
        onNoticesClick={() => setSignal((value) => value + 1)}
      />
      <AgentNoticePopup notices={notices} openSignal={signal} />
    </>
  );
}

beforeEach(() => {
  localStorage.clear();
});

describe('AgentNoticePopup', () => {
  it('opens on load and renders the action button', async () => {
    render(<Harness notices={[first]} />);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Join the agents Telegram group' })).toBeInTheDocument();
    expect(screen.getByText('join')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Join Telegram group →' });
    expect(link).toHaveAttribute('href', 'https://t.me/kemerbet_agents');
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('checkbox', { name: "Don't show again" })).toBeInTheDocument();
  });

  it('does not render a button when the label or url is missing', async () => {
    render(<Harness notices={[second]} />);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: "Don't show again" })).not.toBeInTheDocument();
    expect(document.querySelector('.nb-backdrop')).toHaveClass('is-clear');
  });

  it('remembers OK until the notice is edited, then shows it again', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Harness notices={[second]} />);
    await user.click(await screen.findByRole('button', { name: 'OK, got it' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<Harness notices={[second]} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<Harness notices={[{ ...second, updated_at: '2026-12-02T12:00:00+03:00' }]} />);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('never shows a notice again when Dont show again is checked', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Harness notices={[first]} />);
    await user.click(await screen.findByRole('checkbox', { name: "Don't show again" }));
    await user.click(screen.getByRole('button', { name: 'OK, got it' }));

    rerender(<Harness notices={[{ ...first, updated_at: '2026-12-03T09:00:00+03:00', body: 'Edited copy' }]} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<Harness notices={[{ ...first, updated_at: '2026-12-03T09:00:00+03:00' }, second]} />);
    expect(await screen.findByRole('heading', { name: 'New TeleBirr limits' })).toBeInTheDocument();
    expect(screen.queryByText('Edited copy')).not.toBeInTheDocument();
  });

  it('reopens from the top bar bell and pages notices', async () => {
    const user = userEvent.setup();
    render(<Harness notices={[first, second]} />);
    await user.click(await screen.findByRole('button', { name: 'OK, got it' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Notices, 2' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'New TeleBirr limits' })).toBeInTheDocument();
  });
});
