import { matchPathParams } from './matchPathParams';

export function matchPath(pattern: string, path: string): boolean {
  return matchPathParams(pattern, path) !== null;
}
