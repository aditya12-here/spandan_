import { useCallback } from 'react';
import { Badge } from '@/core/design-system/components/Badge';
import type { TranscriptSegmentDTO } from '../api/types';
import { useTimestampFormat } from '../hooks/useTimestampFormat';
import { useSpeakerColor } from '../hooks/useSpeakerColor';

interface TranscriptSegmentProps {
  segment: TranscriptSegmentDTO;
  highlight?: { before: string; match: string; after: string } | null;
  onCopySegment?: (segment: TranscriptSegmentDTO) => void;
}

export function TranscriptSegment({ segment, highlight, onCopySegment }: TranscriptSegmentProps) {
  const formatTs = useTimestampFormat();
  const getSpeakerColor = useSpeakerColor();
  const speakerColor = getSpeakerColor(segment.speakerLabel);

  const handleCopyTimestamp = useCallback(() => {
    if (onCopySegment) onCopySegment(segment);
  }, [segment, onCopySegment]);

  return (
    <div className="group flex gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-border-hover">
      <button
        type="button"
        onClick={handleCopyTimestamp}
        className="mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-xs text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
        title="Copy segment with timestamp"
      >
        {formatTs(segment.startTime)}
      </button>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold ${speakerColor}`}>
            {segment.speakerLabel}
          </span>
          <Badge variant="neutral" className="text-[10px]">
            {Math.round(segment.confidence * 100)}%
          </Badge>
        </div>

        {highlight ? (
          <p className="text-sm leading-relaxed text-text-primary">
            {highlight.before}
            <mark className="rounded-sm bg-feedback-warning/20 px-0.5 text-text-primary">
              {highlight.match}
            </mark>
            {highlight.after}
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-text-primary">
            {segment.text}
          </p>
        )}
      </div>
    </div>
  );
}
