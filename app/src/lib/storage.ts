/* Безопасное хранилище: file:// и content:// (мобильные просмотрщики)
 * часто кидают SecurityError на localStorage. Прозрачный fallback в память. */

const memory = new Map<string, string>();

function ls(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function safeGet(key: string): string | null {
  const s = ls();
  if (s) {
    try {
      return s.getItem(key);
    } catch {
      /* SecurityError → память */
    }
  }
  return memory.get(key) ?? null;
}

export function safeSet(key: string, value: string): void {
  memory.set(key, value);
  const s = ls();
  if (s) {
    try {
      s.setItem(key, value);
    } catch {
      /* квота/SecurityError — живём в памяти сессии */
    }
  }
}

export function safeRemove(key: string): void {
  memory.delete(key);
  const s = ls();
  if (s) {
    try {
      s.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}

/** replaceState с hash-only URL: на content:// может кинуть — не роняем UI. */
export function safeReplaceHash(hash: string): void {
  try {
    if (typeof history !== 'undefined' && typeof location !== 'undefined') {
      history.replaceState(null, '', hash);
    }
  } catch {
    /* просмотрщик без history API — навигация остаётся в React state */
  }
}