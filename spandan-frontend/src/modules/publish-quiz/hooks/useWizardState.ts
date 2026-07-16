import { useReducer, useCallback } from 'react';
import type { WizardState, WizardAction } from '../types';

const INITIAL_STATE: WizardState = {
  step: 0,
  selectedQuestionIds: [],
  selectedSessionId: null,
  questionOrder: [],
};

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SELECT_QUESTIONS':
      return {
        ...state,
        selectedQuestionIds: action.questionIds,
        questionOrder: action.questionIds,
      };
    case 'SELECT_SESSION':
      return { ...state, selectedSessionId: action.sessionId };
    case 'REORDER_QUESTIONS':
      return { ...state, questionOrder: action.questionOrder };
    case 'NEXT_STEP':
      return { ...state, step: Math.min(state.step + 1, 4) };
    case 'PREV_STEP':
      return { ...state, step: Math.max(state.step - 1, 0) };
    case 'GO_TO_STEP':
      return { ...state, step: Math.min(Math.max(action.step, 0), 4) };
    case 'RESET':
      return { ...INITIAL_STATE };
    default:
      return state;
  }
}

export function useWizardState() {
  const [state, dispatch] = useReducer(wizardReducer, INITIAL_STATE);

  const selectQuestions = useCallback(
    (questionIds: string[]) => dispatch({ type: 'SELECT_QUESTIONS', questionIds }),
    [],
  );
  const selectSession = useCallback(
    (sessionId: string) => dispatch({ type: 'SELECT_SESSION', sessionId }),
    [],
  );
  const reorderQuestions = useCallback(
    (questionOrder: string[]) => dispatch({ type: 'REORDER_QUESTIONS', questionOrder }),
    [],
  );
  const nextStep = useCallback(() => dispatch({ type: 'NEXT_STEP' }), []);
  const prevStep = useCallback(() => dispatch({ type: 'PREV_STEP' }), []);
  const goToStep = useCallback(
    (step: number) => dispatch({ type: 'GO_TO_STEP', step }),
    [],
  );
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return {
    state,
    selectQuestions,
    selectSession,
    reorderQuestions,
    nextStep,
    prevStep,
    goToStep,
    reset,
  };
}
