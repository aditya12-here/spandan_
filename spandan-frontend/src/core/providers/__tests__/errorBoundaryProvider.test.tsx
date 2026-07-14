/**
 * Unit tests for the ErrorBoundaryProvider.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { composeTestProviders, resetGlobalStateForTest } from '../testComposeProviders';
import { ErrorBoundaryProvider } from '../errorBoundaryProvider';

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Boom!');
  }
  return <div data-testid="ok">OK</div>;
}

describe('ErrorBoundaryProvider', () => {
  beforeEach(() => {
    resetGlobalStateForTest();
  });

  it('renders children when no error is thrown', () => {
    render(
      composeTestProviders(
        <ErrorBoundaryProvider>
          <Bomb shouldThrow={false} />
        </ErrorBoundaryProvider>,
      ),
    );
    expect(screen.getByTestId('ok').textContent).toBe('OK');
  });

  it('renders fallback when a child throws', () => {
    render(
      composeTestProviders(
        <ErrorBoundaryProvider>
          <Bomb shouldThrow={true} />
        </ErrorBoundaryProvider>,
      ),
    );
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Boom!');
    expect(screen.getByText('Try again')).toBeTruthy();
  });
});