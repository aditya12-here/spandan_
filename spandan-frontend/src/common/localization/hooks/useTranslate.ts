/**
 * useTranslate — typed `t()` for a namespace.
 *
 * Wraps `useTranslation` from `react-i18next`. Returns a function that
 * resolves translation keys within the given namespace. When called
 * without arguments, returns the namespace-wide `t`.
 *
 * @example
 *   const t = useTranslate('errors');
 *   t('network'); // → "Can't reach the server..."
 */

import { useTranslation } from 'react-i18next';
import type { Namespace, TypedTFunction } from '../types';

export function useTranslate<TNamespace extends Namespace>(
  namespace: TNamespace,
): TypedTFunction<TNamespace>;

export function useTranslate(): TypedTFunction;

export function useTranslate(namespace?: Namespace): TypedTFunction {
  const { t } = useTranslation(namespace);
  return t as TypedTFunction;
}
