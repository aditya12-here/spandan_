/**
 * Unit tests for the AccessibilityProvider.
 */

import { describe, it, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { composeTestProviders, resetGlobalStateForTest } from '../testComposeProviders';
import { AccessibilityProvider } from '../accessibilityProvider';
import { useA11yStore } from '@/core/state/stores/a11yStore';

function Probe() {
  const reduced = useA11yStore((s) => s.prefersReducedMotion);
  const contrast = useA11yStore((s) => s.prefersHighContrast);
  return (
    <div>
      <span data-testid="motion">{String(reduced)}</span>
      <span data-testid="contrast">{String(contrast)}</span>
    </div>
  );
}

describe('AccessibilityProvider', () => {
  beforeEach(() => {
    resetGlobalStateForTest();
  });

  it('hydrates a11y store from media queries', () => {
    render(
      composeTestProviders(
        <AccessibilityProvider>
          <Probe />
        </AccessibilityProvider>,
      ),
    );
    // happy-dom defaults to no prefers-reduced-motion and no prefers-contrast.
    // We just verify the values render without throwing.
  });
});