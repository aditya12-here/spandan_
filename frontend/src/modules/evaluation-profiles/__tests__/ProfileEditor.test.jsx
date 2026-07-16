import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import ProfileEditor from '../ProfileEditor.jsx'

describe('ProfileEditor', () => {
  const onClose = jest.fn()
  const onSave = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <ProfileEditor isOpen={false} onClose={onClose} onSave={onSave} />
    )
    expect(container.innerHTML).toBe('')
  })

  it('renders create mode when no profile is provided', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    expect(screen.getByRole('heading', { name: 'Create Profile' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Create Profile' })).toHaveAttribute('id', 'create-profile-title')
  })

  it('renders edit mode when a profile is provided', () => {
    const profile = { _id: '1', name: 'Test Profile', metrics: [], categorizationStrategy: 'none' }
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} profile={profile} />)
    expect(screen.getByText('Edit Profile')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Test Profile')).toBeInTheDocument()
  })

  it('pre-populates form fields in edit mode', () => {
    const profile = {
      _id: '1',
      name: 'Quiz Grading',
      description: 'For quizzes',
      metrics: [{ name: 'Score', weight: 100 }],
      categorizationStrategy: 'pass-fail'
    }
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} profile={profile} />)
    expect(screen.getByDisplayValue('Quiz Grading')).toBeInTheDocument()
    expect(screen.getByDisplayValue('For quizzes')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Score')).toBeInTheDocument()
    expect(screen.getByDisplayValue('100')).toBeInTheDocument()
  })

  it('shows validation error when name is empty on save', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    fireEvent.click(screen.getByRole('button', { name: 'Create Profile' }))
    expect(screen.getByText('Profile name is required')).toBeInTheDocument()
  })

  it('shows validation error when no metrics have names', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    const nameInput = screen.getByLabelText('Profile Name *')
    fireEvent.change(nameInput, { target: { value: 'Test' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create Profile' }))
    expect(screen.getByText('At least one metric is required')).toBeInTheDocument()
  })

  it('shows validation error when total weight exceeds 100%', () => {
    const profile = {
      _id: '1',
      name: 'Test',
      metrics: [{ name: 'A', weight: 70 }, { name: 'B', weight: 50 }],
      categorizationStrategy: 'none'
    }
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} profile={profile} />)
    fireEvent.click(screen.getByText('Update Profile'))
    expect(screen.getByText('Total weight cannot exceed 100%')).toBeInTheDocument()
  })

  it('calls onSave with clean data when validation passes', () => {
    const profile = {
      _id: '1',
      name: 'Test',
      metrics: [{ name: 'Accuracy', weight: 60 }, { name: 'Speed', weight: 40 }],
      categorizationStrategy: 'tiered'
    }
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} profile={profile} />)
    fireEvent.click(screen.getByText('Update Profile'))
    expect(onSave).toHaveBeenCalledWith({
      name: 'Test',
      description: '',
      categorizationStrategy: 'tiered',
      metrics: [
        { name: 'Accuracy', weight: 60 },
        { name: 'Speed', weight: 40 }
      ]
    })
  })

  it('calls onClose when close button is clicked', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    fireEvent.click(screen.getByLabelText('Close dialog'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('has dialog role and aria-modal attribute', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-labelledby', 'create-profile-title')
  })

  it('renders Preview tab and switches to preview', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    fireEvent.click(screen.getByText('Preview'))
    expect(screen.getByText(/add metrics to see a preview/i)).toBeInTheDocument()
  })

  it('adds a new metric row when + Add Metric is clicked', () => {
    render(<ProfileEditor isOpen={true} onClose={onClose} onSave={onSave} />)
    const addBtn = screen.getByLabelText('Add metric')
    fireEvent.click(addBtn)
    const metricInputs = screen.getAllByLabelText(/metric \d+ name/i)
    expect(metricInputs).toHaveLength(2)
  })
})
