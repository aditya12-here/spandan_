import { useLocation } from 'react-router-dom';

/**
 * useBreadcrumbLabels — map route segments to human-readable labels.
 *
 * Used by `Breadcrumb` to auto-generate labels for the current route.
 * Falls back to a Title-Case version of the segment for unknown paths.
 */
export function useBreadcrumbLabels(
  labelMap: Record<string, string> = {},
): { path: string; label: string }[] {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  const crumbs: { path: string; label: string }[] = [];
  let pathSoFar = '';
  for (const seg of segments) {
    pathSoFar += `/${seg}`;
    if (labelMap[seg]) {
      crumbs.push({ path: pathSoFar, label: labelMap[seg] });
    } else if (labelMap[pathSoFar]) {
      crumbs.push({ path: pathSoFar, label: labelMap[pathSoFar] });
    } else {
      crumbs.push({ path: pathSoFar, label: titleCase(seg) });
    }
  }

  return crumbs;
}

function titleCase(s: string): string {
  return s
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}