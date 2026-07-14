import { useEffect } from 'react';

/**
 * useKeyboardShortcut — register a global keyboard shortcut.
 *
 * Fires `callback` when the user presses the matching `combo`.
 * Modifier keys (Cmd/Ctrl) are normalized — `mod+K` works on Mac and PC.
 *
 * Skips firing when focus is inside an editable element (input, textarea,
 * contenteditable) to avoid stealing text input.
 */
export function useKeyboardShortcut(
  combo: string,
  callback: (e: KeyboardEvent) => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;

    const isMac =
      typeof navigator !== 'undefined' &&
      /Mac|iPhone|iPod|iPad/.test(navigator.platform);
    const modKey = isMac ? 'metaKey' : 'ctrlKey';

    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const parts = combo.toLowerCase().split('+');
      const key = parts[parts.length - 1];
      const requiresMod = parts.includes('mod') || parts.includes('cmd') || parts.includes('ctrl');

      if (requiresMod && !e[modKey]) return;
      if (e.key.toLowerCase() !== key) return;

      e.preventDefault();
      callback(e);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [combo, callback, enabled]);
}