import type { PeriodOption, TimeRangePreset } from '../types';

export const TIME_RANGE_PRESETS: TimeRangePreset[] = [
  { label: '7 days', value: '7d', days: 7 },
  { label: '30 days', value: '30d', days: 30 },
  { label: '90 days', value: '90d', days: 90 },
  { label: 'All time', value: 'all', days: Infinity },
];

export function getPeriodLabel(value: PeriodOption): string {
  return TIME_RANGE_PRESETS.find((p) => p.value === value)?.label ?? 'All time';
}
