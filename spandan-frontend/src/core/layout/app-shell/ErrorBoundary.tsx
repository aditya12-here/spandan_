import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * ErrorBoundary — catches render errors and shows a fallback.
 *
 * Pair with `<LoadingBoundary>` for content areas, or use at the AppShell
 * root to catch routing/render failures.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary]', error, info);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <main className="min-h-screen flex items-center justify-center bg-canvas p-6">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle>Something went wrong</CardTitle>
              <CardDescription>
                {this.state.error.message || 'An unexpected error occurred.'}
              </CardDescription>
            </CardHeader>
            <CardBody className="flex flex-col gap-3">
              <p className="text-body-sm text-text-secondary m-0">
                Try again. If the problem persists, contact your administrator.
              </p>
              <Button onClick={this.reset}>Try again</Button>
            </CardBody>
          </Card>
        </main>
      );
    }
    return this.props.children;
  }
}
