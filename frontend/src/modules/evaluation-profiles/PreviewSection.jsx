import React, { useMemo } from 'react'

const SAMPLE_STUDENTS = [
  { name: 'Alice', scores: [0.85, 0.92, 0.78, 0.95, 0.88] },
  { name: 'Bob', scores: [0.45, 0.52, 0.38, 0.55, 0.48] },
  { name: 'Charlie', scores: [0.72, 0.68, 0.91, 0.60, 0.75] },
  { name: 'Diana', scores: [0.93, 0.88, 0.95, 0.90, 0.85] },
  { name: 'Eve', scores: [0.30, 0.25, 0.42, 0.35, 0.28] },
  { name: 'Frank', scores: [0.65, 0.70, 0.58, 0.72, 0.62] },
  { name: 'Grace', scores: [0.78, 0.82, 0.75, 0.80, 0.85] },
  { name: 'Hank', scores: [0.50, 0.45, 0.55, 0.48, 0.52] }
]

function getCategory(score, strategy) {
  switch (strategy) {
    case 'pass-fail':
      return score >= 0.4 ? 'Pass' : 'Fail'
    case 'tiered':
      if (score >= 0.85) return 'A'
      if (score >= 0.70) return 'B'
      if (score >= 0.55) return 'C'
      if (score >= 0.40) return 'D'
      return 'F'
    case 'custom':
      if (score >= 0.80) return 'Excellent'
      if (score >= 0.60) return 'Good'
      if (score >= 0.40) return 'Needs Improvement'
      return 'Insufficient'
    default:
      return null
  }
}

const COLORS = {
  'A': '#059669', 'B': '#2563eb', 'C': '#d97706', 'D': '#dc2626', 'F': '#991b1b',
  'Pass': '#059669', 'Fail': '#dc2626',
  'Excellent': '#059669', 'Good': '#2563eb', 'Needs Improvement': '#d97706', 'Insufficient': '#dc2626'
}

function PreviewSection({ metrics, categorizationStrategy }) {
  const validMetrics = useMemo(() => metrics.filter(m => m.name.trim()), [metrics])

  const results = useMemo(() => {
    if (validMetrics.length === 0) return []
    return SAMPLE_STUDENTS.map(student => {
      let weightedTotal = 0
      const metricScores = validMetrics.map((metric, i) => {
        const rawScore = student.scores[i % student.scores.length]
        const weight = Math.max(0, Math.min(100, Number(metric.weight) || 0))
        const weighted = rawScore * (weight / 100)
        weightedTotal += weighted
        return { metricName: metric.name, rawScore, weight, weighted }
      })
      const total = Math.min(1, Math.max(0, weightedTotal))
      return {
        studentName: student.name,
        metricScores,
        total,
        category: getCategory(total, categorizationStrategy)
      }
    })
  }, [validMetrics, categorizationStrategy])

  const strategyLabel = {
    'none': 'No Categorization',
    'pass-fail': 'Pass/Fail',
    'tiered': 'Tiered (A, B, C, D, F)',
    'custom': 'Custom Thresholds'
  }[categorizationStrategy]

  if (validMetrics.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)', fontSize: '14px' }}>
        Add metrics to see a preview of how student evaluations will look.
      </div>
    )
  }

  return (
    <div>
      <p style={{ margin: '0 0 12px', fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>
        Preview with sample student data using <strong>{strategyLabel}</strong>
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
              <th style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-primary)', fontWeight: '600' }}>Student</th>
              {validMetrics.map((m, i) => (
                <th key={i} style={{ textAlign: 'center', padding: '8px 12px', color: 'var(--text-primary)', fontWeight: '600' }}>
                  {m.name}<br /><span style={{ fontSize: '11px', fontWeight: '400', color: 'var(--text-secondary)' }}>({m.weight}%)</span>
                </th>
              ))}
              <th style={{ textAlign: 'center', padding: '8px 12px', color: 'var(--text-primary)', fontWeight: '600' }}>Total</th>
              {categorizationStrategy !== 'none' && (
                <th style={{ textAlign: 'center', padding: '8px 12px', color: 'var(--text-primary)', fontWeight: '600' }}>Category</th>
              )}
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '8px 12px', fontWeight: '500', color: 'var(--text-primary)' }}>{r.studentName}</td>
                {r.metricScores.map((ms, j) => (
                  <td key={j} style={{ textAlign: 'center', padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {Math.round(ms.rawScore * 100)}%
                  </td>
                ))}
                <td style={{ textAlign: 'center', padding: '8px 12px', fontWeight: '600', color: 'var(--text-primary)' }}>
                  {Math.round(r.total * 100)}%
                </td>
                {categorizationStrategy !== 'none' && (
                  <td style={{ textAlign: 'center', padding: '8px 12px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: COLORS[r.category] ? `${COLORS[r.category]}18` : '#f3f4f6',
                      color: COLORS[r.category] || 'var(--text-secondary)'
                    }}>
                      {r.category}
                    </span>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ margin: '12px 0 0', fontSize: '11px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
        Sample data shown for preview only. Actual results depend on real student performance data.
      </p>
    </div>
  )
}

export default PreviewSection
