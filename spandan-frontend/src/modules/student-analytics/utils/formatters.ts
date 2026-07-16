export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatResponseTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatDiff(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${Math.round(value)}%`;
}

export function formatCount(value: number): string {
  return value.toLocaleString();
}
