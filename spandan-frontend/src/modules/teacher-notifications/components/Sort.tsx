import type { SortMode } from '../types';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'priority', label: 'Priority' },
];

interface SortSelectProps {
  value: SortMode;
  onChange: (value: SortMode) => void;
}

export function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <select
      value={value}
      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value as SortMode)}
      className="h-9 text-body-sm bg-surface border border-border-default rounded-md px-2 text-text-primary focus:outline-none focus:ring-2 focus:ring-border-focus cursor-pointer"
    >
      {SORT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
