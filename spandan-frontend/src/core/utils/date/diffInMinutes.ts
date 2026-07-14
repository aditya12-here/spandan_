export function diffInMinutes(a: Date, b: Date): number {
  return (b.getTime() - a.getTime()) / 60_000;
}
