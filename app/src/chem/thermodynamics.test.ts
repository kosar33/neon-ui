/** Тесты термодинамики (Тема 4). Golden-числа ТЗ — как заданы; где ТЗ не приводит входных
 *  данных, это явно помечено и тест проверяет модель/формулу, а не выдуманные входы. */

import { describe, it, expect } from 'vitest';
import {
  hessByFormation,
  hessByGibbs,
  hessByCombustion,
  hessLinearCombination,
  gibbsDeltaG,
  equilibriumTemperature,
  classifyGibbsQuadrant,
  energyValue,
  kcalToKJ,
  temperature25C,
  MACRO_KJ_PER_G,
} from './thermodynamics.js';

describe('thermodynamics: Пример 7 (ΔG по ΔH и ΔS)', () => {
  it('ΔH = −198 кДж, ΔS = −187 Дж/К, T = 298 K (pimu) → −142.27 кДж', () => {
    const T298 = temperature25C('pimu');
    const r = gibbsDeltaG(-198000, -187, T298);
    console.log(`PROBE Пример 7: T=${T298} K → ΔG = ${(r.dG_J / 1000).toFixed(3)} кДж (ТЗ: −142.27)`);
    expect(T298).toBe(298);
    expect(r.dG_J / 1000).toBeCloseTo(-142.27, 2);
    expect(r.spontaneous).toBe(true);
  });

  it('тот же расчёт при T = 298.15 (iupac) даёт −142.25 кДж — эталон ТЗ отвечает 298 K', () => {
    const T = temperature25C('iupac');
    const r = gibbsDeltaG(-198000, -187, T);
    console.log(`PROBE Пример 7 (iupac): T=${T} K → ΔG = ${(r.dG_J / 1000).toFixed(3)} кДж`);
    expect(r.dG_J / 1000).toBeCloseTo(-142.25, 2);
  });
});

describe('thermodynamics: закон Гесса', () => {
  it('CaCO3(тв) → CaO(тв) + CO2(г): ΔH по теплотам образования из справочной таблицы', () => {
    const r = hessByFormation([{ id: 'CaO_s', nu: 1 }, { id: 'CO2_g', nu: 1 }], [{ id: 'CaCO3_s', nu: 1 }]);
    console.log(`PROBE Hess CaCO3: ΔH = ${(r.dH_J / 1000).toFixed(2)} кДж, ΔS = ${r.dS_J_per_K.toFixed(2)} Дж/К, ΔG = ${(r.dG_J / 1000).toFixed(2)} кДж`);
    expect(r.dH_J / 1000).toBeCloseTo(178.32, 1);
    expect(r.dS_J_per_K).toBeCloseTo(160.64, 1);
  });

  it('hessByGibbs согласован с hessByFormation по ΔG', () => {
    const a = hessByFormation([{ id: 'H2O_l', nu: 2 }], [{ id: 'H2_g', nu: 2 }, { id: 'O2_g', nu: 1 }]);
    const b = hessByGibbs([{ id: 'H2O_l', nu: 2 }], [{ id: 'H2_g', nu: 2 }, { id: 'O2_g', nu: 1 }]);
    console.log(`PROBE Hess H2O: ΔH = ${(a.dH_J / 1000).toFixed(2)} кДж, ΔG = ${(b.dG_J / 1000).toFixed(2)} кДж`);
    expect(a.dG_J).toBeCloseTo(b.dG_J, 6);
    expect(a.dH_J / 1000).toBeCloseTo(-571.66, 1);
  });

  it('hessByCombustion и hessLinearCombination работают по своим определениям', () => {
    const c = hessByCombustion(
      [{ id: 'CO2_g', nu: 1 }, { id: 'H2O_l', nu: 2 }],
      [{ id: 'CH4_g', nu: 1 }, { id: 'O2_g', nu: 2 }],
      // ΔH_сгорания СО ЗНАКОМ: экзотермика → отрицательное значение
      { CH4_g: -890.3, O2_g: 0, CO2_g: 0, H2O_l: 0 },
    );
    console.log(`PROBE Hess сгорание CH4: ΔH = ${(c.dH_J / 1000).toFixed(2)} кДж`);
    expect(c.dH_J / 1000).toBeCloseTo(-890.3, 1);
    const lin = hessLinearCombination([{ dH_J: -393510, factor: 1 }, { dH_J: -285830, factor: 2 }]);
    expect(lin.dH_J).toBe(-965170);
  });
});

describe('thermodynamics: равновесная температура', () => {
  it('guard: |ΔS| < 1e-9 → T_K = null (не Infinity и не NaN)', () => {
    const r = equilibriumTemperature(-100000, 0);
    console.log(`PROBE guard ΔS=0: T_K = ${r.T_K}`);
    expect(r.T_K).toBeNull();
    expect(Number.isFinite(r.T_K as number)).toBe(false);
  });

  it('Пример 9 (стр. 90): CO2(г) + C(тв) ↔ 2CO(г), ΔH = +173 000 Дж/моль, ΔS = +176 Дж/(К·моль) → T ≈ 983 K', () => {
    const r = equilibriumTemperature(173_000, 176);
    console.log(`PROBE Пример 9: T = ${r.T_K?.toFixed(2)} K (ТЗ 982.95 ≈ 983)`);
    expect(r.T_K).toBeCloseTo(982.95, 1);
  });

  it('независимая проверка: разложение CaCO3 по справочной таблице даёт свою T', () => {
    const hess = hessByFormation([{ id: 'CaO_s', nu: 1 }, { id: 'CO2_g', nu: 1 }], [{ id: 'CaCO3_s', nu: 1 }]);
    const r = equilibriumTemperature(hess.dH_J, hess.dS_J_per_K);
    console.log(`PROBE CaCO3 → CaO + CO2: T = ${r.T_K?.toFixed(1)} K`);
    expect(r.T_K).toBeGreaterThan(900);
    expect(r.T_K).toBeLessThan(1300);
  });
});

describe('thermodynamics: классификация квадрантов (ΔH, ΔS)', () => {
  it('все четыре квадранта + вырожденные случаи', () => {
    expect(classifyGibbsQuadrant(-1000, +10).quadrant).toBe('always_spontaneous');
    expect(classifyGibbsQuadrant(+1000, -10).quadrant).toBe('never_spontaneous');
    expect(classifyGibbsQuadrant(+1000, +10).quadrant).toBe('spontaneous_high_T');
    expect(classifyGibbsQuadrant(-1000, -10).quadrant).toBe('spontaneous_low_T');
    const high = classifyGibbsQuadrant(1000, 10);
    console.log(`PROBE квадрант (ΔH>0, ΔS>0): ${high.quadrant}, порог T = ${high.temperatureThreshold_K}`);
    expect(high.temperatureThreshold_K).toBeCloseTo(100, 6);
    expect(classifyGibbsQuadrant(0, 0).quadrant).toBe('at_equilibrium_any_T');
    expect(classifyGibbsQuadrant(0, 5).quadrant).toBe('always_spontaneous');
    expect(classifyGibbsQuadrant(0, -5).quadrant).toBe('never_spontaneous');
    expect(classifyGibbsQuadrant(-5, 0).quadrant).toBe('always_spontaneous');
    expect(classifyGibbsQuadrant(+5, 0).quadrant).toBe('never_spontaneous');
  });
});

describe('thermodynamics: энергетическая ценность (Задача 13)', () => {
  it('режим кДж/г использует ОТДЕЛЬНУЮ таблицу 39.8 / 17.2 / 17.2 (не ккал·4.184)', () => {
    const r = energyValue({ fat_g: 1, carb_g: 1, protein_g: 1 }, 'kJ_per_g');
    console.log(`PROBE Задача 13 (кДж/г): 1 г жира=${MACRO_KJ_PER_G.fat}, 1 г углеводов=${MACRO_KJ_PER_G.carb}, 1 г белка=${MACRO_KJ_PER_G.protein} → Q = ${r.theoretical.toFixed(1)} кДж`);
    expect(MACRO_KJ_PER_G.fat).toBe(39.8);
    expect(MACRO_KJ_PER_G.carb).toBe(17.2);
    expect(MACRO_KJ_PER_G.protein).toBe(17.2);
    expect(r.theoretical).toBeCloseTo(74.2, 6);
    // доказательство, что это не производная от ккал·4.184:
    expect(9.0 * 4.184).not.toBeCloseTo(39.8, 1);
  });

  it('Пример 10 (стр. 90–91): 100 г гречневой каши {fat 3.5, protein 3.6, carb 17.9} → теор. ≈113.0 ккал (472.9 кДж), усв. ≈106.0 ккал (443.3 кДж)', () => {
    const portion = { fat_g: 3.5, protein_g: 3.6, carb_g: 17.9 };
    const r = energyValue(portion, 'kcal');
    console.log(`PROBE Пример 10: теор. = ${r.theoretical.toFixed(2)} ккал (${kcalToKJ(r.theoretical).toFixed(1)} кДж), усв. = ${r.digestible.toFixed(2)} ккал (${kcalToKJ(r.digestible).toFixed(1)} кДж); ТЗ: 113.0 / 106.0`);
    expect(r.theoretical).toBeCloseTo(113.0, 1);
    expect(kcalToKJ(r.theoretical)).toBeCloseTo(472.9, 0);
    expect(Math.abs(r.digestible - 106.0)).toBeLessThan(0.1); // 105.95 ккал — округление в ТЗ
    expect(kcalToKJ(r.digestible)).toBeCloseTo(443.3, 0);
  });

  it('Фото-Задача 24: C + 2N2O → CO2 + 2N2, ΔrH° = −556.5 кДж, ΔfH°(CO2) = −393.5 → ΔfH°(N2O) = +81.5 кДж/моль', () => {
    // ΔrH° = ΔfH°(CO2) − 2·ΔfH°(N2O)  ⇒  ΔfH°(N2O) = (ΔfH°(CO2) − ΔrH°)/2
    const dHf_N2O = (-393.5 - (-556.5)) / 2;
    console.log(`PROBE Фото-24: ΔfH°(N2O) = (−393.5 + 556.5)/2 = ${dHf_N2O.toFixed(1)} кДж/моль (ТЗ +81.5)`);
    expect(dHf_N2O).toBeCloseTo(81.5, 3);
  });
});
