import { afterEach, describe, expect, it } from 'vitest';
import { safeGet, safeRemove, safeSet } from './storage';

const g = globalThis as Record<string, unknown>;

describe('безопасное хранилище (file:// / content://)', () => {
  afterEach(() => {
    delete g.localStorage;
  });

  it('не падает и живёт в памяти, когда localStorage кидает SecurityError', () => {
    Object.defineProperty(g, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: denied');
      },
    });
    expect(() => safeSet('k', 'v')).not.toThrow();
    expect(safeGet('k')).toBe('v');
    expect(() => safeRemove('k')).not.toThrow();
    expect(safeGet('k')).toBeNull();
  });

  it('работает, когда localStorage вообще отсутствует', () => {
    expect(() => safeSet('a', 'b')).not.toThrow();
    expect(safeGet('a')).toBe('b');
  });

  it('использует настоящий localStorage, когда он доступен', () => {
    const store = new Map<string, string>();
    Object.defineProperty(g, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
    });
    safeSet('x', '1');
    expect(store.get('x')).toBe('1');
    expect(safeGet('x')).toBe('1');
    safeRemove('x');
    expect(store.has('x')).toBe(false);
  });
});