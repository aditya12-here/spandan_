import { describe, it, expect, vi } from 'vitest';
import { subscribeToTopic, withRealtimeState, createRealtimeState } from '../realtime';
import type { SubscriptionHandlers } from '../realtime';

describe('createRealtimeState', () => {
  it('initializes with null data', () => {
    const state = createRealtimeState<number>();
    expect(state.data).toBeNull();
    expect(state.error).toBeNull();
    expect(state.loading).toBe(false);
  });

  it('initializes with provided initial value', () => {
    const state = createRealtimeState<number>(42);
    expect(state.data).toBe(42);
  });

  it('setData updates data and resets error/loading', () => {
    const state = createRealtimeState<number>();
    state.setData(42);
    expect(state.data).toBe(42);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(false);
  });

  it('setError updates error and clears loading', () => {
    const state = createRealtimeState<number>();
    state.setError(new Error('fail'));
    expect(state.error).toBeInstanceOf(Error);
    expect(state.loading).toBe(false);
  });

  it('setLoading updates loading state', () => {
    const state = createRealtimeState<number>();
    state.setLoading(true);
    expect(state.loading).toBe(true);
  });

  it('reset clears all state', () => {
    const state = createRealtimeState<number>();
    state.setData(42);
    state.reset();
    expect(state.data).toBeNull();
    expect(state.error).toBeNull();
    expect(state.loading).toBe(false);
  });
});

describe('withRealtimeState', () => {
  it('returns a new RealtimeStateWrapper', () => {
    const state = withRealtimeState<string>();
    expect(state.data).toBeNull();
  });
});

describe('subscribeToTopic', () => {
  it('calls subscribe and returns unsubscribe', () => {
    const unsubscribe = vi.fn();
    const subscribe = vi.fn(
      (_handlers: SubscriptionHandlers<unknown>) => unsubscribe,
    );

    const result = subscribeToTopic(subscribe, {
      onMessage: vi.fn(),
    });

    expect(subscribe).toHaveBeenCalled();
    result();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
