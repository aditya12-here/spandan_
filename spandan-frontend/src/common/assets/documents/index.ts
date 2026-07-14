/**
 * Documents — metadata registry for static templates.
 *
 * Files live in `public/templates/` and are served as-is. The metadata
 * here is type-safe, so consumers get autocomplete on document IDs.
 *
 * v1 ships with an empty registry; documents are added by reporting and
 * admin modules as they ship. The shape is reserved and tested.
 */

import type { AssetFormat } from '../types';

export interface DocumentMetadata {
  /** Public URL (relative to Vite's public root). */
  url: string;
  /** MIME type / file format. */
  format: AssetFormat;
  /** File size in bytes (filled in at build time by tooling). */
  sizeBytes: number;
  /** Last-updated ISO date string. */
  lastUpdated: string;
  /** sha256 of file contents (filled in by tooling). */
  sha256: string;
  /** Human-readable description for download links. */
  description: string;
  /** Default filename suggested by the download. */
  filename: string;
}

/**
 * Document registry. Empty in v1; modules populate this with template
 * metadata when they ship download flows.
 */
export const DOCUMENT_REGISTRY: Record<string, DocumentMetadata> = {};

export type DocumentId = keyof typeof DOCUMENT_REGISTRY;

export function getDocumentUrl(id: DocumentId): string {
  const doc = DOCUMENT_REGISTRY[id];
  if (!doc) {
    throw new Error(`[assets/documents] Document not found: ${String(id)}`);
  }
  return doc.url;
}