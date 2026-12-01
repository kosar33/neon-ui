/** Крошечный store на useSyncExternalStore + persist в storage ядра. */
import { useSyncExternalStore } from 'react';
import { safeGet, safeSet } from '../lib/storage';

export interface Store<T> {
  get: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  subscribe: (l: () => void) => () => void;
  use: () => T;
}

export function createStore<T>(key: string, initial: T, revive?: (raw: unknown) => T): Store<T> {
  const load = (): T => {
    const raw = safeGet(key);
    if (!raw) return initial;
    try {
      const parsed = JSON.parse(raw) as unknown;
      return revive ? revive(parsed) : (parsed as T);
    } catch {
      return initial;
    }
  };

  let state: T = load();
  const listeners = new Set<() => void>();

  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };

  return {
    get: () => state,
    set: (next) => {
      state = typeof next === 'function' ? (next as (prev: T) => T)(state) : next;
      safeSet(key, JSON.stringify(state));
      listeners.forEach((l) => l());
    },
    subscribe,
    use: () => useSyncExternalStore(subscribe, () => state),
  };
}
