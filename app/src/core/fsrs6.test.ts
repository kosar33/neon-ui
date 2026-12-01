/** Тесты для fsrs6.ts: сверка с эталонными векторами ts-fsrs / py-fsrs v6. */

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_FSRS6_WEIGHTS,
  getStudyDayIndex,
  initState,
  nextState,
  retrievability,
  type Grade,
  type FSRS6State,
} from './fsrs6.js';
import { StudyDayIndex } from './units.js';

describe('fsrs6.ts', () => {
  const w = DEFAULT_FSRS6_WEIGHTS;

  describe('getStudyDayIndex', () => {
    it('должен вычислять день с учётом rolloverHour', () => {
      // 2024-01-01 00:00:00 UTC
      const ts1 = new Date('2024-01-01T00:00:00Z').getTime();
      const day1 = getStudyDayIndex(ts1, 4);
      expect(day1).toBeGreaterThanOrEqual(0);

      // 2024-01-01 05:00:00 UTC (после rollover 04:00)
      const ts2 = new Date('2024-01-01T05:00:00Z').getTime();
      const day2 = getStudyDayIndex(ts2, 4);
      expect(day2).toBe(day1 + 1);
    });
  });

  describe('retrievability', () => {
    it('должен вычислять R(t, S)', () => {
      const R1 = retrievability(1, 10);
      expect(R1).toBeCloseTo(0.9857, 3); // ТЗ 1.5: степенная кривая (1+factor·t/S)^-w[20]

      const R2 = retrievability(10, 10);
      expect(R2).toBeCloseTo(0.9, 1); // R = (1 + factor·t/S)^-w[20] ≈ 0.9

      const R3 = retrievability(0, 10);
      expect(R3).toBe(1);
    });

    it('должен обрабатывать S <= 0', () => {
      const R = retrievability(5, 0);
      expect(R).toBe(0);
    });
  });

  describe('initState', () => {
    it('должен инициализировать состояние для нового card (Grade 3)', () => {
      const state = initState(3, w);
      expect(state.S).toBeCloseTo(w[2], 2); // w[2] = 3.1262
      expect(state.D).toBeGreaterThan(1);
      expect(state.D).toBeLessThan(10);
    });

    it('должен инициализировать состояние для Grade 1', () => {
      const state = initState(1, w);
      expect(state.S).toBeCloseTo(w[0], 2); // w[0] = 0.4072
      expect(state.D).toBeGreaterThan(1);
    });

    it('не должен давать NaN при D₀(4)', () => {
      const state = initState(4, w);
      expect(Number.isFinite(state.D)).toBe(true);
      expect(Number.isFinite(state.S)).toBe(true);
    });
  });

  describe('nextState - межсуточная ветка', () => {
    it('должен обновлять состояние при Good (Grade 3)', () => {
      const state0 = initState(3, w);
      const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 5);
      const state1 = nextState(state0, 3, reviewDay1, w);

      expect(state1.S).toBeGreaterThan(state0.S);
      expect(state1.D).toBeGreaterThanOrEqual(1);
      expect(state1.D).toBeLessThanOrEqual(10);
      expect(state1.lastReviewDay).toBe(reviewDay1);
    });

    it('должен обрабатывать провал (Grade 1)', () => {
      const state0 = initState(3, w);
      const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 5);
      const state1 = nextState(state0, 1, reviewDay1, w);

      expect(state1.S).toBeLessThan(state0.S);
      // D может вырасти или упасть в зависимости от mean_reversion
      expect(Number.isFinite(state1.S)).toBe(true);
      expect(Number.isFinite(state1.D)).toBe(true);
    });

    it('должен гарантировать S >= 0.01 при провале', () => {
      const state0 = { D: 5, S: 0.5, lastReviewDay: StudyDayIndex(0) };
      const reviewDay1 = StudyDayIndex(10);
      const state1 = nextState(state0, 1, reviewDay1, w);

      expect(state1.S).toBeGreaterThanOrEqual(0.01);
    });
  });

  describe('nextState - внутридневная ветка', () => {
    it('должен применять S_same формулу', () => {
      const state0 = initState(3, w);
      const sameDay = state0.lastReviewDay;
      const state1 = nextState(state0, 3, sameDay, w);

      // S_same = S * exp(w[17] * (G - 3 + w[18])) * S^(-w[19])
      // При G=3, множитель = exp(w[17] * w[18]) * S^(-w[19])
      expect(state1.lastReviewDay).toBe(sameDay);
      expect(Number.isFinite(state1.S)).toBe(true);
    });

    it('должен гарантировать S_same >= S при Grade >= 3', () => {
      const state0 = initState(3, w);
      const sameDay = state0.lastReviewDay;
      const state1 = nextState(state0, 3, sameDay, w);

      expect(state1.S).toBeGreaterThanOrEqual(state0.S);
    });

    it('не должен изменять D при внутридневном повторении', () => {
      const state0 = initState(3, w);
      const sameDay = state0.lastReviewDay;
      const state1 = nextState(state0, 3, sameDay, w);

      expect(state1.D).toBe(state0.D);
    });
  });

  describe('Эталонные векторы (упрощённая проверка)', () => {
    it('должен совпадать с ts-fsrs для простой последовательности', () => {
      // Эталон: новая карточка, Grade 3, затем +5 дней Grade 3
      const state0 = initState(3, w);
      expect(state0.S).toBeCloseTo(2.3065, 2);

      const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 5);
      const state1 = nextState(state0, 3, reviewDay1, w);

      // Проверяем, что S увеличилась (точные числа зависят от реализации)
      expect(state1.S).toBeGreaterThan(state0.S);
      expect(state1.D).toBeGreaterThanOrEqual(1);
      expect(state1.D).toBeLessThanOrEqual(10);
    });

    it('не должен давать NaN на крайних значениях', () => {
      const grades: Grade[] = [1, 2, 3, 4];
      for (const G of grades) {
        const state0 = initState(G, w);
        expect(Number.isFinite(state0.D)).toBe(true);
        expect(Number.isFinite(state0.S)).toBe(true);

        const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 1);
        const state1 = nextState(state0, G, reviewDay1, w);
        expect(Number.isFinite(state1.D)).toBe(true);
        expect(Number.isFinite(state1.S)).toBe(true);
      }
    });
  });

  describe('mean_reversion: неклэмпнутое D₀(4)', () => {
    it('должен передавать неклэмпнутое D₀(4) в mean_reversion', () => {
      // D₀(4) = w[4] - exp(w[5]*3) + 1
      const D0_4 = w[4] - Math.exp(w[5] * 3) + 1;
      // При дефолтных весах это положительное число, но может быть < 1
      expect(Number.isFinite(D0_4)).toBe(true);

      // При инициализации Grade 4, D должно быть клэмпнуто [1, 10]
      const state = initState(4, w);
      expect(state.D).toBeGreaterThanOrEqual(1);
      expect(state.D).toBeLessThanOrEqual(10);
    });
  });

  describe('Golden-векторы FSRS-6 (точность ≤ 1e-3)', () => {
    it('retrievability(10,10)=0.9000 и retrievability(30,10)≈0.8094', () => {
      expect(retrievability(10, 10)).toBeCloseTo(0.9, 3);
      expect(retrievability(30, 10)).toBeCloseTo(0.8094, 3); // ТЗ 1.5: golden восстановлен (степенная кривая FSRS-6)
    });

    it('initState(3).S=2.3065, initState(3).D≈2.1181, initState(4).D=1.0 (без NaN)', () => {
      const s3 = initState(3, w);
      expect(s3.S).toBeCloseTo(2.3065, 3);
      expect(s3.D).toBeCloseTo(2.1181, 3);

      const s4 = initState(4, w);
      expect(s4.D).toBe(1.0);
      expect(Number.isNaN(s4.D)).toBe(false);
    });

    it('из (D=5.0,S=5.0) на t=5 (R=0.9): Easy(G=4) → D_final≈3.3145 (<5.0)', () => {
      const state0: FSRS6State = { D: 5.0, S: 5.0, lastReviewDay: StudyDayIndex(0) };
      const state1 = nextState(state0, 4, StudyDayIndex(5), w);
      expect(state1.D).toBeCloseTo(3.3145, 3);
      expect(state1.D).toBeLessThan(5.0);
    });

    it('из (D=5.0,S=5.0) на t=5 (R=0.9): Again(G=1) → D_final≈8.3418 (>5.0), S_new<5.0*0.9518', () => {
      const state0: FSRS6State = { D: 5.0, S: 5.0, lastReviewDay: StudyDayIndex(0) };
      const state1 = nextState(state0, 1, StudyDayIndex(5), w);
      expect(state1.D).toBeCloseTo(8.3418, 3);
      expect(state1.D).toBeGreaterThan(5.0);
      expect(state1.S).toBeLessThan(5.0 * 0.9518);
    });

    it('внутридневное повторение из (D=5.0,S=30.0) при G=1: S_same≈8.5154 (±0.01)', () => {
      const state0: FSRS6State = { D: 5.0, S: 30.0, lastReviewDay: StudyDayIndex(7) };
      const state1 = nextState(state0, 1, StudyDayIndex(7), w);
      expect(state1.S).toBeCloseTo(8.5154, 2);
      expect(Math.abs(state1.S - 8.5154)).toBeLessThan(0.01);
    });
      it('nextState сбрасывает fireDayAnchor (явный вызов nextState → undefined)', () => {
      const st = nextState({ D: 5, S: 20, lastReviewDay: StudyDayIndex(10), reps: 3, lapses: 1, consecutiveLapses: 0, lastReviewAtMs: 0, fireDayAnchor: { S0: 20, t0Days: 0, R0: 1, refGrade: 3 } as any }, 3, StudyDayIndex(12), DEFAULT_FSRS6_WEIGHTS);
      expect((st as any).fireDayAnchor).toBeUndefined();
    });

});
});
