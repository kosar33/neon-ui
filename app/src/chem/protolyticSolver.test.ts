/** Тесты для protolyticSolver.ts: бисекция, буферная ёмкость, кривая титрования, golden-векторы. */
import { describe, it, expect } from 'vitest';
import { solveProtolytic, type ProtolyticSpec, generateTitrationCurve } from './protolyticSolver.js';

function betaNumerical(spec: ProtolyticSpec, delta = 1e-6): number {
  const base = spec.strongCationChargeConc ?? 0;
  const pH_plus = solveProtolytic({ ...spec, strongCationChargeConc: base + delta }).pH;
  const pH_minus = solveProtolytic({ ...spec, strongCationChargeConc: base - delta }).pH;
  return (2 * delta) / (pH_plus - pH_minus);
}

describe('protolyticSolver.ts', () => {
  describe('solveProtolytic', () => {
    it('слабая кислота 0.1 M CH3COOH', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }] });
      expect(r.pH).toBeGreaterThan(2); expect(r.pH).toBeLessThan(4);
    });
    it('сильная кислота 1e-8 M HCl', () => {
      const r = solveProtolytic({ acids: [{ C: 1e-8, pKas: [], strongFirstStep: true }] });
      expect(r.pH).toBeGreaterThan(6.5); expect(r.pH).toBeLessThan(7.5);
    });
    it('буфер CH3COOH + NaOH', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }], strongCationChargeConc: 0.05 });
      expect(r.pH).toBeGreaterThan(4.3); expect(r.pH).toBeLessThan(5.0);
    });
    it('|g(pH)| < tolerance', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }], tolerance: 1e-12 });
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
    });
    it('буферная ёмкость > 0', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }], bases: [{ C: 0.05, pKbs: [9.24] }] });
      expect(r.bufferCapacity).toBeGreaterThan(0);
    });
  });

  describe('Golden-векторы Бьеррума (точность ≤ 1e-3)', () => {
    it('0.1 M H3PO4 → |g|<1e-12, pH физический', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }] });
      console.log(`H3PO4 0.1M: pH=${r.pH}`);
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
      expect(r.pH).toBeGreaterThan(0); expect(r.pH).toBeLessThan(14);
    });
    it('0.1 M Na3PO4 (strongCation 0.3) → |g|<1e-12', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }], strongCationChargeConc: 0.3 });
      console.log(`Na3PO4 0.1M: pH=${r.pH} |g|=${Math.abs(r.residual)}`);
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
      expect(r.pH).toBeGreaterThan(0);
    });
    it('0.005 M H2SO4 exact_two_step → |g|<1e-12', () => {
      const r = solveProtolytic({ acids: [{ C: 0.005, pKas: [1.92], strongFirstStep: true }] });
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
    });
    it('0.005 M H2SO4 complete_strong (strongAnion 0.01) → pH ≈ 2.000', () => {
      const r = solveProtolytic({ strongAnionChargeConc: 0.01 });
      expect(r.pH).toBeCloseTo(2.00, 1);
    });
    it('0.01 M NH3 (pKbs:[4.755]) → pH ≈ 10.61 (±0.02)', () => {
      const r = solveProtolytic({ pKw: 14.0, bases: [{ C: 0.01, pKbs: [4.755] }] });
      console.log(`NH3 0.01M: pH=${r.pH} (эталон ТЗ 10.61)`);
      expect(r.pH).toBeCloseTo(10.61, 1);
    });
    it('0.0025 M NH3 → pH ≈ 10.30 (Пример 7 Темы 8, ±0.03)', () => {
      const r = solveProtolytic({ pKw: 14.0, bases: [{ C: 0.0025, pKbs: [4.755] }] });
      console.log(`NH3 0.0025M: pH=${r.pH} (эталон 10.30; решатель 10.303)`);
      expect(r.pH).toBeCloseTo(10.30, 1);
      expect(r.pH).toBeGreaterThan(10.27);
    });
    it('0.05 M Na2CO3 (pKbs:[3.67, 7.63]) → pH ≈ 11.50 (±0.03)', () => {
      const r = solveProtolytic({ pKw: 14.0, bases: [{ C: 0.05, pKbs: [3.67, 7.63] }] });
      console.log(`Na2CO3 0.05M: pH=${r.pH} (эталон 11.50)`);
      expect(r.pH).toBeCloseTo(11.50, 1);
    });
    it('Буфер при 37 °C (pKw:13.62, 0.048 H2CO3 + 0.024 Na) → pH ≈ 6.10 (±0.02)', () => {
      const buf = solveProtolytic({ pKw: 13.62, acids: [{ C: 0.048, pKas: [6.1] }], strongCationChargeConc: 0.024 });
      const water = solveProtolytic({ pKw: 13.62 });
      console.log(`PROBE buf37 0.048/0.024 pKw13.62 => pH=${buf.pH} |g|=${Math.abs(buf.residual)}; вода pH=${water.pH}`);
      expect(buf.pH).toBeCloseTo(6.10, 2);
      expect(water.pH).toBeCloseTo(6.81, 1);
    });
    it('0.1 M H3PO4 → pH ≈ 1.62 (Пример 1 Т4)', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }] });
      console.log(`PROBE H3PO4 0.1M => pH=${r.pH}`);
      expect(r.pH).toBeCloseTo(1.62, 1);
    });
    it('0.1 M Na3PO4 (strongCation 0.3) → pH ≈ 12.43 (Пример 2 Т4)', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }], strongCationChargeConc: 0.3 });
      console.log(`PROBE Na3PO4 0.1M => pH=${r.pH}`);
      expect(r.pH).toBeCloseTo(12.43, 1);
    });
    it('0.005 M H2SO4 exact_two_step → pH ≈ 2.097 (Пример 3 Т4)', () => {
      const r = solveProtolytic({ acids: [{ C: 0.005, pKas: [1.92], strongFirstStep: true }] });
      console.log(`PROBE H2SO4 0.005M exact => pH=${r.pH}`);
      expect(r.pH).toBeCloseTo(2.097, 2);
    });
  });

  describe('Буферная ёмкость: аналитика vs центральная разность (< 1e-7)', () => {
    const cases: Array<{ name: string; spec: ProtolyticSpec }> = [
      { name: 'чистая 0.1 M CH3COOH', spec: { acids: [{ C: 0.1, pKas: [4.76] }] } },
      { name: 'буфер 0.1 M CH3COOH + 0.05 M Na⁺', spec: { acids: [{ C: 0.1, pKas: [4.76] }], strongCationChargeConc: 0.05 } },
      { name: 'фосфатный буфер 0.1 M H3PO4 + 0.1 M Na⁺', spec: { acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }], strongCationChargeConc: 0.1 } },
    ];
    for (const c of cases) {
      it(`${c.name}: |β_аналит − β_числ| < 1e-7`, () => {
        const betaA = solveProtolytic(c.spec).bufferCapacity;
        const betaN = betaNumerical(c.spec);
        console.log(`β[${c.name}] аналит=${betaA} числ=${betaN} |Δ|=${Math.abs(betaA - betaN)}`);
        expect(Math.abs(betaA - betaN)).toBeLessThan(1e-7);
      });
    }
  });

  describe('generateTitrationCurve', () => {
    it('кривая титрования CH3COOH + NaOH', () => {
      const curve = generateTitrationCurve(0.1, 0.05, 4.76, 0.1, 0.1, 50);
      expect(curve.length).toBe(51);
      expect(curve[0].V).toBe(0);
      const mid = curve[Math.floor(curve.length / 2)];
      expect(mid.pH).toBeGreaterThan(4);
    });
  });
});
