import { useAuthStore } from '@/core/state/stores/authStore';
import { useShowQuestionMutation, useCloseQuestionMutation, useAdvanceQuestionMutation } from '../api/mutations';

export function useQuestionControl(sessionId: string | null) {
  const role = useAuthStore((s) => s.user?.role);
  const canControl = role === 'ADMIN';

  const showMutation = useShowQuestionMutation();
  const closeMutation = useCloseQuestionMutation();
  const advanceMutation = useAdvanceQuestionMutation();

  const showQuestion = (questionId: string) => {
    if (!sessionId) return;
    showMutation.mutate({ sessionId, questionId });
  };

  const closeQuestion = (questionId: string) => {
    if (!sessionId) return;
    closeMutation.mutate({ sessionId, questionId });
  };

  const advanceQuestion = () => {
    if (!sessionId) return;
    advanceMutation.mutate(sessionId);
  };

  return {
    canControl,
    showQuestion,
    closeQuestion,
    advanceQuestion,
    isShowing: showMutation.isPending,
    isClosing: closeMutation.isPending,
    isAdvancing: advanceMutation.isPending,
  };
}
