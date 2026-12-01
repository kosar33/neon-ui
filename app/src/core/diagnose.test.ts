/** Тесты для diagnose.ts: OR-семантика пресетов, детекторы заблуждений, конверсия единиц. */

import { describe, it, expect } from 'vitest';
import { gradeAnswer, MISCONCEPTION_LIBRARY, type GradeSpec } from './diagnose.js';

describe('diagnose.ts', () => {
  describe('gradeAnswer - базовые проверки', () => {
    it('должен принимать правильный ответ', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('100', spec);
      expect(result.status).toBe('correct');
    });

    it('должен принимать ответ в пределах относительного допуска', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('104', spec); // 4% отклонение
      expect(result.status).toBe('correct');
    });

    it('должен отклонять ответ вне допуска', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('120', spec); // 20% отклонение
      expect(result.status).toBe('incorrect');
    });
  });

  describe('ТЗ 1.5: parseErrorCode при невычисленной экспоненте', () => {
    it("gradeAnswer('e^26').parseErrorCode === 'unevaluated_euler_exp'", () => {
      const spec: GradeSpec = { expectedPimu: 100, relTol: 0.05, absTol: 0.01, applicableMisconceptions: [] };
      const r = gradeAnswer('e^26', spec);
      console.log('PROBE gradeAnswer(e^26) =>', r.status, r.parseErrorCode);
      expect(r.status).toBe('incorrect');
      expect(r.parseErrorCode).toBe('unevaluated_euler_exp');
    });
  });

  describe('OR-семантика пресетов', () => {
    it('должен принимать ответ, попадающий в допуск PIMU', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        expectedIupac: 59892.5,
        relTol: 0.05,
        absTol: 1,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59900', spec);
      expect(result.status).toBe('correct');
    });

    it('должен принимать ответ, попадающий в допуск IUPAC', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        expectedIupac: 59892.5,
        relTol: 0.05,
        absTol: 1,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59892.5', spec);
      expect(result.status).toBe('correct');
    });

    it('должен принимать ответ, попадающий хотя бы в один из пресетов', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        expectedIupac: 110,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('105', spec); // Близко к 100 (5%) или 110 (4.5%)
      expect(result.status).toBe('correct');
    });
  });

  describe('Конверсия единиц', () => {
    it('должен конвертировать кДж/моль в Дж/моль и давать unit_conversion_retry', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        relTol: 0.05,
        absTol: 1,
        expectedUnit: 'Дж/моль',
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59.9 кДж/моль', spec);
      expect(result.status).toBe('unit_conversion_retry');
      expect(result.enteredUnit).toBe('кДж/моль');
      expect(result.expectedUnit).toBe('Дж/моль');
    });

    it('не должен штрафовать при правильной единице', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        relTol: 0.05,
        absTol: 1,
        expectedUnit: 'Дж/моль',
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59900Дж/моль', spec);
      expect(result.status).toBe('correct');
    });
  });

  describe('Динамический допуск для больших экспонент', () => {
    it('должен расширять relTol для exponentMag > 15', () => {
      const spec: GradeSpec = {
        expectedPimu: 1.96e17,
        relTol: 0.03,
        absTol: 1,
        expectedExponent: 17,
        applicableMisconceptions: [],
      };
      // При exponentMag = 17 > 15: effRelTol = min(0.08, max(0.05, 0.03 + 0.001*17)) = min(0.08, 0.05) = 0.05
      const result1 = gradeAnswer('2.0e17', spec); // ~2% отклонение
      expect(result1.status).toBe('correct');
    });

    it('должен ещё сильнее расширять при exponentMag > 20', () => {
      const spec: GradeSpec = {
        expectedPimu: 1e26,
        relTol: 0.03,
        absTol: 1,
        expectedExponent: 26,
        applicableMisconceptions: [],
      };
      // При exponentMag = 26 > 15: effRelTol = min(0.08, max(0.05, 0.03 + 0.001*26)) = min(0.08, 0.056) = 0.056
      const result = gradeAnswer('1.055e26', spec); // 5.5% отклонение
      expect(result.status).toBe('correct');
    });
  });

  describe('Детекторы заблуждений', () => {
    it('forgot_units_factor: должен детектировать забытую конверсию кДж→Дж', () => {
      const spec: GradeSpec = {
        expectedPimu: 59.9,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [MISCONCEPTION_LIBRARY.forgot_units_factor],
      };
      const result = gradeAnswer('59900', spec); // В 1000 раз больше
      expect(result.status).toBe('misconception_detected');
      expect(result.misconceptionCode).toBe('forgot_units_factor');
    });

    it('celsius_instead_of_kelvin: должен детектировать подстановку °C вместо К', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        relTol: 0.05,
        absTol: 1,
        applicableMisconceptions: [MISCONCEPTION_LIBRARY.celsius_instead_of_kelvin],
      };
      // 30 * 70 вместо 303 * 343: занижение ~в 50 раз
      const result = gradeAnswer('1200', spec); // 59900 / 50 ≈ 1198
      expect(result.status).toBe('misconception_detected');
      expect(result.misconceptionCode).toBe('celsius_instead_of_kelvin');
    });

    it('должен прогонять только applicableMisconceptions', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [MISCONCEPTION_LIBRARY.forgot_units_factor], // Только один детектор
      };
      // Ввод: 2.3 (может выглядеть как lg 10 вместо ln 10, но этого детектора нет)
      const result = gradeAnswer('2.3', spec);
      // Не должен детектировать несуществующее заблуждение
      expect(result.status).toBe('incorrect');
      expect(result.misconceptionCode).toBeUndefined();
    });
  });

  describe('MISCONCEPTION_LIBRARY', () => {
    it('должен содержать стандартные детекторы', () => {
      expect(MISCONCEPTION_LIBRARY.forgot_units_factor).toBeDefined();
      expect(MISCONCEPTION_LIBRARY.celsius_instead_of_kelvin).toBeDefined();
      expect(MISCONCEPTION_LIBRARY.division_by_zero_at_0C).toBeDefined();
    });

    it('детекторы должны быть отсортированы по priority', () => {
      const detectors = Object.values(MISCONCEPTION_LIBRARY);
      for (let i = 1; i < detectors.length; i++) {
        expect(detectors[i].priority).toBeGreaterThanOrEqual(detectors[i - 1].priority);
      }
    });
  });
});
