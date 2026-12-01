import { describe, expect, it } from 'vitest';
import {
  buildFireGraphWithProgress,
  buildTicketPool,
  exampleFadingLevel,
  parseLabNumber,
  reviewNode,
  todayQueue,
} from './session';
import { INITIAL_PROGRESS, type Progress } from './progress';
import { WEEK1_SPECS, PHOTO_TASK_SPECS } from './problemSpecs';
import { WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { gradeAnswer } from '../core/diagnose';
import { buildTicket, SPOILER_FIELDS, toBlindItemDTO } from '../core/ticketGenerator';

describe('session.ts & problemSpecs.ts — чистая логика оркестратора', () => {
  it('parseLabNumber поддерживает русские запятые, пробелы и научную нотацию', () => {
    expect(parseLabNumber('1,40', 0)).toEqual({ value: 1.4, ok: true });
    expect(parseLabNumber('1,95·10¹¹', 0).value).toBeCloseTo(1.95e11, -7);
    expect(parseLabNumber('2,5e-4', 0).value).toBeCloseTo(2.5e-4, 10);
    expect(parseLabNumber('abc', 42)).toMatchObject({ value: 42, ok: false });
  });

  it('todayQueue не пуста ни в один из 46 дней для обоих режимов (core32 и extended45)', () => {
    for (const scope of ['core32', 'extended45'] as const) {
      for (let day = 1; day <= 46; day++) {
        const plan = todayQueue(scope, day, 45, { ...INITIAL_PROGRESS, day });
        expect(plan.items.length, `scope=${scope}, day=${day}`).toBeGreaterThan(0);
      }
    }
  });

  it('reviewNode записывает валидный FSRS-6 state, обновляет BKT и начисляет FIRe-кредит пререквизитам', () => {
    let prog: Progress = { ...INITIAL_PROGRESS, day: 3 };
    const r1 = reviewNode('core32', 'T1', 3, prog, 40, 60);
    prog = { ...prog, fsrs: r1.nextFsrs, fire: r1.nextFire, bkt: r1.nextBkt };
    expect(prog.fsrs.T1.S).toBeGreaterThan(0);
    expect(prog.fsrs.T1.D).toBeGreaterThanOrEqual(1);
    expect(prog.fsrs.T1.D).toBeLessThanOrEqual(10);

    // Повторяем дочерний узел T2 (пререквизит T1) на день 4
    prog = { ...prog, day: 4 };
    const r2 = reviewNode('core32', 'T2', 3, prog, 35, 60);
    expect(r2.creditedPrereqs).toContain('T1');
    expect(r2.nextFire.T1).toBeDefined();
    expect(r2.nextBkt.T2.PL).toBeGreaterThan(0.1);

    // Проверяем, что buildFireGraphWithProgress реально прикрепляет fsrsState к узлам графа
    const graph = buildFireGraphWithProgress('core32', { ...prog, fsrs: r2.nextFsrs });
    expect(graph.nodes.get('T1')?.fsrsState).toBeDefined();
    expect(graph.nodes.get('T2')?.fsrsState).toBeDefined();
  });

  it('reviewNode при провале (Again = 1) возвращает lapse penalty на пререквизиты', () => {
    let prog: Progress = { ...INITIAL_PROGRESS, day: 4 };
    const first = reviewNode('core32', 'T2', 3, prog);
    prog = { ...prog, day: 5, fsrs: first.nextFsrs, bkt: first.nextBkt };
    const lapse = reviewNode('core32', 'T2', 1, prog);
    expect(lapse.penalty.softRepair).toContain('T1');
  });

  it('exampleFadingLevel следует BKT P(L) порогам (<0.5, 0.5..0.8, >0.8)', () => {
    expect(exampleFadingLevel({ PL: 0.2, completedSessions: 1, consecutiveLapses: 0 })).toBe('full');
    expect(exampleFadingLevel({ PL: 0.65, completedSessions: 3, consecutiveLapses: 0 })).toBe('partial');
    expect(exampleFadingLevel({ PL: 0.9, completedSessions: 5, consecutiveLapses: 0 })).toBe('minimal');
  });

  it('все 27 задач Недели 1 и все 33 задачи PHOTO_TASKS_33 имеют реальные спецификации без TODO', () => {
    const allWeek1 = WEEK1_PROBLEMS.flatMap((d) => d.problems.map((p) => `W1-D${d.day}-${p.id}`));
    expect(allWeek1.length).toBe(27);
    for (const id of allWeek1) {
      const spec = WEEK1_SPECS[id];
      expect(spec, `missing spec ${id}`).toBeDefined();
      expect(spec.gradeSpec, `missing gradeSpec ${id}`).toBeDefined();
      expect(spec.workedSteps.length).toBeGreaterThan(0);
      // Эталонный ответ обязан проходить gradeAnswer как correct
      const res = gradeAnswer(String(spec.gradeSpec!.expectedPimu), spec.gradeSpec!);
      expect(res.status, `self-check failed for ${id}`).toBe('correct');
    }

    expect(PHOTO_TASKS_33.length).toBe(33);
    for (const pt of PHOTO_TASKS_33) {
      const spec = PHOTO_TASK_SPECS[`PT-${pt.id}`];
      expect(spec, `missing spec PT-${pt.id}`).toBeDefined();
      if (typeof pt.expected === 'number') {
        expect(spec.gradeSpec).toBeDefined();
        const res = gradeAnswer(String(pt.expected), spec.gradeSpec!);
        expect(res.status, `self-check failed for PT-${pt.id}`).toBe('correct');
      } else {
        expect(spec.textChoices).toBeDefined();
      }
    }
  });

  it('buildTicketPool + toBlindItemDTO вырезают все SPOILER_FIELDS при revealed=false', () => {
    const pool = buildTicketPool('extended45');
    const ticket = buildTicket(pool, 'extended45', () => 0.42, 'TEST-1');
    expect(ticket.items.length).toBe(3);
    for (const item of ticket.items) {
      const blind = toBlindItemDTO(item, false);
      for (const field of SPOILER_FIELDS) {
        expect(field in blind).toBe(false);
      }
      expect(typeof blind.prompt).toBe('string');
    }
  });
});
