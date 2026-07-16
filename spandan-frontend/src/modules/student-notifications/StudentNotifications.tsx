import { PageHeader } from './components/PageHeader';
import { NotificationList } from './components/NotificationList';
import { useNotificationsInfinite } from './hooks/useNotificationsInfinite';

function StudentNotifications() {
  const query = useNotificationsInfinite(20);

  return (
    <div className="max-w-5xl mx-auto py-4">
      <PageHeader />
      <NotificationList query={query} />
    </div>
  );
}

export { StudentNotifications };
export default StudentNotifications;
