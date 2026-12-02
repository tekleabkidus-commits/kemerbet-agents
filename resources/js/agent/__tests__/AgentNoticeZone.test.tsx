import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AgentNoticeZone from '../components/AgentNoticeZone';
import type { NoticeItem } from '../types';

function notice(overrides: Partial<NoticeItem> & Pick<NoticeItem, 'id' | 'body'>): NoticeItem {
  return {
    title: null,
    priority: 'info',
    button_label: null,
    button_url: null,
    created_at: '2026-12-02T09:00:00+03:00',
    ...overrides,
  };
}

const hero = notice({
  id: 1,
  title: 'Join the agents Telegram group',
  body: 'All payout updates and daily reminders are moving to the group.',
  priority: 'urgent',
  button_label: 'Join Telegram group',
  button_url: 'https://t.me/kemerbet_agents',
});

const withChip = notice({
  id: 2,
  title: 'New TeleBirr limits',
  body: 'The daily TeleBirr cap is now 15,000 ETB per player.',
  button_label: 'Watch video',
  button_url: 'https://example.com/limits',
});

const plain = notice({
  id: 3,
  title: 'Stay online Friday and Saturday',
  body: 'Please stay live until 11:00 PM EAT on Friday and Saturday.',
});

describe('AgentNoticeZone', () => {
  it('renders nothing when there are no notices', () => {
    const { container } = render(<AgentNoticeZone notices={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders the hero card with a full-width button when label and url are set', () => {
    render(<AgentNoticeZone notices={[hero]} />);

    expect(screen.getByRole('region', { name: 'Notice board' })).toBeInTheDocument();
    expect(screen.getByText('1 new')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Join the agents Telegram group' })).toBeInTheDocument();
    expect(screen.getByText(hero.body)).toBeInTheDocument();

    const link = screen.getByRole('link', { name: 'Join Telegram group →' });
    expect(link).toHaveAttribute('href', 'https://t.me/kemerbet_agents');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveClass('nb-btn');
    expect(screen.queryByRole('button', { name: /Show all/ })).not.toBeInTheDocument();
  });

  it('omits the button when the label or url is missing or not http(s)', () => {
    render(
      <AgentNoticeZone
        notices={[
          notice({ id: 4, title: 'No action', body: 'Read this only.' }),
          notice({
            id: 5,
            title: 'Broken link',
            body: 'This label has no usable url.',
            button_label: 'Do not open',
            button_url: 'javascript:alert(1)',
          }),
        ]}
      />,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Read this only.')).toBeInTheDocument();
    expect(screen.getByText('This label has no usable url.')).toBeInTheDocument();
  });

  it('collapses extra notices behind Show all and expands them', async () => {
    const user = userEvent.setup();
    render(<AgentNoticeZone notices={[hero, withChip, plain]} />);

    expect(screen.getByText('3 new')).toBeInTheDocument();
    expect(screen.getByText('New TeleBirr limits')).toBeInTheDocument();
    expect(screen.queryByText(withChip.body)).not.toBeInTheDocument();
    expect(screen.queryByText(plain.body)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Watch video →' })).toHaveClass('nb-chip');

    await user.click(screen.getByRole('button', { name: 'Show all (3)' }));

    expect(screen.getByText(withChip.body)).toBeInTheDocument();
    expect(screen.getByText(plain.body)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Watch video →' })).toHaveClass('nb-btn');
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: 'Show less' }));

    expect(screen.queryByText(withChip.body)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show all (3)' })).toHaveAttribute('aria-expanded', 'false');
  });
});
