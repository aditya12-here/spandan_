import { TeacherWelcomeBanner } from './components/TeacherWelcomeBanner';
import { DashboardSummary } from './components/DashboardSummary';
import { ActiveSessionSummary } from './components/ActiveSessionSummary';
import { RecentClassroomActivity } from './components/RecentClassroomActivity';
import { PendingReviewSummary } from './components/PendingReviewSummary';
import { NotificationSummary } from './components/NotificationSummary';
import { QuickActionShortcuts } from './components/QuickActionShortcuts';

export function TeacherDashboard() {
  return (
    <main className="p-6 max-w-7xl mx-auto" role="main" aria-label="Teacher dashboard">
      <TeacherWelcomeBanner />

      <div className="mt-6">
        <DashboardSummary />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <ActiveSessionSummary />
        <PendingReviewSummary />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <RecentClassroomActivity />
        <NotificationSummary />
      </div>

      <div className="mt-6">
        <QuickActionShortcuts />
      </div>
    </main>
  );
}

export default TeacherDashboard;
