/**
 * RealtimeProvider — boots the WebSocket client on mount, disconnects on
 * unmount. Sits inside the auth-aware tree so a token is available.
 *
 * Decision D-10. Reads `useAuthStore` for the access token; on token
 * change, reconnects.
 */

import { useEffect } from 'react';
import { connect, disconnect } from './connectionManager';
import { useAuthStore } from '@/modules/authentication/store';

interface RealtimeProviderProps {
  children: React.ReactNode;
}

export function RealtimeProvider({ children }: RealtimeProviderProps) {
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (accessToken) {
      void connect();
    } else {
      void disconnect();
    }
    return () => {
      void disconnect();
    };
  }, [accessToken]);

  return <>{children}</>;
}