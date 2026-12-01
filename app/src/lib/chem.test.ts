import { describe, expect, it } from 'vitest';
import {
  HYDROXIDE,
  PROTON,
  WATER,
  builderBalance,
  gcdAll,
  halfMinimal,
  keyOf,
  parseFormula,
  quenchAcid,
  sumHalves,
  type BuilderState,
} from './chem';
import { REACTIONS } from '../data/equations';

const obj = (m: Map<string, number>) => Object.fromEntries(m);

describe('парсер формул', () => {
  it('скобки и многозначные индексы', () => {
    expect(obj(parseFormula('Cr2(SO4)3'))).toEqual({ Cr: 2, S: 3, O: 12 });
    expect(obj(parseFormula('(NH4)2Cr2O7'))).toEqual({ N: 2, H: 8, Cr: 2, O: 7 });
    expect(obj(parseFormula('Fe(NO3)3'))).toEqual({ Fe: 1, N: 3, O: 9 });
    expect(obj(parseFormula('(NH4)2SO4'))).toEqual({ N: 2, H: 8, S: 1, O: 4 });
    expect(obj(parseFormula('Ba(OH)2'))).toEqual({ Ba: 1, O: 2, H: 2 });
  });
  it('органика и простые формулы', () => {
    expect(obj(parseFormula('C2H5OH'))).toEqual({ C: 2, H: 6, O: 1 });
    expect(obj(parseFormula('C2H2'))).toEqual({ C: 2, H: 2 });
    expect(obj(parseFormula('H2O'))).toEqual({ H: 2, O: 1 });
    expect(obj(parseFormula('KMnO4'))).toEqual({ K: 1, Mn: 1, O: 4 });
  });
  it('электрон не несёт атомов', () => {
    expect(obj(parseFormula('e'))).toEqual({});
  });
  it('битые формулы бросают ошибку', () => {
    expect(() => parseFormula('Cr2(SO4')).toThrow();
    expect(() => parseFormula('2H2O')).toThrow();
  });
});

describe('арифметика', () => {
  it('НОД', () => {
    expect(gcdAll([6, 3, 6, 1, 3])).toBe(1);
    expect(gcdAll([6, 12, 6, 2])).toBe(2);
    expect(gcdAll([2, 2, 2, 2, 1, 2, 2])).toBe(1);
  });
});

describe('склейка полуреакций', () => {
  it('№ 2: электроны исчезают, вода и протоны сокращаются', () => {
    const r = REACTIONS.find((x) => x.id === 2)!;
    const sum = sumHalves(r.halves[0], 3, r.halves[1], 1);
    const get = (side: typeof sum.left, f: string, q: number) =>
      side.find((t) => t.s.f === f && t.s.q === q)?.n ?? 0;
    expect(get(sum.left, 'I', -1)).toBe(6);
    expect(get(sum.left, 'Cr2O7', -2)).toBe(1);
    expect(get(sum.left, 'H', 1)).toBe(14);
    expect(get(sum.right, 'I2', 0)).toBe(3);
    expect(get(sum.right, 'Cr', 3)).toBe(2);
    expect(get(sum.right, 'H2O', 0)).toBe(7);
    const rep = builderBalance({ counts: {}, eLeft: 0 });
    expect(rep.rows.length).toBe(0);
  });
  it('несошедшиеся электроны бросают ошибку', () => {
    const r = REACTIONS.find((x) => x.id === 2)!;
    expect(() => sumHalves(r.halves[0], 1, r.halves[1], 1)).toThrow();
  });
});

describe('гашение H+ в щёлочи', () => {
  it('MnO2 + 2H2O -> MnO4^2- + 4H+  превращается в MnO2 + 4OH- -> MnO4^2- + 2H2O', () => {
    const st: BuilderState = {
      counts: {
        [keyOf({ f: 'MnO2', q: 0 })]: { l: 1, r: 0 },
        [keyOf({ f: 'MnO4', q: -2 })]: { l: 0, r: 1 },
        [keyOf(WATER)]: { l: 2, r: 0 },
        [keyOf(PROTON)]: { l: 0, r: 4 },
      },
      eLeft: 0,
    };
    const q = quenchAcid(st);
    expect(q.state.counts[keyOf(PROTON)]?.r ?? 0).toBe(0);
    expect(q.state.counts[keyOf(HYDROXIDE)]?.l ?? 0).toBe(4);
    expect(q.state.counts[keyOf(WATER)]?.l ?? 0).toBe(0);
    expect(q.state.counts[keyOf(WATER)]?.r ?? 0).toBe(2);
    expect(q.actions.length).toBeGreaterThan(0);
  });
});

describe('минимальность полуреакции', () => {
  it('частицы с обеих сторон → не минимальна', () => {
    const st: BuilderState = {
      counts: { [keyOf(WATER)]: { l: 2, r: 1 } },
      eLeft: -2,
    };
    expect(halfMinimal(st)).toBe(false);
  });
  it('общий множитель → не минимальна', () => {
    const st: BuilderState = {
      counts: { [keyOf({ f: 'I', q: -1 })]: { l: 4, r: 0 }, [keyOf({ f: 'I2', q: 0 })]: { l: 0, r: 2 } },
      eLeft: -4,
    };
    expect(halfMinimal(st)).toBe(false);
  });
  it('2I- - 2e- -> I2 минимальна', () => {
    const st: BuilderState = {
      counts: { [keyOf({ f: 'I', q: -1 })]: { l: 2, r: 0 }, [keyOf({ f: 'I2', q: 0 })]: { l: 0, r: 1 } },
      eLeft: -2,
    };
    expect(halfMinimal(st)).toBe(true);
  });
});