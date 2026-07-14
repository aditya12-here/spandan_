const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

export function formatFileSize(n: number, decimals = 2): string {
  if (n === 0) return '0 B';
  const i = Math.floor(Math.log(n) / Math.log(1024));
  const unit = UNITS[Math.min(i, UNITS.length - 1)];
  return `${(n / Math.pow(1024, i)).toFixed(decimals)} ${unit}`;
}
