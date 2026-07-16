import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StudentLearningSupport } from '../StudentLearningSupport';

vi.mock('@/core/hooks/useMediaQuery', () => ({
  useMediaQuery: () => false,
}));

vi.mock('../api/queries', () => ({
  useLearningSupportNotes: vi.fn(),
  useLearningSupportDiscussions: vi.fn(),
  useLearningSupportResources: vi.fn(),
  useLearningSupportRepeat: vi.fn(),
}));

import {
  useLearningSupportNotes,
  useLearningSupportDiscussions,
  useLearningSupportResources,
  useLearningSupportRepeat,
} from '../api/queries';

function mockQueries(overrides?: Partial<{
  notes: Record<string, unknown>;
  discussions: Record<string, unknown>;
  resources: Record<string, unknown>;
  repeat: Record<string, unknown>;
}>) {
  const defaults = { data: undefined, isLoading: true, error: null, refetch: vi.fn() };
  vi.mocked(useLearningSupportNotes).mockReturnValue({ ...defaults, ...overrides?.notes } as unknown as ReturnType<typeof useLearningSupportNotes>);
  vi.mocked(useLearningSupportDiscussions).mockReturnValue({ ...defaults, ...overrides?.discussions } as unknown as ReturnType<typeof useLearningSupportDiscussions>);
  vi.mocked(useLearningSupportResources).mockReturnValue({ ...defaults, ...overrides?.resources } as unknown as ReturnType<typeof useLearningSupportResources>);
  vi.mocked(useLearningSupportRepeat).mockReturnValue({ ...defaults, ...overrides?.repeat } as unknown as ReturnType<typeof useLearningSupportRepeat>);
}

describe('StudentLearningSupport', () => {
  it('renders title and description', () => {
    mockQueries();
    render(<StudentLearningSupport />);
    expect(screen.getByText('Learning Support')).toBeDefined();
    expect(screen.getByText('Helpful resources and interventions.')).toBeDefined();
  });

  it('renders all sections on desktop', () => {
    mockQueries({
      notes: { data: [{ id: '1', sessionId: 's1', title: 'Note 1', content: 'text', createdAt: '2026-01-01', updatedAt: '2026-01-01' }], isLoading: false },
      discussions: { data: [{ id: '1', sessionId: 's1', title: 'Discussion 1', body: 'text', createdAt: '2026-01-01', updatedAt: '2026-01-01' }], isLoading: false },
      resources: { data: [{ id: '1', sessionId: 's1', title: 'Resource 1', type: 'pdf' as const, url: '#', createdAt: '2026-01-01' }], isLoading: false },
      repeat: { data: null, isLoading: false },
    });
    render(<StudentLearningSupport />);
    expect(screen.getByText('Teacher Notes')).toBeDefined();
    expect(screen.getByText('Discussions')).toBeDefined();
    expect(screen.getByText('Resources')).toBeDefined();
  });

  it('renders empty state when all sections empty', () => {
    mockQueries({
      notes: { data: [], isLoading: false },
      discussions: { data: [], isLoading: false },
      resources: { data: [], isLoading: false },
      repeat: { data: null, isLoading: false },
    });
    render(<StudentLearningSupport />);
    expect(screen.getByText('No learning support content has been published yet.')).toBeDefined();
  });
});
