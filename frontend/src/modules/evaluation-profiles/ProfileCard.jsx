import React from 'react'

function ProfileCard({ profile, onEdit, onDuplicate, onDelete }) {
  const totalWeight = profile.metrics?.reduce((sum, m) => sum + (m.weight || 0), 0) || 0

  const strategyLabels = {
    'none': 'No categorization',
    'pass-fail': 'Pass/Fail',
    'tiered': 'Tiered',
    'custom': 'Custom'
  }

  return (
    <div style={{
      background: 'var(--bg-card)',
      borderRadius: '16px',
      padding: '20px',
      boxShadow: 'var(--card-shadow)',
      border: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'all 0.2s'
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>
            {profile.name}
          </h3>
          {profile.isDefault && (
            <span style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '12px',
              background: '#dbeafe',
              color: '#1e40af',
              fontWeight: '500'
            }}>
              Default
            </span>
          )}
        </div>

        {profile.description && (
          <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            {profile.description}
          </p>
        )}

        <div style={{ marginBottom: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)' }}>
            Strategy: {strategyLabels[profile.categorizationStrategy] || profile.categorizationStrategy}
          </span>
        </div>

        {profile.metrics && profile.metrics.length > 0 && (
          <div>
            <p style={{ margin: '0 0 6px', fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)' }}>
              Metrics ({profile.metrics.length})
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {profile.metrics.slice(0, 4).map((metric, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: 'var(--text-primary)' }}>{metric.name}</span>
                  <span style={{ color: '#3b82f6', fontWeight: '600' }}>{metric.weight}%</span>
                </div>
              ))}
              {profile.metrics.length > 4 && (
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  +{profile.metrics.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}

        {profile.metrics && profile.metrics.length > 0 && (
          <div style={{ marginTop: '12px' }}>
            <div style={{
              height: '6px',
              background: 'var(--border-color)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${Math.min(totalWeight, 100)}%`,
                background: totalWeight === 100 ? '#10b981' : '#f59e0b',
                borderRadius: '3px',
                transition: 'width 0.3s'
              }} />
            </div>
            <p style={{
              margin: '4px 0 0',
              fontSize: '11px',
              color: totalWeight === 100 ? '#059669' : '#d97706',
              textAlign: 'right'
            }}>
              {totalWeight}% allocated
            </p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
        <button
          onClick={() => onEdit(profile)}
          style={{
            flex: 1,
            padding: '8px 12px',
            background: '#eff6ff',
            color: '#1e40af',
            border: '1px solid #bfdbfe',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500'
          }}
        >
          Edit
        </button>
        <button
          onClick={() => onDuplicate(profile)}
          style={{
            flex: 1,
            padding: '8px 12px',
            background: '#f3f4f6',
            color: '#374151',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500'
          }}
        >
          Duplicate
        </button>
        <button
          onClick={() => onDelete(profile)}
          style={{
            padding: '8px 12px',
            background: '#fef2f2',
            color: '#dc2626',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500'
          }}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default ProfileCard
