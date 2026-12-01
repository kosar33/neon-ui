/** Тесты для inputParser.ts: парсинг химических чисел и формул. */

import { describe, it, expect } from 'vitest';
import { parseChemNumber, normalizeChemFormula, disambiguateSpeciesToken,
} from './inputParser.js';

describe('inputParser.ts', () => {
  describe('normalizeChemFormula', () => {
    it('должен заменять кириллицу на латиницу', () => {
      expect(normalizeChemFormula('МnО4−')).toBe('MnO4−');
      expect(normalizeChemFormula('Na2SO4')).toBe('Na2SO4');
      expect(normalizeChemFormula('КМnО4')).toBe('KMnO4');
    });

    it('не должен трогать латинские символы', () => {
      expect(normalizeChemFormula('H2SO4')).toBe('H2SO4');
    });
  });

  describe('parseChemNumber', () => {
    it('должен парсить простые числа', () => {
      const r1 = parseChemNumber('123.45');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(123.45, 2);
    });

    it('должен парсить отрицательные числа', () => {
      const r1 = parseChemNumber('-142.3');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(-142.3, 1);
    });

    it('должен заменять запятую на точку', () => {
      const r1 = parseChemNumber('1,95');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1.95, 2);
    });

    it('должен обрабатывать пробелы и неразрывные пробелы', () => {
      const r1 = parseChemNumber('1 200,5');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1200.5, 1);
    });

    it('должен заменять дефисы на минус', () => {
      const r1 = parseChemNumber('−142,3');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(-142.3, 1);
    });

    it('должен парсить научную запись с надстрочниками', () => {
      const r1 = parseChemNumber('1,95·10¹¹');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1.95e11, -9);
    });

    it('должен парсить научную запись со звёздочкой', () => {
      const r1 = parseChemNumber('1.95*10^11');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1.95e11, -9);
    });

    it('должен парсить степени десятки без мантиссы', () => {
      const r1 = parseChemNumber('10¹¹');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1e11, -9);
    });

    it('должен распознавать единицы измерения', () => {
      const r1 = parseChemNumber('59900 Дж/моль');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(59900, 1);
      expect(r1.unit).toBe('Дж/моль');
    });

    it('должен распознавать кДж/моль', () => {
      const r1 = parseChemNumber('59.9 кДж/моль');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(59.9, 1);
      expect(r1.unit).toBe('кДж/моль');
    });

    it('должен перехватывать невычисленную экспоненту e^26', () => {
      const r1 = parseChemNumber('e^26');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('unevaluated_euler_exp');
    });

    it('должен перехватывать невычисленную экспоненту e26', () => {
      const r1 = parseChemNumber('e26');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('unevaluated_euler_exp');
    });

    it('не должен ломать нормальные числа, начинающиеся с e', () => {
      // Это не e^n, а просто инвалид (но не должен детектироваться как euler_exp)
      const r1 = parseChemNumber('e123.45');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('invalid_format');
    });

    it('должен отклонять пустую строку', () => {
      const r1 = parseChemNumber('');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('no_number');
    });
  });
});

describe('ТЗ 1.5: disambiguateSpeciesToken (сырой вид проверяется первым)', () => {
  it("SO42-→SO4^2-, NO3-→NO3-, Fe++→Fe^2+ при allowed = {SO4^2-, NO3-, Fe^2+}", () => {
    const allowed = new Set(['SO4^2-', 'NO3-', 'Fe^2+']);
    console.log('PROBE disambiguate SO42- =>', disambiguateSpeciesToken('SO42-', allowed));
    console.log('PROBE disambiguate NO3- =>', disambiguateSpeciesToken('NO3-', allowed));
    console.log('PROBE disambiguate Fe++ =>', disambiguateSpeciesToken('Fe++', allowed));
    expect(disambiguateSpeciesToken('SO42-', allowed)).toBe('SO4^2-');
    expect(disambiguateSpeciesToken('NO3-', allowed)).toBe('NO3-');
    expect(disambiguateSpeciesToken('Fe++', allowed)).toBe('Fe^2+');
  });
});
