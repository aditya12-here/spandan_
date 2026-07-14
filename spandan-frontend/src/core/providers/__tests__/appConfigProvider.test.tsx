/**
 * Unit tests for AppConfigProvider.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { AppConfigProvider, useAppConfig } from '../appConfigProvider';

function Probe() {
  const cfg = useAppConfig();
  return (
    <div>
      <span data-testid="api">{cfg.apiBaseUrl}</span>
      <span data-testid="ws">{cfg.wsBaseUrl}</span>
      <span data-testid="env">{cfg.environment}</span>
      <span data-testid="version">{cfg.version}</span>
    </div>
  );
}

describe('AppConfigProvider', () => {
  afterEach(() => {
    cleanup();
  });

  it('exposes defaults from import.meta.env', () => {
    render(
      <AppConfigProvider>
        <Probe />
      </AppConfigProvider>,
    );
    expect(screen.getByTestId('api').textContent).toBe('/api');
    expect(screen.getByTestId('ws').textContent).toBe('/ws');
    expect(['development', 'staging', 'production', 'test']).toContain(
      screen.getByTestId('env').textContent,
    );
    expect(screen.getByTestId('version').textContent).toBe('0.1.0');
  });

  it('lets tests override individual fields', () => {
    render(
      <AppConfigProvider override={{ apiBaseUrl: 'https://api.example.com', version: '9.9.9' }}>
        <Probe />
      </AppConfigProvider>,
    );
    expect(screen.getByTestId('api').textContent).toBe('https://api.example.com');
    expect(screen.getByTestId('version').textContent).toBe('9.9.9');
  });
});