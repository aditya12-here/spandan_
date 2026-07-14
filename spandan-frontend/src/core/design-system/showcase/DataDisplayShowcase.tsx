import {
  MetricCard,
  InformationCard,
  SummaryCard,
} from '../data-display/cards';
import { StatusBadge } from '../data-display/status/StatusBadge';
import { ScoreCard } from '../data-display/score/ScoreCard';
import {
  ActivityFeed,
  type ActivityItem,
} from '../data-display/activity-feed/ActivityFeed';
import {
  LeaderboardList,
  type LeaderboardEntry,
} from '../data-display/leaderboard/Leaderboard';
import {
  LinearProgress,
  CircularProgress,
  Stepper,
} from '../data-display/progress/Progress';
import { Timeline } from '../data-display/timeline/Timeline';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components';

/**
 * DataDisplayShowcase — dev showcase for every Data Display component.
 */
export function DataDisplayShowcase() {
  return (
    <main className="min-h-screen bg-canvas p-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-10">
        <header className="flex flex-col gap-2">
          <h1 className="text-h1 font-semibold m-0">Data Display Components</h1>
          <p className="text-text-secondary m-0">
            Every chart-primitive, KPI tile, leaderboard row, and timeline used by
            the three analytics workspaces.
          </p>
        </header>

        <Section title="MetricCard" description="KPI tile: label above, big number with optional trend.">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Accuracy" value={82} trend="up" comparison="+3%" subtitle="vs last week" />
            <MetricCard label="Participation" value={91} trend="flat" />
            <MetricCard label="Avg response time" value={4.7} trend="down" suffix="s" />
            <MetricCard label="Correct streak" value={12} />
          </div>
        </Section>

        <Section title="StatusBadge" description="Semantic status → badge tone + icon.">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="live" />
            <StatusBadge status="completed" />
            <StatusBadge status="pending" />
            <StatusBadge status="correct" />
            <StatusBadge status="incorrect" />
            <StatusBadge status="not-answered" />
            <StatusBadge status="warning" />
          </div>
        </Section>

        <Section title="Progress" description="Linear, Circular, and Stepper.">
          <div className="flex flex-col gap-3 max-w-md">
            <LinearProgress value={75} showValue tone="brand" />
            <LinearProgress value={92} showValue tone="success" />
            <LinearProgress value={28} showValue tone="warning" />
          </div>
          <div className="flex items-center gap-8 flex-wrap mt-6">
            <CircularProgress value={72} />
            <CircularProgress value={95} tone="success" />
            <CircularProgress value={35} tone="warning" />
          </div>
          <div className="mt-6">
            <Stepper
              current={1}
              steps={[
                { id: '1', label: 'Generated', description: 'AI created 24 questions' },
                { id: '2', label: 'In review', description: '8 of 12 reviewed' },
                { id: '3', label: 'Approved', description: 'Awaiting publish' },
                { id: '4', label: 'Published', description: 'Live in classroom' },
              ]}
            />
          </div>
        </Section>

        <Section title="ScoreCard" description="Linear (default) or circular progress, auto grade, optional trend.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ScoreCard
              title="Quiz 4 — Newton's laws"
              description="Grade 9 Physics · 12 questions"
              score={88}
              status="correct"
              trend="up"
            />
            <ScoreCard
              title="Session 12 — Photosynthesis"
              description="Class average · 32 students"
              score={82}
              status="completed"
              variant="circular"
            />
          </div>
        </Section>

        <Section title="LeaderboardList" description="Ranked, animated numbers, movement arrows.">
          <LeaderboardList
            entries={DEMO_LEADERBOARD}
            showBreakdown
            compact
          />
        </Section>

        <Section title="ActivityFeed" description="Groups by Today/Yesterday/date.">
          <div className="max-w-2xl">
            <ActivityFeed items={DEMO_ACTIVITY} />
          </div>
        </Section>

        <Section title="Timeline" description="Chronological list of session events.">
          <Timeline
            events={[
              { id: '1', timestamp: '09:14', title: 'Session started', status: 'completed' as const },
              { id: '2', timestamp: '09:21', title: 'Quiz dispatched', status: 'completed' as const },
              { id: '3', timestamp: '09:35', title: 'Aarav is reviewing answers', status: 'current' as const },
              { id: '4', timestamp: '09:50', title: 'Generate recommendations', status: 'pending' as const },
            ]}
          />
        </Section>

        <Section title="SummaryCard" description="Composite info with status, inline metrics, actions.">
          <SummaryCard
            title="Mathematics Quiz — Section A"
            description="Linear Equations"
            status="in-progress"
            meta="32 students · 12 questions · 18 min remaining"
            inlineMetrics={[
              { label: 'Accuracy', value: '87%', status: 'correct' },
              { label: 'Avg time', value: '4.2s' },
              { label: 'Participation', value: '92%' },
            ]}
          />
        </Section>

        <Section title="InformationCard" description="Header + body.">
          <InformationCard
            title="Session 12 — Photosynthesis"
            description="Grade 9 Biology · 18 questions · 32 students"
          >
            <p className="text-body-sm text-text-secondary m-0">
              Open the Session Flow to review per-section analysis, recommendations, and to
              trigger teacher actions. Outcome tracking lives in the Intervention Center.
            </p>
          </InformationCard>
        </Section>
      </div>
    </main>
  );
}

const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  { id: '1', name: 'Aarav Sharma', score: 98, correct: 12, incorrect: 0, previousRank: 1 },
  { id: '2', name: 'Priya Iyer', score: 95, correct: 12, incorrect: 1, previousRank: 4 },
  { id: '3', name: 'Yuki Tanaka', score: 92, correct: 11, incorrect: 1, previousRank: 2 },
  { id: '4', name: "Liam O'Connor", score: 88, correct: 11, incorrect: 2, previousRank: 3 },
  { id: '5', name: 'Mei Chen', score: 82, correct: 10, incorrect: 2, previousRank: 5 },
];

const DEMO_ACTIVITY: ActivityItem[] = [
  { id: '1', timestamp: new Date(Date.now() - 30 * 60_000), actor: 'Priya Iyer', title: "submitted Quiz 4", unread: true },
  { id: '2', timestamp: new Date(Date.now() - 2 * 60 * 60_000), actor: "Liam O'Connor", title: 'answered 8 of 12 questions' },
  { id: '3', timestamp: new Date(Date.now() - 24 * 60 * 60_000), actor: 'System', title: 'auto-saved 3 drafts' },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardBody>{children}</CardBody>
    </Card>
  );
}