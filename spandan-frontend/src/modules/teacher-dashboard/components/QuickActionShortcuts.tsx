import { useNavigate } from 'react-router-dom';
import { Button } from '@/core/design-system/components/Button';
import { PlusCircle, Wand2, Bell, Calendar } from 'lucide-react';

export function QuickActionShortcuts() {
  const navigate = useNavigate();

  return (
    <section aria-label="Quick actions">
      <h2 className="text-h4 font-semibold text-text-primary mb-4 m-0">Quick Actions</h2>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate('/teacher/sessions')}>
          <PlusCircle size={16} className="mr-1.5" aria-hidden="true" />
          Create Session
        </Button>
        <Button variant="secondary" onClick={() => navigate('/teacher/question-generation')}>
          <Wand2 size={16} className="mr-1.5" aria-hidden="true" />
          Generate Questions
        </Button>
        <Button variant="outline" onClick={() => navigate('/teacher/sessions')}>
          <Calendar size={16} className="mr-1.5" aria-hidden="true" />
          View Sessions
        </Button>
        <Button variant="outline" onClick={() => navigate('/teacher/notifications')}>
          <Bell size={16} className="mr-1.5" aria-hidden="true" />
          View Notifications
        </Button>
      </div>
    </section>
  );
}
