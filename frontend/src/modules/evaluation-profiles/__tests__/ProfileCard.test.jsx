import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import ProfileCard from '../ProfileCard.jsx'

const mockProfile = {
  _id: 'prof_1',
  name: 'Standard Evaluation',
  description: 'Default grading template',
  metrics: [
    { name: 'Accuracy', weight: 60 },
    { name: 'Completeness', weight: 40 }
  ],
  categorizationStrategy: 'pass-fail',
  isDefault: false
}

describe('ProfileCard', () => {
  it('renders profile name', () => {
    render(<ProfileCard profile={mockProfile} />)
    expect(screen.getByText('Standard Evaluation')).toBeInTheDocument()
  })

  it('renders profile description', () => {
    render(<ProfileCard profile={mockProfile} />)
    expect(screen.getByText('Default grading template')).toBeInTheDocument()
  })

  it('renders strategy label', () => {
    render(<ProfileCard profile={mockProfile} />)
    expect(screen.getByText('Strategy: Pass/Fail')).toBeInTheDocument()
  })

  it('renders metric names and weights', () => {
    render(<ProfileCard profile={mockProfile} />)
    expect(screen.getByText('Accuracy')).toBeInTheDocument()
    expect(screen.getByText('60%')).toBeInTheDocument()
    expect(screen.getByText('Completeness')).toBeInTheDocument()
    expect(screen.getByText('40%')).toBeInTheDocument()
  })

  it('shows default badge when profile.isDefault is true', () => {
    const defaultProfile = { ...mockProfile, isDefault: true }
    render(<ProfileCard profile={defaultProfile} />)
    expect(screen.getByText('Default')).toBeInTheDocument()
  })

  it('does not show default badge when isDefault is false', () => {
    render(<ProfileCard profile={mockProfile} />)
    expect(screen.queryByText('Default')).not.toBeInTheDocument()
  })

  it('shows only first 4 metrics and "+N more" for longer lists', () => {
    const manyMetrics = {
      ...mockProfile,
      metrics: [
        { name: 'M1', weight: 20 },
        { name: 'M2', weight: 20 },
        { name: 'M3', weight: 20 },
        { name: 'M4', weight: 20 },
        { name: 'M5', weight: 20 }
      ]
    }
    render(<ProfileCard profile={manyMetrics} />)
    expect(screen.getByText('M1')).toBeInTheDocument()
    expect(screen.queryByText('M5')).not.toBeInTheDocument()
    expect(screen.getByText('+1 more')).toBeInTheDocument()
  })

  it('shows total weight percentage', () => {
    render(<ProfileCard profile={mockProfile} />)
    expect(screen.getByText('100% allocated')).toBeInTheDocument()
  })

  it('calls onEdit when Edit button is clicked', () => {
    const onEdit = jest.fn()
    render(<ProfileCard profile={mockProfile} onEdit={onEdit} />)
    fireEvent.click(screen.getByText('Edit'))
    expect(onEdit).toHaveBeenCalledWith(mockProfile)
  })

  it('calls onDuplicate when Duplicate button is clicked', () => {
    const onDuplicate = jest.fn()
    render(<ProfileCard profile={mockProfile} onDuplicate={onDuplicate} />)
    fireEvent.click(screen.getByText('Duplicate'))
    expect(onDuplicate).toHaveBeenCalledWith(mockProfile)
  })

  it('calls onDelete when Delete button is clicked', () => {
    const onDelete = jest.fn()
    render(<ProfileCard profile={mockProfile} onDelete={onDelete} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalledWith(mockProfile)
  })
})
