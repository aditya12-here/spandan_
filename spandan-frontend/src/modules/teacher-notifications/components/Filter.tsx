import type { FilterKind } from '../types';

const FILTER_OPTIONS: { value: FilterKind; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'live-session', label: 'Live Session' },
  { value: 'student-response', label: 'Student Response' },
  { value: 'resource-update', label: 'Resource Update' },
  { value: 'intervention-reminder', label: 'Intervention Reminder' },
  { value: 'system', label: 'System' },
];

interface FilterChipsProps {
  value: FilterKind;
  onChange: (value: FilterKind) => void;
}

export function FilterChips({ value, onChange }: FilterChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTER_OPTIONS.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            className={`px-3 py-1.5 text-body-sm rounded-full border transition-colors cursor-pointer ${
              isActive
                ? 'bg-brand-primary text-text-inverse border-brand-primary'
                : 'bg-transparent text-text-secondary border-border-default hover:bg-subtle'
            }`}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
