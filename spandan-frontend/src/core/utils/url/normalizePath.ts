import { pathSegments as ps } from './pathSegments';

export function normalizePath(p: string): string {
  return '/' + ps(p).join('/');
}
