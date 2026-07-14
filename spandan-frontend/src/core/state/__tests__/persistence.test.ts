/**
 * Unit tests for the persistence namespace.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  PERSIST_NAMESPACE,
  namespacedKey,
  DEFAULT_VERSION,
  hasAnyPersistedState,
  clearAllPersistedState,
} from '../persistence/namespace';

describe('persistence/namespace', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    localStorage.clear();
  });

  describe('namespacedKey', () => {
    it('prefixes every key with spandan:', () => {
      const key = namespacedKey('auth', 1);
      expect(key).toBe(`${PERSIST_NAMESPACE}:auth:v1`);
    });
    it('embeds the version', () => {
      expect(namespacedKey('theme', 3)).toBe('spandan:theme:v3');
    });
    it('reuses the default version constant when omitted', () => {
      expect(DEFAULT_VERSION).toBe(1);
    });
  });

  describe('hasAnyPersistedState / clearAllPersistedState', () => {
    it('reports false when no Spandan state is stored', () => {
      localStorage.setItem('other:key', 'value');
      expect(hasAnyPersistedState()).toBe(false);
    });

    it('reports true when a Spandan-namespaced key is stored', () => {
      localStorage.setItem('spandan:auth', '{"a":1}');
      expect(hasAnyPersistedState()).toBe(true);
    });

    it('clearAllPersistedState removes every Spandan-namespaced key', () => {
      localStorage.setItem('spandan:auth', '{"a":1}');
      localStorage.setItem('spandan:layout', '{"b":2}');
      localStorage.setItem('other:keep', 'value');
      clearAllPersistedState();
      expect(localStorage.getItem('spandan:auth')).toBeNull();
      expect(localStorage.getItem('spandan:layout')).toBeNull();
      expect(localStorage.getItem('other:keep')).toBe('value');
    });

    it('survives localStorage blocked', () => {
      const spy = vi.spyOn(Storage.prototype, 'length', 'get').mockImplementation(() => {
        throw new Error('blocked');
      });
      try {
        expect(hasAnyPersistedState()).toBe(false);
        expect(() => clearAllPersistedState()).not.toThrow();
      } finally {
        spy.mockRestore();
      }
    });
  });
});