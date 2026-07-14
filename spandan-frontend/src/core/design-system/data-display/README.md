# Spandan Data Display Component Library

A production-grade, presentation-only library for visualizing backend-computed analytics across Student, Teacher, and Admin workspaces.

## Purpose

The Data Display Components visualize what the **Analytics Service** and **Response Service** compute. They never compute analytics themselves — every numeric value, trend, comparison string, and grade letter is pre-computed by the backend and passed via props.

## Architecture

```
Backend (Analytics + Response Services)
   ↓ JSON
Feature module (custom hooks via TanStack Query)
   ↓ typed props
Data Display Component (presentation-only)
```

**Rule:** Components never call backend APIs. They receive data through props from feature modules.

## Components

| Component | Purpose | When to Use |
|---|---|---|
| `MetricCard` | Single labeled KPI tile with optional trend | Dashboard rows of small metrics |
| `StatisticCard` | Hero-level numeric display | Top-of-dashboard featured numbers |
| `SummaryCard` | Composite info with status + actions + expandable | Session/section/student summaries |
| `InformationCard` | Neutral informational content with title + body | Static reference content |
| `SelectableCard` | Selectable card (radio/checkbox semantics) | Pickers (course, quiz, section) |
| `StatusBadge` | Semantic status indicator | Anywhere a status appears |
| `LinearProgress` | Linear progress bar | Course/quiz/session progress |
| `CircularProgress` | Circular progress ring | Hero progress (e.g. overall accuracy) |
| `Stepper` | Multi-step indicator | Workflows (publish flow, review flow) |
| `Timeline` | Vertical chronological events | Session/question/student journeys |
| `ActivityFeed` | Stream of recent items with grouping + filtering | Notifications, recent activity |
| `Leaderboard` | Virtualized rank list | Student/course/session rankings |
| `ScoreCard` | Score with grade + comparison | Individual performance display |

## States (every component)

- `default` — Normal appearance
- `loading` — Skeleton placeholder, `aria-busy="true"`
- `empty` — Muted invitation text
- `error` — Error border + message
- `disabled` — 50% opacity, no interactions
- `selected` — Brand ring + selected style

## Usage

```tsx
import {
  MetricCard,
  StatisticCard,
  SummaryCard,
  StatusBadge,
  ScoreCard,
  formatters,
  type TrendDirection,
} from '@/data-display';

function StudentDashboard({ studentId }: { studentId: string }) {
  // Server state via TanStack Query (in feature module, not here)
  const { data, isLoading, error } = useStudentMetrics(studentId);

  if (error) {
    return (
      <MetricCard
        label="Accuracy"
        state="error"
        errorMessage={error.message}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        label="Accuracy"
        value={data?.accuracy ?? 0}
        format={formatters.asPercent}
        trend={data?.trend}
        comparison={data?.comparison}
        icon={<Target className="h-5 w-5" />}
        state={isLoading ? 'loading' : 'default'}
      />

      <StatisticCard
        label="Total Sessions"
        value={data?.totalSessions ?? 0}
        description="This semester"
        icon={<Calendar className="h-5 w-5" />}
        state={isLoading ? 'loading' : 'default'}
      />

      <SummaryCard
        title="Math Quiz — Section A"
        description="Linear Equations"
        status="in-progress"
        meta="32 students • 12 questions • 18 min remaining"
        inlineMetrics={[
          { label: 'Accuracy', value: '87%', status: 'correct' },
          { label: 'Avg time', value: '4.2s' },
          { label: 'Participation', value: '92%' },
        ]}
        actions={<Button size="sm">View Details</Button>}
        details={<DetailedBreakdown />}
        state={isLoading ? 'loading' : 'default'}
      />

      <ScoreCard
        score={data?.overallScore ?? 0}
        maxScore={100}
        label="Overall Performance"
        grade={data?.grade}
        comparison={data?.comparison}
        trend={data?.trend}
        state={isLoading ? 'loading' : 'default'}
      />
    </div>
  );
}
```

## Accessibility

- All components respect `prefers-reduced-motion`
- ARIA roles + semantic HTML (`<article>`, `<ol>`, etc.)
- Color + icon pairing (never color alone for status)
- Keyboard navigation (Enter, Space, arrow keys where applicable)
- Touch targets ≥ 44×44px
- Loading states use `aria-busy="true"`
- Live regions for realtime value updates

## Responsive

- Mobile (<640px): vertical stacking, smaller typography
- Tablet (768px): 2-column metric grids
- Desktop (1024px+): 3-4 column metric grids, larger hero numbers
- Large desktop (1440px+): maximum visual density

## Folder Structure

```
src/data-display/
├── cards/                       MetricCard, StatisticCard, SummaryCard,
│                                InformationCard, SelectableCard
├── status/                      StatusBadge
├── progress/                    LinearProgress, CircularProgress, Stepper
├── timeline/                    Timeline
├── activity-feed/               ActivityFeed
├── leaderboard/                 LeaderboardList, LeaderboardRow
├── score/                       ScoreCard
├── number/                      AnimatedNumber, formatters
├── hooks/
│   ├── useCountUp.ts            (existing) Mount animation
│   ├── useRealtimeNumber.ts     (new) Smooth interpolation on change
│   └── useDelayedRender.ts      (new) Lazy mount on visibility
├── utils/
│   ├── formatters.ts            (new) Number formatting helpers
│   └── motion.ts                (new) Animation presets
├── types/
│   └── common.ts                (new) Shared types (Trend, State, etc.)
└── index.ts                     Public API barrel
```

## Design Rules

1. **Never compute analytics.** All values come from the backend.
2. **Always pass `state` explicitly.** Don't rely on default "default".
3. **Use semantic values, not hardcoded strings.** Use `status="correct"`, not custom logic.
4. **Reuse StatusBadge everywhere a status appears.**
5. **Reuse tokens.** Never hardcoded colors, sizes, or motion durations.

## When NOT to Use

- **Don't use MetricCard for hero numbers.** Use `StatisticCard`.
- **Don't compute trends client-side.** Trends come from the backend.
- **Don't render loading with a spinner inside these components.** Pass `state="loading"` and let the component render a skeleton.
- **Don't wrap with error boundaries that catch render errors silently.** Use the `error` state and surface the error.

## Testing

Each component should have:
- Component tests (Vitest + React Testing Library)
- Accessibility tests (`jest-axe`)
- Responsive tests (Playwright at 4 breakpoints)
- Visual regression tests (Chromatic/Percy)
- Large dataset tests for virtualized components (Leaderboard, Timeline)

## Versioning

- v1.0: Required components implemented per spec
- v1.5 (Recommended): Sparklines, heat-strips, drill-through, forecast trends