import { Input } from '@/core/design-system/components/Input';
import { Select } from '@/core/design-system/components/Select';

export interface FilterState {
  search: string;
  accuracyCategory: 'all' | 'high' | 'medium' | 'low';
  participationCategory: 'all' | 'high' | 'medium' | 'low';
}

interface SearchFilterBarProps {
  filters: FilterState;
  onSearchChange: (value: string) => void;
  onAccuracyFilterChange: (value: FilterState['accuracyCategory']) => void;
  onParticipationFilterChange: (value: FilterState['participationCategory']) => void;
}

export function SearchFilterBar({
  filters,
  onSearchChange,
  onAccuracyFilterChange,
  onParticipationFilterChange,
}: SearchFilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="flex-1">
        <Input
          placeholder="Search students by name..."
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search students"
        />
      </div>
      <div className="flex gap-2">
        <Select
          value={filters.accuracyCategory}
          onChange={(e) => onAccuracyFilterChange(e.target.value as FilterState['accuracyCategory'])}
          aria-label="Filter by accuracy category"
        >
          <option value="all">All Accuracy</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
        <Select
          value={filters.participationCategory}
          onChange={(e) => onParticipationFilterChange(e.target.value as FilterState['participationCategory'])}
          aria-label="Filter by participation category"
        >
          <option value="all">All Participation</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
      </div>
    </div>
  );
}
