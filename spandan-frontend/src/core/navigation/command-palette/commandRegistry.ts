import type { PaletteItem } from './CommandPalette';

/**
 * Command registry — defines items available in the command palette.
 *
 * Per-screen feature modules can extend this registry via `registerCommands`
 * to add their own commands at runtime.
 */
const registry: PaletteItem[] = [];

export function registerCommands(items: PaletteItem[]): () => void {
  registry.push(...items);
  return () => {
    const idxs = items
      .map((it) => registry.findIndex((r) => r.id === it.id))
      .filter((i) => i >= 0)
      .sort((a, b) => b - a);
    for (const i of idxs) registry.splice(i, 1);
  };
}

export function getCommands(): PaletteItem[] {
  return [...registry];
}