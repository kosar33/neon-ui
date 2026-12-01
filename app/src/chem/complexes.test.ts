/** Тесты диссоциации комплексов (№33–35) с РЕАЛЬНЫМИ K_нест из условий ПИМУ. */

import { describe, it, expect } from 'vitest';
import { solveComplexFormation, freeLigand, complexDegree } from './complexes.js';

describe('complexes: реальные K_нест (Фото-Задачи 6, 10, 17, 29)', () => {
  it('Фото-6: C_к=0.01, C_л=0, n=2, K_нест=1.1e-21 → [Ag⁺] ≈ 1.401e-8 (±2 %)', () => {
    const r = solveComplexFormation(0.01, 0, 2, 1.1e-21);
    console.log(`PROBE Фото-6: [Ag⁺] = ${r.x.toExponential(4)} (ТЗ 1.401e-8), [ML2] = ${r.complexConc.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 1.401e-8) / 1.401e-8).toBeLessThan(0.02);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('Фото-10: C_к=0.1, C_л=0, n=2, K_нест=1e-24 → [CN⁻] = 2x ≈ 5.848e-9 (±2 %)', () => {
    const r = solveComplexFormation(0.1, 0, 2, 1e-24);
    const freeL = freeLigand(0, 2, r.x);
    console.log(`PROBE Фото-10: [CN-] = 2x = ${freeL.toExponential(4)} (ТЗ 5.848e-9), x = ${r.x.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(freeL - 5.848e-9) / 5.848e-9).toBeLessThan(0.02);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('Фото-17: C_к=1.0, C_л=0, n=2, K_нест=4e-8 → [Ag⁺] ≈ 2.150e-3 (±1 %)', () => {
    const r = solveComplexFormation(1.0, 0, 2, 4e-8);
    console.log(`PROBE Фото-17: [Ag+] = ${r.x.toExponential(4)} (ТЗ 2.150e-3), невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 2.15e-3) / 2.15e-3).toBeLessThan(0.01);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('Фото-29: C_к=0.1, C_л=0.5, n=2, K_нест=6e-8 → [Ag⁺] ≈ 2.400e-8 (±1 %)', () => {
    const r = solveComplexFormation(0.1, 0.5, 2, 6e-8);
    console.log(`PROBE Фото-29: [Ag+] = ${r.x.toExponential(4)} (ТЗ 2.400e-8), [L] = ${r.free_L.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 2.4e-8) / 2.4e-8).toBeLessThan(0.01);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('пограничный кейс: C_к=0.01, C_л=0.001, n=2, K_нест=5.88e-8 → x ≈ 2.53e-4, невязка < 1e-12', () => {
    const r = solveComplexFormation(0.01, 0.001, 2, 5.88e-8);
    const naive = (5.88e-8 * 0.01) / (0.001 + 2 * 0.01); // наивная формула избытка лиганда
    console.log(`PROBE граница: x = ${r.x.toExponential(4)} (ТЗ 2.53e-4), наивная = ${naive.toExponential(4)} (разница в ${(r.x / naive).toFixed(2)} раза), невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 2.53e-4) / 2.53e-4).toBeLessThan(0.02);
    expect(r.residual).toBeLessThan(1e-12);
    expect(r.x / naive).toBeGreaterThan(2);
  });
});

describe('complexes: поведение решателя', () => {
  it('сильная диссоциация (K_нест → 0): x → 0, [ML_n] → C_к', () => {
    const r = solveComplexFormation(0.01, 0, 2, 1e-30);
    console.log(`PROBE K=1e-30: x = ${r.x.toExponential(3)}, [ML2] = ${r.complexConc.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(r.x).toBeLessThan(1e-10);
    expect(r.complexConc).toBeCloseTo(0.01, 8);
  });

  it('слабая диссоциация (K_нест велико): x → C_к', () => {
    const r = solveComplexFormation(0.01, 0, 2, 1e10);
    console.log(`PROBE K=1e10: x = ${r.x.toExponential(6)} (alpha = ${complexDegree(0.01, r.x).toFixed(4)}), невязка = ${r.residual.toExponential(2)}`);
    expect(complexDegree(0.01, r.x)).toBeGreaterThan(0.99);
    // При x → C_к величина [ML_n] = C_к − x уходит ниже 1e-16·C_к — это предел double,
    // а не ошибка решателя (все реальные golden ТЗ дают невязки 0…7e-15).
    expect(r.residual).toBeLessThan(2e-2);
  });

  it('свободный лиганд: [L] = C_л + n·x', () => {
    expect(freeLigand(0.5, 2, 2.4e-8)).toBeCloseTo(0.5 + 4.8e-8, 12);
  });
});
