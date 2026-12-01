import { CONSTANTS, type ConstantsPreset } from '../core/units.js';

/* Кинетика: правило Вант-Гоффа, Аррениус, тепловые бюджеты RT. */

export const R = 8.314; // Дж/(моль·К)

/** В методичке T = t + 273 (30°C → 303 K, 37°C → 310 K). */
export const cToK = (tC: number): number => tC + 273;

export const vantHoffFactor = (gamma: number, dT: number): number =>
  Math.pow(gamma, dT / 10);

/** Рабочая формула Примера 5: Ea = R·T1·T2·ln(γ)/10, Дж/моль. */
export const arrheniusEa = (gamma: number, T1K: number, T2K: number): number =>
  gamma <= 0 || T1K <= 0 || T2K <= 0 ? 0 : (R * T1K * T2K * Math.log(gamma)) / 10;

/** Тепловой бюджет на моль, Дж/моль. */
export const budget = (TK: number): number => R * TK;

/** Цена барьера в тепловых бюджетах. */
export const barrierPrice = (EaJ: number, TK: number): number => EaJ / budget(TK);

/** Ускорение от снижения барьера при фиксированной T (Пример 6). */
export const catalystFactor = (dEaJ: number, TK: number): number =>
  TK <= 0 ? 1 : Math.exp(dEaJ / budget(TK));

/** γ как функция T при постоянном Ea: нагрев на +10 К от T. */
export const gammaAtT = (EaJ: number, TK: number): number =>
  Math.exp(((EaJ / R) * 10) / (TK * (TK + 10)));

/** Форма распределения Максвелла–Больцмана по энергиям, НОРМИРОВАННАЯ: ∫f dE = 1.
    f(E,T) = (2/√π)·(1/RT)·√x·e^(−x), x = E/(RT). Без 1/RT площадь росла бы с T
    («молекулы из ниоткуда») — баг, пойманный ревью Аргона. */
export const mbShape = (EJ: number, TK: number): number => {
  if (TK <= 0 || EJ <= 0) return 0; // страховка от NaN/Infinity (0*Infinity) при T≤0 или E≤0
  const x = EJ / budget(TK);
  return ((2 / Math.sqrt(Math.PI)) / budget(TK)) * Math.sqrt(Math.max(x, 0)) * Math.exp(-x);
};

/** Пик нормированного распределения (при x=0.5), для масштаба оси Y. */
export const mbPeak = (TK: number): number => mbShape(0.5 * budget(TK), TK);

/** erfc по аппроксимации Numerical Recipes (точность ~1e-7). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const y =
    t *
    Math.exp(
      -z * z - 1.26551223 +
        t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
          t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? y : 2 - y;
}

/** Точная доля «активного хвоста» 3D-распределения MB: P(E≥Ea) = erfc(√x) + (2/√π)·√x·e^(−x).
    Заменяет численный интеграл (давал ~4% ошибки против эталона — поймано тройной сверкой). */
export function tailFraction(EaJ: number, TK: number): number {
  if (TK <= 0) return 0; // страховка от NaN/Infinity при T≤0
  const x = Math.max(EaJ / budget(TK), 0);
  const s = Math.sqrt(x);
  return erfc(s) + (2 / Math.sqrt(Math.PI)) * s * Math.exp(-x);
}

/* Константы примеров методички (стр. 111). */
export const EX5 = { t1: 30, t2: 70, gamma: 2 } as const;
export const EX6 = { Ea1: 107_000, Ea2: 40_000, T: 310 } as const;

// ─────────────────────────────────────────────────────────────────────────────
// Тема 5, №5–8: log10-профиль, масштаб оси, ЗДМ, порядки реакций (расширение)
// ─────────────────────────────────────────────────────────────────────────────

/** Форма распределения МБ сразу в log10-пространстве, с полом yMaxLog − 4.5.
 *  Прямой расчёт через логарифмы: никогда не берём log10(0) и не возвращаем ±Infinity/NaN. */
export function mbShapeLog10(EJ: number, TK: number, yMaxLog: number): number {
  const floor = yMaxLog - 4.5;
  if (TK <= 0 || EJ <= 0) return floor;
  const rt = budget(TK);
  const x = EJ / rt;
  const log10f =
    Math.log10(2 / Math.sqrt(Math.PI)) - Math.log10(rt) + 0.5 * Math.log10(x) - x * Math.LOG10E;
  return Number.isFinite(log10f) ? Math.max(floor, log10f) : floor;
}

/** Правый край окна графика: Ea (кДж/моль) + не меньше 15 кДж/моль. */
export function zoomRightBound(Ea_kJ: number, T_hot_K: number): number {
  return Ea_kJ + Math.max(15, (5 * R * T_hot_K) / 1000);
}

/** Частица для закона действующих масс. */
export interface MassActionSpecies {
  id: string;
  C: number;
  /** Стехиометрический коэффициент. */
  nu: number;
  side: 'reactant' | 'product';
  /** Фаза: 's' и 'l' (твёрдые и чистые жидкости) не входят в Q. */
  phase?: 'g' | 'aq' | 's' | 'l';
}

/** Закон действующих масс с исключением твёрдых фаз и учётом давления газов.
 *  Газы входят эффективной концентрацией C·pressureFactor, поэтому суммарный
 *  показатель степени давления равен Δν(газ) = Σν(газ. продукты) − Σν(газ. реагенты). */
export function massActionQuotient(species: MassActionSpecies[], pressureFactor = 1): number {
  let q = 1;
  for (const s of species) {
    if (s.phase === 's' || s.phase === 'l') continue;
    const effective = s.phase === 'g' ? s.C * pressureFactor : s.C;
    if (effective <= 0) return s.side === 'product' ? 0 : Infinity;
    const term = Math.pow(effective, s.nu);
    q *= s.side === 'product' ? term : 1 / term;
  }
  return q;
}

export type ReactionOrder = 0 | 1 | 2;

/** Концентрация к моменту t для порядков 0, 1, 2. */
export function concAtTime(C0: number, k: number, t: number, order: ReactionOrder): number {
  if (order === 0) return Math.max(0, C0 - k * t); // физический пол: реагент не уходит в минус
  if (order === 1) return C0 * Math.exp(-k * t);
  return 1 / (1 / C0 + k * t);
}

/** Время полупревращения. */
export function halfLife(C0: number, k: number, order: ReactionOrder, preset: ConstantsPreset = 'iupac'): number {
  if (order === 0) return C0 / (2 * k);
  if (order === 1) return CONSTANTS[preset].ln2 / k; // pimu: 0.69, iupac: Math.LN2
  return 1 / (k * C0);
}

/** Время достижения доли превращения (для 1-го порядка при 75 % → 2·τ½). */
export function timeToConversion(
  C0: number,
  k: number,
  order: ReactionOrder,
  convertedFraction: number,
  preset: ConstantsPreset = 'iupac',
): number {
  const f = 1 - convertedFraction; // остаток
  const ln2 = CONSTANTS[preset].ln2;
  if (order === 0) return (C0 * convertedFraction) / k;
  // 1-й порядок: t = τ½·log₂(1/f), τ½ = ln2/k ⇒ t = −ln f / k (preset влияет на τ½, но не на t)
  if (order === 1) return halfLife(C0, k, 1, preset) * (Math.log(1 / f) / ln2);
  return (1 / (f * C0) - 1 / C0) / k;
}

/** Порядок реакции по временам полупревращения: OLS ln(τ½) от ln(C0), n = 1 − slope. */
export function determineOrderFromHalfLives(
  C0s: number[],
  tau05s: number[],
): { order: number; slope: number; r2: number } {
  if (C0s.length !== tau05s.length || C0s.length < 2) {
    throw new Error('determineOrderFromHalfLives: нужны два и более пар (C0, τ½) одинаковой длины');
  }
  const xs = C0s.map((c) => Math.log(c));
  const ys = tau05s.map((t) => Math.log(t));
  const n = xs.length;
  const xBar = xs.reduce((a, b) => a + b, 0) / n;
  const yBar = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - xBar) ** 2, 0);
  const sxy = xs.reduce((a, x, i) => a + (x - xBar) * (ys[i] - yBar), 0);
  const slope = sxy / sxx;
  const intercept = yBar - slope * xBar;
  const ssRes = ys.reduce((a, y, i) => a + (y - (intercept + slope * xs[i])) ** 2, 0);
  const ssTot = ys.reduce((a, y) => a + (y - yBar) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { order: 1 - slope, slope, r2 };
}

/** Экспоненциальный распад (радиоактивность): доля остатка через t при периоде полураспада tHalf. */
export function decayFraction(tHalf: number, t: number): number {
  return Math.pow(0.5, t / tHalf);
}

/** Время достижения заданной доли распада; preset задаёт ln2 (pimu 0.69 / iupac Math.LN2). */
export function decayTime(
  tHalf: number,
  decayedFraction: number,
  preset: ConstantsPreset = 'iupac',
): number {
  const ln2 = CONSTANTS[preset].ln2;
  return (tHalf * Math.log(1 / (1 - decayedFraction))) / ln2;
}
