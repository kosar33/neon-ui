/** Тесты для titrimetry.ts: закон эквивалентов, индикаторы, оксидиметрия. */

import { describe, it, expect } from 'vitest';
import {
  equivalenceLaw,
  backTitration,
  titrationJump,
  selectIndicator,
  INDICATORS,
  kMnO4_f_equiv,
  standardizePermanganate,
} from './titrimetry.js';
import { Liters, MolPerL } from '../core/units.js';

describe('titrimetry.ts', () => {
  describe('equivalenceLaw', () => {
    it('должен вычислять объём титранта (прямое титрование)', () => {
      const C1 = MolPerL(0.1);
      const V1 = Liters(0.025); // 25 мл
      const C2 = MolPerL(0.1);
      const { V2 } = equivalenceLaw(C1, V1, C2);

      expect(V2).toBeCloseTo(0.025, 4);
    });

    it('должен обрабатывать разные концентрации', () => {
      const C1 = MolPerL(0.2);
      const V1 = Liters(0.025);
      const C2 = MolPerL(0.1);
      const { V2 } = equivalenceLaw(C1, V1, C2);

      // V2 = (0.2 * 0.025) / 0.1 = 0.05
      expect(V2).toBeCloseTo(0.05, 4);
    });
  });

  describe('backTitration', () => {
    it('должен вычислять концентрацию при обратном титровании', () => {
      const C_titrant = MolPerL(0.1);
      const V_titrant = Liters(0.05);
      const C_back = MolPerL(0.1);
      const V_back = Liters(0.02);

      const { C_analyte } = backTitration(C_titrant, V_titrant, C_back, V_back);
      // n_titrant = 0.1 * 0.05 = 0.005
      // n_back = 0.1 * 0.02 = 0.002
      // n_analyte = 0.005 - 0.002 = 0.003
      // C_analyte = 0.003 / 0.05 = 0.06
      expect(C_analyte).toBeCloseTo(0.06, 4);
    });
  });

  describe('titrationJump', () => {
    it('должен вычислять диапазон скачка (±0.1% V_eq)', () => {
      const C_analyte = MolPerL(0.1);
      const V_analyte = Liters(0.025);
      const pKa = 4.76;

      const { jumpLo, jumpHi, trace } = titrationJump(C_analyte, V_analyte, pKa);

      expect(jumpHi).toBeGreaterThan(jumpLo);
      expect(trace.length).toBeGreaterThan(0);
    });

    it('golden ТЗ: 0.1 M CH3COOH, 0.025 L, pKa 4.76 → jumpLo≈7.75, jumpHi≈9.70', () => {
      const { jumpLo, jumpHi } = titrationJump(MolPerL(0.1), Liters(0.025), 4.76);
      console.log('CH3COOH скачок решателя: ['+jumpLo+', '+jumpHi+'] (ТЗ-гольден [7.75, 9.70])');
      expect(jumpLo).toBeCloseTo(7.75, 1);
      expect(jumpHi).toBeCloseTo(9.70, 1);
      expect(jumpHi - jumpLo).toBeGreaterThan(1.9);
    });


  });

  describe('selectIndicator', () => {
    it('должен выбирать фенолфталеин для слабой кислоты + сильное основание', () => {
      // Скачок 7.75–9.70 (из примера 0.1 M CH3COOH + NaOH)
      const jumpLo = 7.75;
      const jumpHi = 9.7;
      const pH_eq = 8.72;

      const { indicator, pT } = selectIndicator(jumpLo, jumpHi, pH_eq);

      expect(indicator).toBe('фенолфталеин');
      expect(pT).toBe(9.0);
    });

    it('должен минимизировать |pT - pH_eq|', () => {
      const jumpLo = 4.0;
      const jumpHi = 10.0;
      const pH_eq = 7.0;

      const { indicator, pT } = selectIndicator(jumpLo, jumpHi, pH_eq);

      // Ближайший индикатор к pH_eq = 7.0 — бромтимоловый синий (pT = 7.0)
      expect(indicator).toBe('бромтимоловый синий');
      expect(pT).toBe(7.0);
    });

    it('должен отклонять индикаторы вне диапазона скачка', () => {
      const jumpLo = 8.0;
      const jumpHi = 10.0;
      const pH_eq = 9.0;

      const { indicator } = selectIndicator(jumpLo, jumpHi, pH_eq);

      // Метиловый оранжевый (pT=4.0) вне диапазона
      expect(indicator).not.toBe('метиловый оранжевый');
    });
  });

  describe('INDICATORS', () => {
    it('должен содержать 5 индикаторов из таблицы ПИМУ', () => {
      expect(Object.keys(INDICATORS).length).toBe(5);
      expect(INDICATORS['метиловый оранжевый'].pT).toBe(4.0);
      expect(INDICATORS['фенолфталеин'].pT).toBe(9.0);
    });
  });

  describe('kMnO4_f_equiv', () => {
    it('должен возвращать f_экв = 1/5 в кислой среде', () => {
      const { f_equiv } = kMnO4_f_equiv('кислая');
      expect(f_equiv).toBeCloseTo(0.2, 2);
    });

    it('должен возвращать f_экв = 1/3 в нейтральной среде', () => {
      const { f_equiv } = kMnO4_f_equiv('нейтральная');
      expect(f_equiv).toBeCloseTo(0.333, 2);
    });

    it('должен возвращать f_экв = 1 в щелочной среде', () => {
      const { f_equiv } = kMnO4_f_equiv('щелочная');
      expect(f_equiv).toBe(1);
    });
  });

  describe('standardizePermanganate', () => {
    it('должен вычислять концентрацию KMnO4 по щавелевой кислоте', () => {
      const m_H2C2O4 = 0.063; // г
      const V_KMnO4 = Liters(0.025); // 25 мл
      const M_H2C2O4 = 90; // г/моль

      const { C_KMnO4 } = standardizePermanganate(m_H2C2O4, V_KMnO4, M_H2C2O4);

      // n_H2C2O4 = 0.063 / 90 = 0.0007 моль
      // 2 KMnO4 + 5 H2C2O4 → n_KMnO4 = (2/5) * 0.0007 = 0.00028
      // C_KMnO4 = 0.00028 / 0.025 = 0.0112 моль/л (C_н = 0.056 моль/л)
      expect(C_KMnO4).toBeCloseTo(0.0112, 4);
      expect(C_KMnO4 * 5).toBeCloseTo(0.056, 4); // C_н = 5·C (f_экв = 1/5)
    });
  });
});
