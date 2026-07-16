import { WelcomeBanner } from './components/WelcomeBanner';
import { DashboardSummary } from './components/DashboardSummary';
import { ParticipationSnapshot } from './components/ParticipationSnapshot';
import { NotificationSummary } from './components/NotificationSummary';
import { RecentActivity } from './components/RecentActivity';
import { LiveSessionShortcut } from './components/LiveSessionShortcut';

export function StudentHome() {
  return (
    <main className="p-6 max-w-7xl mx-auto" role="main" aria-label="Student dashboard">
      <WelcomeBanner />
      <LiveSessionShortcut />
      <div className="mt-6">
        <DashboardSummary />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <ParticipationSnapshot />
        <NotificationSummary />
      </div>
      <div className="mt-6">
        <RecentActivity />
      </div>
    </main>
  );
}

export default StudentHome;
