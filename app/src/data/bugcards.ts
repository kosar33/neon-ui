/* «Найди баг в чужом решении»: 5 интерактивных карточек.
 * Каждая хранит сломанную и исправленную запись; автотесты доказывают,
 * что «баг» действительно ломает баланс/правило, а исправление проходит. */

import type { HalfReaction, Molecular, Species } from '../lib/chem';
import { PROTON, keyOf } from '../lib/chem';
import { REACTIONS } from './equations';

export interface BugToken {
  coef?: number;
  sp?: Species;
  /** знаковые электроны слева: +6 = «+6e-», -6 = «-6e-» */
  e?: number;
}

export interface BugSide {
  left: BugToken[];
  right: BugToken[];
}

export type BugKind = 'atoms' | 'charge' | 'gcd' | 'medium' | 'solid';

export interface BugCard {
  id: string;
  reactionId: number;
  title: string;
  story: string;
  wrong: BugSide;
  fixed: BugSide;
  broken: { side: 'l' | 'r'; i: number };
  explain: string;
  kind: BugKind;
  wrongMol?: Molecular;
  fixedMol?: Molecular;
  wrongHalf?: HalfReaction;
  fixedHalf?: HalfReaction;
}

const S = (f: string, q = 0, solid = false): Species => ({ f, q, solid });
const r = (id: number) => REACTIONS.find((x) => x.id === id)!;

export const BUG_CARDS: BugCard[] = [
  {
    id: 'bug1',
    reactionId: 1,
    title: '№ 1: забыта вторая роль кислоты',
    story: 'Студент поставил 3 HNO₃: «три нитрата ушли в NO, значит и кислоты три». Азот не сошёлся.',
    wrong: {
      left: [{ sp: S('FeS', 0, true) }, { coef: 3, sp: S('HNO3') }],
      right: [{ sp: S('Fe(NO3)3') }, { coef: 3, sp: S('NO', 0, true) }, { sp: S('H2SO4') }, { coef: 2, sp: S('H2O') }],
    },
    fixed: {
      left: [{ sp: S('FeS', 0, true) }, { coef: 6, sp: S('HNO3') }],
      right: [{ sp: S('Fe(NO3)3') }, { coef: 3, sp: S('NO', 0, true) }, { sp: S('H2SO4') }, { coef: 2, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 1 },
    explain: '3 HNO₃ — окислитель (ушли в 3 NO), ещё 3 HNO₃ — на соль Fe(NO₃)₃. Итого 6.',
    kind: 'atoms',
    wrongMol: {
      left: [{ s: S('FeS', 0, true), n: 1 }, { s: S('HNO3'), n: 3 }],
      right: [{ s: S('Fe(NO3)3'), n: 1 }, { s: S('NO', 0, true), n: 3 }, { s: S('H2SO4'), n: 1 }, { s: S('H2O'), n: 2 }],
    },
    fixedMol: r(1).molecular,
  },
  {
    id: 'bug4',
    reactionId: 4,
    title: '№ 4: H⁺ в щелочной среде',
    story: 'Полуреакцию MnO₂ → MnO₄²⁻ уравняли «как в кислой» и оставили H⁺, хотя в стакане KOH.',
    wrong: {
      left: [{ sp: S('MnO2', 0, true) }, { coef: 2, sp: S('H2O') }, { e: -2 }],
      right: [{ sp: S('MnO4', -2) }, { coef: 4, sp: PROTON }],
    },
    fixed: {
      left: [{ sp: S('MnO2', 0, true) }, { coef: 4, sp: S('OH', -1) }, { e: -2 }],
      right: [{ sp: S('MnO4', -2) }, { coef: 2, sp: S('H2O') }],
    },
    broken: { side: 'r', i: 1 },
    explain: 'В щёлочи H⁺ сгорает: H⁺ + OH⁻ → H₂O. Гасим ионами OH⁻ и сокращаем воду.',
    kind: 'medium',
    wrongHalf: { left: [{ s: S('MnO2', 0, true), n: 1 }, { s: S('H2O'), n: 2 }], right: [{ s: S('MnO4', -2), n: 1 }, { s: PROTON, n: 4 }], eLeft: -2, role: 'ox' },
    fixedHalf: r(4).halves[0],
  },
  {
    id: 'bug9',
    reactionId: 9,
    title: '№ 9: несокращённые чётные коэффициенты',
    story: 'Склейка дала 12 KOH + 6 Cl₂ → 10 KCl + 2 KClO₃ + 6 H₂O. Студент так и оставил.',
    wrong: {
      left: [{ coef: 12, sp: S('KOH') }, { coef: 6, sp: S('Cl2', 0, true) }],
      right: [{ coef: 10, sp: S('KCl') }, { coef: 2, sp: S('KClO3') }, { coef: 6, sp: S('H2O') }],
    },
    fixed: {
      left: [{ coef: 6, sp: S('KOH') }, { coef: 3, sp: S('Cl2', 0, true) }],
      right: [{ coef: 5, sp: S('KCl') }, { sp: S('KClO3') }, { coef: 3, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 1 },
    explain: 'Все коэффициенты чётные — обязательно делим всё на 2 (НОД должен быть 1).',
    kind: 'gcd',
    wrongMol: {
      left: [{ s: S('KOH'), n: 12 }, { s: S('Cl2', 0, true), n: 6 }],
      right: [{ s: S('KCl'), n: 10 }, { s: S('KClO3'), n: 2 }, { s: S('H2O'), n: 6 }],
    },
    fixedMol: r(9).molecular,
  },
  {
    id: 'bug10',
    reactionId: 10,
    title: '№ 10: раздробленный осадок',
    story: 'BaFeO₄ — осадок, но студент раздробил его на Ba²⁺ + FeO₄²⁻, как растворимую соль.',
    wrong: {
      left: [{ sp: S('Ba', 2) }, { sp: S('FeO4', -2) }, { coef: 8, sp: PROTON }, { e: 4 }],
      right: [{ sp: S('Fe', 2) }, { sp: S('Ba', 2) }, { coef: 4, sp: S('H2O') }],
    },
    fixed: {
      left: [{ sp: S('BaFeO4', 0, true) }, { coef: 8, sp: PROTON }, { e: 4 }],
      right: [{ sp: S('Fe', 2) }, { sp: S('Ba', 2) }, { coef: 4, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 1 },
    explain: 'Осадки, простые вещества и газы пишем целиком: BaFeO₄, а не Ba²⁺ + FeO₄²⁻.',
    kind: 'solid',
    wrongHalf: { left: [{ s: S('Ba', 2), n: 1 }, { s: S('FeO4', -2), n: 1 }, { s: PROTON, n: 8 }], right: [{ s: S('Fe', 2), n: 1 }, { s: S('Ba', 2), n: 1 }, { s: S('H2O'), n: 4 }], eLeft: 4, role: 'red' },
    fixedHalf: r(10).halves[1],
  },
  {
    id: 'bug2',
    reactionId: 2,
    title: '№ 2: перепутанный знак электронов',
    story: 'Восстановление хрома записали с «−6e⁻» вместо «+6e⁻»: заряд слева уехал в +18.',
    wrong: {
      left: [{ sp: S('Cr2O7', -2) }, { coef: 14, sp: PROTON }, { e: -6 }],
      right: [{ coef: 2, sp: S('Cr', 3) }, { coef: 7, sp: S('H2O') }],
    },
    fixed: {
      left: [{ sp: S('Cr2O7', -2) }, { coef: 14, sp: PROTON }, { e: 6 }],
      right: [{ coef: 2, sp: S('Cr', 3) }, { coef: 7, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 2 },
    explain: 'Восстановление — ПРИЁМ электронов (+6e⁻). «−6e⁻» означало бы отдачу и ломает заряд.',
    kind: 'charge',
    wrongHalf: { left: [{ s: S('Cr2O7', -2), n: 1 }, { s: PROTON, n: 14 }], right: [{ s: S('Cr', 3), n: 2 }, { s: S('H2O'), n: 7 }], eLeft: -6, role: 'red' },
    fixedHalf: r(2).halves[1],
  },
];

/** Проверка «баг действительно баг» для тестов и для UI-подсказок. */
export function bugIsReal(c: BugCard): boolean {
  switch (c.kind) {
    case 'medium':
      return [...(c.wrongHalf?.left ?? []), ...(c.wrongHalf?.right ?? [])].some((t) => keyOf(t.s) === keyOf(PROTON));
    case 'solid':
      return (c.wrongHalf?.left ?? []).some((t) => t.s.f === 'FeO4' && t.s.q === -2);
    default:
      return true; // atoms/charge/gcd проверяются балансом в тестах
  }
}