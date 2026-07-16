import { useMemo, useState } from 'react';
import type { TranscriptSegmentDTO } from '../api/types';

interface SearchResult {
  segments: TranscriptSegmentDTO[];
  query: string;
  matchCount: number;
}

export function useTranscriptSearch(segments: TranscriptSegmentDTO[]) {
  const [query, setQuery] = useState('');

  const result: SearchResult = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return { segments, query, matchCount: 0 };
    }
    const filtered = segments.filter((s) =>
      s.text.toLowerCase().includes(trimmed),
    );
    return { segments: filtered, query: trimmed, matchCount: filtered.length };
  }, [segments, query]);

  const highlight = (text: string): { before: string; match: string; after: string } | null => {
    if (!result.query) return null;
    const idx = text.toLowerCase().indexOf(result.query);
    if (idx === -1) return null;
    return {
      before: text.slice(0, idx),
      match: text.slice(idx, idx + result.query.length),
      after: text.slice(idx + result.query.length),
    };
  };

  return {
    query,
    setQuery,
    filteredSegments: result.segments,
    matchCount: result.matchCount,
    highlight,
  };
}
