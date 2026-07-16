import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { QuestionEditor } from '../QuestionEditor';

function renderEditor() {
  const qc = new QueryClient();
  return render(
    <QueryClientProvider client={qc}>
      <QuestionEditor />
    </QueryClientProvider>,
  );
}

describe('QuestionEditor', () => {
  it('renders the page title', () => {
    renderEditor();
    expect(screen.getByText('Question Editor')).toBeInTheDocument();
  });

  it('renders preview toggle button', () => {
    renderEditor();
    expect(screen.getByText('Preview')).toBeInTheDocument();
  });

  it('renders publish button', () => {
    renderEditor();
    expect(screen.getByText('Publish')).toBeInTheDocument();
  });

  it('renders metadata panel', () => {
    renderEditor();
    expect(screen.getByText('Metadata')).toBeInTheDocument();
  });

  it('has main landmark', () => {
    renderEditor();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });
});
