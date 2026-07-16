import { useCallback } from 'react';
import { EmptyState } from '@/core/design-system/components';
import type { TranscriptSegmentDTO } from '../api/types';
import { TranscriptSegment } from './TranscriptSegment';
import { useCopyTranscript } from '../hooks/useCopyTranscript';
import { useTimestampFormat } from '../hooks/useTimestampFormat';
import { useTranscriptSearch } from '../hooks/useTranscriptSearch';

interface TranscriptViewerProps {
  segments: TranscriptSegmentDTO[];
}

export function TranscriptViewer({ segments }: TranscriptViewerProps) {
  const { copySegment } = useCopyTranscript();
  const formatTs = useTimestampFormat();
  const {
    query,
    setQuery,
    filteredSegments,
    matchCount,
    highlight,
  } = useTranscriptSearch(segments);

  const handleCopy = useCallback(
    (segment: TranscriptSegmentDTO) => {
      copySegment(segment, formatTs);
    },
    [copySegment, formatTs],
  );

  if (segments.length === 0) {
    return (
      <EmptyState
        title="No transcript segments"
        description="This session has no transcript data available."
      />
    );
  }

  return (
    <div className="space-y-4">
      <TranscriptSearchWrapper
        query={query}
        onSearch={setQuery}
        matchCount={matchCount}
        totalSegments={filteredSegments.length}
      />

      {filteredSegments.length === 0 ? (
        <EmptyState
          title="No matching segments"
          description={`No segments match "${query}". Try a different search term.`}
        />
      ) : (
        <div className="space-y-2">
          {filteredSegments.map((seg) => (
            <TranscriptSegment
              key={seg.id}
              segment={seg}
              highlight={highlight(seg.text)}
              onCopySegment={handleCopy}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface TranscriptSearchWrapperProps {
  query: string;
  onSearch: (q: string) => void;
  matchCount: number;
  totalSegments: number;
}

function TranscriptSearchWrapper({ query, onSearch, matchCount, totalSegments }: TranscriptSearchWrapperProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <input
          id="transcript-search"
          type="search"
          placeholder="Search transcript..."
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          aria-label="Search transcript"
          className="block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </div>
      {query.trim() && (
        <span className="shrink-0 text-xs text-text-muted">
          {matchCount} of {totalSegments} segments
        </span>
      )}
    </div>
  );
}
