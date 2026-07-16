import { useCallback } from 'react';
import type { TranscriptSegmentDTO } from '../api/types';

function fallbackCopy(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(ta);
  }
}

export function useCopyTranscript() {
  const formatSegment = (seg: TranscriptSegmentDTO, formatTs: (ms: number) => string): string => {
    const ts = formatTs(seg.startTime);
    return `[${ts}] ${seg.speakerLabel}: ${seg.text}`;
  };

  const copyAll = useCallback(
    (segments: TranscriptSegmentDTO[], formatTs: (ms: number) => string): Promise<boolean> => {
      const text = segments.map((s) => formatSegment(s, formatTs)).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
      }
      return Promise.resolve(fallbackCopy(text));
    },
    [],
  );

  const copySegment = useCallback(
    (segment: TranscriptSegmentDTO, formatTs: (ms: number) => string): Promise<boolean> => {
      const text = formatSegment(segment, formatTs);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
      }
      return Promise.resolve(fallbackCopy(text));
    },
    [],
  );

  return { copyAll, copySegment };
}
