import { describe, expect, it } from 'vitest';
import { halfBalance, molecularCheck, parseFormula, PROTON, keyOf } from '../lib/chem';
import { BUG_CARDS, bugIsReal } from './bugcards';

/* Каждая карточка «Найди баг»: баг действительно ломает баланс/правило,
 * а исправление проходит парсер и баланс. */

describe('карточки «Найди баг в чужом решении»', () => {
  it('5 карточек', () => {
    expect(BUG_CARDS.length).toBe(5);
  });

  for (const c of BUG_CARDS) {
    describe(c.id, () => {
      it('баг реален (маркер)', () => {
        expect(bugIsReal(c)).toBe(true);
      });
      it('исправленные частицы парсятся', () => {
        for (const side of [c.fixed.left, c.fixed.right]) {
          for (const t of side) {
            const sp = t.sp;
            if (sp) expect(() => parseFormula(sp.f)).not.toThrow();
          }
        }
      });

      if (c.kind === 'atoms') {
        it('баг ломает атомы, исправление сходится и минимально', () => {
          expect(molecularCheck(c.wrongMol!).atomsOk).toBe(false);
          const f = molecularCheck(c.fixedMol!);
          expect(f.ok).toBe(true);
          expect(f.minimal).toBe(true);
        });
      }
      if (c.kind === 'charge') {
        it('баг ломает заряд, исправление сходится', () => {
          expect(halfBalance(c.wrongHalf!).chargeOk).toBe(false);
          expect(halfBalance(c.fixedHalf!).ok).toBe(true);
        });
      }
      if (c.kind === 'gcd') {
        it('баг: атомы сходятся, но НОД > 1; исправление минимально', () => {
          const w = molecularCheck(c.wrongMol!);
          expect(w.atomsOk).toBe(true);
          expect(w.minimal).toBe(false);
          expect(w.gcd).toBe(2);
          expect(molecularCheck(c.fixedMol!).minimal).toBe(true);
        });
      }
      if (c.kind === 'medium') {
        it('баг: только H+ в щёлочи (атомы и заряд сходятся); исправление без H+', () => {
          const has = (h: typeof c.wrongHalf) =>
            [...h!.left, ...h!.right].some((t) => keyOf(t.s) === keyOf(PROTON));
          expect(has(c.wrongHalf)).toBe(true);
          // с добавленными -2e- сломанная запись балансируется: единственный баг — среда
          expect(halfBalance(c.wrongHalf!).ok).toBe(true);
          expect(has(c.fixedHalf)).toBe(false);
          expect(halfBalance(c.fixedHalf!).ok).toBe(true);
        });
      }
      if (c.kind === 'solid') {
        it('баг: осадок раздроблён; исправление пишет BaFeO4 целиком', () => {
          const split = c.wrongHalf!.left.some((t) => t.s.f === 'FeO4' && t.s.q === -2);
          const whole = c.fixedHalf!.left.some((t) => t.s.f === 'BaFeO4' && t.s.solid);
          expect(split).toBe(true);
          expect(whole).toBe(true);
          expect(halfBalance(c.fixedHalf!).ok).toBe(true);
        });
      }
    });
  }
});