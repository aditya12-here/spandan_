import type { LeaderboardFilterParams } from '../types';

interface LeaderboardFiltersProps {
  params: LeaderboardFilterParams;
  onParamsChange: (params: LeaderboardFilterParams) => void;
}

export function LeaderboardFilters({ params, onParamsChange }: LeaderboardFiltersProps) {
  return (
    <div className="flex items-center gap-4">
      <label className="text-sm text-gray-500 font-medium">Filter:</label>
      <select
        value={params.courseId ?? ''}
        onChange={(e) => onParamsChange({ ...params, courseId: e.target.value || undefined })}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Filter by course"
      >
        <option value="">All Courses</option>
        <option value="current">Current Course</option>
      </select>
    </div>
  );
}
