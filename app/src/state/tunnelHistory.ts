/** Персистентная история прохождения всех 46 дней Туннеля и задач (localStorage):
 *  - Сохраняет выбранные ответы, положение ползунков, решённые задачи и пройденные шаги (Дни 1–46);
 *  - При возврате в пройденный или начатый день открывает его сразу для просмотра («полистать как я решал»),
 *    а не заставляет проходить заново с Экрана 0;
 *  - Блокирует перезапись уже сделанного выбора в тестовых кнопках (applyLockedChoice);
 *  - Маршрутизирует все 46 дней без ложного падения в T1 (контроли Д7/14/21/28, скелеты Д39–42, билеты Д43–45, тейпер Д46). */
import type { ExamScope } from '../core/curriculum';
import type { GradeResult } from '../core/diagnose';
import { createStore } from './store';
import type { Progress } from './progress';
import type { BudgetXP } from './settings';
import { todayQueue } from './session';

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

export interface SavedProblemCardState {
  rawInput: string;
  selectedChoice: string;
  attempted: boolean;
  result: GradeResult | null;
  revealedSteps: number;
}

export interface SessionDaySavedState {
  stepIdx: number;
  maxReachedIdx: number;
  completed: boolean;
  topicId?: string;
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
  sessions: Record<number, SessionDaySavedState>;
  problemCards: Record<string, SavedProblemCardState>;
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
  sessions: {},
  problemCards: {},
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

/** Единый чистый маршрутизатор для любого из 46 дней Туннеля:
 *  никогда не подсовывает T1 на контролях Д7/14/21/28, пробных билетах Д43–45, скелетах Д39–42 или тейпере Д46. */
export type TunnelDayRoute =
  | { kind: 'script'; day: 1 | 2 | 3 | 4; title: string; subtitle: string }
  | { kind: 'topic'; day: number; topicId: string; title: string; subtitle: string; phaseTitle: string }
  | { kind: 'control'; day: number; controlDay: 7 | 14 | 21 | 28; title: string; subtitle: string; phaseTitle: string }
  | { kind: 'skeleton'; day: number; title: string; subtitle: string; phaseTitle: string; topicId?: string }
  | { kind: 'mock'; day: number; title: string; subtitle: string; phaseTitle: string }
  | { kind: 'bugcard'; day: number; title: string; subtitle: string; phaseTitle: string }
  | { kind: 'taper'; day: number; title: string; subtitle: string; phaseTitle: string };

export function resolveTunnelDayRoute(
  day: number,
  scope: ExamScope,
  budgetXP: BudgetXP,
  progress: Progress,
): TunnelDayRoute {
  const d = Math.max(1, Math.min(46, Math.round(day)));
  if (d === 1 || d === 2 || d === 3 || d === 4) {
    return {
      kind: 'script',
      day: d,
      title: d <= 2 ? 'Растворы и концентрации' : 'Титриметрия',
      subtitle: 'Интерактивный сценарий дня',
    };
  }

  const plan = todayQueue(scope, d, budgetXP, progress);
  const phaseTitle = plan.phase.title;

  if (d >= 46) {
    const taperItem = plan.items.find((i) => i.kind === 'taper') ?? plan.items[0];
    return {
      kind: 'taper',
      day: d,
      title: taperItem?.title ?? 'Тейпер: Карта формул и ловушек (День 46)',
      subtitle: taperItem?.subtitle ?? 'Спокойный просмотр формул без новых задач и перегрузки.',
      phaseTitle,
    };
  }

  if (d === 7 || d === 14 || d === 21 || d === 28) {
    const ctrl = plan.items.find((i) => i.kind === 'control');
    return {
      kind: 'control',
      day: d,
      controlDay: d,
      title: ctrl?.title ?? `Слепой контроль Д${d}`,
      subtitle: ctrl?.subtitle ?? 'Справочник и подсказки временно заблокированы. Проверка реальной памяти.',
      phaseTitle,
    };
  }

  if (d >= 43 && d <= 45) {
    const mock = plan.items.find((i) => i.kind === 'mock') ?? plan.items[0];
    return {
      kind: 'mock',
      day: d,
      title: mock?.title ?? `Пробные билеты (День ${d})`,
      subtitle: mock?.subtitle ?? '2 вопроса из разных блоков + 1 расчётная/ОВР задача в слепом режиме.',
      phaseTitle,
    };
  }

  if (d >= 39 && d <= 42) {
    const skel = plan.items.find((i) => i.kind === 'skeleton');
    const topicItem = plan.items.find((i) => i.kind === 'new_topic' && i.nodeId);
    return {
      kind: 'skeleton',
      day: d,
      title: skel?.title ?? `3-минутные скелеты ответов (День ${d})`,
      subtitle: skel?.subtitle ?? '4 опоры ответа по памяти: суть, формулы, клиника, ловушка.',
      phaseTitle,
      topicId: topicItem?.nodeId ?? skel?.nodeId,
    };
  }

  // Приоритет: новая тема дня → straggler → warmup → bugcard
  const topicCandidate =
    plan.items.find((i) => i.kind === 'new_topic' && i.nodeId) ??
    plan.items.find((i) => i.kind === 'straggler' && i.nodeId) ??
    plan.items.find((i) => i.kind === 'warmup' && i.nodeId);

  if (topicCandidate?.nodeId) {
    return {
      kind: 'topic',
      day: d,
      topicId: topicCandidate.nodeId,
      title: topicCandidate.title,
      subtitle: topicCandidate.subtitle,
      phaseTitle,
    };
  }

  const bugItem = plan.items.find((i) => i.kind === 'bugcard') ?? plan.items[0];
  return {
    kind: 'bugcard',
    day: d,
    title: bugItem?.title ?? 'Разминка внимания: «Найди баг»',
    subtitle: bugItem?.subtitle ?? 'Короткий разбор типичных экзаменационных ловушек без перегрузки.',
    phaseTitle,
  };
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

  const savedSession = history.sessions[day];
  const hasReview = Object.keys(progress.reviewedByDay).some((k) => k.startsWith(`${day}:`));
  if (savedSession?.completed || hasReview) return 'done';
  if (savedSession && savedSession.maxReachedIdx >= 0) return 'started';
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
    sessions: o.sessions && typeof o.sessions === 'object' ? { ...o.sessions } : {},
    problemCards: o.problemCards && typeof o.problemCards === 'object' ? { ...o.problemCards } : {},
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

  patchSessionDay(day: number, patch: Partial<SessionDaySavedState>) {
    tunnelHistoryStore.set((h) => {
      const prev = h.sessions[day] ?? { stepIdx: 0, maxReachedIdx: 0, completed: false };
      return {
        ...h,
        sessions: {
          ...h.sessions,
          [day]: { ...prev, ...patch },
        },
      };
    });
  },

  resetSessionDay(day: number, taskIds: string[] = []) {
    tunnelHistoryStore.set((h) => {
      const nextSessions = { ...h.sessions };
      delete nextSessions[day];
      const nextCards = { ...h.problemCards };
      for (const id of taskIds) {
        delete nextCards[id];
      }
      return {
        ...h,
        sessions: nextSessions,
        problemCards: nextCards,
      };
    });
  },

  saveProblemCard(taskId: string, state: SavedProblemCardState) {
    tunnelHistoryStore.set((h) => ({
      ...h,
      problemCards: { ...h.problemCards, [taskId]: state },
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

  restoreSnapshot(raw: unknown) {
    tunnelHistoryStore.set(sanitizeTunnelHistory(raw));
  },

  resetAll() {
    tunnelHistoryStore.reset();
  },
};
