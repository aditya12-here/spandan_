import type { NotificationKind } from '@/modules/notifications/api';

export type FilterKind = 'all' | NotificationKind;

const FILTER_LABELS: Record<FilterKind, string> = {
  all: 'All',
  info: 'Info',
  warning: 'Warning',
  alert: 'Alert',
  success: 'Success',
};

const FILTER_OPTIONS: FilterKind[] = ['all', 'info', 'warning', 'alert', 'success'];

interface NotificationFilterProps {
  active: FilterKind;
  onChange: (kind: FilterKind) => void;
}

export function NotificationFilter({ active, onChange }: NotificationFilterProps) {
  return (
    <div className="flex gap-1 border-b border-gray-200" role="tablist" aria-label="Filter notifications">
      {FILTER_OPTIONS.map((kind) => (
        <button
          key={kind}
          role="tab"
          aria-selected={active === kind}
          onClick={() => onChange(kind)}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            active === kind
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          {FILTER_LABELS[kind]}
        </button>
      ))}
    </div>
  );
}
