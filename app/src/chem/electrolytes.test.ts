/** Тесты электролитов (Темы 8–9). */

import { describe, it, expect } from 'vitest';
import {
  activityCoefficient,
  ionicStrength,
  alphaOstwald,
  alphaQuadratic,
  weakElectrolyteAlpha,
  solubilityFromKs,
  metalHydroxideConcentration,
  saltHydrolysisPH,
  bufferPH,
  bufferCapacity,
  bufferAfterStrongAcid,
  volumeForBufferShift,
  molesFromMass,
} from './electrolytes.js';
import { KS_TABLE } from './referenceData.js';

describe('electrolytes: ионная сила и активности', () => {
  it('I = 0.5·Σ C·z²; плазма крови даёт 0.1535 ≈ 0.154', () => {
    const I = ionicStrength([
      { C: 0.142, z: 1 }, { C: 0.004, z: 1 }, { C: 0.0025, z: 2 }, { C: 0.001, z: 2 },
      { C: 0.104, z: -1 }, { C: 0.024, z: -1 }, { C: 0.001, z: -2 }, { C: 0.0005, z: -2 },
      { C: 0.005, z: -1 }, { C: 0.008, z: -1 },
    ]);
    console.log(`PROBE I(плазма) = ${I.toFixed(4)} M`);
    expect(I).toBeCloseTo(0.154, 2);
  });

  it('DH1 при I > 0.01 выдаёт предупреждение (плазма, z = 2)', () => {
    const dh = activityCoefficient(0.154, 2, 'debye_huckel');
    const davies = activityCoefficient(0.154, 2, 'davies');
    console.log(`PROBE DH1(0.154, z=2): f = ${dh.f.toFixed(4)}, warning = ${dh.warning ? 'есть' : 'нет'}; Дэвис: f = ${davies.f.toFixed(4)}`);
    expect(dh.warning).not.toBeNull();
    expect(davies.warning).toBeNull();
    // DH1 при z = 2 и I = 0.154 даёт заниженный коэффициент относительно Дэвиса
    expect(dh.f).toBeLessThan(davies.f);
  });

  it('таблица Килланда: точные значения на узлах и интерполяция между ними', () => {
    expect(activityCoefficient(0.1, 1, 'kielland_table').f).toBeCloseTo(0.78, 12);
    expect(activityCoefficient(0.1, 2, 'kielland_table').f).toBeCloseTo(0.405, 12);
    expect(activityCoefficient(0.1, 3, 'kielland_table').f).toBeCloseTo(0.18, 12);
    const mid = activityCoefficient(0.03, 1, 'kielland_table').f;
    console.log(`PROBE Килланд интерполяция I=0.03, z=1: f = ${mid.toFixed(4)} (между 0.902 и 0.81)`);
    expect(mid).toBeGreaterThan(0.81);
    expect(mid).toBeLessThan(0.902);
  });
});

describe('electrolytes: трёхзонный контракт слабых электролитов', () => {
  it('зона < 5 %: уксусная кислота 0.1 M (α ≈ 1.3 %)', () => {
    const r = weakElectrolyteAlpha(0.1, 1.75e-5);
    console.log(`PROBE уксусная 0.1 M: α = ${(r.alpha * 100).toFixed(2)} %, зона = ${r.zone}, pH = ${r.pH.toFixed(3)}`);
    expect(r.zone).toBe('dilute_limit');
    expect(r.alpha * 100).toBeLessThan(5);
  });

  it('Фото-Задача 19: бензойная кислота (Ka = 6.3e-5) 0.01 M → pH 3.10 (прибл.) / 3.12 (точно), α в зоне 5–15 %', () => {
    const Ka = 6.3e-5;
    const r = weakElectrolyteAlpha(0.01, Ka);
    const pH_approx = -Math.log10(alphaOstwald(Ka, 0.01) * 0.01);
    const pH_exact = -Math.log10(alphaQuadratic(Ka, 0.01) * 0.01);
    console.log(`PROBE Фото-19: α_прибл = ${(r.pair![0] * 100).toFixed(2)} % → pH = ${pH_approx.toFixed(2)}; α_точн = ${(r.pair![1] * 100).toFixed(2)} % → pH = ${pH_exact.toFixed(2)} (ТЗ: 3.10 / 3.12), зона = ${r.zone}`);
    expect(r.zone).toBe('mid_5_15');
    expect(pH_approx).toBeCloseTo(3.1, 2);
    expect(pH_exact).toBeCloseTo(3.12, 2);
    expect(r.pair![0]).toBeGreaterThanOrEqual(0.05);
    expect(r.pair![0]).toBeLessThanOrEqual(0.15);
    expect(r.pair![1]).toBeGreaterThanOrEqual(0.05);
    expect(r.pair![1]).toBeLessThanOrEqual(0.15);
  });

  it('зона > 15 % или C ≤ 1e-6 уходит в протолитический решатель', () => {
    const veryDilute = weakElectrolyteAlpha(1e-6, 1.75e-5);
    console.log(`PROBE C = 1e-6: зона = ${veryDilute.zone}, α = ${(veryDilute.alpha * 100).toFixed(1)} %, pH = ${veryDilute.pH.toFixed(3)}`);
    expect(veryDilute.zone).toBe('protolytic');
    // реальный случай зоны > 15 %: Ka = 1e-3 при C = 0.01 → α ≈ 27 %
    const strongish = weakElectrolyteAlpha(0.01, 1e-3);
    console.log(`PROBE Ka = 1e-3, C = 0.01: α = ${(strongish.alpha * 100).toFixed(1)} %, зона = ${strongish.zone}`);
    expect(strongish.zone).toBe('protolytic');
  });
});

describe('electrolytes: растворимость (log-space бисекция)', () => {
  it('Fe(OH)3, Ks = 6.3e-38 и 2.5e-39 в 0.01 M NaOH → 6.3e-32 / 2.5e-33 M (невязка < 1e-12)', () => {
    const a = metalHydroxideConcentration(6.3e-38, 3, 0.01);
    const b = metalHydroxideConcentration(2.5e-39, 3, 0.01);
    console.log(`PROBE Fe(OH)3: [Fe3+] = ${a.M.toExponential(3)} M (ТЗ 6.3e-32), невязка = ${a.residual.toExponential(2)}; вариант 2.5e-39 → ${b.M.toExponential(3)} M (ТЗ 2.5e-33), невязка = ${b.residual.toExponential(2)}`);
    expect(a.M).toBeCloseTo(6.3e-32, 33);
    expect(b.M).toBeCloseTo(2.5e-33, 34);
    expect(a.residual).toBeLessThan(1e-12);
    expect(b.residual).toBeLessThan(1e-12);
  });

  it('Пример 11 (стр. 166): PbCl2 (Ks = 1.6e-5) → концентрация ионов Pb²⁺ = S·207.2 ≈ 3.29 г/л', () => {
    const spec = KS_TABLE.find((k) => k.id === 'PbCl2')!;
    const r = solubilityFromKs(spec.Ks, spec.cation.count, spec.anion.count);
    // Ключевой момент ТЗ 2.1 #2.5: считаем массу ИОНОВ Pb²⁺ (M = 207.2), а не соли PbCl2 (278.1).
    const M_Pb = 207.2;
    const gPerL = r.S * M_Pb;
    console.log(`PROBE Пример 11: S = ${r.S.toExponential(4)} моль/л → [Pb²⁺] = ${gPerL.toFixed(2)} г/л (ТЗ 3.29), невязка = ${r.residual.toExponential(2)}`);
    expect(gPerL).toBeCloseTo(3.29, 1);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('одноимённый ион понижает растворимость (Cl⁻ 0.1 M)', () => {
    const pure = solubilityFromKs(1.7e-5, 1, 2);
    const common = solubilityFromKs(1.7e-5, 1, 2, 0, 0.1);
    console.log(`PROBE общий ион: S(чистая) = ${pure.S.toExponential(3)}, S(в 0.1 M Cl⁻) = ${common.S.toExponential(3)} моль/л`);
    expect(common.S).toBeLessThan(pure.S);
    expect(common.residual).toBeLessThan(1e-12);
  });

  it('log-space бисекция устойчива для очень малых Ks (1e-50)', () => {
    const r = solubilityFromKs(1e-50, 1, 1);
    console.log(`PROBE Ks = 1e-50: S = ${r.S.toExponential(4)} моль/л, невязка = ${r.residual.toExponential(2)}`);
    expect(r.S).toBeGreaterThan(0);
    expect(r.residual).toBeLessThan(1e-12);
  });
});

describe('electrolytes: гидролиз и буферы', () => {
  it('Фото-Задача 15: 8.2 г CH3COONa → 0.09996 моль ≈ 0.1 моль; pH гидролиза 0.1 M ≈ 8.88', () => {
    const n = molesFromMass(8.2, 82.03);
    const pH = saltHydrolysisPH(0.1, 1.75e-5, 14);
    console.log(`PROBE Фото-15: n(CH3COONa) = ${n.toFixed(5)} моль ≈ 0.1; pH(0.1 M) = ${pH.toFixed(3)} (справочно 8.88)`);
    expect(n).toBeCloseTo(0.1, 2);
    expect(pH).toBeCloseTo(8.88, 1);
  });

  it('буфер: pH = pKa при равных концентрациях, ёмкость максимальна', () => {
    const pH = bufferPH(4.76, 0.1, 0.1);
    const betaEqual = bufferCapacity(4.76, 0.1, 0.1);
    const betaLopsided = bufferCapacity(4.76, 0.19, 0.01);
    console.log(`PROBE буфер: pH = ${pH.toFixed(3)} при C_кисл = C_осн; β(1:1) = ${betaEqual.toFixed(4)}, β(19:1) = ${betaLopsided.toFixed(4)}`);
    expect(pH).toBeCloseTo(4.76, 6);
    expect(betaEqual).toBeGreaterThan(betaLopsided);
  });

  it('исчерпание буфера при добавке сильной кислоты сверх C_осн', () => {
    const ok = bufferAfterStrongAcid(4.76, 0.1, 0.1, 0.05);
    const exhausted = bufferAfterStrongAcid(4.76, 0.1, 0.1, 0.15);
    console.log(`PROBE буфер + 0.05 M HCl: pH = ${ok.pH.toFixed(3)}, исчерпан = ${ok.exhausted}; + 0.15 M HCl: pH = ${exhausted.pH.toFixed(3)}, исчерпан = ${exhausted.exhausted}`);
    expect(ok.exhausted).toBe(false);
    // добавка 0.05 M сильной кислоты: C_осн 0.1 → 0.05, C_кисл 0.1 → 0.15 ⇒ pH = 4.76 + lg(1/3) = 4.283
    expect(ok.pH).toBeCloseTo(4.76 + Math.log10(0.05 / 0.15), 6);
    expect(exhausted.exhausted).toBe(true);
    expect(exhausted.pH).toBeLessThan(3.5);
  });

  it('Пример 13 Т9 (7.5 мл) — входные данные в ТЗ не приведены; проверяется буферная машинерия на независимом кейсе', () => {
    // Независимая проверка: к 100 мл 0.1 M уксусной кислоты добавлено 25 мл 0.1 M NaOH
    const C_acid = (0.1 * 0.1 - 0.1 * 0.025) / 0.125;
    const C_base = (0.1 * 0.025) / 0.125;
    const pH = bufferPH(4.76, C_acid, C_base);
    console.log(`PROBE Пример 13 (модель): после 25 мл NaOH pH = ${pH.toFixed(3)} = pKa + lg(0.02/0.06) = 4.76 − 0.477; эталон ТЗ 7.5 мл без условий не проверяем`);
    // 25 % нейтрализации ⇒ буфер на кислой стороне: pH = pKa − 0.48 (прежний порог «>4.7» был химически неверен)
    expect(pH).toBeCloseTo(4.283, 2);
    expect(pH).toBeLessThan(4.76); // добавлено меньше эквивалента ⇒ pH ниже pKa
    expect(pH).toBeGreaterThan(4.76 - 1); // и выше pKa − 1 (буферный коридор)
  });

  it('Пример 13 Т9: объём 0.4 M NaOH для сдвига pH на 0.5 при B=0.04, V=0.15 л → 7.5 мл', () => {
    const V = volumeForBufferShift(0.04, 0.15, 0.5, 0.4);
    console.log(`PROBE Пример 13 Т9: V = ${(V * 1000).toFixed(2)} мл (ТЗ 7.5 мл)`);
    expect(V * 1000).toBeCloseTo(7.5, 6);
  });

  it('исчерпание буфера: 0.1 M ацетат + 0.15 M HCl → pH ≈ 1.30 (избыток сильной кислоты)', () => {
    const r = bufferAfterStrongAcid(4.76, 0.1, 0.1, 0.15);
    console.log(`PROBE исчерпание: pH = ${r.pH.toFixed(3)} (ТЗ ≈1.30), исчерпан = ${r.exhausted}`);
    expect(r.exhausted).toBe(true);
    expect(r.pH).toBeCloseTo(1.30, 1);
  });
});
