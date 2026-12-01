/** fire.ts — граф охвата (validateDAG/propagateCredit), суточный аккумулятор (updateDayAnchor/accumulateCredit),
 *  EXAM-DATE-TARGETING (window daysLeft∈[1,12], I_max, только R_exam<0.90), Байес BKT (updateBKT/skipKnownAction),
 *  fatigueGuard (shouldActivateFatigueGuard с &&-комбинацией + t_solve_ratio/peeking_rate). */

import { retrievability, nextDayUpdate, sameDayUpdate, type FSRS6State } from './fsrs6.js';
import type { Grade } from './fsrs6.js';
import type { StudyDayIndex } from './units.js';

export interface EncompassEdge { targetId: string; weight: number; }
export interface Node {
  id: string;
  type: string;
  prerequisites: string[];
  consecutiveLapses: number;
  encompasses?: EncompassEdge[];
  fsrsState?: FSRS6State;
}
export interface FireGraph { nodes: Map<string, Node>; }
export interface DayAnchor { S0: number; t0Days: number; R0: number; refGrade: Grade; wCum: number; currentDay: number; S_day: number; t_eff: number; }

export function validateDAG(graph: FireGraph): { valid: boolean; error?: string } {
  for (const [id, node] of graph.nodes) {
    if (node.prerequisites.length > 4) return { valid: false, error: `Узел ${id} имеет > 4 пререквизитов` };
  }
  const visited = new Set<string>();
  const rec = (id: string, stack: string[]): boolean => {
    if (stack.includes(id)) return false;
    if (visited.has(id)) return true;
    visited.add(id);
    const n = graph.nodes.get(id);
    if (!n) return true;
    return n.prerequisites.every((p) => rec(p, [...stack, id]));
  };
  for (const id of graph.nodes.keys()) if (!rec(id, [])) return { valid: false, error: 'Граф содержит цикл' };
  return { valid: true };
}


export function propagateCredit(graph: FireGraph, baseNodeId: string, wEff: number, maxDepth = 3): number {
  const node = graph.nodes.get(baseNodeId);
  if (!node) return 0;
  if (maxDepth <= 0 || !node.prerequisites.length) return wEff;
  let best = 0;
  const parentIds = node.prerequisites.slice(0, 4);
  for (const pid of parentIds) {
    const parent = graph.nodes.get(pid);
    if (!parent) continue;
    const edge = (parent.encompasses ?? []).find((e) => e.targetId === baseNodeId);
    const parentW = edge ? edge.weight : 1;
    const sub = propagateCredit(graph, pid, wEff * parentW, maxDepth - 1);
    best = Math.max(best, sub);
  }
  return best;
}

export function accumulateCredit(anchor: DayAnchor | undefined, node: Node, G_parent: Grade, currentDay: StudyDayIndex, w: number[], wEff: number, S_full: number): DayAnchor;
export function accumulateCredit(anchor: DayAnchor, wEff: number, S_full: number): DayAnchor;
export function accumulateCredit(...args: any[]): DayAnchor {
  if (args.length === 3) {
    const [anchor, wEff, S_full] = args as [DayAnchor, number, number];
    const nextW = 1 - (1 - anchor.wCum) * (1 - wEff); // вероятностное объединение w в [0,1), не линейное сложение
    const S_day = anchor.S0 + nextW * (S_full - anchor.S0);
    const t_eff = anchor.t0Days * (1 - nextW);
    return { ...anchor, wCum: nextW, S_day, t_eff };
  }
  const [anchor, node, G_parent, currentDay, w, wEff, S_full] = args as [DayAnchor | undefined, Node, Grade, StudyDayIndex, number[], number, number];
  return updateDayAnchor(anchor, node, G_parent, currentDay, w, wEff, S_full);
}

export function updateDayAnchor(
  anchor: DayAnchor | undefined,
  node: Node,
  G_parent: Grade,
  currentDay: StudyDayIndex,
  w: number[],
  wEff: number,
  _S_full: number
): DayAnchor {

  const openNew = !anchor || anchor.currentDay !== currentDay;
  const fs = node.fsrsState;
  const S0 = fs ? fs.S : 20;
  const t0Days = fs ? Math.max(0, currentDay - (fs.lastReviewDay ?? 0)) : 0;
  const R0 = retrievability(t0Days, S0, w); // ТЗ 1.5: единая кривая из fsrs6.ts (t<=0 → 1)
  const refGrade = Math.min(G_parent, 3) as Grade;
  if (openNew) {
    const base: FSRS6State = { D: fs ? fs.D : 5, S: S0, lastReviewDay: fs ? fs.lastReviewDay : currentDay };
    const S_full_val = t0Days > 0 ? nextDayUpdate(base, refGrade, t0Days, currentDay, w).S : sameDayUpdate(base, refGrade, w).S;
    const freshState: DayAnchor = { S0, t0Days, R0, refGrade, wCum: 0, currentDay, S_day: S0, t_eff: t0Days };
    return accumulateCredit(freshState, wEff, t0Days > 0 ? S_full_val : _S_full > 0 ? _S_full : Math.max(20, S0));
  }
  const base: FSRS6State = { D: fs ? fs.D : 5, S: anchor!.S0, lastReviewDay: currentDay };
  const S_full_val = anchor!.t0Days > 0 ? nextDayUpdate(base, anchor!.refGrade, anchor!.t0Days, currentDay, w).S : sameDayUpdate(base, anchor!.refGrade, w).S;
  return accumulateCredit(anchor!, wEff, S_full_val > 0 ? S_full_val : 20);
}

export function computeDayAnchorStability(anchor: DayAnchor, S_full: number): number { return Math.min(S_full, anchor.S_day); }

export interface LapsePenalty { softRepair: string[]; hardBlocked: string[]; }
export function applyLapsePenalty(graph: FireGraph, nodeId: string): LapsePenalty {
  const node = graph.nodes.get(nodeId);
  const soft: string[] = [];
  const hard: string[] = [];
  if (node) {
    if (node.consecutiveLapses === 1) for (const p of node.prerequisites.slice(0, 4)) soft.push(p); // 1 срыв → мягкая починка
    else if (node.consecutiveLapses >= 2) for (const p of node.prerequisites.slice(0, 4)) hard.push(p); // ≥2 срывов → жёсткий блок
  }
  return { softRepair: soft, hardBlocked: hard };
}

export function conditionalIntervalCap(predictedIntervalDays: number, R_exam_after_review: number, daysLeft: number): number {
  if (daysLeft >= 1 && daysLeft <= 14 && R_exam_after_review < 0.90) {
    return Math.min(predictedIntervalDays, Math.max(2, Math.floor(0.6 * daysLeft)));
  }
  return predictedIntervalDays;
}

export function examDateTargeting(graph: FireGraph, currentDay: StudyDayIndex, examDay: StudyDayIndex, dailyReviewBudget: number, fatigueGuard: boolean): string[] {
  const daysLeft = Number(examDay) - Number(currentDay);
  const budget = fatigueGuard ? Math.max(1, Math.floor(dailyReviewBudget / 2)) : dailyReviewBudget; // fatigueGuard урезает бюджет вдвое
  const candidates: { id: string; r: number }[] = [];
  for (const [id, node] of graph.nodes) {
    const fs = node.fsrsState;
    if (!fs) continue;
    if (daysLeft < 1 || daysLeft > 12) continue;
    const t = daysLeft > 0 ? daysLeft : 0;
    const R = retrievability(t, fs.S);
    if (R >= 0.9) continue;
    candidates.push({ id, r: R });
  }
  candidates.sort((a, b) => a.r - b.r);
  return candidates.slice(0, Math.max(0, budget)).map((c) => c.id); // ТЗ 1.5: очередь ограничивает ТОЛЬКО budget
}

export interface BKTState { PL: number; completedSessions: number; consecutiveLapses: number; }
export interface BKTParams { pL0: number; pT: number; pS: number; pG: number; skipKnown: boolean; }
export const DEFAULT_BKT_PARAMS: BKTParams = { pL0: 0.1, pT: 0.1, pS: 0.1, pG: 0.1, skipKnown: true };

export function updateBKT(state: BKTState, G: number, t_solve: number, t_norm: number, params: BKTParams = DEFAULT_BKT_PARAMS): BKTState {
  const { pT, pS, pG, skipKnown } = params;
  if (skipKnown && G === 4 && state.PL >= 0.85) return { ...state, completedSessions: state.completedSessions + 1 };
  let effectiveG = G;
  if (t_solve > 2 * t_norm) effectiveG = Math.max(1, G - 1) as number;
  const correct = effectiveG >= 3;
  const prior = Math.min(1, Math.max(0, state.PL));
  let post: number;
  if (correct) {
    const num = prior * (1 - pS);
    const den = num + (1 - prior) * pG;
    post = den > 0 ? num / den : prior;
  } else {
    const num = prior * pS;
    const den = num + (1 - prior) * (1 - pG);
    post = den > 0 ? num / den : prior;
  }
  const newPL = Math.min(1, Math.max(0, post + (1 - post) * pT));
  const newLapses = effectiveG === 1 ? state.consecutiveLapses + 1 : 0;
  return { PL: newPL, completedSessions: state.completedSessions + 1, consecutiveLapses: newLapses };
}

export function shouldActivateFatigueGuard(state: BKTState, tSolveRatio = 1, peekingRate = 0): boolean {
  return state.completedSessions >= 3 && (state.consecutiveLapses >= 3 || tSolveRatio > 2.5 || peekingRate > 0.6);
}

export function skipKnownAction(state: BKTState): BKTState { return { ...state, PL: Math.max(state.PL, 0.85) }; }
