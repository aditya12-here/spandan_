import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '@/core/design-system/components/Modal';
import { Button } from '@/core/design-system/components/Button';
import { useAuthStore } from '@/modules/authentication/store';
import { searchNavItems, type SearchHit } from '../utils/searchHelpers';
import { addRecent, clearRecents, getRecents, type RecentSearch } from './recentSearches';
import { cn } from '@/core/design-system/foundation/cn';

interface GlobalSearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchOverlay({ open, onClose }: GlobalSearchOverlayProps) {
  const role = useAuthStore((s) => s.user?.role ?? null);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [highlighted, setHighlighted] = useState(0);
  const [recents, setRecents] = useState<RecentSearch[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (open) {
      setHighlighted(0);
      setRecents(getRecents());
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setDebounced('');
    }
  }, [open]);

  const hits = useMemo(() => {
    if (!debounced.trim()) return [];
    return searchNavItems(debounced, role, 25);
  }, [debounced, role]);

  useEffect(() => {
    if (highlighted >= hits.length) setHighlighted(0);
  }, [highlighted, hits.length]);

  const handleSelect = (hit: SearchHit) => {
    addRecent(debounced || hit.item.label);
    onClose();
    navigate(hit.item.to);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, Math.max(hits.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = hits[highlighted];
      if (hit) handleSelect(hit);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-label="Global search"
      title="Global search"
    >
      <div className="flex items-center gap-2 h-12 px-2 border-b border-border-subtle">
        <Search className="h-4 w-4 text-text-tertiary ml-2" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlighted(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search commands, pages, and actions…"
          aria-label="Search query"
          className="flex-1 bg-transparent outline-none text-body-sm text-text-primary placeholder:text-text-tertiary"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md text-text-tertiary hover:bg-subtle hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="max-h-[60vh] overflow-y-auto">
        {hits.length > 0 ? (
          <ul className="m-0 p-0 list-none">
            {hits.map((hit, idx) => (
              <li key={hit.item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setHighlighted(idx)}
                  onClick={() => handleSelect(hit)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-body-sm text-left',
                    idx === highlighted
                      ? 'bg-subtle text-text-primary'
                      : 'text-text-secondary hover:bg-subtle/60',
                  )}
                >
                  {hit.item.icon ? (
                    <hit.item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="flex-1 truncate">{hit.item.label}</span>
                  <span className="text-caption text-text-tertiary truncate max-w-[40%]">
                    {hit.item.to}
                  </span>
                  <ArrowRight className="h-3 w-3 text-text-tertiary shrink-0" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : debounced.trim() ? (
          <div className="px-4 py-8 text-center text-body-sm text-text-tertiary">
            No results for &ldquo;{debounced}&rdquo;
          </div>
        ) : (
          <RecentSearches
            recents={recents}
            onPick={(q) => setQuery(q)}
            onClear={() => {
              clearRecents();
              setRecents([]);
            }}
          />
        )}
      </div>

      <div className="border-t border-border-subtle px-3 py-2 flex items-center justify-between text-caption text-text-tertiary">
        <div className="flex items-center gap-3">
          <KbdHint label="↑↓" hint="navigate" />
          <KbdHint label="↵" hint="select" />
          <KbdHint label="Esc" hint="close" />
        </div>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}

function RecentSearches({
  recents,
  onPick,
  onClear,
}: {
  recents: RecentSearch[];
  onPick: (q: string) => void;
  onClear: () => void;
}) {
  if (recents.length === 0) {
    return (
      <div className="px-4 py-8 text-center text-body-sm text-text-tertiary">
        Start typing to search commands, pages, and actions.
      </div>
    );
  }
  return (
    <div className="px-2 py-2">
      <div className="flex items-center justify-between px-2 py-1">
        <p className="text-caption text-text-tertiary uppercase tracking-wide m-0">Recent</p>
        <button
          type="button"
          onClick={onClear}
          className="text-caption text-text-secondary hover:text-text-primary"
        >
          Clear
        </button>
      </div>
      <ul className="m-0 p-0 list-none">
        {recents.map((r) => (
          <li key={`${r.query}-${r.timestamp}`}>
            <button
              type="button"
              onClick={() => onPick(r.query)}
              className="w-full flex items-center gap-3 px-2 py-2 rounded text-body-sm text-text-secondary hover:bg-subtle hover:text-text-primary text-left"
            >
              <Clock className="h-4 w-4 text-text-tertiary shrink-0" aria-hidden="true" />
              <span className="flex-1 truncate">{r.query}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KbdHint({ label, hint }: { label: string; hint: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <kbd className="text-caption px-1.5 py-0.5 rounded border border-border-subtle bg-surface text-text-tertiary">
        {label}
      </kbd>
      <span>{hint}</span>
    </span>
  );
}