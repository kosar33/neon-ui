/** Прогресс ученика: FSRS-6 состояния, суточные якоря FIRe, BKT-модели,
 *  закрытые вопросы (1..45), личный архив пойманных ловушек, идемпотентный замок оценок
 *  и список открытых инструментов Туннеля. */
import type { FSRS6State } from '../core/fsrs6';
import type { BKTState, DayAnchor } from '../core/fire';
import type { ExamScope } from '../core/curriculum';
import { createStore } from './store';

export interface TrapRecord {
  id: string;
  code: string;
  taskId: string;
  taskPrompt: string;
  entered: string;
  hint: string;
  topicId: string;
  ts: number;
  resolved?: boolean;
}

export interface MockExamRecord {
  id: string;
  ticketId: string;
  scope: ExamScope;
  day: number;
  ts: number;
  theoryDone: number;
  problemCorrect: boolean;
}

export interface SessionReviewRecord {
  day: number;
  nodeId: string;
  grade: number;
  intervalDays: number;
  ts: number;
}

export interface Progress {
  /** Текущий день 46-дневного маршрута (1..46). */
  day: number;
  /** Закрытые экзаменационные вопросы (1..45). */
  closed: number[];
  /** Лично пойманные ловушки (misconceptionCode из gradeAnswer). */
  traps: TrapRecord[];
  /** Валидные FSRS-6 состояния по id узлов учебного плана. */
  fsrs: Record<string, FSRS6State>;
  /** Суточные якоря FIRe по id узлов. */
  fire: Record<string, DayAnchor>;
  /** BKT-состояния по id узлов. */
  bkt: Record<string, BKTState>;
  /** Решённые задачи и уравнения (id). */
  done: string[];
  /** XP, набранные за текущий учебный день. */
  xpToday: number;
  /** День, к которому относится xpToday. */
  xpDay: number;
  /** Накопленный XP за всё обучение (для 120-XP слепого аудита). */
  totalXP: number;
  /** Значение totalXP на момент последнего пройденного 120-XP слепого аудита. */
  lastBlindAuditXP: number;
  /** Скрытая телеметрия для FatigueGuard (не выводится в UI). */
  tSolveRatios: number[];
  peekingCount: number;
  attemptCount: number;
  /** История пробных билетов. */
  mockHistory: MockExamRecord[];
  /** Идемпотентный замок оценок FSRS-6 (ключ "${day}:${nodeId}") — строго 1 раз за сессию дня. */
  reviewedByDay: Record<string, SessionReviewRecord>;
  /** Инструменты, открытые учеником по мере прохождения Туннеля. */
  unlockedTools: string[];
}

export const INITIAL_PROGRESS: Progress = {
  day: 1,
  closed: [],
  traps: [],
  fsrs: {},
  fire: {},
  bkt: {},
  done: [],
  xpToday: 0,
  xpDay: 1,
  totalXP: 0,
  lastBlindAuditXP: 0,
  tSolveRatios: [],
  peekingCount: 0,
  attemptCount: 0,
  mockHistory: [],
  reviewedByDay: {},
  unlockedTools: [],
};

function isValidFsrsState(v: unknown): v is FSRS6State {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.D === 'number' &&
    Number.isFinite(o.D) &&
    typeof o.S === 'number' &&
    Number.isFinite(o.S) &&
    typeof o.lastReviewDay === 'number' &&
    Number.isInteger(o.lastReviewDay) &&
    o.lastReviewDay >= 0
  );
}

function sanitizeProgress(raw: unknown): Progress {
  if (!raw || typeof raw !== 'object') return { ...INITIAL_PROGRESS };
  const o = raw as Partial<Progress>;
  const day = typeof o.day === 'number' && o.day >= 1 && o.day <= 46 ? Math.floor(o.day) : 1;
  const closed = Array.isArray(o.closed)
    ? [...new Set(o.closed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 45))]
    : [];
  const fsrs: Record<string, FSRS6State> = {};
  if (o.fsrs && typeof o.fsrs === 'object') {
    for (const [k, v] of Object.entries(o.fsrs)) {
      if (isValidFsrsState(v)) fsrs[k] = v;
    }
  }
  const fire: Record<string, DayAnchor> =
    o.fire && typeof o.fire === 'object' ? { ...(o.fire as Record<string, DayAnchor>) } : {};
  const bkt: Record<string, BKTState> =
    o.bkt && typeof o.bkt === 'object' ? { ...(o.bkt as Record<string, BKTState>) } : {};
  const traps = Array.isArray(o.traps) ? o.traps.filter((t) => t && typeof t.code === 'string') : [];
  const done = Array.isArray(o.done) ? [...new Set(o.done.filter((x): x is string => typeof x === 'string'))] : [];
  const xpDay = typeof o.xpDay === 'number' ? o.xpDay : day;
  const xpToday = xpDay === day && typeof o.xpToday === 'number' ? o.xpToday : 0;
  const totalXP = typeof o.totalXP === 'number' && Number.isFinite(o.totalXP) && o.totalXP >= 0 ? o.totalXP : xpToday;
  const lastBlindAuditXP =
    typeof o.lastBlindAuditXP === 'number' && Number.isFinite(o.lastBlindAuditXP) && o.lastBlindAuditXP >= 0
      ? Math.min(totalXP, o.lastBlindAuditXP)
      : 0;
  const tSolveRatios = Array.isArray(o.tSolveRatios)
    ? o.tSolveRatios.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).slice(-12)
    : [];
  const peekingCount = typeof o.peekingCount === 'number' && o.peekingCount >= 0 ? o.peekingCount : 0;
  const attemptCount = typeof o.attemptCount === 'number' && o.attemptCount >= 0 ? o.attemptCount : 0;
  const mockHistory = Array.isArray(o.mockHistory) ? o.mockHistory : [];
  const reviewedByDay: Record<string, SessionReviewRecord> = {};
  if (o.reviewedByDay && typeof o.reviewedByDay === 'object') {
    for (const [k, v] of Object.entries(o.reviewedByDay)) {
      if (v && typeof v === 'object' && typeof v.intervalDays === 'number' && typeof v.grade === 'number') {
        reviewedByDay[k] = {
          day: typeof v.day === 'number' ? v.day : day,
          nodeId: typeof v.nodeId === 'string' ? v.nodeId : '',
          grade: v.grade,
          intervalDays: v.intervalDays,
          ts: typeof v.ts === 'number' ? v.ts : Date.now(),
        };
      }
    }
  }
  const unlockedTools = Array.isArray(o.unlockedTools)
    ? [...new Set(o.unlockedTools.filter((x): x is string => typeof x === 'string'))]
    : [];

  return {
    day,
    closed,
    traps,
    fsrs,
    fire,
    bkt,
    done,
    xpToday,
    xpDay,
    totalXP,
    lastBlindAuditXP,
    tSolveRatios,
    peekingCount,
    attemptCount,
    mockHistory,
    reviewedByDay,
    unlockedTools,
  };
}

/** Периодический 120-XP слепой аудит: созрел ли новый 3-задачный проверочный срез. */
export function isBlindAuditDue(progress: Pick<Progress, 'totalXP' | 'lastBlindAuditXP'>): boolean {
  return progress.totalXP - progress.lastBlindAuditXP >= 120;
}

export const progressStore = createStore<Progress>('hbz.progress.v2', INITIAL_PROGRESS, sanitizeProgress);

export const progressActions = {
  setDay(day: number) {
    const clamped = Math.max(1, Math.min(46, Math.round(day)));
    progressStore.set((p) => ({
      ...p,
      day: clamped,
      xpToday: p.xpDay === clamped ? p.xpToday : 0,
      xpDay: clamped,
    }));
  },

  toggleClosed(questionId: number) {
    progressStore.set((p) => {
      const exists = p.closed.includes(questionId);
      const closed = exists
        ? p.closed.filter((id) => id !== questionId)
        : [...p.closed, questionId].sort((a, b) => a - b);
      return { ...p, closed };
    });
  },

  closeQuestion(questionId: number) {
    progressStore.set((p) => {
      if (p.closed.includes(questionId)) return p;
      return { ...p, closed: [...p.closed, questionId].sort((a, b) => a - b) };
    });
  },

  markDone(itemId: string, xpGain = 0) {
    progressStore.set((p) => {
      const already = p.done.includes(itemId);
      const done = already ? p.done : [...p.done, itemId];
      const delta = already ? 0 : Math.max(0, xpGain);
      const xpToday = (p.xpDay === p.day ? p.xpToday : 0) + delta;
      return { ...p, done, xpToday, xpDay: p.day, totalXP: p.totalXP + delta };
    });
  },

  addXP(amount: number) {
    const delta = Math.max(0, amount);
    progressStore.set((p) => ({
      ...p,
      xpToday: (p.xpDay === p.day ? p.xpToday : 0) + delta,
      xpDay: p.day,
      totalXP: p.totalXP + delta,
    }));
  },

  markBlindAuditCompleted() {
    progressStore.set((p) => ({
      ...p,
      lastBlindAuditXP: p.totalXP,
    }));
  },

  unlockTool(toolId: string) {
    progressStore.set((p) => {
      if (p.unlockedTools.includes(toolId)) return p;
      return { ...p, unlockedTools: [...p.unlockedTools, toolId] };
    });
  },

  logTrap(entry: Omit<TrapRecord, 'id' | 'ts'>) {
    progressStore.set((p) => {
      const id = `${entry.code}:${entry.taskId}:${Date.now()}`;
      const next: TrapRecord = { ...entry, id, ts: Date.now(), resolved: false };
      return { ...p, traps: [next, ...p.traps].slice(0, 200) };
    });
  },

  resolveTrap(trapId: string) {
    progressStore.set((p) => ({
      ...p,
      traps: p.traps.map((t) => (t.id === trapId ? { ...t, resolved: true } : t)),
    }));
  },

  unresolveTrap(trapId: string) {
    progressStore.set((p) => ({
      ...p,
      traps: p.traps.map((t) => (t.id === trapId ? { ...t, resolved: false } : t)),
    }));
  },

  recordTelemetry(opts: { tSolveRatio?: number; peeked?: boolean; attempted?: boolean }) {
    progressStore.set((p) => ({
      ...p,
      tSolveRatios:
        opts.tSolveRatio !== undefined
          ? [...p.tSolveRatios, opts.tSolveRatio].slice(-12)
          : p.tSolveRatios,
      peekingCount: p.peekingCount + (opts.peeked ? 1 : 0),
      attemptCount: p.attemptCount + (opts.attempted ? 1 : 0),
    }));
  },

  commitReview(patch: {
    fsrs: Record<string, FSRS6State>;
    fire: Record<string, DayAnchor>;
    bkt: Record<string, BKTState>;
    xpGain?: number;
    reviewKey?: string;
    reviewRecord?: SessionReviewRecord;
  }) {
    progressStore.set((p) => {
      if (patch.reviewKey && p.reviewedByDay[patch.reviewKey]) {
        return p;
      }
      const nextReviewedByDay =
        patch.reviewKey && patch.reviewRecord
          ? { ...p.reviewedByDay, [patch.reviewKey]: patch.reviewRecord }
          : p.reviewedByDay;
      const delta = Math.max(0, patch.xpGain ?? 0);
      return {
        ...p,
        fsrs: patch.fsrs,
        fire: patch.fire,
        bkt: patch.bkt,
        reviewedByDay: nextReviewedByDay,
        xpToday: (p.xpDay === p.day ? p.xpToday : 0) + delta,
        xpDay: p.day,
        totalXP: p.totalXP + delta,
      };
    });
  },

  recordMock(rec: Omit<MockExamRecord, 'id' | 'ts'>) {
    progressStore.set((p) => ({
      ...p,
      mockHistory: [{ ...rec, id: `mock-${Date.now()}`, ts: Date.now() }, ...p.mockHistory].slice(0, 50),
    }));
  },

  exportJSON(): string {
    return JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), progress: progressStore.get() }, null, 2);
  },

  importJSON(raw: string): { ok: boolean; error?: string } {
    try {
      const parsed = JSON.parse(raw) as { progress?: unknown } | unknown;
      const candidate =
        parsed && typeof parsed === 'object' && 'progress' in parsed
          ? (parsed as { progress: unknown }).progress
          : parsed;
      const clean = sanitizeProgress(candidate);
      progressStore.set(clean);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Не удалось разобрать JSON. Проверьте целостность файла резервной копии.' };
    }
  },

  restoreSnapshot(snapshot: Progress) {
    progressStore.set(sanitizeProgress(snapshot));
  },

  resetAll() {
    progressStore.reset();
  },
};
