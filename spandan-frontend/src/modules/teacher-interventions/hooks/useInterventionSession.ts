import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useInterventionSession() {
  const [searchParams, setSearchParams] = useSearchParams();

  const sessionId = searchParams.get('sessionId');

  const setSessionId = useCallback(
    (id: string | null) => {
      setSearchParams(
        (prev) => {
          if (id) {
            prev.set('sessionId', id);
          } else {
            prev.delete('sessionId');
          }
          return prev;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { sessionId, setSessionId } as const;
}
