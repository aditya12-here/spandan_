import { Select } from '@/core/design-system/components/Select';
import type { CategoryFilterState } from '../hooks/useAnalyticsFilters';

interface CategoryFilterBarProps {
  filters: CategoryFilterState;
  onFilterChange: (filters: CategoryFilterState) => void;
}

export function CategoryFilterBar({ filters, onFilterChange }: CategoryFilterBarProps) {
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <Select
        label="Accuracy"
        value={filters.accuracyCategory}
        onChange={(e) => onFilterChange({ ...filters, accuracyCategory: e.target.value as CategoryFilterState['accuracyCategory'] })}
        aria-label="Filter by accuracy category"
      >
        <option value="all">All Accuracy</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </Select>
      <Select
        label="Participation"
        value={filters.participationCategory}
        onChange={(e) => onFilterChange({ ...filters, participationCategory: e.target.value as CategoryFilterState['participationCategory'] })}
        aria-label="Filter by participation category"
      >
        <option value="all">All Participation</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </Select>
    </div>
  );
}
