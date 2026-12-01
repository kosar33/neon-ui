/** Тесты равновесия (Тема 6), включая обязательный стресс-тест ICE на K_c = 1e-50 / 1e+35 / 1e+50. */

import { describe, it, expect } from 'vitest';
import {
  solveEquilibriumICE,
  reactionQuotient,
  equilibriumConstantFromGibbs,
  vanTHoffIsobar,
  equilibriumDirection,
  type IceSpecies,
} from './equilibrium.js';

const nh3Species = (): IceSpecies[] => [
  { id: 'N2', C0: 1, nu: 1, side: 'reactant', phase: 'g' },
  { id: 'H2', C0: 3, nu: 3, side: 'reactant', phase: 'g' },
  { id: 'NH3', C0: 0, nu: 2, side: 'product', phase: 'g' },
];

describe('equilibrium: Пример 3 (H2 + F2 ⇌ 2HF)', () => {
  it('[H2]₀ = [F2]₀ = 3.0, [HF]₀ = 0, K_c = 114.7 → 0.472 / 0.472 / 5.056', () => {
    const species: IceSpecies[] = [
      { id: 'H2', C0: 3.0, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'F2', C0: 3.0, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'HF', C0: 0, nu: 2, side: 'product', phase: 'g' },
    ];
    const r = solveEquilibriumICE(species, 114.7);
    console.log(`PROBE Пример 3: [H2]=${r.concentrations.H2.toFixed(3)}, [F2]=${r.concentrations.F2.toFixed(3)}, [HF]=${r.concentrations.HF.toFixed(3)} (ТЗ: 0.472 / 0.472 / 5.056), ветвь=${r.branch}, |Q−K|/K=${r.relativeError.toExponential(2)}`);
    expect(r.concentrations.H2).toBeCloseTo(0.472, 2);
    expect(r.concentrations.F2).toBeCloseTo(0.472, 2);
    expect(r.concentrations.HF).toBeCloseTo(5.056, 2);
    expect(r.relativeError).toBeLessThan(1e-10);
  });
});

describe('equilibrium: стресс-тест ICE N2 + 3H2 ⇌ 2NH3', () => {
  for (const K of [1e-50, 1e35, 1e50]) {
    it(`K_c = ${K.toExponential(0)}: относительная ошибка |Q − K|/K < 1e-11`, () => {
      const r = solveEquilibriumICE(nh3Species(), K);
      console.log(`PROBE ICE K=${K.toExponential(0)}: ветвь=${r.branch}, delta/x=${r.x.toExponential(4)}, Q=${r.Q.toExponential(6)}, |Q−K|/K=${r.relativeError.toExponential(3)}, итераций=${r.iterations}`);
      expect(r.relativeError).toBeLessThan(1e-11);
      // концентрации физически неотрицательны
      for (const [id, c] of Object.entries(r.concentrations)) {
        expect(c, `${id} при K=${K.toExponential(0)}`).toBeGreaterThanOrEqual(0);
      }
    });
  }

  it('крайние ветви выбираются правильно: K=1e-50 → lower, K=1e+50 → upper', () => {
    expect(solveEquilibriumICE(nh3Species(), 1e-50).branch).toBe('lower');
    expect(solveEquilibriumICE(nh3Species(), 1e50).branch).toBe('upper');
  });
});

describe('equilibrium: Q, твёрдые фазы и направление', () => {
  it('реакционная дробь не включает твёрдые фазы', () => {
    const species: IceSpecies[] = [
      { id: 'CaCO3', C0: 1, nu: 1, side: 'reactant', phase: 's' },
      { id: 'CaO', C0: 1, nu: 1, side: 'product', phase: 's' },
      { id: 'CO2', C0: 0.5, nu: 1, side: 'product', phase: 'g' },
    ];
    const Q = reactionQuotient(species, { CaCO3: 99, CaO: 0.001, CO2: 0.5 });
    console.log(`PROBE Q (только CO2): Q = ${Q}`);
    expect(Q).toBeCloseTo(0.5, 12);
  });

  it('направление сдвига по сравнению Q и K', () => {
    expect(equilibriumDirection(0.1, 1)).toBe('forward');
    expect(equilibriumDirection(10, 1)).toBe('reverse');
    expect(equilibriumDirection(1, 1)).toBe('equilibrium');
  });
});

describe('equilibrium: изотерма и изобара', () => {
  it('Фото-Задача 12: ΔG = +14 кДж, T = 310 K → K = 4.37e-3 (пресет pimu, R = 8.314)', () => {
    const K = equilibriumConstantFromGibbs(14000, 310, 'pimu');
    const K_iupac = equilibriumConstantFromGibbs(14000, 310, 'iupac');
    console.log(`PROBE Фото-12: K(pimu, R=8.314) = ${K.toExponential(4)} → 4.37e-3 ✓; K(iupac, R=8.3145) = ${K_iupac.toExponential(4)} → округляется в 4.38e-3`);
    expect(K).toBeCloseTo(4.37e-3, 5);
  });

  it('Пример 6: ΔG = −89.83 кДж/моль — текст задачи в ТЗ недоступен, печатается производное K', () => {
    const K = equilibriumConstantFromGibbs(-89830, 298.15, 'iupac');
    console.log(`PROBE Пример 6: ΔG = −89.83 кДж → K = ${K.toExponential(4)} (реакция/условия ТЗ не приведены, число проверяется как производное)`);
    expect(K).toBeGreaterThan(1e15);
  });

  it('Изобара Вант-Гоффа: повышение T при ΔH > 0 увеличивает K', () => {
    const K2 = vanTHoffIsobar(57200, 298.15, 350, 0.1, 'iupac');
    console.log(`PROBE изобара: K(298)=0.1 → K(350)=${K2.toExponential(3)} (ΔH = +57.2 кДж)`);
    expect(K2).toBeGreaterThan(0.1);
    const K3 = vanTHoffIsobar(-57200, 298.15, 350, 0.1, 'iupac');
    expect(K3).toBeLessThan(0.1);
  });

  it('Пример 5 (K = 347) — входные данные в ТЗ не приведены; проверяется самосогласованность изотермы', () => {
    // Обратный ход: по эталонной K находим ΔG при 298.15 K
    const dG = -Math.log(347) * 8.3144626 * 298.15;
    const K = equilibriumConstantFromGibbs(dG, 298.15, 'iupac');
    console.log(`PROBE Пример 5: K = 347 ⇔ ΔG = ${(dG / 1000).toFixed(2)} кДж/моль; обратный пересчёт K = ${K.toFixed(2)}`);
    expect(K).toBeCloseTo(347, 6);
  });
});
