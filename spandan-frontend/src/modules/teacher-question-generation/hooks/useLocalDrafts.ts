import { useCallback, useState } from 'react';
import type { LocalDraft } from '../api/types';

export function useLocalDrafts() {
  const [drafts, setDrafts] = useState<Record<string, LocalDraft>>({});

  const setDraft = useCallback((draft: LocalDraft) => {
    setDrafts((prev) => ({ ...prev, [draft.questionId]: draft }));
  }, []);

  const getDraft = useCallback(
    (questionId: string): LocalDraft | undefined => drafts[questionId],
    [drafts],
  );

  const removeDraft = useCallback((questionId: string) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }, []);

  const clearDrafts = useCallback(() => setDrafts({}), []);

  const hasDrafts = Object.keys(drafts).length > 0;

  return {
    drafts,
    setDraft,
    getDraft,
    removeDraft,
    clearDrafts,
    hasDrafts,
  };
}
