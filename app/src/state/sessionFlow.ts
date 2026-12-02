/** Управление потоком сессии и анти-повтор приветствий:
 *  - Приветствие по времени суток («Доброе утро / Добрый вечер») показывается ТОЛЬКО при свежем входе
 *    в приложение или при реальной смене периода суток / перерыве ≥ 4 часов;
 *  - При переходе внутри одного учебного потока (День 1 → День 2 → День 3 → День 4) повторного
 *    приветствия НИКОГДА не бывает — вместо него идёт плавный переход к следующей главе. */

export type DayPeriod = 'morning' | 'day' | 'evening' | 'night';

export interface GreetingMemory {
  ts: number;
  period: DayPeriod;
}

const STORAGE_KEY = 'pimu_last_greeting_v1';
const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;

export function getDayPeriod(hour: number): DayPeriod {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'day';
  if (hour >= 17 && hour < 23) return 'evening';
  return 'night';
}

/** Чистая функция решения: нужно ли здороваться с учеником прямо сейчас. */
export function shouldShowGreeting(
  memory: GreetingMemory | null,
  nowTs: number,
  nowHour: number,
  isInFlowContinuation: boolean,
): boolean {
  if (isInFlowContinuation) return false;
  if (!memory) return true;
  if (nowTs - memory.ts >= FOUR_HOURS_MS) return true;
  if (getDayPeriod(nowHour) !== memory.period) return true;
  return false;
}

export function readGreetingMemory(): GreetingMemory | null {
  try {
    const raw =
      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(STORAGE_KEY)) ||
      (typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GreetingMemory>;
    if (typeof parsed.ts === 'number' && typeof parsed.period === 'string') {
      return { ts: parsed.ts, period: parsed.period as DayPeriod };
    }
  } catch {
    /* ignore storage errors */
  }
  return null;
}

export function recordGreetingShown(nowTs = Date.now(), nowHour = new Date().getHours()): GreetingMemory {
  const rec: GreetingMemory = { ts: nowTs, period: getDayPeriod(nowHour) };
  try {
    const payload = JSON.stringify(rec);
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(STORAGE_KEY, payload);
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, payload);
  } catch {
    /* ignore storage errors */
  }
  return rec;
}
