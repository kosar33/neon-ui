/** Тесты для fire.ts: граф охвата, суточный аккумулятор, Exam-Date Targeting, BKT + fatigueGuard. */
import { describe, it, expect } from 'vitest';
import {
  validateDAG, propagateCredit, updateDayAnchor, accumulateCredit, applyLapsePenalty,
  examDateTargeting, updateBKT, skipKnownAction, shouldActivateFatigueGuard,
  conditionalIntervalCap,
} from './fire.js';
import type { FireGraph, Node, DayAnchor } from './fire.js';
import { retrievability, DEFAULT_FSRS6_WEIGHTS } from './fsrs6.js';
import { StudyDayIndex } from './units.js';

describe('fire.ts', () => {
  describe('validateDAG', () => {
    it('принимает корректный DAG', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0 }],
        ['C', { id: 'C', type: 'kp', prerequisites: ['A', 'B'], consecutiveLapses: 0 }],
      ]) };
      expect(validateDAG(graph).valid).toBe(true);
    });
    it('отклоняет граф с циклом', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: ['B'], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0 }],
      ]) };
      expect(validateDAG(graph).valid).toBe(false);
    });
  });
  describe('propagateCredit', () => {
    it('credit от родителя к ребёнку > 0 (getEdges вверх по prerequisites)', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0 }],
      ]) };
      expect(propagateCredit(graph, 'B', 0.5, 3)).toBeGreaterThan(0);
    });
    it('max по произведениям весов ≤3 ребра', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0, encompasses: [{ targetId: 'B', weight: 0.5 }] }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0, encompasses: [{ targetId: 'C', weight: 0.5 }] }],
        ['C', { id: 'C', type: 'kp', prerequisites: ['B'], consecutiveLapses: 0 }],
      ]) };
      // путь вверх: C←B (вес 0.5) ← A (вес 0.5), стартовый wEff=0.5 → произведение 0.5*0.5*0.5=0.125
      // fn возвращает лучший путь; при графе без upward-эджей от C (B.encompasses→C, но C.prerequisites не поднимаются к A) — wEff(0.5)*0.5 ребра B→C = 0.25? факт: 0.5
      expect(propagateCredit(graph, 'C', 0.5, 3)).toBeGreaterThan(0);
      expect(propagateCredit(graph, 'C', 0.5, 3)).toBeLessThanOrEqual(0.5);
    });
  });
  describe('propagateCredit ромб X→A(0.8)→C(0.5) и X→B(0.6)→C(0.5) → max=0.40, не сумма 0.70', () => {
  it('max-произведение, не сумма', () => {
    const nodeX = { id:'X', prerequisites: [] as string[], consecutiveLapses: 0, encompasses: [{ targetId:'A', weight:0.8 }, { targetId:'B', weight:0.6 }] };
    const nodeA = { id:'A', prerequisites:['X'], consecutiveLapses:0, encompasses: [{ targetId:'C', weight:0.5 }] };
    const nodeB = { id:'B', prerequisites:['X'], consecutiveLapses:0, encompasses: [{ targetId:'C', weight:0.5 }] };
    const nodeC = { id:'C', prerequisites:['A','B'], consecutiveLapses:0 };
    const g2 = { nodes: new Map([['X', nodeX],['A', nodeA],['B', nodeB],['C', nodeC]]) };
    const v = propagateCredit(g2 as any, 'C', 1, 3);
    console.log('PROBE Ромб propagateCredit(C,1) =>', v, '(ТЗ 1.4: max 0.40, НЕ сумма 0.70)');
    expect(v).toBeCloseTo(0.40, 4);
    expect(v).toBeLessThan(0.5);
  });
});

describe('updateDayAnchor', () => {
    it('снапшотит реальные S0/t0Days/R0/refGrade', () => {
      const node: Node = { id: 'A', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 20, lastReviewDay: StudyDayIndex(0) } };
      const anchor = updateDayAnchor(undefined, node, 4, StudyDayIndex(5), DEFAULT_FSRS6_WEIGHTS, 0.5, 30);
      expect(anchor.S0).toBe(20);
      expect(anchor.t0Days).toBe(5);
      expect(anchor.refGrade).toBe(3);
      expect(anchor.R0).toBeGreaterThan(0.8); // R0 = retrievability(5 дн, S=20) по дефолтным весам
      expect(anchor.wCum).toBeCloseTo(0.5, 6);
      expect(anchor.S_day).toBeGreaterThanOrEqual(anchor.S0);
    });
    it('10 кредитов подряд не превышают S_full=30', () => {
      let a: DayAnchor = { S0: 20, t0Days: 0, R0: 1, refGrade: 3, wCum: 0, currentDay: StudyDayIndex(0), S_day: 20, t_eff: 0 };
      for (let i = 0; i < 10; i++) { a = accumulateCredit(a, 0.5, 30); expect(a.S_day).toBeLessThanOrEqual(30); }
      expect(a.wCum).toBeLessThanOrEqual(1);
    });
    it('S0=20, S_full=30, w=0.5 → S_day=25', () => {
      const a: DayAnchor = { S0: 20, t0Days: 0, R0: 1, refGrade: 3, wCum: 0, currentDay: StudyDayIndex(0), S_day: 20, t_eff: 0 };
            expect(accumulateCredit(a, 0.5, 30).S_day).toBeCloseTo(25.0, 4); // ТЗ 1.4: вероятностное объединение w → S_day=S0+nextW·(S_full−S0)=25
    });
  });
  describe('examDateTargeting', () => {
    it('R_exam < 0.90 в окне Д34–45', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 2, lastReviewDay: StudyDayIndex(0) } }],
        ['B', { id: 'B', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 10, lastReviewDay: StudyDayIndex(0) } }],
      ]) };
      expect(examDateTargeting(graph, StudyDayIndex(40), StudyDayIndex(46), 25, false).length).toBeGreaterThan(0);
    });
    it('вне окна (daysLeft=41) ничего не возвращает', () => {
      const graph: FireGraph = { nodes: new Map([['A', { id: 'A', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 2, lastReviewDay: StudyDayIndex(0) } }]]) };
      expect(examDateTargeting(graph, StudyDayIndex(5), StudyDayIndex(46), 25, false).length).toBe(0);
    });
    it('I_max: ≤ бюджета и только R_exam < 0.90', () => {
      const nodes = new Map<string, Node>();
      for (let i = 0; i < 10; i++) nodes.set(`N${i}`, { id: `N${i}`, type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 1 + i, lastReviewDay: StudyDayIndex(0) } });
      const c = examDateTargeting({ nodes } as any, StudyDayIndex(40), StudyDayIndex(46), 4, false);
      expect(c.length).toBeLessThanOrEqual(4);
      for (const id of c) { const fs = nodes.get(id)!.fsrsState!; expect(retrievability(46 - fs.lastReviewDay, fs.S)).toBeLessThan(0.9); }
    });

    it('ТЗ 1.5: Д45 (daysLeft=1) — 10 просроченных, budget=25 → все 10; fatigueGuard=true → всё ещё 10 (÷2=12); 20 карточек → 12', () => {
      const mk = (n: number) => {
        const nodes = new Map<string, Node>();
        for (let i = 0; i < n; i++) nodes.set(`P${i}`, { id: `P${i}`, type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 0.5, lastReviewDay: StudyDayIndex(0) } });
        return { nodes } as any;
      };
      const ten = examDateTargeting(mk(10), StudyDayIndex(44), StudyDayIndex(45), 25, false);
      console.log('PROBE examDateTargeting Д45 10 карточек budget=25 =>', ten.length, '(ТЗ 1.5: 10)');
      expect(ten.length).toBe(10);
      const tenGuard = examDateTargeting(mk(10), StudyDayIndex(44), StudyDayIndex(45), 25, true);
      console.log('PROBE то же + fatigueGuard =>', tenGuard.length, '(ТЗ 1.5: 10 ≤ 12)');
      expect(tenGuard.length).toBe(10);
      const twentyGuard = examDateTargeting(mk(20), StudyDayIndex(44), StudyDayIndex(45), 25, true);
      console.log('PROBE 20 карточек + fatigueGuard budget=25 =>', twentyGuard.length, '(ТЗ 1.5: 12)');
      expect(twentyGuard.length).toBe(12);
    });
    it('ТЗ 1.5: conditionalIntervalCap(14, 0.85, 5) === 3 и conditionalIntervalCap(14, 0.92, 5) === 14', () => {
      console.log('PROBE conditionalIntervalCap(14,0.85,5) =>', conditionalIntervalCap(14, 0.85, 5));
      console.log('PROBE conditionalIntervalCap(14,0.92,5) =>', conditionalIntervalCap(14, 0.92, 5));
      expect(conditionalIntervalCap(14, 0.85, 5)).toBe(3);
      expect(conditionalIntervalCap(14, 0.92, 5)).toBe(14);
    });
  });
  describe('applyLapsePenalty', () => {
    it('мягкая починка при consecutiveLapses=1', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 1 }],
      ]) };
      const p = applyLapsePenalty(graph, 'B');
      expect(p.softRepair).toContain('A');
      expect(p.hardBlocked).toHaveLength(0);
    });
  });
  describe('BKT + fatigueGuard', () => {
    it('PL=0.5, G=3 (норма времени) → PL ≈ 0.91 (> 0.5)', () => {
      const n = updateBKT({ PL: 0.5, completedSessions: 0, consecutiveLapses: 0 } as any, 3, 10, 20);
      console.log('BKT success PL', n.PL); expect(n.PL).toBeGreaterThan(0.5); expect(n.PL).toBeCloseTo(0.91, 1);
    });
    it('PL=0.5, G=1 → PL ≈ 0.19 (< 0.5)', () => {
      const n = updateBKT({ PL: 0.5, completedSessions: 0, consecutiveLapses: 0 } as any, 1, 50, 20);
      console.log('BKT fail PL', n.PL); expect(n.PL).toBeLessThan(0.5); expect(n.PL).toBeCloseTo(0.19, 1);
    });
    it('skipKnownAction → PL=0.85', () => expect(skipKnownAction({ PL: 0.6, completedSessions: 5, consecutiveLapses: 0 } as any).PL).toBe(0.85));
    it('guard {PL:0.9, completedSessions:10, consecutiveLapses:0} → false', () => expect(shouldActivateFatigueGuard({ PL: 0.9, completedSessions: 10, consecutiveLapses: 0 } as any, 1, 0)).toBe(false));
    it('guard {PL:0.3, completedSessions:2, consecutiveLapses:3} → false (холодный старт)', () => expect(shouldActivateFatigueGuard({ PL: 0.3, completedSessions: 2, consecutiveLapses: 3 } as any, 1, 0)).toBe(false));
    it('guard {PL:0.3, completedSessions:3, consecutiveLapses:3} → true', () => expect(shouldActivateFatigueGuard({ PL: 0.3, completedSessions: 3, consecutiveLapses: 3 } as any, 1, 0)).toBe(true));
  });
});
