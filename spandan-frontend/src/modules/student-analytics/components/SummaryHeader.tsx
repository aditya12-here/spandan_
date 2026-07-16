import type { PeriodOption } from '../types';
import { TIME_RANGE_PRESETS } from '../utils/period';

interface SummaryHeaderProps {
  period: PeriodOption;
  onPeriodChange: (period: PeriodOption) => void;
}

export function SummaryHeader({ period, onPeriodChange }: SummaryHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">
          Your performance and participation over time
        </p>
      </div>
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1" role="tablist" aria-label="Time period">
        {TIME_RANGE_PRESETS.map((preset) => (
          <button
            key={preset.value}
            role="tab"
            type="button"
            aria-selected={period === preset.value}
            onClick={() => onPeriodChange(preset.value as PeriodOption)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              period === preset.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
