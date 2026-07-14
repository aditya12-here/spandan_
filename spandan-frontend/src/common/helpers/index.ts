export {
  formatDate,
  formatRelativeTime,
  formatDuration,
  formatCountdown,
  isToday,
  isYesterday,
  parseIsoDate,
  addDays,
  addHours,
  diffInMinutes,
  startOfDay,
  endOfDay,
} from './date';

export {
  slugify,
  truncate,
  capitalize,
  normalizeForSearch,
  stripHtml,
  initials,
  titleCase,
  camelCase,
  kebabCase,
  pascalCase,
} from './string';

export {
  formatNumber,
  formatPercent,
  formatCurrency,
  formatBytes,
  clamp,
  round,
  sumBy,
  meanBy,
  percentageOf,
} from './number';

export {
  sortBy,
  groupBy,
  chunk,
  uniqueBy,
  unique,
  flatten,
  partition,
  differenceBy,
  intersectionBy,
} from './array';

export type { SortDirection } from './array';

export {
  deepClone,
  shallowEqual,
  safeGet,
  safeGetPath,
  pick,
  omit,
  merge,
  mapValues,
  isEmpty,
} from './object';

export {
  stripTrailingSlash,
  pathSegments,
  parseUrl,
  parseSearchParams,
  normalizePath,
  joinPath,
  buildSearchString,
} from './url';

export {
  formatFileSize,
  downloadBlob,
  mimeTypeFromExtension,
  splitFilename,
  exportCsv,
  exportJson,
} from './file';

export {
  normalizeError,
  errorMessage,
  isErrorLike,
  safeJsonParse,
} from './error';

export type { ErrorLike } from './error';

export {
  sanitizeForLog,
  maskToken,
  escapeHtml,
  escapeAttribute,
} from './security';

export {
  copyToClipboard,
  scrollIntoViewIfNeeded,
  viewport,
} from './dom';

export type { ViewportSize } from './dom';

export {
  ariaId,
  focusFirstFocusable,
  announceToScreenReader,
  trapTab,
} from './accessibility';

export {
  searchItems,
  sortItems,
  filterItems,
  searchAndSort,
} from './search';

export {
  offsetFromPage,
  pageFromOffset,
  totalPages,
  pageWindow,
} from './pagination';

export {
  formatMetric,
  formatStat,
} from './analytics';

export type { FormatMetricOptions } from './analytics';

export { callApi } from './api';

export type { CallApiOptions } from './api';

export {
  subscribeToTopic,
  withRealtimeState,
} from './realtime';

export type { SubscriptionHandlers, RealtimeStateWrapper } from './realtime';

export {
  getReducedMotion,
  isHighContrast,
  uiPreferences,
} from './ui';

export type { UIPreferences, UIPreferenceOptions } from './ui';
