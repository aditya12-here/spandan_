import { describe, it, expect } from 'vitest';
import type { Result, Ok, Err, Optional, Nullable, Nullish, Dictionary, ReadonlyDictionary, DeepPartial, DeepReadonly, ValueObject, Entity, Aggregate } from '../utility';

describe('utility types', () => {
  it('Result is Ok or Err', () => {
    const ok: Result<number> = { success: true, value: 42 };
    const err: Result<number> = { success: false, error: new Error('fail') };
    expect(ok.success).toBe(true);
    expect(err.success).toBe(false);
  });

  it('Ok has value', () => {
    const ok: Ok<string> = { success: true, value: 'hello' };
    expect(ok.value).toBe('hello');
  });

  it('Err has error', () => {
    const err: Err<string> = { success: false, error: 'fail' };
    expect(err.error).toBe('fail');
  });

  it('Optional is Some or None', () => {
    const some: Optional<number> = { hasValue: true, value: 42 };
    const none: Optional<number> = { hasValue: false };
    expect(some.hasValue).toBe(true);
    expect(none.hasValue).toBe(false);
  });

  it('Nullable is T | null', () => {
    const val: Nullable<string> = 'hello';
    const nil: Nullable<string> = null;
    expect(val).toBe('hello');
    expect(nil).toBeNull();
  });

  it('Nullish is T | null | undefined', () => {
    const val: Nullish<string> = undefined;
    expect(val).toBeUndefined();
  });

  it('Dictionary is a Record', () => {
    const dict: Dictionary<string, number> = { a: 1, b: 2 };
    expect(dict.a).toBe(1);
  });

  it('ReadonlyDictionary is readonly Record', () => {
    const dict: ReadonlyDictionary<string, number> = { a: 1 };
    expect(dict.a).toBe(1);
  });

  it('DeepPartial makes all properties optional', () => {
    type Obj = { a: { b: string } };
    const partial: DeepPartial<Obj> = {};
    expect(partial).toBeDefined();
  });

  it('DeepReadonly makes all properties readonly', () => {
    type Obj = { a: { b: string } };
    const ro: DeepReadonly<Obj> = { a: { b: 'test' } };
    expect(ro.a.b).toBe('test');
  });

  it('ValueObject branded type', () => {
    type Email = ValueObject<string>;
    const email: Email = 'test@test.com' as Email;
    expect(email).toBe('test@test.com');
  });

  it('Entity branded type', () => {
    type User = Entity<{ id: string }>;
    const user: User = { id: '1' } as User;
    expect(user.id).toBe('1');
  });

  it('Aggregate branded type', () => {
    type Order = Aggregate<{ id: string; items: string[] }>;
    const order: Order = { id: '1', items: ['a'] } as Aggregate<{ id: string; items: string[] }>;
    expect(order.id).toBe('1');
  });
});
