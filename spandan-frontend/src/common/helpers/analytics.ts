import { formatNumber, formatPercent, formatCurrency } from '@/core/utils/number';
import type { Metric, Stat } from '@/core/types/analytics';

export interface FormatMetricOptions {
  locale?: string;
  decimals?: number;
}

export function formatMetric(metric: Metric, options?: FormatMetricOptions): string {
  const locale = options?.locale ?? 'en-US';
  const decimals = options?.decimals;

  const intlOpts: Intl.NumberFormatOptions = {
    ...(typeof decimals === 'number' ? { maximumFractionDigits: decimals, minimumFractionDigits: decimals } : {}),
  };

  const formattedValue = formatNumber(metric.value, intlOpts, locale);

  if (metric.unit) {
    return `${formattedValue} ${metric.unit}`;
  }

  return formattedValue;
}

export function formatStat(stat: Stat): string {
  switch (stat.format) {
    case 'percent':
      return formatPercent(stat.value, undefined, 'en-US');
    case 'currency':
      return formatCurrency(stat.value, 'USD', undefined, 'en-US');
    case 'duration':
      return formatNumber(stat.value, undefined, 'en-US');
    case 'number':
    default:
      return formatNumber(stat.value, undefined, 'en-US');
  }
}
