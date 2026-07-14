/**
 * Back-compat shim — `useWebSocketStore` was previously in
 * `core/websocket/store.ts`. It now lives in
 * `core/state/stores/websocketStore.ts`. This re-export keeps existing
 * imports working during the migration.
 */

export { useWebSocketStore } from '@/core/state/stores/websocketStore';
export type { ConnectionState, ReconnectInfo } from '@/core/state/stores/websocketStore';