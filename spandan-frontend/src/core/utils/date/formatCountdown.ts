export function formatCountdown(
  target: Date,
  options: { format?: 'hh:mm:ss' | 'mm:ss' } = {},
): string {
  const now = Date.now();
  const diff = target.getTime() - now;
  if (diff <= 0) return '00:00';

  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number): string => n.toString().padStart(2, '0');

  if (options.format === 'mm:ss' || (hours === 0 && options.format !== 'hh:mm:ss')) {
    return `${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
