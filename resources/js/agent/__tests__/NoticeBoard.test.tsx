import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NoticeBoard from '../components/NoticeBoard';
import type { NoticeItem } from '../types';

function notice(overrides: Partial<NoticeItem> = {}): NoticeItem {
  return {
    id: 1,
    title: 'Agent reminder',
    body: 'Please keep your availability up to date.',
    priority: 'info',
    agent_display_mode: 'board',
    created_at: '2026-12-21T06:00:00Z',
    ...overrides,
  };
}

describe('Agent inline notice board', () => {
  it('preserves safe rich text and links while rejecting executable content', () => {
    const { rerender } = render(
      <NoticeBoard notices={[notice({
        body: '<p>Read <strong>today’s update</strong>. <a href="https://example.com/details" onclick="alert(1)">Details</a> <a href="javascript:alert(1)">Invalid link</a><script>alert(1)</script><img src="x" onerror="alert(1)"></p>',
        button_label: 'Open updates',
        button_url: 'https://example.com/updates',
      })]} />,
    );

    const board = screen.getByRole('region', { name: 'Agent notice board' });
    expect(within(board).getByText('today’s update').tagName).toBe('STRONG');
    expect(within(board).getByRole('link', { name: 'Details' })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(board).getByRole('link', { name: 'Open updates →' })).toHaveAttribute('href', 'https://example.com/updates');
    expect(within(board).queryByRole('link', { name: 'Invalid link' })).not.toBeInTheDocument();
    expect(board.querySelector('script, img, [onclick], [onerror]')).toBeNull();

    rerender(<NoticeBoard notices={[notice({ button_label: 'Unsafe action', button_url: 'javascript:alert(1)' })]} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('expands a long notice in place without a popup or a dismissal control', async () => {
    const user = userEvent.setup();
    render(<NoticeBoard notices={[notice({
      body: `<p>${'Please review the updated availability instructions. '.repeat(8)}</p><p><strong>Full update details</strong></p>`,
    })]} />);

    const board = screen.getByRole('region', { name: 'Agent notice board' });
    expect(screen.queryByText('Full update details')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Read more' })).toHaveAttribute('aria-expanded', 'false');

    await user.click(screen.getByRole('button', { name: 'Read more' }));
    expect(within(board).getByText('Full update details').tagName).toBe('STRONG');
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /close|dismiss|got it/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Show less' }));
    expect(screen.queryByText('Full update details')).not.toBeInTheDocument();
    expect(board).toBeInTheDocument();
  });

  it('keeps the current notice until the agent changes it and exposes only its content', () => {
    vi.useFakeTimers();
    try {
      render(<NoticeBoard notices={[
        notice({ title: 'First reminder' }),
        notice({ id: 2, title: 'Second reminder', button_label: 'Second action', button_url: 'https://example.com/second' }),
      ]} />);

      act(() => vi.advanceTimersByTime(18_000));
      expect(screen.getByText('First reminder')).toBeInTheDocument();
      expect(screen.queryByText('Second reminder')).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Second action →' })).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Next notice' }));
      expect(screen.getByText('Second reminder')).toBeInTheDocument();
      expect(screen.queryByText('First reminder')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Notice 2' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('link', { name: 'Second action →' })).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Notice 1' }));
      expect(screen.getByText('First reminder')).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
