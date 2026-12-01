/** Прогресс: день, закрытые вопросы, архив ловушек, FSRS-6/FIRe/BKT по узлам. */
import type { DayAnchor, BKTState } from '../core/fire';
import type { FSRS6State } from '../core/fsrs6';
import type { Grade } from '../core/fsrs6';
import { createStore } from './store';

export interface TrapRecord {
  id: string;
  day: number;
  ts: number;
  questionId?: number;
  taskId?: number;
  misconceptionId?: string;
  note?: string;
}

export interface Progress {
  day: number;
  closed: number[];
  traps: TrapRecord[];
  fsrs: Record<string, FSRS6State>;
  fire: Record<string, DayAnchor>;
  bkt: Record<string, BKTState>;
  done: string[];
}

export const DEFAULT_PROGRESS: Progress = {
  day: 1,
  closed: [],
  traps: [],
  fsrs: {},
  fire: {},
  bkt: {},
  done: [],
};

function revive(raw: unknown): Progress {
  const p = (raw ?? {}) as Partial<Progress>;
  return {
    day: typeof p.day === 'number' && p.day >= 1 && p.day <= 46 ? Math.round(p.day) : 1,
    closed: Array.isArray(p.closed) ? p.closed.filter((x) => typeof x === 'number') : [],
    traps: Array.isArray(p.traps) ? (p.traps as TrapRecord[]) : [],
    fsrs: p.fsrs && typeof p.fsrs === 'object' ? p.fsrs : {},
    fire: p.fire && typeof p.fire === 'object' ? p.fire : {},
    bkt: p.bkt && typeof p.bkt === 'object' ? p.bkt : {},
    done: Array.isArray(p.done) ? p.done.filter((x) => typeof x === 'string') : [],
  };
}

export const progressStore = createStore<Progress>('himiya-neon-progress-v1', DEFAULT_PROGRESS, revive);

export const progressActions = {
  setDay(day: number) {
    progressStore.set((p) => ({ ...p, day: Math.max(1, Math.min(46, Math.round(day))) }));
  },
  closeQuestion(id: number) {
    progressStore.set((p) => (p.closed.includes(id) ? p : { ...p, closed: [...p.closed, id] }));
  },
  reopenQuestion(id: number) {
    progressStore.set((p) => ({ ...p, closed: p.closed.filter((x) => x !== id) }));
  },
  addTrap(trap: Omit<TrapRecord, 'id' | 'ts'> & { id?: string; ts?: number }) {
    const rec: TrapRecord = {
      ...trap,
      id: trap.id ?? `trap-${trap.day}-${Date.now()}`,
      ts: trap.ts ?? Date.now(),
    };
    progressStore.set((p) => (p.traps.some((t) => t.id === rec.id) ? p : { ...p, traps: [rec, ...p.traps] }));
  },
  removeTrap(id: string) {
    progressStore.set((p) => ({ ...p, traps: p.traps.filter((t) => t.id !== id) }));
  },
  markDone(id: string) {
    progressStore.set((p) => (p.done.includes(id) ? p : { ...p, done: [...p.done, id] }));
  },
  setFSRS(nodeId: string, st: FSRS6State) {
    progressStore.set((p) => ({ ...p, fsrs: { ...p.fsrs, [nodeId]: st } }));
  },
  setFire(nodeId: string, a: DayAnchor) {
    progressStore.set((p) => ({ ...p, fire: { ...p.fire, [nodeId]: a } }));
  },
  setBKT(nodeId: string, s: BKTState) {
    progressStore.set((p) => ({ ...p, bkt: { ...p.bkt, [nodeId]: s } }));
  },
  recordGrade(nodeId: string, G: Grade) {
    progressStore.set((p) => ({ ...p, fsrs: { ...p.fsrs, [nodeId]: { ...(p.fsrs[nodeId] ?? ({} as FSRS6State)), G } } }));
  },
  exportJSON(): string {
    return JSON.stringify(progressStore.get(), null, 2);
  },
  importJSON(text: string): { ok: boolean; error?: string } {
    try {
      const parsed = JSON.parse(text) as unknown;
      progressStore.set(revive(parsed));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'некорректный JSON' };
    }
  },
  reset() {
    progressStore.set({ ...DEFAULT_PROGRESS });
  },
};
