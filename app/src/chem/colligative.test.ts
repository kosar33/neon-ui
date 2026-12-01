/** Тесты коллигативных свойств (Тема 7). Golden ТЗ — как заданы; где ТЗ не даёт входных данных,
 *  это явно помечено и тест проверяет физику/формулу на документированных допущениях. */

import { describe, it, expect } from 'vitest';
import {
  henryConcentration,
  henryPartialPressure,
  henryDaltonPartialPressure,
  ostwaldAbsorption,
  bunsenAbsorption,
  sechenovSolubility,
  sechenovK,
  raoultPressure,
  molarMassFromCryoscopy,
  molarMassFromOsmotic,
  raoultLowering,
  vantHoffI,
  freezingPoint,
  boilingPoint,
  osmoticPressure_kPa,
  osmoticPressure_atm,
  osmolarity_mOsm_per_L,
  mmHgToKPa,
  kPaToMmHg,
  classifyTonicityByOsmolarity,
  classifyTonicityByPressure_kPa,
  classifyTonicityByPressure_atm,
  tonicityReport,
} from './colligative.js';

describe('colligative: Генри и Генри–Дальтон', () => {
  it('C = kH·p и обратный ход согласованы', () => {
    const C = henryConcentration(3.4e-4, 0.21);
    console.log(`PROBE Генри: C = ${C.toExponential(3)} моль/л при p = 0.21 атм`);
    expect(C).toBeCloseTo(7.14e-5, 8);
    expect(henryPartialPressure(3.4e-4, C)).toBeCloseTo(0.21, 12);
  });

  it('Генри–Дальтон: p_i = x_i·P', () => {
    expect(henryDaltonPartialPressure(0.21, 1)).toBeCloseTo(0.21, 12);
  });
});

describe('colligative: Бунзен и Оствальд', () => {
  it('коэффициент Оствальда зависит от пресета (pimu: 273, iupac: 273.15)', () => {
    const pimu = ostwaldAbsorption(1, 1, 20, 'pimu');
    const iupac = ostwaldAbsorption(1, 1, 20, 'iupac');
    console.log(`PROBE Оствальд при 20 °C: pimu(273) = ${pimu.toFixed(8)}, iupac(273.15) = ${iupac.toFixed(8)}, разница = ${Math.abs(pimu - iupac).toExponential(2)}`);
    // ТЗ 2.1 #3.1: λ = α·(1 + tC/zeroC_K), α = V_gas_0/V_liquid = 1
    expect(pimu).toBeCloseTo(1 * (1 + 20 / 273), 12);
    expect(iupac).toBeCloseTo(1 * (1 + 20 / 273.15), 12);
    expect(pimu).not.toBe(iupac);
  });

  it('Бунзен: объём газа на единицу объёма жидкости', () => {
    expect(bunsenAbsorption(0.03, 1)).toBeCloseTo(0.03, 12);
  });
});

describe('colligative: Сеченов', () => {
  it('log10-база (по умолчанию) и ln-база дают разные значения, обратный ход k согласован', () => {
    const S = sechenovSolubility(1, 0.1, 2);
    const Sln = sechenovSolubility(1, 0.1, 2, 'ln');
    console.log(`PROBE Сеченов: S(log10) = ${S.toFixed(6)}, S(ln) = ${Sln.toFixed(6)}`);
    expect(S).toBeCloseTo(1 / Math.pow(10, 0.2), 12);
    expect(Sln).toBeCloseTo(Math.exp(-0.2), 12);
    expect(sechenovK(1, S, 2)).toBeCloseTo(0.1, 12);
    expect(sechenovK(1, Sln, 2, 'ln')).toBeCloseTo(0.1, 12);
  });
});

describe('colligative: Рауль и изотонический коэффициент', () => {
  it('Пример 1 Темы 7 (стр. 143–144): 5.67 г глюкозы (M=180) в 25.2 г воды (M=18), P0=23.8 мм рт. ст. → P ≈ 23.28 (23.3)', () => {
    const n_solute = 5.67 / 180;
    const n_water = 25.2 / 18;
    const x_water = n_water / (n_water + n_solute);
    const P = raoultPressure(23.8, x_water);
    console.log(`PROBE Пример 1 Т7: x(воды) = ${x_water.toFixed(5)}, P = ${P.toFixed(3)} мм рт. ст. (ТЗ 23.3)`);
    expect(P).toBeCloseTo(23.28, 1);
    expect(P).toBeCloseTo(23.3, 1);
  });

  it('p = p₀·x и Δp = p₀·x_растворённого', () => {
    const p = raoultPressure(23.8, 0.98);
    console.log(`PROBE Рауль: p = ${p.toFixed(3)} мм рт. ст. при p₀ = 23.8, x = 0.98; Δp = ${raoultLowering(23.8, 0.02).toFixed(3)}`);
    expect(p).toBeCloseTo(23.324, 6);
    expect(raoultLowering(23.8, 0.02)).toBeCloseTo(0.476, 6);
  });

  it('i = 1 + α·(n − 1): NaCl (n=2, α=1) → 2; слабый электролит α=0.82, n=2 → 1.82', () => {
    console.log(`PROBE Вант-Гофф: i(NaCl, α=1) = ${vantHoffI(2, 1)}, i(n=2, α=0.82) = ${vantHoffI(2, 0.82).toFixed(3)}`);
    expect(vantHoffI(2, 1)).toBe(2);
    expect(vantHoffI(2, 0.82)).toBeCloseTo(1.82, 12);
    expect(vantHoffI(1, 0.5)).toBe(1);
  });
});

describe('colligative: криоскопия и эбулиоскопия', () => {
  it('Фото-Задача 16: 0.5 моль/кг неэлектролита → −0.93 °C', () => {
    const r = freezingPoint(0, 1.86, 0.5, 1);
    console.log(`PROBE Задача 16: T_зам = ${r.T_C.toFixed(3)} °C (ΔT = ${r.deltaT.toFixed(3)}; ТЗ: −0.93)`);
    expect(r.T_C).toBeCloseTo(-0.93, 2);
  });

  it('Фото-Задача 18: 0.3 моль/кг NaCl (i = 2) → 100.312 °C', () => {
    const r = boilingPoint(100, 0.52, 0.3, 2);
    console.log(`PROBE Задача 18: T_кип = ${r.T_C.toFixed(3)} °C (ΔT = ${r.deltaT.toFixed(3)}; ТЗ: 100.312)`);
    expect(r.T_C).toBeCloseTo(100.312, 3);
  });

  it('Фото-Задача 21: 0.26 моль/кг NaCl (i = 2) → −0.967 °C', () => {
    const r = freezingPoint(0, 1.86, 0.26, 2);
    console.log(`PROBE Задача 21: T_зам = ${r.T_C.toFixed(4)} °C (ТЗ: −0.967; ΔT = ${r.deltaT.toFixed(4)})`);
    expect(r.T_C).toBeCloseTo(-0.967, 3);
  });
});

describe('colligative: осмос и тоничность', () => {
  it('Пример 1: 23.3 мм рт. ст. = 3.106 кПа (перевод; исходные данные примера в ТЗ не приведены)', () => {
    const kPa = mmHgToKPa(23.3);
    console.log(`PROBE Пример 1: 23.3 мм рт. ст. = ${kPa.toFixed(3)} кПа = ${kPaToMmHg(kPa).toFixed(2)} мм рт. ст. (обратный перевод)`);
    expect(kPa).toBeCloseTo(3.106, 3);
    expect(kPaToMmHg(kPa)).toBeCloseTo(23.3, 6);
  });

  it('Пример 9: 350 мОсмоль/л → hypertonic_plasmolysis; 290 → isotonic; 270 → hypotonic_hemolysis', () => {
    console.log(`PROBE Пример 9: 350 → ${classifyTonicityByOsmolarity(350)}; 290 → ${classifyTonicityByOsmolarity(290)}; 270 → ${classifyTonicityByOsmolarity(270)}`);
    expect(classifyTonicityByOsmolarity(350)).toBe('hypertonic_plasmolysis');
    expect(classifyTonicityByOsmolarity(290)).toBe('isotonic');
    expect(classifyTonicityByOsmolarity(270)).toBe('hypotonic_hemolysis');
    expect(classifyTonicityByOsmolarity(285)).toBe('isotonic');
    expect(classifyTonicityByOsmolarity(295)).toBe('isotonic');
  });

  it('классификаторы по давлению (кПа и атм) работают независимо и по своим диапазонам', () => {
    console.log(`PROBE давление: 760 кПа → ${classifyTonicityByPressure_kPa(760)}; 7.5 атм → ${classifyTonicityByPressure_atm(7.5)}; 800 кПа → ${classifyTonicityByPressure_kPa(800)}; 7.0 атм → ${classifyTonicityByPressure_atm(7.0)}`);
    expect(classifyTonicityByPressure_kPa(760)).toBe('isotonic');
    expect(classifyTonicityByPressure_atm(7.5)).toBe('isotonic');
    expect(classifyTonicityByPressure_kPa(800)).toBe('hypertonic_plasmolysis');
    expect(classifyTonicityByPressure_atm(7.0)).toBe('hypotonic_hemolysis');
    // 740 кПа ≈ 7.30 атм — это НЕ 7.4 атм, диапазоны независимы (как задано в ТЗ)
    expect(mmHgToKPa(0)).toBe(0);
  });

  it('осмолярность из концентраций частиц и осмотическое давление при 37 °C', () => {
    const osm = osmolarity_mOsm_per_L([0.14, 0.005, 0.0025, 0.103, 0.024]);
    const pi = osmoticPressure_kPa(osm / 1000, 310.15, 1, 'pimu');
    console.log(`PROBE осмолярность плазмы = ${osm.toFixed(1)} мОсмоль/л, π = ${pi.toFixed(1)} кПа (${osmoticPressure_atm(osm / 1000, 310.15, 1, 'pimu').toFixed(2)} атм)`);
    expect(osm).toBeCloseTo(274.5, 1);
    expect(pi).toBeGreaterThan(600);
    const rep = tonicityReport(300);
    expect(rep.osmolarity).toBe('hypertonic_plasmolysis');
    expect(rep.pressure_kPa).toBe('isotonic');
  });
});

describe('colligative: обратные хелперы (молярная масса)', () => {
  it('Фото-Задача №3: 1 г в 5 г камфоры (K=40), t_пл 179 °C → 99 °C (ΔT=80) → 100 г/моль', () => {
    const M = molarMassFromCryoscopy(40, 1, 0.005, 80);
    console.log(`PROBE Фото-3: M = ${M.toFixed(2)} г/моль (ТЗ 100)`);
    expect(M).toBeCloseTo(100, 6);
  });

  it('Пример 5 Т7: 0.337 г тироксина в 0.01 кг бензола, K=5.07, ΔT=0.25 → 683.4 г/моль', () => {
    const M = molarMassFromCryoscopy(5.07, 0.337, 0.01, 0.25);
    console.log(`PROBE Пример 5 Т7: M = ${M.toFixed(2)} г/моль (ТЗ 683.4)`);
    expect(M).toBeCloseTo(683.4, 1);
  });

  it('Задача 4 Т7: 20 г гемоглобина в 0.25 л, 2.74 кПа, 280 K → ≈ 67 970 г/моль', () => {
    const M = molarMassFromOsmotic(20, 0.25, 2.74, 280, 'kPa');
    console.log(`PROBE Задача 4 Т7: M = ${M.toFixed(0)} г/моль (ТЗ ≈67 970)`);
    expect(M).toBeCloseTo(67970, -2);
  });

  it('guard: нулевые/отрицательные входы бросают исключение', () => {
    expect(() => molarMassFromCryoscopy(40, 1, 0.005, 0)).toThrow();
    expect(() => molarMassFromOsmotic(20, 0.25, 0, 280)).toThrow();
  });
});
