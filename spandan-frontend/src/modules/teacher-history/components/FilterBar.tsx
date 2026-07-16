import { Input } from '@/core/design-system/components/Input';
import type { HistoryFilters } from '../types';

interface FilterBarProps {
  filters: HistoryFilters;
  onSearchChange: (search: string) => void;
}

function FilterBar({ filters, onSearchChange }: FilterBarProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <Input
          placeholder="Search history..."
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search history"
        />
      </div>
    </div>
  );
}

export { FilterBar };
