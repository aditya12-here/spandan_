import { useEffect } from 'react';

/**
 * useDocumentTitle — set `document.title` reactively.
 *
 * Falls back to the existing title (or removes the override) when the
 * title is `null` / `undefined`. Restore-on-unmount keeps the back-button
 * behavior sane.
 *
 * Usage:
 *   useDocumentTitle('Today\u2019s Sessions');
 *   useDocumentTitle(`${sessionName} — Session`);
 */
export function useDocumentTitle(title: string | null | undefined): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const previous = document.title;

    if (title == null || title === '') {
      document.title = previous; // no-op
      return;
    }
    document.title = `${title} • Spandan`;

    return () => {
      document.title = previous;
    };
  }, [title]);
}