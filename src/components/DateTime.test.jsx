import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import DateTime from './DateTime';

afterEach(() => vi.useRealTimers());

test('updates the clock with one interval and clears it on unmount', () => {
  vi.useFakeTimers();
  const start = new Date('2026-12-06T10:00:00Z');
  vi.setSystemTime(start);
  const { rerender, unmount } = render(<DateTime />);

  expect(screen.getByText(start.toLocaleTimeString())).toBeInTheDocument();
  expect(vi.getTimerCount()).toBe(1);

  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByText(new Date(start.getTime() + 2000).toLocaleTimeString())).toBeInTheDocument();
  rerender(<DateTime />);
  expect(vi.getTimerCount()).toBe(1);

  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
