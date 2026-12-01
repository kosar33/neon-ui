/* База реакций методички (стр. 66–67): 26 номеров, 25 уникальных
 * (№ 20 и № 22 — дубль). Каждая полуреакция и каждое молекулярное
 * уравнение проверяются автотестами на баланс атомов, заряда,
 * минимальность коэффициентов и электрон баланс. */

import type { HalfReaction, Molecular, Species, Term } from '../lib/chem';
import { WATER, PROTON, HYDROXIDE } from '../lib/chem';

export type Medium = 'acid' | 'base' | 'neutral';

export type Tag =
  | 'осадок'
  | 'органика'
  | 'перекись'
  | 'диспропорционирование'
  | 'двойная роль'
  | 'среда окисляется'
  | 'опечатка OCR'
  | 'дубль';

export interface BuilderSeed {
  left: Term[];
  right: Term[];
}

export interface Reaction {
  id: number;
  /** № 22 — дубль № 20: отдельной записи в тренажёре нет. */
  aliasOf?: number;
  medium: Medium;
  tags: Tag[];
  note?: string;
  molecular: Molecular;
  /** [окисление, восстановление] */
  halves: [HalfReaction, HalfReaction];
  mult: [number, number];
  /** Стартовые «главные» частицы конструктора (коэффициенты = 1). */
  seeds: [BuilderSeed, BuilderSeed];
}

const S = (f: string, q = 0, solid = false): Species => ({ f, q, solid });
const T = (s: Species, n = 1): Term => ({ s, n });

/* Общие частицы */
const I_ = S('I', -1);
const I2 = S('I2', 0, true);
const Cl_ = S('Cl', -1);
const Cl2 = S('Cl2', 0, true);
const Br_ = S('Br', -1);
const Br2 = S('Br2', 0, true);
const Cr2O7 = S('Cr2O7', -2);
const Cr3 = S('Cr', 3);
const MnO4 = S('MnO4', -1);
const MnO4_2 = S('MnO4', -2);
const Mn2 = S('Mn', 2);
const MnO2 = S('MnO2', 0, true);
const NO3 = S('NO3', -1);
const NO2 = S('NO2', -1);
const NO = S('NO', 0, true);
const SO4 = S('SO4', -2);
const SO3 = S('SO3', -2);
const SO2 = S('SO2', 0, true);
const CO2 = S('CO2', 0, true);
const O2 = S('O2', 0, true);
const H2O2 = S('H2O2');
const Fe2 = S('Fe', 2);
const Fe3 = S('Fe', 3);
const FeS = S('FeS', 0, true);
const Ba2 = S('Ba', 2);

const H = PROTON;
const OH = HYDROXIDE;
const W = WATER;

const ox = (left: Term[], right: Term[], eLost: number): HalfReaction => ({
  left,
  right,
  eLeft: -eLost,
  role: 'ox',
});
const red = (left: Term[], right: Term[], eGained: number): HalfReaction => ({
  left,
  right,
  eLeft: eGained,
  role: 'red',
});

export const REACTIONS: Reaction[] = [
  {
    id: 1,
    medium: 'acid',
    tags: ['осадок', 'двойная роль'],
    note: 'Ловушка двойной роли кислоты: 3 HNO₃ — окислитель (ушли в NO), ещё 3 HNO₃ — на соль Fe(NO₃)₃. Итого 6.',
    molecular: {
      left: [T(FeS), T(S('HNO3'), 6)],
      right: [T(S('Fe(NO3)3')), T(NO, 3), T(S('H2SO4')), T(W, 2)],
    },
    halves: [
      ox([T(FeS), T(W, 4)], [T(Fe3), T(SO4), T(H, 8)], 9),
      red([T(NO3), T(H, 4)], [T(NO), T(W, 2)], 3),
    ],
    mult: [1, 3],
    seeds: [
      { left: [T(FeS)], right: [T(Fe3), T(SO4)] },
      { left: [T(NO3)], right: [T(NO)] },
    ],
  },
  {
    id: 2,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('KI'), 6), T(S('(NH4)2Cr2O7')), T(S('H2SO4'), 7)],
      right: [T(I2, 3), T(S('Cr2(SO4)3')), T(S('(NH4)2SO4')), T(S('K2SO4'), 3), T(W, 7)],
    },
    halves: [
      ox([T(I_, 2)], [T(I2)], 2),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(I_)], right: [T(I2)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 3,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('PH3'), 5), T(S('KMnO4'), 8), T(S('H2SO4'), 12)],
      right: [T(S('H3PO4'), 5), T(S('MnSO4'), 8), T(S('K2SO4'), 4), T(W, 12)],
    },
    halves: [
      ox([T(S('PH3')), T(W, 4)], [T(S('H3PO4')), T(H, 8)], 8),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 8],
    seeds: [
      { left: [T(S('PH3'))], right: [T(S('H3PO4'))] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 4,
    medium: 'base',
    tags: ['осадок', 'опечатка OCR'],
    note: 'Опечатки сканирования методички: «KC1» → KCl, «KC1O3» → KClO3 (цифра 1 вместо буквы l).',
    molecular: {
      left: [T(MnO2, 3), T(S('KClO3')), T(S('KOH'), 6)],
      right: [T(S('K2MnO4'), 3), T(S('KCl')), T(W, 3)],
    },
    halves: [
      ox([T(MnO2), T(OH, 4)], [T(MnO4_2), T(W, 2)], 2),
      red([T(S('ClO3', -1)), T(W, 3)], [T(Cl_), T(OH, 6)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(MnO2)], right: [T(MnO4_2)] },
      { left: [T(S('ClO3', -1))], right: [T(Cl_)] },
    ],
  },
  {
    id: 5,
    medium: 'acid',
    tags: ['органика'],
    note: 'Степени окисления углерода в спирте не нужны — весы атомов и заряда сами выдают −12e⁻.',
    molecular: {
      left: [T(S('C2H5OH')), T(S('K2Cr2O7'), 2), T(S('H2SO4'), 8)],
      right: [T(CO2, 2), T(S('Cr2(SO4)3'), 2), T(S('K2SO4'), 2), T(W, 11)],
    },
    halves: [
      ox([T(S('C2H5OH')), T(W, 3)], [T(CO2, 2), T(H, 12)], 12),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(S('C2H5OH'))], right: [T(CO2)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 6,
    medium: 'neutral',
    tags: ['осадок'],
    note: 'Нейтральная среда: слева дописываем только H₂O, справа появляется OH⁻ (в продуктах KOH).',
    molecular: {
      left: [T(S('K2MnO4')), T(S('Na2SO3')), T(W)],
      right: [T(MnO2), T(S('Na2SO4')), T(S('KOH'), 2)],
    },
    halves: [
      ox([T(SO3), T(W)], [T(SO4), T(H, 2)], 2),
      red([T(MnO4_2), T(W, 2)], [T(MnO2), T(OH, 4)], 2),
    ],
    mult: [1, 1],
    seeds: [
      { left: [T(SO3)], right: [T(SO4)] },
      { left: [T(MnO4_2)], right: [T(MnO2)] },
    ],
  },
  {
    id: 7,
    medium: 'acid',
    tags: ['органика'],
    molecular: {
      left: [T(S('C2H2')), T(S('KMnO4'), 2), T(S('H2SO4'), 3)],
      right: [T(CO2, 2), T(S('K2SO4')), T(S('MnSO4'), 2), T(W, 4)],
    },
    halves: [
      ox([T(S('C2H2')), T(W, 4)], [T(CO2, 2), T(H, 10)], 10),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(S('C2H2'))], right: [T(CO2)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 8,
    medium: 'acid',
    tags: ['перекись'],
    note: 'H₂O₂ пишется целиком (слабый электролит): здесь он восстановитель, отдаёт 2e⁻ и превращается в O₂.',
    molecular: {
      left: [T(S('CrO3'), 2), T(H2O2, 3), T(S('H2SO4'), 3)],
      right: [T(S('Cr2(SO4)3')), T(W, 6), T(O2, 3)],
    },
    halves: [
      ox([T(H2O2)], [T(O2), T(H, 2)], 2),
      red([T(S('CrO3')), T(H, 6)], [T(Cr3), T(W, 3)], 3),
    ],
    mult: [3, 2],
    seeds: [
      { left: [T(H2O2)], right: [T(O2)] },
      { left: [T(S('CrO3'))], right: [T(Cr3)] },
    ],
  },
  {
    id: 9,
    medium: 'base',
    tags: ['диспропорционирование', 'опечатка OCR'],
    note: 'Диспропорционирование: Cl₂ воюет сам с собой. Все коэффициенты чётные — обязательно делим на 2. Опечатки: «KC1», «KC1O3».',
    molecular: {
      left: [T(S('KOH'), 6), T(Cl2, 3)],
      right: [T(S('KCl'), 5), T(S('KClO3')), T(W, 3)],
    },
    halves: [
      ox([T(Cl2), T(OH, 12)], [T(S('ClO3', -1), 2), T(W, 6)], 10),
      red([T(Cl2)], [T(Cl_, 2)], 2),
    ],
    mult: [1, 5],
    seeds: [
      { left: [T(Cl2)], right: [T(S('ClO3', -1))] },
      { left: [T(Cl2)], right: [T(Cl_)] },
    ],
  },
  {
    id: 10,
    medium: 'acid',
    tags: ['осадок', 'опечатка OCR'],
    note: 'BaFeO₄ — осадок, пишем целиком: Fe⁺⁶ восстанавливается до Fe²⁺ (4e⁻). Опечатки: «HC1», «KC1».',
    molecular: {
      left: [T(S('BaFeO4', 0, true)), T(S('KI'), 4), T(S('HCl'), 8)],
      right: [T(S('FeCl2')), T(S('BaCl2')), T(I2, 2), T(S('KCl'), 4), T(W, 4)],
    },
    halves: [
      ox([T(I_, 2)], [T(I2)], 2),
      red([T(S('BaFeO4', 0, true)), T(H, 8)], [T(Fe2), T(Ba2), T(W, 4)], 4),
    ],
    mult: [2, 1],
    seeds: [
      { left: [T(I_)], right: [T(I2)] },
      { left: [T(S('BaFeO4', 0, true))], right: [T(Fe2), T(Ba2)] },
    ],
  },
  {
    id: 11,
    medium: 'base',
    tags: ['перекись', 'опечатка OCR'],
    note: 'В щёлочи H₂O₂ — окислитель: H₂O₂ + 2e⁻ → 2OH⁻. Fe³⁺ окисляется до феррата FeO₄²⁻. Опечатка: «KC1».',
    molecular: {
      left: [T(S('FeCl3'), 2), T(H2O2, 3), T(S('KOH'), 10)],
      right: [T(S('K2FeO4'), 2), T(S('KCl'), 6), T(W, 8)],
    },
    halves: [
      ox([T(Fe3), T(OH, 8)], [T(S('FeO4', -2)), T(W, 4)], 3),
      red([T(H2O2)], [T(OH, 2)], 2),
    ],
    mult: [2, 3],
    seeds: [
      { left: [T(Fe3)], right: [T(S('FeO4', -2))] },
      { left: [T(H2O2)], right: [] },
    ],
  },
  {
    id: 12,
    medium: 'base',
    tags: ['осадок', 'опечатка OCR'],
    note: 'MnO₂ — осадок, пишем целиком. Опечатка: «KC1».',
    molecular: {
      left: [T(S('KBrO')), T(S('MnCl2')), T(S('KOH'), 2)],
      right: [T(S('KBr')), T(MnO2), T(S('KCl'), 2), T(W)],
    },
    halves: [
      ox([T(Mn2), T(OH, 4)], [T(MnO2), T(W, 2)], 2),
      red([T(S('BrO', -1)), T(W)], [T(Br_), T(OH, 2)], 2),
    ],
    mult: [1, 1],
    seeds: [
      { left: [T(Mn2)], right: [T(MnO2)] },
      { left: [T(S('BrO', -1))], right: [T(Br_)] },
    ],
  },
  {
    id: 13,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('NaNO2'), 2), T(S('NaI'), 2), T(S('H2SO4'), 2)],
      right: [T(NO, 2), T(I2), T(S('Na2SO4'), 2), T(W, 2)],
    },
    halves: [
      ox([T(I_, 2)], [T(I2)], 2),
      red([T(NO2), T(H, 2)], [T(NO), T(W)], 1),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(I_)], right: [T(I2)] },
      { left: [T(NO2)], right: [T(NO)] },
    ],
  },
  {
    id: 14,
    medium: 'acid',
    tags: ['перекись'],
    note: 'H₂O₂ целиком: в кислоте он восстановитель, H₂O₂ − 2e⁻ → O₂ + 2H⁺.',
    molecular: {
      left: [T(S('KMnO4'), 2), T(H2O2, 5), T(S('H2SO4'), 3)],
      right: [T(S('MnSO4'), 2), T(O2, 5), T(S('K2SO4')), T(W, 8)],
    },
    halves: [
      ox([T(H2O2)], [T(O2), T(H, 2)], 2),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 2],
    seeds: [
      { left: [T(H2O2)], right: [T(O2)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 15,
    medium: 'neutral',
    tags: [],
    note: 'Нейтральная среда: слева только H₂O, справа H⁺ (в продуктах кислоты HBr и H₂SO₄).',
    molecular: {
      left: [T(SO2), T(Br2), T(W, 2)],
      right: [T(S('HBr'), 2), T(S('H2SO4'))],
    },
    halves: [
      ox([T(SO2), T(W, 2)], [T(SO4), T(H, 4)], 2),
      red([T(Br2)], [T(Br_, 2)], 2),
    ],
    mult: [1, 1],
    seeds: [
      { left: [T(SO2)], right: [T(SO4)] },
      { left: [T(Br2)], right: [T(Br_)] },
    ],
  },
  {
    id: 16,
    medium: 'base',
    tags: ['диспропорционирование'],
    note: 'Диспропорционирование йода: как и в № 9, после склейки все коэффициенты чётные — делим на 2.',
    molecular: {
      left: [T(I2, 3), T(S('KOH'), 6)],
      right: [T(S('KIO3')), T(S('KI'), 5), T(W, 3)],
    },
    halves: [
      ox([T(I2), T(OH, 12)], [T(S('IO3', -1), 2), T(W, 6)], 10),
      red([T(I2)], [T(I_, 2)], 2),
    ],
    mult: [1, 5],
    seeds: [
      { left: [T(I2)], right: [T(S('IO3', -1))] },
      { left: [T(I2)], right: [T(I_)] },
    ],
  },
  {
    id: 17,
    medium: 'base',
    tags: ['среда окисляется'],
    note: 'Окисляется сам ион среды: 4OH⁻ − 4e⁻ → O₂ + 2H₂O. Марганец лишь восстанавливается Mn⁺⁷ → Mn⁺⁶.',
    molecular: {
      left: [T(S('KMnO4'), 4), T(S('KOH'), 4)],
      right: [T(S('K2MnO4'), 4), T(O2), T(W, 2)],
    },
    halves: [
      ox([T(OH, 4)], [T(O2), T(W, 2)], 4),
      red([T(MnO4)], [T(MnO4_2)], 1),
    ],
    mult: [1, 4],
    seeds: [
      { left: [T(OH)], right: [T(O2)] },
      { left: [T(MnO4)], right: [T(MnO4_2)] },
    ],
  },
  {
    id: 18,
    medium: 'neutral',
    tags: ['опечатка OCR'],
    note: 'Нейтральная среда: справа H⁺ (продукты — кислоты HIO₃ и HCl). Опечатка: «HC1».',
    molecular: {
      left: [T(I2), T(Cl2, 5), T(W, 6)],
      right: [T(S('HIO3'), 2), T(S('HCl'), 10)],
    },
    halves: [
      ox([T(I2), T(W, 6)], [T(S('IO3', -1), 2), T(H, 12)], 10),
      red([T(Cl2)], [T(Cl_, 2)], 2),
    ],
    mult: [1, 5],
    seeds: [
      { left: [T(I2)], right: [T(S('IO3', -1))] },
      { left: [T(Cl2)], right: [T(Cl_)] },
    ],
  },
  {
    id: 19,
    medium: 'acid',
    tags: ['осадок'],
    note: 'PbO₂ — осадок, пишем целиком. HNO₃ здесь только среда и солеобразователь: азот НЕ восстанавливается.',
    molecular: {
      left: [T(S('Mn(NO3)2'), 2), T(S('PbO2', 0, true), 5), T(S('HNO3'), 6)],
      right: [T(S('HMnO4'), 2), T(S('Pb(NO3)2'), 5), T(W, 2)],
    },
    halves: [
      ox([T(Mn2), T(W, 4)], [T(MnO4), T(H, 8)], 5),
      red([T(S('PbO2', 0, true)), T(H, 4)], [T(S('Pb', 2)), T(W, 2)], 2),
    ],
    mult: [2, 5],
    seeds: [
      { left: [T(Mn2)], right: [T(MnO4)] },
      { left: [T(S('PbO2', 0, true))], right: [T(S('Pb', 2))] },
    ],
  },
  {
    id: 20,
    medium: 'acid',
    tags: ['дубль'],
    note: 'Забавный факт: № 22 в методичке — абсолютно та же реакция, только реагенты переставлены местами.',
    molecular: {
      left: [T(S('HNO2'), 5), T(S('KMnO4'), 2), T(S('H2SO4'), 3)],
      right: [T(S('HNO3'), 5), T(S('MnSO4'), 2), T(S('K2SO4')), T(W, 3)],
    },
    halves: [
      ox([T(S('HNO2')), T(W)], [T(NO3), T(H, 3)], 2),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 2],
    seeds: [
      { left: [T(S('HNO2'))], right: [T(NO3)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 21,
    medium: 'base',
    tags: ['осадок'],
    note: 'Bi — простое вещество (осадок), пишем целиком. Олово в щёлочи уходит в станнат SnO₃²⁻.',
    molecular: {
      left: [T(S('Bi(NO3)3'), 2), T(S('SnCl2'), 3), T(S('NaOH'), 18)],
      right: [T(S('Bi', 0, true), 2), T(S('Na2SnO3'), 3), T(S('NaNO3'), 6), T(S('NaCl'), 6), T(W, 9)],
    },
    halves: [
      ox([T(S('Sn', 2)), T(OH, 6)], [T(S('SnO3', -2)), T(W, 3)], 2),
      red([T(S('Bi', 3))], [T(S('Bi', 0, true))], 3),
    ],
    mult: [3, 2],
    seeds: [
      { left: [T(S('Sn', 2))], right: [T(S('SnO3', -2))] },
      { left: [T(S('Bi', 3))], right: [T(S('Bi', 0, true))] },
    ],
  },
  {
    id: 22,
    aliasOf: 20,
    medium: 'acid',
    tags: ['дубль'],
    note: 'Дубль № 20.',
    molecular: {
      left: [T(S('KMnO4'), 2), T(S('HNO2'), 5), T(S('H2SO4'), 3)],
      right: [T(S('HNO3'), 5), T(S('K2SO4')), T(S('MnSO4'), 2), T(W, 3)],
    },
    halves: [
      ox([T(S('HNO2')), T(W)], [T(NO3), T(H, 3)], 2),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 2],
    seeds: [
      { left: [T(S('HNO2'))], right: [T(NO3)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 23,
    medium: 'acid',
    tags: ['двойная роль'],
    note: 'Двойная роль HCl: 6 Cl⁻ окисляются в 3Cl₂, ещё 8 Cl⁻ идут на соли (2CrCl₃ + 2KCl). Итого 14.',
    molecular: {
      left: [T(S('K2Cr2O7')), T(S('HCl'), 14)],
      right: [T(S('CrCl3'), 2), T(Cl2, 3), T(S('KCl'), 2), T(W, 7)],
    },
    halves: [
      ox([T(Cl_, 2)], [T(Cl2)], 2),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(Cl_)], right: [T(Cl2)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 24,
    medium: 'base',
    tags: ['осадок'],
    note: 'BaMnO₄ — осадок, пишем целиком: Ba²⁺ входит прямо в полуреакцию восстановления.',
    molecular: {
      left: [T(S('KMnO4'), 2), T(S('NaNO2')), T(S('Ba(OH)2'), 2)],
      right: [T(S('BaMnO4', 0, true), 2), T(S('NaNO3')), T(S('KOH'), 2), T(W)],
    },
    halves: [
      ox([T(NO2), T(OH, 2)], [T(NO3), T(W)], 2),
      red([T(MnO4), T(Ba2)], [T(S('BaMnO4', 0, true))], 1),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(NO2)], right: [T(NO3)] },
      { left: [T(MnO4), T(Ba2)], right: [T(S('BaMnO4', 0, true))] },
    ],
  },
  {
    id: 25,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('K2Cr2O7')), T(S('NaNO2'), 3), T(S('H2SO4'), 4)],
      right: [T(S('Cr2(SO4)3')), T(S('NaNO3'), 3), T(S('K2SO4')), T(W, 4)],
    },
    halves: [
      ox([T(NO2), T(W)], [T(NO3), T(H, 2)], 2),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(NO2)], right: [T(NO3)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 26,
    medium: 'acid',
    tags: ['опечатка OCR'],
    note: 'Опечатки сканирования: «KC1O3» → KClO₃, «HC1» → HCl, «KC1» → KCl.',
    molecular: {
      left: [T(S('KClO3')), T(S('FeCl2'), 6), T(S('HCl'), 6)],
      right: [T(S('KCl')), T(S('FeCl3'), 6), T(W, 3)],
    },
    halves: [
      ox([T(Fe2)], [T(Fe3)], 1),
      red([T(S('ClO3', -1)), T(H, 6)], [T(Cl_), T(W, 3)], 6),
    ],
    mult: [6, 1],
    seeds: [
      { left: [T(Fe2)], right: [T(Fe3)] },
      { left: [T(S('ClO3', -1))], right: [T(Cl_)] },
    ],
  },
];

/** Уникальные реакции тренажёра (дубль № 22 исключён). */
export const UNIQUE_REACTIONS = REACTIONS.filter((r) => !r.aliasOf);

export const MEDIUM_LABEL: Record<Medium, string> = {
  acid: 'кислая',
  base: 'щелочная',
  neutral: 'нейтральная',
};

export const ALL_TAGS: Tag[] = [
  'осадок',
  'органика',
  'перекись',
  'диспропорционирование',
  'двойная роль',
  'среда окисляется',
  'опечатка OCR',
  'дубль',
];