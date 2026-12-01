/** Реактивное хранилище поверх безопасного lib/storage.ts (без внешних зависимостей). */
import { useSyncExternalStore } from 'react';
import { safeGet, safeRemove, safeSet } from '../lib/storage';

export interface Store<T> {
  get: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  reset: () => void;
  subscribe: (fn: () => void) => () => void;
}

export function createStore<T>(
  storageKey: string,
  initial: T,
  sanitize?: (raw: unknown) => T,
): Store<T> {
  let state: T = initial;
  try {
    const raw = safeGet(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      state = sanitize ? sanitize(parsed) : ({ ...initial, ...(parsed as Partial<T>) } as T);
    }
  } catch {
    state = initial;
  }

  const listeners = new Set<() => void>();
  const emit = () => {
    for (const fn of listeners) fn();
  };

  return {
    get: () => state,
    set: (next) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(state) : next;
      if (Object.is(resolved, state)) return;
      state = resolved;
      try {
        safeSet(storageKey, JSON.stringify(state));
      } catch {
        /* fallback уже в памяти */
      }
      emit();
    },
    reset: () => {
      state = initial;
      safeRemove(storageKey);
      emit();
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
