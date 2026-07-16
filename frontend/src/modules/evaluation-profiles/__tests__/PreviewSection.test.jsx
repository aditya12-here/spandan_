import React from 'react'
import { render, screen } from '@testing-library/react'
import PreviewSection from '../PreviewSection.jsx'

describe('PreviewSection', () => {
  it('shows empty state when no valid metrics', () => {
    render(<PreviewSection metrics={[{ name: '', weight: 0 }]} categorizationStrategy="none" />)
    expect(screen.getByText(/add metrics to see a preview/i)).toBeInTheDocument()
  })

  it('renders sample student table with valid metrics', () => {
    const metrics = [{ name: 'Accuracy', weight: 60 }, { name: 'Speed', weight: 40 }]
    render(<PreviewSection metrics={metrics} categorizationStrategy="pass-fail" />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
    expect(screen.getByText('Charlie')).toBeInTheDocument()
  })

  it('shows category column for pass-fail strategy', () => {
    const metrics = [{ name: 'Accuracy', weight: 100 }]
    render(<PreviewSection metrics={metrics} categorizationStrategy="pass-fail" />)
    expect(screen.getAllByText('Pass').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Fail').length).toBeGreaterThan(0)
  })

  it('shows tiered grades for tiered strategy', () => {
    const metrics = [{ name: 'Accuracy', weight: 100 }]
    render(<PreviewSection metrics={metrics} categorizationStrategy="tiered" />)
    expect(screen.getAllByText('A').length).toBeGreaterThan(0)
    expect(screen.getAllByText('F').length).toBeGreaterThan(0)
  })

  it('shows custom categories for custom strategy', () => {
    const metrics = [{ name: 'Accuracy', weight: 100 }]
    render(<PreviewSection metrics={metrics} categorizationStrategy="custom" />)
    expect(screen.getAllByText('Excellent').length).toBeGreaterThan(0)
    expect(screen.getByText('Insufficient')).toBeInTheDocument()
  })

  it('does not show category column for no categorization', () => {
    const metrics = [{ name: 'Accuracy', weight: 100 }]
    render(<PreviewSection metrics={metrics} categorizationStrategy="none" />)
    expect(screen.queryByText('Category')).not.toBeInTheDocument()
  })

  it('shows strategy label in description', () => {
    const metrics = [{ name: 'Accuracy', weight: 100 }]
    render(<PreviewSection metrics={metrics} categorizationStrategy="tiered" />)
    expect(screen.getByText(/Tiered \(A, B, C, D, F\)/)).toBeInTheDocument()
  })
})
