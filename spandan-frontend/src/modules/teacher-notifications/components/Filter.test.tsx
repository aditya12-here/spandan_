import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FilterChips } from '../components/Filter';

describe('FilterChips', () => {
  it('renders all filter options', () => {
    render(<FilterChips value="all" onChange={vi.fn()} />);
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Live Session')).toBeInTheDocument();
    expect(screen.getByText('Student Response')).toBeInTheDocument();
    expect(screen.getByText('Resource Update')).toBeInTheDocument();
    expect(screen.getByText('Intervention Reminder')).toBeInTheDocument();
    expect(screen.getByText('System')).toBeInTheDocument();
  });

  it('highlights active filter', () => {
    render(<FilterChips value="live-session" onChange={vi.fn()} />);
    const activeChip = screen.getByText('Live Session').closest('button');
    expect(activeChip).toHaveClass('bg-brand-primary');
  });

  it('calls onChange when filter chip is clicked', () => {
    const onChange = vi.fn();
    render(<FilterChips value="all" onChange={onChange} />);
    fireEvent.click(screen.getByText('System'));
    expect(onChange).toHaveBeenCalledWith('system');
  });
});