/** Персистентная история прохождения дней Туннеля и задач (localStorage):
 *  - Сохраняет выбранные ответы, положение ползунков, решённые задачи и пройденные шаги;
 *  - При возврате в пройденный день открывает его сразу для просмотра («полистать как я решал»),
 *    а не заставляет проходить заново с Экрана 0;
 *  - Блокирует перезапись уже сделанного выбора в тестовых кнопках (applyLockedChoice). */
import { createStore } from './store';
import type { Progress } from './progress';

export interface SavedTaskState {
  mainInput: string;
  mainStatus: 'idle' | 'wrong' | 'intermediate' | 'solved';
  mainError: string;
  ladderOpen: boolean;
  ladderStepIdx: number;
  ladderInputs: [string, string, string];
  ladderDone: [boolean, boolean, boolean];
  ladderFeedback: string;
  twinInput: string;
  twinStatus: 'idle' | 'wrong' | 'solved';
  twinError: string;
}

export interface Day1SavedState {
  screenIdx: number;
  maxReachedIdx: number;
  completed: boolean;
  jarGuess: 'exact' | 'stronger' | 'weaker' | null;
  grams: number;
  densityGuess: 'equal' | 'more' | 'less' | null;
  task19Solved: boolean;
  tempC: number;
  molalityPick: '1.25' | '0.75' | '1.00' | null;
}

export interface Day2SavedState {
  screenIdx: number;
  maxReachedIdx: number;
  completed: boolean;
  poeGuess: '2x' | 'same' | 'half' | null;
  acidKind: 'H2SO4' | 'H3PO4';
  baseCount: number;
  h2so4Done: boolean;
  h3po4Done: boolean;
  ex2Solved: boolean;
  ex5Solved: boolean;
}

export interface Day34SavedState {
  screenIdx: number;
  maxReachedIdx: number;
  completed: boolean;
  v2Scale: number;
  analyteKind: 'strong_acid' | 'weak_acid';
  indicator: 'phen' | 'mo';
  volAdded: number;
  taskSolved: boolean;
  mcqPick: string | null;
}

export interface TunnelHistory {
  day1: Day1SavedState;
  day2: Day2SavedState;
  day3: Day34SavedState;
  day4: Day34SavedState;
  tasks: Record<string, SavedTaskState>;
}

export const INITIAL_DAY1: Day1SavedState = {
  screenIdx: 0,
  maxReachedIdx: 0,
  completed: false,
  jarGuess: null,
  grams: 10.0,
  densityGuess: null,
  task19Solved: false,
  tempC: 20,
  molalityPick: null,
};

export const INITIAL_DAY2: Day2SavedState = {
  screenIdx: 0,
  maxReachedIdx: 0,
  completed: false,
  poeGuess: null,
  acidKind: 'H2SO4',
  baseCount: 1,
  h2so4Done: false,
  h3po4Done: false,
  ex2Solved: false,
  ex5Solved: false,
};

export const INITIAL_DAY3: Day34SavedState = {
  screenIdx: 0,
  maxReachedIdx: 0,
  completed: false,
  v2Scale: 12.0,
  analyteKind: 'strong_acid',
  indicator: 'phen',
  volAdded: 15.0,
  taskSolved: false,
  mcqPick: null,
};

export const INITIAL_DAY4: Day34SavedState = {
  screenIdx: 0,
  maxReachedIdx: 0,
  completed: false,
  v2Scale: 12.0,
  analyteKind: 'weak_acid',
  indicator: 'phen',
  volAdded: 15.0,
  taskSolved: false,
  mcqPick: null,
};

export const INITIAL_TUNNEL_HISTORY: TunnelHistory = {
  day1: INITIAL_DAY1,
  day2: INITIAL_DAY2,
  day3: INITIAL_DAY3,
  day4: INITIAL_DAY4,
  tasks: {},
};

/** Чистая функция блокировки выбора: если выбор уже сделан, изменить его на другой нельзя. */
export function applyLockedChoice<T>(current: T | null, next: T): T {
  return current !== null ? current : next;
}

/** Чистая функция определения начального экрана при открытии дня:
 *  - Явно запрошенный шаг (например, прыжок из формулы) всегда в приоритете;
 *  - Если день уже пройден или начат (maxReachedIdx >= 1) — открываем сразу рабочий шаг,
 *    чтобы можно было полистать свои решения вместо повторного Экрана 0;
 *  - Иначе — чистый Экран 0. */
export function resolveInitialScreenIdx(opts: {
  requestedIdx?: number;
  savedScreenIdx: number;
  maxReachedIdx: number;
  completed: boolean;
  maxIdx: number;
}): number {
  const clamp = (n: number) => Math.max(0, Math.min(opts.maxIdx, Math.round(n)));
  if (typeof opts.requestedIdx === 'number' && Number.isFinite(opts.requestedIdx)) {
    return clamp(opts.requestedIdx);
  }
  if (opts.completed || opts.maxReachedIdx >= 1) {
    const target = opts.savedScreenIdx >= 1 ? opts.savedScreenIdx : 1;
    return Math.max(1, clamp(target));
  }
  return 0;
}

/** Статус дня для переключателя дней (Пройден / В процессе / Не начат). */
export function getTunnelDayStatus(
  day: number,
  history: TunnelHistory,
  progress: Progress,
): 'done' | 'started' | 'todo' {
  if (day === 1) {
    if (history.day1.completed || progress.done.includes('day1-tunnel-complete') || Boolean(progress.reviewedByDay['1:T1'])) {
      return 'done';
    }
    return history.day1.maxReachedIdx >= 1 ? 'started' : 'todo';
  }
  if (day === 2) {
    if (history.day2.completed || progress.done.includes('day2-tunnel-complete') || Boolean(progress.reviewedByDay['2:T1'])) {
      return 'done';
    }
    return history.day2.maxReachedIdx >= 1 ? 'started' : 'todo';
  }
  if (day === 3) {
    if (history.day3.completed || progress.done.includes('day3-tunnel-complete') || Boolean(progress.reviewedByDay['3:T2'])) {
      return 'done';
    }
    return history.day3.maxReachedIdx >= 1 ? 'started' : 'todo';
  }
  if (day === 4) {
    if (history.day4.completed || progress.done.includes('day4-tunnel-complete') || Boolean(progress.reviewedByDay['4:T2'])) {
      return 'done';
    }
    return history.day4.maxReachedIdx >= 1 ? 'started' : 'todo';
  }
  const hasReview = Object.keys(progress.reviewedByDay).some((k) => k.startsWith(`${day}:`));
  if (hasReview) return 'done';
  if (day < progress.day) return 'started';
  return 'todo';
}

function sanitizeTunnelHistory(raw: unknown): TunnelHistory {
  if (!raw || typeof raw !== 'object') return { ...INITIAL_TUNNEL_HISTORY };
  const o = raw as Partial<TunnelHistory>;
  return {
    day1: { ...INITIAL_DAY1, ...(o.day1 && typeof o.day1 === 'object' ? o.day1 : {}) },
    day2: { ...INITIAL_DAY2, ...(o.day2 && typeof o.day2 === 'object' ? o.day2 : {}) },
    day3: { ...INITIAL_DAY3, ...(o.day3 && typeof o.day3 === 'object' ? o.day3 : {}) },
    day4: { ...INITIAL_DAY4, ...(o.day4 && typeof o.day4 === 'object' ? o.day4 : {}) },
    tasks: o.tasks && typeof o.tasks === 'object' ? { ...o.tasks } : {},
  };
}

export const tunnelHistoryStore = createStore<TunnelHistory>(
  'hbz.tunnelHistory.v1',
  INITIAL_TUNNEL_HISTORY,
  sanitizeTunnelHistory,
);

const DAY_TASK_IDS: Record<1 | 2 | 3 | 4, string[]> = {
  1: ['day1-task19'],
  2: ['day2-example2', 'day2-example5'],
  3: ['day3-titration-direct'],
  4: ['day4-titration-mass'],
};

export const tunnelHistoryActions = {
  patchDay1(patch: Partial<Day1SavedState>) {
    tunnelHistoryStore.set((h) => ({
      ...h,
      day1: { ...h.day1, ...patch },
    }));
  },

  patchDay2(patch: Partial<Day2SavedState>) {
    tunnelHistoryStore.set((h) => ({
      ...h,
      day2: { ...h.day2, ...patch },
    }));
  },

  patchDay34(day: 3 | 4, patch: Partial<Day34SavedState>) {
    tunnelHistoryStore.set((h) =>
      day === 3
        ? { ...h, day3: { ...h.day3, ...patch } }
        : { ...h, day4: { ...h.day4, ...patch } },
    );
  },

  saveTask(taskId: string, state: SavedTaskState) {
    tunnelHistoryStore.set((h) => ({
      ...h,
      tasks: { ...h.tasks, [taskId]: state },
    }));
  },

  resetDay(day: 1 | 2 | 3 | 4) {
    tunnelHistoryStore.set((h) => {
      const nextTasks = { ...h.tasks };
      for (const id of DAY_TASK_IDS[day]) {
        delete nextTasks[id];
      }
      if (day === 1) return { ...h, day1: { ...INITIAL_DAY1 }, tasks: nextTasks };
      if (day === 2) return { ...h, day2: { ...INITIAL_DAY2 }, tasks: nextTasks };
      if (day === 3) return { ...h, day3: { ...INITIAL_DAY3 }, tasks: nextTasks };
      return { ...h, day4: { ...INITIAL_DAY4 }, tasks: nextTasks };
    });
  },
};
