/**
 * Back-compat shim — `useLayoutStore` was previously in
 * `core/layout/hooks/useLayoutState.ts`. It now lives in
 * `core/state/stores/layoutStore.ts`. This re-export keeps existing imports
 * working during the migration. New code should import from
 * `core/state`.
 */

export { useLayoutStore } from '@/core/state/stores/layoutStore';