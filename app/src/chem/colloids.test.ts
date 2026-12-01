/** Тесты коллоидной химии (№22–26). Golden ТЗ — как заданы; где входных данных нет, это помечено. */

import { describe, it, expect } from 'vitest';
import {
  EPSILON_0,
  dispersity,
  specificSurfaceVolume,
  specificSurface,
  stokesRadius,
  stokesVelocity,
  langmuir,
  langmuirK,
  traubeSurfaceTension,
  layerThickness,
  schulzeHardyCoagulation,
  coagulatingPower,
  schulzeHardyRatio,
  electrophoreticMobility,
  zetaFromMobility,
  micelleSpec,
} from './colloids.js';

describe('colloids: константы и дисперсность', () => {
  it('ε₀ = 8.8541878e-12 Ф/м; удельная поверхность S = 3/(ρ·r)', () => {
    console.log(`PROBE ε₀ = ${EPSILON_0} Ф/м; D(d=10 м) = ${dispersity(10)} м⁻¹; S/V = ${specificSurfaceVolume(10)} м⁻¹`);
    expect(EPSILON_0).toBeCloseTo(8.8541878e-12, 20);
    const S = specificSurface(1e-6, 1000); // 3/(1000·1e-6) = 3000 м²/кг
    console.log(`PROBE S_уд (r = 1 мкм, ρ = 1000 кг/м³) = ${S.toFixed(0)} м²/кг`);
    expect(S).toBeCloseTo(3000, 0);
  });
});

describe('colloids: Стокс', () => {
  it('радиус и скорость оседания — взаимно обратны', () => {
    const r = stokesRadius(1e-6, 1e-3, 2000, 1000);
    const v = stokesVelocity(r, 1e-3, 2000, 1000);
    console.log(`PROBE Стокс: v = 1e-6 м/с → r = ${(r * 1e6).toFixed(3)} мкм → обратный v = ${v.toExponential(3)} м/с`);
    expect(r).toBeGreaterThan(0);
    expect(v).toBeCloseTo(1e-6, 12); // round-trip обязан сходиться
  });
});

describe('colloids: Ленгмюр и Траубе', () => {
  it('изотерма Ленгмюра и обратный ход K', () => {
    const G = langmuir(0.01, 100, 1e-6);
    const K = langmuirK(G, 1e-6, 0.01);
    console.log(`PROBE Ленгмюр: Γ(C=0.01) = ${G.toExponential(4)} моль/м², обратный K = ${K.toFixed(3)}`);
    expect(K).toBeCloseTo(100, 6);
    expect(G).toBeLessThan(1e-6);
  });

  it('Траубе–Шишковский: σ убывает с ростом C', () => {
    const s0 = traubeSurfaceTension(0, 0.02, 50, 0.072);
    const s1 = traubeSurfaceTension(0.01, 0.02, 50, 0.072);
    console.log(`PROBE Траубе: σ(0) = ${s0.toFixed(5)} Н/м → σ(0.01 M) = ${s1.toFixed(5)} Н/м`);
    expect(s0).toBeCloseTo(0.072, 6);
    expect(s1).toBeLessThan(s0);
  });

  it('стеариновая кислота (реальные входы): Γ∞ = 5e-6 моль/м², M = 0.284 кг/моль, ρ = 940 кг/м³ → δ ≈ 1.51 нм', () => {
    const delta = layerThickness(5e-6, 0.284, 940);
    console.log(`PROBE стеариновая: δ = ${(delta * 1e9).toFixed(3)} нм (ТЗ: ≈1.51 нм)`);
    expect(delta * 1e9).toBeCloseTo(1.51, 2);
  });
});

describe('colloids: коагуляция (Шульце–Гарди)', () => {
  it('C_к ∝ z^−6 ⇒ 1 : 1/64 : 1/729; P ∝ z^6 ⇒ 1 : 64 : 729', () => {
    const c1 = schulzeHardyCoagulation(1);
    const c2 = schulzeHardyCoagulation(2);
    const c3 = schulzeHardyCoagulation(3);
    console.log(`PROBE Шульце–Гарди C_к: z=1 → ${c1.toExponential(2)}, z=2 → ${c2.toExponential(2)}, z=3 → ${c3.toExponential(2)}; P: ${coagulatingPower(1)} : ${coagulatingPower(2)} : ${coagulatingPower(3)}`);
    expect(c2 / c1).toBeCloseTo(1 / 64, 12);
    expect(c3 / c1).toBeCloseTo(1 / 729, 12);
    expect(coagulatingPower(2) / coagulatingPower(1)).toBe(64);
    expect(coagulatingPower(3) / coagulatingPower(1)).toBe(729);
    expect(schulzeHardyRatio(1, 3)).toBeCloseTo(729, 10);
  });
});

describe('colloids: подвижность и ζ-потенциал', () => {
  it('Смолуховский (f=1) и Хюккель (f=1.5) различаются в 1.5 раза', () => {
    const uS = electrophoreticMobility(0.05, 78.5, 1e-3, 'smoluchowski');
    const uH = electrophoreticMobility(0.05, 78.5, 1e-3, 'huckel');
    console.log(`PROBE подвижность (ζ = 50 мВ, вода): Смолуховский = ${uS.toExponential(4)}, Хюккель = ${uH.toExponential(4)} м²/(В·с)`);
    expect(uS / uH).toBeCloseTo(1.5, 12);
    expect(zetaFromMobility(uS, 78.5, 1e-3, 'smoluchowski')).toBeCloseTo(0.05, 9);
  });

  it('Фото-Задачи 6 и 29 (1.40e-8 и 2.40e-8 м²/(В·с)) — обратный счёт ζ; исходные данные в ТЗ не приведены', () => {
    for (const u of [1.4e-8, 2.4e-8]) {
      const z = zetaFromMobility(u, 78.5, 1e-3, 'smoluchowski');
      console.log(`PROBE Фото-6/29: u = ${u.toExponential(2)} → ζ = ${(z * 1000).toFixed(2)} мВ (обратный счёт Смолуховского)`);
      expect(Number.isFinite(z)).toBe(true);
    }
  });
});

describe('colloids: мицеллы AgI', () => {
  it('избыток KI → отрицательная мицелла; избыток AgNO₃ → положительная', () => {
    const a = micelleSpec('KI', 4, 2); // {[m(AgI)]·4I⁻·2K⁺}^{2−}·2K⁺
    const b = micelleSpec('AgNO3', 4, 1);
    console.log(`PROBE мицелла: KI → ${a.formula} (заряд ${a.charge}); AgNO₃ → ${b.formula} (заряд ${b.charge})`);
    expect(a.charge).toBeLessThan(0);
    expect(b.charge).toBeGreaterThan(0);
  });
});