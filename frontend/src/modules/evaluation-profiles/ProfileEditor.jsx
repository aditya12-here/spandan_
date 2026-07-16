import React, { useState, useEffect, useRef, useCallback } from 'react'
import PreviewSection from './PreviewSection.jsx'

const EMPTY_METRIC = { name: '', weight: 0 }
const CATEGORIZATION_STRATEGIES = [
  { value: 'none', label: 'No Categorization' },
  { value: 'pass-fail', label: 'Pass/Fail' },
  { value: 'tiered', label: 'Tiered (A, B, C, D, F)' },
  { value: 'custom', label: 'Custom Thresholds' }
]

function ProfileEditor({ isOpen, onClose, onSave, profile, isSaving }) {
  const isEditing = !!profile
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [categorizationStrategy, setCategorizationStrategy] = useState('none')
  const [metrics, setMetrics] = useState([{ ...EMPTY_METRIC }])
  const [errors, setErrors] = useState({})
  const [tab, setTab] = useState('edit')
  const overlayRef = useRef(null)
  const titleId = profile ? 'edit-profile-title' : 'create-profile-title'
  const firstFocusableRef = useRef(null)

  useEffect(() => {
    if (profile) {
      setName(profile.name || '')
      setDescription(profile.description || '')
      setCategorizationStrategy(profile.categorizationStrategy || 'none')
      setMetrics(profile.metrics?.length ? profile.metrics.map(m => ({ ...m })) : [{ ...EMPTY_METRIC }])
    } else {
      setName('')
      setDescription('')
      setCategorizationStrategy('none')
      setMetrics([{ ...EMPTY_METRIC }])
    }
    setErrors({})
    setTab('edit')
  }, [profile, isOpen])

  useEffect(() => {
    if (isOpen && firstFocusableRef.current) {
      firstFocusableRef.current.focus()
    }
  }, [isOpen])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose()
    }
  }, [onClose])

  const validate = () => {
    const newErrors = {}
    if (!name.trim()) {
      newErrors.name = 'Profile name is required'
    }
    const validMetrics = metrics.filter(m => m.name.trim())
    if (validMetrics.length === 0) {
      newErrors.metrics = 'At least one metric is required'
    }
    const totalWeight = validMetrics.reduce((sum, m) => sum + (Number(m.weight) || 0), 0)
    if (totalWeight > 100) {
      newErrors.totalWeight = 'Total weight cannot exceed 100%'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (tab !== 'edit') return
    if (!validate()) return
    const cleanMetrics = metrics
      .filter(m => m.name.trim())
      .map(m => ({ name: m.name.trim(), weight: Math.max(0, Math.min(100, Number(m.weight) || 0)) }))
    onSave({
      name: name.trim(),
      description: description.trim(),
      categorizationStrategy,
      metrics: cleanMetrics
    })
  }

  const addMetric = () => {
    setMetrics([...metrics, { ...EMPTY_METRIC }])
  }

  const removeMetric = (index) => {
    if (metrics.length <= 1) return
    setMetrics(metrics.filter((_, i) => i !== index))
  }

  const updateMetric = (index, field, value) => {
    const updated = metrics.map((m, i) => i === index ? { ...m, [field]: value } : m)
    setMetrics(updated)
  }

  const totalWeight = metrics
    .filter(m => m.name.trim())
    .reduce((sum, m) => sum + (Number(m.weight) || 0), 0)

  if (!isOpen) return null

  const tabStyle = (isActive) => ({
    padding: '8px 20px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    background: isActive ? 'var(--bg-card)' : 'transparent',
    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
    boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
  })

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(4px)'
      }}
    >
      <div style={{
        background: 'var(--bg-card)',
        borderRadius: '24px',
        padding: '32px',
        maxWidth: '700px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 id={titleId} style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>
            {isEditing ? 'Edit Profile' : 'Create Profile'}
          </h3>
          <button
            ref={firstFocusableRef}
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              color: '#9ca3af',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <button onClick={() => setTab('edit')} style={tabStyle(tab === 'edit')} role="tab" aria-selected={tab === 'edit'}>
            Edit
          </button>
          <button onClick={() => setTab('preview')} style={tabStyle(tab === 'preview')} role="tab" aria-selected={tab === 'preview'}>
            Preview
          </button>
        </div>

        {tab === 'edit' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label htmlFor="profile-name" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '8px' }}>
                Profile Name *
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Standard Evaluation, Quiz Grading"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'profile-name-error' : undefined}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '14px',
                  border: `2px solid ${errors.name ? '#fecaca' : 'var(--border-color)'}`,
                  borderRadius: '10px',
                  outline: 'none',
                  background: 'var(--input-bg)',
                  color: 'var(--text-primary)'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = errors.name ? '#fecaca' : 'var(--border-color)'}
              />
              {errors.name && <p id="profile-name-error" role="alert" style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="profile-description" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '8px' }}>
                Description
              </label>
              <textarea
                id="profile-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description of this evaluation profile..."
                rows={2}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '14px',
                  border: '2px solid var(--border-color)',
                  borderRadius: '10px',
                  outline: 'none',
                  resize: 'vertical',
                  background: 'var(--input-bg)',
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
              />
            </div>

            <div>
              <label htmlFor="categorization-strategy" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '8px' }}>
                Categorization Strategy
              </label>
              <select
                id="categorization-strategy"
                value={categorizationStrategy}
                onChange={(e) => setCategorizationStrategy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '14px',
                  border: '2px solid var(--border-color)',
                  borderRadius: '10px',
                  outline: 'none',
                  background: 'var(--input-bg)',
                  color: 'var(--text-primary)'
                }}
              >
                {CATEGORIZATION_STRATEGIES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>
                  Metrics
                </label>
                <button
                  onClick={addMetric}
                  aria-label="Add metric"
                  style={{
                    padding: '4px 12px',
                    background: '#eff6ff',
                    color: '#1e40af',
                    border: '1px solid #bfdbfe',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}
                >
                  + Add Metric
                </button>
              </div>

              {errors.metrics && <p role="alert" style={{ color: '#dc2626', fontSize: '12px', marginBottom: '8px' }}>{errors.metrics}</p>}
              {errors.totalWeight && <p role="alert" style={{ color: '#dc2626', fontSize: '12px', marginBottom: '8px' }}>{errors.totalWeight}</p>}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '8px' }}>
                {metrics.map((metric, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={metric.name}
                      onChange={(e) => updateMetric(i, 'name', e.target.value)}
                      placeholder="Metric name"
                      aria-label={`Metric ${i + 1} name`}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        fontSize: '13px',
                        border: '2px solid var(--border-color)',
                        borderRadius: '8px',
                        outline: 'none',
                        background: 'var(--input-bg)',
                        color: 'var(--text-primary)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                    />
                    <div style={{ position: 'relative', width: '80px' }}>
                      <input
                        type="number"
                        value={metric.weight}
                        onChange={(e) => updateMetric(i, 'weight', e.target.value)}
                        placeholder="%"
                        min="0"
                        max="100"
                        aria-label={`${metric.name || 'Metric ' + (i + 1)} weight percentage`}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          paddingRight: '20px',
                          fontSize: '13px',
                          border: '2px solid var(--border-color)',
                          borderRadius: '8px',
                          outline: 'none',
                          background: 'var(--input-bg)',
                          color: 'var(--text-primary)'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                        onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                      />
                      <span style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px', color: '#9ca3af', pointerEvents: 'none' }}>%</span>
                    </div>
                    <button
                      onClick={() => removeMetric(i)}
                      disabled={metrics.length <= 1}
                      aria-label={`Remove ${metric.name || 'metric ' + (i + 1)}`}
                      style={{
                        padding: '8px 10px',
                        background: 'transparent',
                        color: metrics.length <= 1 ? '#e5e7eb' : '#dc2626',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: metrics.length <= 1 ? 'not-allowed' : 'pointer',
                        fontSize: '16px',
                        lineHeight: 1
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  color: totalWeight > 100 ? '#dc2626' : totalWeight === 100 ? '#059669' : 'var(--text-secondary)'
                }}>
                  <span>Total:</span>
                  <span style={{ fontWeight: '600' }}>{totalWeight}%</span>
                  <div style={{
                    width: '80px',
                    height: '6px',
                    background: 'var(--border-color)',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(totalWeight, 100)}%`,
                      background: totalWeight > 100 ? '#dc2626' : totalWeight === 100 ? '#10b981' : '#3b82f6',
                      borderRadius: '3px'
                    }} />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button
                onClick={onClose}
                style={{
                  padding: '12px 24px',
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                style={{
                  padding: '12px 24px',
                  background: isSaving ? '#9ca3af' : 'linear-gradient(135deg, #1e40af, #3b82f6)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  boxShadow: '0 4px 15px rgba(30, 64, 175, 0.3)'
                }}
              >
                {isSaving ? 'Saving...' : isEditing ? 'Update Profile' : 'Create Profile'}
              </button>
            </div>
          </div>
        ) : (
          <PreviewSection metrics={metrics} categorizationStrategy={categorizationStrategy} />
        )}
      </div>
    </div>
  )
}

export default ProfileEditor
