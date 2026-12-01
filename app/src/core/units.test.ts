/** Тесты для units.ts: branded-типы и пресеты констант. */

import { describe, it, expect } from 'vitest';
import {
  Fraction01,
  Kelvin,
  Grams,
  CONSTANTS,
  celsiusToKelvin,
  convertEnergy,
} from './units.js';

describe('units.ts', () => {
  describe('Branded types validation', () => {
    it('Fraction01 должен принимать [0, 1]', () => {
      expect(Fraction01(0)).toBe(0);
      expect(Fraction01(0.5)).toBe(0.5);
      expect(Fraction01(1)).toBe(1);
    });

    it('Fraction01 должен отклонять значения вне [0, 1]', () => {
      expect(() => Fraction01(-0.1)).toThrow('вне [0, 1]');
      expect(() => Fraction01(1.1)).toThrow('вне [0, 1]');
    });

    it('Kelvin должен отклонять отрицательные значения', () => {
      expect(Kelvin(273)).toBe(273);
      expect(() => Kelvin(-1)).toThrow('< 0');
    });

    it('Grams должен отклонять отрицательные значения', () => {
      expect(Grams(100)).toBe(100);
      expect(() => Grams(-10)).toThrow('< 0');
    });
  });

  describe('Constants presets', () => {
    it('PIMU preset должен содержать округлённые значения', () => {
      const pimu = CONSTANTS.pimu;
      expect(pimu.zeroC_K).toBe(273);
      expect(pimu.R).toBe(8.314);
      expect(pimu.R_atm).toBe(0.082);
      expect(pimu.F).toBe(96500);
      expect(pimu.ln2).toBe(0.69);
      expect(pimu.pKa2_H2SO4).toBe(1.92);
    });

    it('IUPAC preset должен содержать точные значения', () => {
      const iupac = CONSTANTS.iupac;
      expect(iupac.zeroC_K).toBe(273.15);
      expect(iupac.R).toBe(8.3144626);
      expect(iupac.R_atm).toBe(0.082057);
      expect(iupac.F).toBe(96485.33);
      expect(iupac.ln2).toBe(Math.LN2);
      expect(iupac.pKa2_H2SO4).toBe(1.99);
    });
  });

  describe('celsiusToKelvin', () => {
    it('должен корректно конвертировать °C → K (PIMU)', () => {
      const T = celsiusToKelvin(30, 'pimu');
      expect(T).toBe(303);
    });

    it('должен корректно конвертировать °C → K (IUPAC)', () => {
      const T = celsiusToKelvin(30, 'iupac');
      expect(T).toBeCloseTo(303.15, 2);
    });

    it('0°C должен давать ненулевое значение', () => {
      const T_pimu = celsiusToKelvin(0, 'pimu');
      const T_iupac = celsiusToKelvin(0, 'iupac');
      expect(T_pimu).toBe(273);
      expect(T_iupac).toBe(273.15);
    });
  });

  describe('convertEnergy', () => {
    it('должен конвертировать кДж/моль → Дж/моль', () => {
      const E = convertEnergy(59.9, 'кДж/моль');
      expect(E).toBe(59900);
    });

    it('Дж/моль должен оставаться без изменений', () => {
      const E = convertEnergy(59900, 'Дж/моль');
      expect(E).toBe(59900);
    });
  });
});
