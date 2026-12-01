import { describe, expect, it } from 'vitest';
import { halfBalance, molecularCheck, sumHalves, balanceSides, keyOf } from '../lib/chem';
import { REACTIONS, UNIQUE_REACTIONS } from './equations';

/* Научная верификация КАЖДОЙ полуреакции и КАЖДОГО молекулярного
 * уравнения базы: атомы, заряд (e- = -1), минимальность (НОД=1),
 * электронный баланс склейки. */

describe('база реакций методички (стр. 66–67)', () => {
  it('25 уникальных уравнений, № 22 — дубль № 20', () => {
    expect(REACTIONS.length).toBe(26);
    expect(UNIQUE_REACTIONS.length).toBe(25);
    const r22 = REACTIONS.find((r) => r.id === 22)!;
    expect(r22.aliasOf).toBe(20);
    const r20 = REACTIONS.find((r) => r.id === 20)!;
    const sig = (ts: typeof r20.molecular.left) =>
      ts.map((t) => `${keyOf(t.s)}:${t.n}`).sort().join(',');
    expect(sig(r22.molecular.left)).toBe(sig(r20.molecular.left));
    expect(sig(r22.molecular.right)).toBe(sig(r20.molecular.right));
  });

  for (const r of REACTIONS) {
    describe(`№ ${r.id} (${r.medium})`, () => {
      it('обе полуреакции: атомы и заряд сошлись', () => {
        for (const h of r.halves) {
          const rep = halfBalance(h);
          expect(rep.atomsOk, `атомы № ${r.id} ${h.role}: ${JSON.stringify(rep.rows)}`).toBe(true);
          expect(rep.chargeOk, `заряд № ${r.id} ${h.role}: ${rep.chargeL} vs ${rep.chargeR}`).toBe(true);
        }
      });

      it('знаки электронов соответствуют роли', () => {
        expect(r.halves[0].role).toBe('ox');
        expect(r.halves[0].eLeft).toBeLessThan(0);
        expect(r.halves[1].role).toBe('red');
        expect(r.halves[1].eLeft).toBeGreaterThan(0);
      });

      it('молекулярное уравнение: атомы, заряд, НОД = 1', () => {
        const rep = molecularCheck(r.molecular);
        expect(rep.atomsOk, `атомы № ${r.id}: ${JSON.stringify(rep.rows)}`).toBe(true);
        expect(rep.chargeOk, `заряд № ${r.id}`).toBe(true);
        expect(rep.chargeL).toBe(0);
        expect(rep.minimal, `НОД № ${r.id} = ${rep.gcd}`).toBe(true);
      });

      it('электронный баланс склейки: отданные × m1 = принятые × m2', () => {
        const given = Math.abs(r.halves[0].eLeft) * r.mult[0];
        const taken = r.halves[1].eLeft * r.mult[1];
        expect(given).toBe(taken);
        expect(given).toBeGreaterThan(0);
      });

      it('склейка полуреакций даёт сбалансированное ионное уравнение', () => {
        const sum = sumHalves(r.halves[0], r.mult[0], r.halves[1], r.mult[1]);
        const rep = balanceSides(sum.left, sum.right);
        expect(rep.atomsOk, `ионное атомы № ${r.id}`).toBe(true);
        expect(rep.chargeOk, `ионное заряд № ${r.id}: ${rep.chargeL} vs ${rep.chargeR}`).toBe(true);
      });

      it('стартовые частицы конструктора присутствуют в полуреакциях', () => {
        const inHalf = (side: 'left' | 'right', hi: 0 | 1, f: string, q: number) =>
          r.halves[hi][side].some((t) => t.s.f === f && t.s.q === q);
        for (const t of r.seeds[0].left) expect(inHalf('left', 0, t.s.f, t.s.q)).toBe(true);
        for (const t of r.seeds[0].right) expect(inHalf('right', 0, t.s.f, t.s.q)).toBe(true);
        for (const t of r.seeds[1].left) expect(inHalf('left', 1, t.s.f, t.s.q)).toBe(true);
        for (const t of r.seeds[1].right) expect(inHalf('right', 1, t.s.f, t.s.q)).toBe(true);
      });
    });
  }
});