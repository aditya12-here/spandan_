const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

export function formatDuration(
  ms: number,
  options: { hideHours?: boolean; hideSeconds?: boolean } = {},
): string {
  if (ms < 0) ms = 0;
  const hours = Math.floor(ms / HOUR);
  const minutes = Math.floor((ms % HOUR) / MINUTE);
  const seconds = Math.floor((ms % MINUTE) / SECOND);

  const parts: string[] = [];
  if (!options.hideHours && hours > 0) {
    parts.push(`${hours}h`);
  }
  if (minutes > 0 || (hours > 0 && !options.hideSeconds)) {
    parts.push(`${minutes}m`);
  }
  if (!options.hideSeconds) {
    parts.push(`${seconds}s`);
  }
  return parts.join(' ') || '0s';
}
