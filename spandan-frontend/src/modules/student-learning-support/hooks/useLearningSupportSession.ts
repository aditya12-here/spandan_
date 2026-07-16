import { useSearchParams } from 'react-router-dom';

function useLearningSupportSession(): { sessionId: string | undefined } {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('sessionId') ?? undefined;
  return { sessionId };
}

export { useLearningSupportSession };
