/**
 * Unit tests for NotificationProvider.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { useUiStore } from '@/core/state/stores/uiStore';
import { NotificationProvider, TOAST_DEFAULT_TTL_MS } from '../notificationProvider';

function PushToast() {
  const pushToast = useUiStore((s) => s.pushToast);
  return (
    <button type="button" onClick={() => pushToast({ kind: 'info', title: 'Hello', ttlMs: 0 })}>
      push
    </button>
  );
}

describe('NotificationProvider', () => {
  beforeEach(() => {
    useUiStore.setState({ toasts: [], modals: [] });
  });
  afterEach(() => {
    cleanup();
  });

  it('renders nothing when there are no toasts', () => {
    render(
      <NotificationProvider>
        <div>child</div>
      </NotificationProvider>,
    );
    expect(screen.getByText('child')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('renders a pushed toast', () => {
    render(
      <>
        <PushToast />
        <NotificationProvider>
          <div>child</div>
        </NotificationProvider>
      </>,
    );
    act(() => {
      screen.getByText('push').click();
    });
    expect(screen.getByRole('status').textContent).toContain('Hello');
  });

  it('exposes TOAST_DEFAULT_TTL_MS', () => {
    expect(TOAST_DEFAULT_TTL_MS).toBeGreaterThan(0);
  });
});