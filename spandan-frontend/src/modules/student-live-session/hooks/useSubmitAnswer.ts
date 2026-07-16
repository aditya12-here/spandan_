import { useCallback, useRef } from 'react';
import { getStompClient } from '@/core/websocket/connectionManager';
import { generateIdempotencyKey, isDuplicate } from '../utils/idempotencyKey';

export interface UseSubmitAnswerResult {
  submitAnswer: (quizId: string, questionId: string, answer: string) => string | null;
  sendDisplayAck: (questionId: string) => void;
  sendActivityAck: (quizId: string) => void;
  isSubmitting: boolean;
}

export function useSubmitAnswer(): UseSubmitAnswerResult {
  const seenKeys = useRef(new Set<string>());
  const submittingRef = useRef(false);

  const submitAnswer = useCallback((quizId: string, questionId: string, answer: string): string | null => {
    if (submittingRef.current) return null;

    const idempotencyKey = generateIdempotencyKey(quizId, questionId);
    if (isDuplicate(idempotencyKey, seenKeys.current)) return null;

    const client = getStompClient();
    if (!client || !client.connected) return null;

    submittingRef.current = true;

    client.publish({
      destination: '/app/submit-answer',
      body: JSON.stringify({
        quizId,
        questionId,
        answer,
        idempotencyKey,
      }),
    });

    return idempotencyKey;
  }, []);

  const sendDisplayAck = useCallback((questionId: string) => {
    const client = getStompClient();
    if (!client || !client.connected) return;

    client.publish({
      destination: '/app/question-display-ack',
      body: JSON.stringify({
        questionId,
        clientDisplayedAt: new Date().toISOString(),
      }),
    });
  }, []);

  const sendActivityAck = useCallback((quizId: string) => {
    const client = getStompClient();
    if (!client || !client.connected) return;

    client.publish({
      destination: '/app/activity-ack',
      body: JSON.stringify({ quizId, active: true }),
    });
  }, []);

  return {
    submitAnswer,
    sendDisplayAck,
    sendActivityAck,
    isSubmitting: submittingRef.current,
  };
}
