export function addHours(d: Date, n: number): Date {
  const result = new Date(d);
  result.setHours(result.getHours() + n);
  return result;
}
