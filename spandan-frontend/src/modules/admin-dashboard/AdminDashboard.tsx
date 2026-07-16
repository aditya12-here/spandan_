import { PlatformHealthWidget } from './components/PlatformHealthWidget';
import { ActiveSessionsWidget } from './components/ActiveSessionsWidget';

export function AdminDashboard() {
  return (
    <main className="p-6 max-w-7xl mx-auto" role="main" aria-label="Admin dashboard">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PlatformHealthWidget />
        <ActiveSessionsWidget />
      </div>
    </main>
  );
}

export default AdminDashboard;
