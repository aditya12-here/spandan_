import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useWizardState } from '../hooks/useWizardState';

describe('useWizardState', () => {
  it('starts at step 0 with empty selections', () => {
    const { result } = renderHook(() => useWizardState());
    expect(result.current.state.step).toBe(0);
    expect(result.current.state.selectedQuestionIds).toEqual([]);
    expect(result.current.state.selectedSessionId).toBeNull();
    expect(result.current.state.questionOrder).toEqual([]);
  });

  it('advances to next step', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.nextStep());
    expect(result.current.state.step).toBe(1);
  });

  it('goes back to previous step', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    expect(result.current.state.step).toBe(2);
    act(() => result.current.prevStep());
    expect(result.current.state.step).toBe(1);
  });

  it('does not go below step 0', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.prevStep());
    expect(result.current.state.step).toBe(0);
  });

  it('does not go above step 4', () => {
    const { result } = renderHook(() => useWizardState());
    for (let i = 0; i < 10; i++) {
      act(() => result.current.nextStep());
    }
    expect(result.current.state.step).toBe(4);
  });

  it('selects questions and initializes order', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.selectQuestions(['q1', 'q2', 'q3']));
    expect(result.current.state.selectedQuestionIds).toEqual(['q1', 'q2', 'q3']);
    expect(result.current.state.questionOrder).toEqual(['q1', 'q2', 'q3']);
  });

  it('selects a session', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.selectSession('session-1'));
    expect(result.current.state.selectedSessionId).toBe('session-1');
  });

  it('reorders questions', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.selectQuestions(['q1', 'q2', 'q3']));
    act(() => result.current.reorderQuestions(['q3', 'q1', 'q2']));
    expect(result.current.state.questionOrder).toEqual(['q3', 'q1', 'q2']);
  });

  it('goes to a specific step', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.goToStep(3));
    expect(result.current.state.step).toBe(3);
  });

  it('clamps goToStep within bounds', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.goToStep(10));
    expect(result.current.state.step).toBe(4);
    act(() => result.current.goToStep(-1));
    expect(result.current.state.step).toBe(0);
  });

  it('resets to initial state', () => {
    const { result } = renderHook(() => useWizardState());
    act(() => result.current.selectQuestions(['q1']));
    act(() => result.current.selectSession('s1'));
    act(() => result.current.nextStep());
    act(() => result.current.reset());
    expect(result.current.state.step).toBe(0);
    expect(result.current.state.selectedQuestionIds).toEqual([]);
    expect(result.current.state.selectedSessionId).toBeNull();
  });
});
