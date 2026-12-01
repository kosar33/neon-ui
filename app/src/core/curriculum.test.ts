/** Тесты учебного плана ПИМУ: DAG валиден, 46 дней, покрытие вопросов 1..32 / 1..45. */

import { describe, it, expect } from 'vitest';
import {
  buildCurriculum,
  validateCurriculum,
  examCoverage,
  build46DayRoute,
  validateRoute,
  nodesForScope,
  topicsForScope,
  type ExamScope,
} from './curriculum.js';

describe('curriculum: DAG реальной программы ПИМУ', () => {
  it('core32: validateCurriculum === true', () => {
    const g = buildCurriculum('core32');
    const res = validateCurriculum(g);
    console.log(`PROBE core32: узлов = ${g.nodes.size}, valid = ${res.valid}${res.error ? ` (${res.error})` : ''}`);
    expect(res.valid).toBe(true);
  });

  it('extended45: validateCurriculum === true', () => {
    const g = buildCurriculum('extended45');
    const res = validateCurriculum(g);
    console.log(`PROBE extended45: узлов = ${g.nodes.size}, valid = ${res.valid}`);
    expect(res.valid).toBe(true);
    expect(g.nodes.has('EXT_BIO_P')).toBe(true);
    expect(g.nodes.has('EXT_CPLX')).toBe(true);
  });

  it('core32 покрывает РОВНО все вопросы 1..32 без пропусков и дублей', () => {
    const cov = examCoverage(buildCurriculum('core32'));
    console.log(`PROBE покрытие core32: max = ${cov.max}, вопросов = ${cov.questions.length}, пропуски = [${cov.missing.join(',')}], дубли = [${cov.duplicates.join(',')}]`);
    expect(cov.max).toBe(32);
    expect(cov.missing).toEqual([]); // без пропусков — ровно 1..32
    // Повторы заданы самой программой ТЗ: №27 в T3 (Д5–6) и T10 (Д22–23); №29 в T1 и T2.
    expect(cov.duplicates).toEqual([27, 29]);
    expect(cov.questions).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
  });

  it('extended45 покрывает РОВНО все вопросы 1..45 без пропусков и дублей', () => {
    const cov = examCoverage(buildCurriculum('extended45'));
    console.log(`PROBE покрытие extended45: max = ${cov.max}, вопросов = ${cov.questions.length}, пропуски = [${cov.missing.join(',')}], дубли = [${cov.duplicates.join(',')}]`);
    expect(cov.max).toBe(45);
    expect(cov.missing).toEqual([]); // без пропусков — ровно 1..45
    expect(cov.duplicates).toEqual([27, 29]); // те же повторы, что и в core32 (программа ТЗ)
    expect(cov.questions).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
  });

  it('у каждого узла <= 4 пререквизитов, dayStart <= dayEnd, SourceLineage заполнен', () => {
    for (const scope of ['core32', 'extended45'] as ExamScope[]) {
      const g = buildCurriculum(scope);
      for (const [, n] of g.nodes) {
        expect(n.prerequisites.length, `${n.id}`).toBeLessThanOrEqual(4);
        expect(n.dayStart, `${n.id}`).toBeLessThanOrEqual(n.dayEnd);
        expect(n.dayStart).toBeGreaterThanOrEqual(1);
        expect(n.dayEnd).toBeLessThanOrEqual(46);
        expect(n.lineage.source.length).toBeGreaterThan(0);
        expect(n.encompasses.length).toBe(n.prerequisites.length);
      }
    }
  });

  it('реальные темы 1-12 присутствуют, выдуманных KP22-45 нет', () => {
    const core = buildCurriculum('core32');
    for (const id of ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7A', 'T7B', 'T8', 'T9', 'T10', 'T11_ADS', 'T12_COL']) {
      expect(core.nodes.has(id), `узел ${id}`).toBe(true);
    }
    for (const id of ['KP22', 'KP23', 'KP24', 'KP25', 'KP26', 'KP33', 'KP45']) {
      expect(core.nodes.has(id), `выдуманный узел ${id}`).toBe(false);
    }
    const ext = buildCurriculum('extended45');
    for (const id of ['EXT_CPLX', 'EXT_BIO_S', 'EXT_BIO_D', 'EXT_BIO_P']) {
      expect(ext.nodes.has(id), `узел ${id}`).toBe(true);
    }
  });

  it('даты тем соответствуют программе (T1 Д1-2, T4 Д8-9, T12 Д26-27)', () => {
    const g = buildCurriculum('core32');
    const t1 = g.nodes.get('T1')!;
    const t4 = g.nodes.get('T4')!;
    const t12 = g.nodes.get('T12_COL')!;
    console.log(`PROBE даты: T1 = ${t1.dayStart}-${t1.dayEnd}, T4 = ${t4.dayStart}-${t4.dayEnd}, T12 = ${t12.dayStart}-${t12.dayEnd}`);
    expect([t1.dayStart, t1.dayEnd]).toEqual([1, 2]);
    expect([t4.dayStart, t4.dayEnd]).toEqual([8, 9]);
    expect([t12.dayStart, t12.dayEnd]).toEqual([26, 27]);
  });

  it('topicsForScope возвращает только темы (без контрольных узлов)', () => {
    const topics = topicsForScope(buildCurriculum('core32'), 'core32');
    const all = nodesForScope(buildCurriculum('core32'), 'core32');
    console.log(`PROBE темы: ${topics.length} тем из ${all.length} узлов`);
    expect(topics.every((t) => t.kind === 'topic')).toBe(true);
    expect(topics.length).toBeLessThan(all.length);
    expect(topics.length).toBe(13);
  });
});

describe('curriculum: 46-дневный маршрут (6 фаз)', () => {
  it('validateRoute === true для обоих режимов', () => {
    for (const scope of ['core32', 'extended45'] as ExamScope[]) {
      const res = validateRoute(build46DayRoute(scope));
      console.log(`PROBE маршрут ${scope}: valid = ${res.valid}`);
      expect(res.valid).toBe(true);
    }
  });

  it('границы фаз: 1-30, 31-33, 34-38, 39-42, 43-45, 46', () => {
    const bounds = build46DayRoute('core32').map((p) => `${p.fromDay}-${p.toDay}`);
    console.log(`PROBE границы: ${bounds.join(' | ')}`);
    expect(bounds).toEqual(['1-30', '31-33', '34-38', '39-42', '43-45', '46-46']);
  });

  it('валидатор ловит разрыв', () => {
    const broken = build46DayRoute('core32');
    broken[1].fromDay = 35;
    const res = validateRoute(broken);
    console.log(`PROBE разрыв: valid = ${res.valid}, error = ${res.error}`);
    expect(res.valid).toBe(false);
  });
});
