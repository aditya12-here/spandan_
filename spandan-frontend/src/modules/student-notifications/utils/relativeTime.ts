const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;
const WEEK = 604800;
const MONTH = 2592000;

export function relativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diffSec = Math.floor((now - then) / 1000);

  if (diffSec < 0) return 'just now';
  if (diffSec < MINUTE) return 'just now';
  if (diffSec < HOUR) {
    const m = Math.floor(diffSec / MINUTE);
    return `${m}m ago`;
  }
  if (diffSec < DAY) {
    const h = Math.floor(diffSec / HOUR);
    return `${h}h ago`;
  }
  if (diffSec < WEEK) {
    const d = Math.floor(diffSec / DAY);
    return `${d}d ago`;
  }
  if (diffSec < MONTH) {
    const w = Math.floor(diffSec / WEEK);
    return `${w}w ago`;
  }
  const mo = Math.floor(diffSec / MONTH);
  return `${mo}mo ago`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
