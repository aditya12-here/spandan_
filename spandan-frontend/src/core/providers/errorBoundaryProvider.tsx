/**
 * ErrorBoundaryProvider — top-level render error boundary.
 *
 * Decision D-8. Catches render errors in any feature module and renders a
 * recoverable error UI instead of a white screen. Route-level error
 * boundaries (already in AppRouter) catch per-route errors; this catches
 * what they miss.
 */

import { Component } from 'react';
import type { ReactNode } from 'react';

interface ErrorBoundaryState {
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Custom fallback. Defaults to a generic card. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

export class ErrorBoundaryProvider extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error): void {
    // v2+: route to telemetry. v1: console only.
    // eslint-disable-next-line no-console
    console.error('[error-boundary]', error);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (this.props.fallback) {
      return this.props.fallback(error, this.reset);
    }

    return (
      <div role="alert" className="min-h-screen flex items-center justify-center bg-canvas p-6">
        <div className="max-w-md w-full bg-surface border border-border-default rounded-lg p-6 shadow-sm">
          <h1 className="text-h4 font-semibold text-text-primary mb-2">
            Something went wrong
          </h1>
          <p className="text-body-sm text-text-secondary mb-4">
            {error.message || 'An unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={this.reset}
            className="inline-flex items-center px-3 h-9 rounded-md bg-brand-primary text-text-inverse text-body-sm font-medium hover:bg-brand-primary-hover transition-colors duration-fast"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
}