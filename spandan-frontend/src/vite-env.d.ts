/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_API_TARGET?: string;
  readonly VITE_WS_TARGET?: string;
  readonly VITE_VERSION?: string;
  readonly VITE_BUILD_HASH?: string;
  readonly VITE_MAINTENANCE_MODE?: string;
}

declare const __APP_VERSION__: string | undefined;
declare const __APP_ENV__: string | undefined;
declare const __BUILD_HASH__: string | undefined;

interface ImportMeta {
  readonly env: ImportMetaEnv;
}