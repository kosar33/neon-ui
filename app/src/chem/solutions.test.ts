/** Тесты для solutions.ts: концентрации, кристаллогидраты, смешивание. */

import { describe, it, expect } from 'vitest';
import {
  omegaFromMasses,
  massFromVolumeDensity,
  molarityFromOmega,
  molalityFromMolarity,
  crystallohydrateFromWater,
  mixingSolutions,
  computeEquivalence,
  crystallohydratePrep,
  moleFraction,
  volumeFraction,
  titer,
  mixMassFractions,
  dilutionFromConcentrated,
} from './solutions.js';
import { Fraction01, Liters, Grams, GPerMl, GPerMol, MolPerL } from '../core/units.js';

describe('solutions.ts', () => {
  describe('omegaFromMasses', () => {
    it('должен вычислять массовую долю', () => {
      const { result } = omegaFromMasses(Grams(10), Grams(100));
      expect(result).toBeCloseTo(0.1, 4);
    });

    it('должен возвращать трассу', () => {
      const { trace } = omegaFromMasses(Grams(10), Grams(100));
      expect(trace.length).toBeGreaterThan(0);
      expect(trace[0].meaning).toContain('Массовая доля');
    });
  });

  describe('massFromVolumeDensity', () => {
    it('должен вычислять массу из объёма и плотности', () => {
      const { result } = massFromVolumeDensity(Liters(0.1), GPerMl(1.05));
      // 0.1 л = 100 мл, 100 * 1.05 = 105 г
      expect(result).toBeCloseTo(105, 1);
    });
  });

  describe('molarityFromOmega', () => {
    it('должен вычислять молярную концентрацию из массовой доли', () => {
      const omega = Fraction01(0.1);
      const rho = GPerMl(1.05);
      const M = GPerMol(58.5); // NaCl
      const { result } = molarityFromOmega(omega, rho, M);
      // C = (0.1 * 1.05 * 1000) / 58.5 ≈ 1.795
      expect(result).toBeGreaterThan(1.7);
      expect(result).toBeLessThan(1.9);
    });
  });

  describe('molalityFromMolarity', () => {
    it('должен вычислять моляльную концентрацию из молярной', () => {
      const C = MolPerL(1.0);
      const rho = GPerMl(1.05);
      const M = GPerMol(58.5);
      const { result } = molalityFromMolarity(C, rho, M);
      expect(result).toBeGreaterThan(0.9);
      expect(result).toBeLessThan(1.1);
    });
  });

  describe('crystallohydrateFromWater', () => {
    it('должен вычислять массу кристаллогидрата (Пример 6 Тема 1)', () => {
      // CaCl2·6H2O → 98.65 г + 401.35 мл воды
      const m_solution = Grams(500);
      const m_water = Grams(401.35);
      const { result } = crystallohydrateFromWater(m_solution, m_water);
      expect(result).toBeCloseTo(98.65, 1);
    });
  });

  describe('mixingSolutions', () => {
    it('должен вычислять массу добавленной воды при смешивании', () => {
      const V1 = Liters(0.1);
      const rho1 = GPerMl(1.1);
      const V2 = Liters(0.2);
      const rho2 = GPerMl(1.0);
      const { m_water } = mixingSolutions(V1, rho1, V2, rho2);
      // m1 = 1.1 * 100 = 110 г, m2 = 1.0 * 200 = 200 г
      // m_water = 200 - 110 = 90 г
      expect(m_water).toBeCloseTo(90, 1);
    });
  });

  describe('computeEquivalence', () => {
    it('должен вычислять эквивалентный контекст (z=2, H2SO4)', () => {
      const z = 2;
      const M = GPerMol(98);
      const C = MolPerL(0.1);
      const { context } = computeEquivalence(z, M, C);

      expect(context.f_equiv).toBeCloseTo(0.5, 2);
      expect(context.M_equiv).toBeCloseTo(49, 1);
      expect(context.C_normal).toBeCloseTo(0.2, 2);
    });

    it('должен гарантировать f_экв <= 1', () => {
      const z = 1;
      const M = GPerMol(36.5); // HCl
      const C = MolPerL(1.0);
      const { context } = computeEquivalence(z, M, C);

      expect(context.f_equiv).toBe(1);
      expect(context.M_equiv).toBe(36.5);
      expect(context.C_normal).toBe(1.0);
    });
  });

  describe('crystallohydratePrep (Пример 4 Темы 1)', () => {
    it('500 г 10% CaCl2 из CaCl2·6H2O → 98,65 г соли + 401,35 мл воды', () => {
      const { m_cryst, m_water } = crystallohydratePrep(Grams(500), Fraction01(0.1), GPerMol(110.98), 6);
      console.log(`Пример 4: m_cryst=${m_cryst.toFixed(2)} г, m_water=${m_water.toFixed(2)} г (эталон 98,65 г / 401,35 мл)`);
      expect(m_cryst).toBeCloseTo(98.65, 1);
      expect(m_water).toBeCloseTo(401.35, 1);
    });
  });

  describe('moleFraction', () => {
    it('должен вычислять мольную долю', () => {
      const { result } = moleFraction(1, 9);
      expect(result).toBeCloseTo(0.1, 4);
    });
  });

  describe('volumeFraction', () => {
    it('должен вычислять объёмную долю', () => {
      const { result } = volumeFraction(Liters(0.2), Liters(1.0));
      expect(result).toBeCloseTo(0.2, 4);
    });
  });

  describe('titer', () => {
    it('должен вычислять титр', () => {
      const { result } = titer(Grams(0.25), Liters(0.25)); // 0.25 г в 250 мл → 0.001 г/мл
      expect(result).toBeCloseTo(0.001, 4);
    });
  });

  describe('mixMassFractions', () => {
    it('должен смешивать по массовым долям', () => {
      const { result } = mixMassFractions([Grams(100), Grams(100)], [Fraction01(0.1), Fraction01(0.3)]);
      expect(result).toBeCloseTo(0.2, 4);
    });
  });

  describe('ТЗ 1.5: dilutionFromConcentrated (Пример 5 Темы 1)', () => {
    it('200 мл 0.1 н. H2SO4 из 50% ρ=1.40 → 1.40 мл', () => {
      const { V_conc_ml } = dilutionFromConcentrated(Fraction01(0.5), GPerMl(1.40), MolPerL(0.1), Liters(0.2), GPerMol(49.04));
      console.log(`PROBE Пример 5: V_конц=${V_conc_ml.toFixed(4)} мл (эталон 1.40 мл)`);
      expect(V_conc_ml).toBeCloseTo(1.40, 1);
    });
  });
});
