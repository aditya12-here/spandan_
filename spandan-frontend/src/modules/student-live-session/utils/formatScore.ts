export function formatScore(score: number, decimals?: number): string {
  if (decimals === undefined) {
    return Number.isInteger(score) ? score.toString() : score.toFixed(1);
  }
  return score.toFixed(decimals);
}

export function formatAccuracy(accuracyPct: number): string {
  const clamped = Math.max(0, Math.min(100, accuracyPct));
  return `${clamped.toFixed(1)}%`;
}
