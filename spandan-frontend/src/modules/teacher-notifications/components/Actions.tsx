import { useMarkAllReadMutation } from '@/modules/notifications/api/mutations';
import { Check, Trash2 } from 'lucide-react';

interface ActionsProps {
  onDeleteAll: () => void;
  hasNotifications: boolean;
}

export function ActionsBar({ onDeleteAll, hasNotifications }: ActionsProps) {
  const { mutate: markAllRead, isPending } = useMarkAllReadMutation();

  return (
    <div className="flex items-center gap-2">
      <button
        className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed bg-transparent border-none cursor-pointer px-2 py-1 rounded-md transition-colors"
        onClick={() => markAllRead()}
        disabled={isPending || !hasNotifications}
      >
        <Check size={14} aria-hidden="true" />
        Mark all read
      </button>
      <button
        className="inline-flex items-center justify-center text-text-secondary hover:text-feedback-error disabled:opacity-50 disabled:cursor-not-allowed bg-transparent border-none cursor-pointer p-1.5 rounded-md transition-colors"
        onClick={onDeleteAll}
        disabled={!hasNotifications}
        aria-label="Delete all"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
