import { useState, useCallback, useRef, useEffect } from 'react';
import { Input } from '@/core/design-system/components/Input';

interface TranscriptSearchProps {
  onSearch: (query: string) => void;
  matchCount: number;
  totalSegments: number;
}

export function TranscriptSearch({ onSearch, matchCount, totalSegments }: TranscriptSearchProps) {
  const [value, setValue] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const debouncedSearch = useCallback(
    (q: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onSearch(q), 300);
    },
    [onSearch],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setValue(q);
    debouncedSearch(q);
  };

  const hasQuery = value.trim().length > 0;

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Input
          id="transcript-search"
          type="search"
          placeholder="Search transcript..."
          value={value}
          onChange={handleChange}
          aria-label="Search transcript"
        />
      </div>
      {hasQuery && (
        <span className="shrink-0 text-xs text-text-muted">
          {matchCount} of {totalSegments} segments
        </span>
      )}
    </div>
  );
}
