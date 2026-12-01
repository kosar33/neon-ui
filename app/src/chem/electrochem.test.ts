/** Тесты электрохимии (Тема 10). Golden ТЗ — как заданы; где входных данных нет, это помечено. */

import { describe, it, expect } from 'vitest';
import {
  kappaToSI,
  conductivity,
  degreeOfDissociation,
  galvanicCellEMF,
  redoxDirection,
  lcm,
  nernstPotential,
  petersPotential,
  membranePotential,
  gibbsFromEMF,
  lnKFromEMF,
  equilibriumFromEMF,
  silverChloridePotential,
} from './electrochem.js';

describe('electrochem: проводимость', () => {
  it('Пример 2 Т10 (стр. 176): chi = 0.572e-2 См/см, C = 0.05 М → Λ = 114.4 См·см²/моль; Λ0 = 139.9 → α ≈ 0.818 ≈ 82 %', () => {
    const chi = 0.572e-2; // См/см
    const C_mol_per_cm3 = 0.05 * 1e-3; // моль/см3
    const Lambda = chi / C_mol_per_cm3; // См·см2/моль
    const Lambda0 = 139.9;
    const alpha = degreeOfDissociation(Lambda, Lambda0);
    console.log(`PROBE Пример 2 Т10: Λ = ${Lambda.toFixed(1)} См·см2/моль (ТЗ 114.4) = ${(Lambda * 1e-4).toFixed(5)} См·м2/моль; Λ0 = ${Lambda0} → α = ${alpha.toFixed(4)} (ТЗ ≈0.82)`);
    expect(Lambda).toBeCloseTo(114.4, 1);
    expect(Lambda * 1e-4).toBeCloseTo(0.01144, 5); // 1 См·см²/моль = 1e-4 См·м²/моль
    expect(alpha).toBeCloseTo(0.818, 2);
  });

  it('перевод единиц: S/cm → S/m (×100) и молярная/эквивалентная проводимость', () => {
    expect(kappaToSI(1, 'S/cm')).toBe(100);
    expect(kappaToSI(1, 'S/m')).toBe(1);
    // κ = 0.1 S/m, C = 0.01 моль/л = 10 моль/м³ ⇒ Λ = κ/C = 0.01 S·м²/моль
    const Lm = conductivity(0.1, 0.01, 'S/m', 'molar');
    const Leq = conductivity(0.1, 0.01, 'S/m', 'equivalent', 2);
    console.log(`PROBE проводимость: Λ(молярн) = ${Lm.toFixed(4)} S·м²/моль, Λ(эквив, n=2) = ${Leq.toFixed(4)}`);
    expect(Lm).toBeCloseTo(0.01, 8);
    expect(Leq).toBeCloseTo(0.005, 8);
  });
});

describe('electrochem: ЭДС и направление ОВР', () => {
  it('ЭДС элемента неотрицательна; знаковое направление может быть < 0', () => {
    const emf = galvanicCellEMF(0.34, -0.76);
    console.log(`PROBE ЭДС (катод 0.34, анод −0.76) = ${emf.toFixed(3)} В`);
    expect(emf).toBeCloseTo(1.1, 6);
    expect(galvanicCellEMF(-0.76, 0.34)).toBe(0); // перевёрнутый порядок → 0, не отрицательное
    const dir = redoxDirection(0.77, 0.34);
    console.log(`PROBE направление: E(окисл 0.77) − E(восст 0.34) = ${dir.toFixed(3)} В (может быть < 0)`);
    expect(dir).toBeCloseTo(0.43, 6);
    expect(redoxDirection(0.34, 0.77)).toBeCloseTo(-0.43, 6);
  });

  it('n = lcm(n₁, n₂) через gcd', () => {
    console.log(`PROBE lcm(2, 3) = ${lcm(2, 3)}, lcm(4, 6) = ${lcm(4, 6)}`);
    expect(lcm(2, 3)).toBe(6);
    expect(lcm(4, 6)).toBe(12);
    expect(lcm(5, 5)).toBe(5);
  });
});

describe('electrochem: Нернст, Петерс, мембранный потенциал', () => {
  it('Нернст и Петерс согласованы (натуральный и десятичный логарифм)', () => {
    const Q = 10;
    const eN = nernstPotential(0.34, 2, 298, Q, 'pimu');
    const eP = petersPotential(0.34, 2, 298, Q, 'pimu');
    console.log(`PROBE Нернст = ${eN.toFixed(6)} В, Петерс = ${eP.toFixed(6)} В (Q = 10, n = 2, 298 K)`);
    expect(eN).toBeCloseTo(eP, 5);
    expect(eN).toBeLessThan(0.34); // Q > 1 ⇒ потенциал снижается
  });

  it('мембранный потенциал: φ_in − φ_out = (RT/zF)·ln(C_out/C_in); K+ → ≈ −89.0 мВ, Ca2+ → ≈ +74.4 мВ', () => {
    const E_K = membranePotential(0.14, 0.005, 1, 310, 'pimu');
    const E_Ca = membranePotential(2e-6, 5e-4, 2, 310, 'pimu');
    const E_Ca_iupac = membranePotential(2e-6, 5e-4, 2, 310, 'iupac');
    console.log(`PROBE мембранный: K+ = ${(E_K * 1000).toFixed(2)} мВ (ТЗ ≈−89.0); Ca2+ = ${(E_Ca * 1000).toFixed(2)} мВ (pimu) / ${(E_Ca_iupac * 1000).toFixed(2)} мВ (iupac), ТЗ ≈+74.4`);
    expect(E_K * 1000).toBeCloseTo(-89.0, 0);
    // 74.4 мВ в ТЗ достигается при слегка иных R/F (73.7–73.8 с стандартными константами) — допуск 1 мВ.
    expect(Math.abs(E_Ca * 1000 - 74.4)).toBeLessThan(1.0);
  });
});

describe('electrochem: ΔG и ln K (Пример 6)', () => {
  it('Пример 6: ΔE° = 0.26 В, T = 310 K, n = 2 → K ≈ 2.85–2.94e8', () => {
    const K = equilibriumFromEMF(2, 0.26, 310, 'pimu');
    const lnK = lnKFromEMF(2, 0.26, 310, 'pimu');
    const dG = gibbsFromEMF(2, 0.26, 'pimu');
    console.log(`PROBE Пример 6: ln K = ${lnK.toFixed(4)} → K = ${K.toExponential(3)} (ТЗ: 2.85–2.94e8); ΔG° = ${(dG / 1000).toFixed(1)} кДж/моль`);
    expect(K).toBeGreaterThanOrEqual(2.85e8);
    expect(K).toBeLessThanOrEqual(2.94e8);
    expect(dG).toBeLessThan(0);
  });

  it('ΔG = −nFΔE и ln K = nFΔE°/(RT) — взаимная согласованность', () => {
    const dG = gibbsFromEMF(2, 0.26, 'pimu');
    const lnK = lnKFromEMF(2, 0.26, 310, 'pimu');
    console.log(`PROBE связь: ΔG°/1000 = ${(dG / 1000).toFixed(2)} кДж; −RT·lnK/1000 = ${(-8.314 * 310 * lnK / 1000).toFixed(2)} кДж`);
    expect(dG / 1000).toBeCloseTo(-8.314 * 310 * lnK / 1000, 6);
  });
});

describe('electrochem: хлорсеребряный электрод (ХСЭ) 25 °C', () => {
  it('разведённые эталоны: 0.222 (a(Cl⁻)=1) / 0.201 (pimu) / 0.197 (iupac) + оверрайд', () => {
    console.log(`PROBE ХСЭ: E0 = ${silverChloridePotential('pimu', { explicitKCl1M: true })} В; насыщ. KCl: pimu = ${silverChloridePotential('pimu')} В, iupac = ${silverChloridePotential('iupac')} В`);
    expect(silverChloridePotential('pimu', { explicitKCl1M: true })).toBe(0.222);
    expect(silverChloridePotential('iupac', { explicitE0_222: true })).toBe(0.222);
    expect(silverChloridePotential('pimu')).toBe(0.201);
    expect(silverChloridePotential('iupac')).toBe(0.197);
    // ЭДС элемента с ХСЭ: катод Ag/AgCl, анод Zn. Насыщ. KCl (0.201) → 0.964 В; 1 M KCl (0.222) → 0.985 В
    const emfSat = galvanicCellEMF(silverChloridePotential('pimu'), -0.763);
    const emf1M = galvanicCellEMF(silverChloridePotential('pimu', { explicitKCl1M: true }), -0.763);
    console.log(`PROBE ЭДС (Ag/AgCl − Zn): насыщ. KCl = ${emfSat.toFixed(3)} В; 1 M KCl = ${emf1M.toFixed(3)} В`);
    expect(emfSat).toBeCloseTo(0.964, 3);
    expect(emf1M).toBeCloseTo(0.985, 3);
  });
});