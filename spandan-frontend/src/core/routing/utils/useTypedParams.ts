import { useParams } from 'react-router-dom';

/**
 * useTypedParams — typed wrapper around React Router's useParams.
 *
 * Decision D-16.
 *
 * Usage:
 *   type Params = { sessionId: string };
 *   const { sessionId } = useTypedParams<Params>()!;
 */
export function useTypedParams<K extends string = string>(): Readonly<
  Partial<Record<K, string>>
> {
  return useParams<Record<K, string>>();
}