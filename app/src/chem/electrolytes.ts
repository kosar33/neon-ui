/** Темы 8–9: электролиты — ионная сила и активности, трёхзонный контракт слабых
 *  электролитов, растворимость через log-space бисекцию, гидролиз, буферы. */

import { tex, text, type StepTrace } from '../core/tokens.js';
import { KIELLAND_TABLE, ionicStrength } from './referenceData.js';
import { solveProtolytic } from './protolyticSolver.js';

export { ionicStrength };

// ── Активности ────────────────────────────────────────────────────────────────

export type ActivityMode = 'debye_huckel' | 'davies' | 'kielland_table';

export interface ActivityResult {
  /** Коэффициент активности f (γ). */
  f: number;
  mode: ActivityMode;
  /** Предупреждение, если модель применена вне области применимости. */
  warning: string | null;
  trace: StepTrace[];
}

const A_DH = 0.51;

/** Предельное (1-е) приближение Дебая–Хюккеля: lg f = −0.51·z²·√I. */
function lgDebyeHuckel1(I: number, z: number): number {
  return -A_DH * z * z * Math.sqrt(I);
}

/** Уравнение Дэвиса: lg f = −0.51·z²·(√I/(1+√I) − 0.3·I). */
function lgDavies(I: number, z: number): number {
  const s = Math.sqrt(I);
  return -A_DH * z * z * (s / (1 + s) - 0.3 * I);
}

/** Интерполяция таблицы Килланда по ионной силе (линейно по I, за границами — крайние значения). */
function fKielland(I: number, z: number): number {
  const key: 'f1' | 'f2' | 'f3' | null = Math.abs(z) === 1 ? 'f1' : Math.abs(z) === 2 ? 'f2' : Math.abs(z) === 3 ? 'f3' : null;
  if (!key) return Math.pow(10, lgDavies(I, z)); // для |z| > 3 таблицы нет — Дэвис
  const rows = KIELLAND_TABLE;
  if (I <= rows[0].I) return rows[0][key];
  if (I >= rows[rows.length - 1].I) return rows[rows.length - 1][key];
  for (let i = 1; i < rows.length; i++) {
    if (I <= rows[i].I) {
      const t = (I - rows[i - 1].I) / (rows[i].I - rows[i - 1].I);
      return rows[i - 1][key] + t * (rows[i][key] - rows[i - 1][key]);
    }
  }
  return rows[rows.length - 1][key];
}

/** Коэффициент активности с выбором модели и предупреждением о выходе из области применимости. */
export function activityCoefficient(I: number, z: number, mode: ActivityMode = 'davies'): ActivityResult {
  let f: number;
  let warning: string | null = null;
  if (mode === 'debye_huckel') {
    if (I > 0.01) warning = `1-е приближение Дебая–Хюккеля применимо при I ≤ 0.01; здесь I = ${I.toFixed(3)} — используйте Дэвиса или таблицу Килланда`;
    f = Math.pow(10, lgDebyeHuckel1(I, z));
  } else if (mode === 'kielland_table') {
    f = fKielland(I, z);
    if (I > 0.1) warning = `таблица Килланда приведена до I = 0.1; при I = ${I.toFixed(3)} значения экстраполированы краем таблицы`;
  } else {
    f = Math.pow(10, lgDavies(I, z));
  }
  return {
    f,
    mode,
    warning,
    trace: [
      {
        meaning: `Коэффициент активности (${mode})`,
        symbolic: [tex('\\lg f = -0.51 z^2 \\left(\\frac{\\sqrt{I}}{1+\\sqrt{I}} - 0.3I\\right)')],
        substitution: [text(`I = ${I}, z = ${z}, lg f = ${Math.log10(f).toFixed(4)}`)],
        result: [text(`f = ${f.toFixed(4)}`)],
      },
    ],
  };
}

// ── Трёхзонный контракт слабых электролитов ───────────────────────────────────

export type AlphaZone = 'dilute_limit' | 'mid_5_15' | 'protolytic';

export interface WeakElectrolyteAlpha {
  /** Степень диссоциации, принятая за рабочую. */
  alpha: number;
  zone: AlphaZone;
  /** Пара [приближение Освальда, точное квадратное] для зоны 5–15 %. */
  pair: [number, number] | null;
  pH: number;
  trace: StepTrace[];
}

/** Приближение Освальда: α ≈ √(Ka/C). */
export function alphaOstwald(Ka: number, C: number): number {
  return Math.sqrt(Ka / C);
}

/** Точное решение квадратного уравнения Ka = C·α²/(1 − α). */
export function alphaQuadratic(Ka: number, C: number): number {
  const disc = Ka * Ka + 4 * Ka * C;
  return (-Ka + Math.sqrt(disc)) / (2 * C);
}

/** Трёхзонный контракт: < 5 % — предел разбавления; 5–15 % — пара чисел в трассе; > 15 % или C ≤ 1e-6 — протолитический решатель. */
export function weakElectrolyteAlpha(C: number, Ka: number, pKw = 14): WeakElectrolyteAlpha {
  const approx = alphaOstwald(Ka, C);
  const exact = alphaQuadratic(Ka, C);
  if (C <= 1e-6 || exact > 0.15) {
    const res = solveProtolytic({ pKw, acids: [{ C, pKas: [-Math.log10(Ka)] }] });
    const alphaSolver = res.H_conc / C;
    return {
      alpha: alphaSolver,
      zone: 'protolytic',
      pair: null,
      pH: res.pH,
      trace: [
        {
          meaning: 'Зона протолитического решателя (α > 15 % или C ≤ 1e-6)',
          symbolic: [tex('K_a = \\frac{C\\alpha^2}{1-\\alpha}')],
          substitution: [text(`C = ${C}, Ka = ${Ka.toExponential(3)} → α_реш = ${alphaSolver.toFixed(4)}`)],
          result: [text(`pH = ${res.pH.toFixed(3)}`)],
        },
      ],
    };
  }
  const pH_approx = -Math.log10(approx * C);
  if (exact < 0.05) {
    return {
      alpha: approx,
      zone: 'dilute_limit',
      pair: null,
      pH: pH_approx,
      trace: [
        {
          meaning: 'Предел разбавления: α < 5 %, работает α ≈ √(Ka/C)',
          symbolic: [tex('\\alpha \\approx \\sqrt{K_a/C}')],
          substitution: [text(`α_прибл = ${(approx * 100).toFixed(2)} %, α_точн = ${(exact * 100).toFixed(2)} %`)],
          result: [text(`pH = ${pH_approx.toFixed(3)}`)],
        },
      ],
    };
  }
  const pH_exact = -Math.log10(exact * C);
  return {
    alpha: exact,
    zone: 'mid_5_15',
    pair: [approx, exact],
    pH: pH_exact,
    trace: [
      {
        meaning: 'Зона 5–15 %: приводится пара чисел (приближение Освальда и точное квадратное)',
        symbolic: [tex('K_a = \\frac{C\\alpha^2}{1-\\alpha}')],
        substitution: [text(`α_прибл = ${(approx * 100).toFixed(2)} % → pH = ${pH_approx.toFixed(2)}; α_точн = ${(exact * 100).toFixed(2)} % → pH = ${pH_exact.toFixed(2)}`)],
        result: [text(`pH = ${pH_exact.toFixed(2)}`)],
      },
    ],
  };
}

// ── Растворимость через log-space бисекцию ────────────────────────────────────

export interface SolubilityResult {
  /** Молярная растворимость S, моль/л. */
  S: number;
  residual: number;
  iterations: number;
  trace: StepTrace[];
}

/** Симметричная log-space бисекция уравнения (a·S + C_кат)^a · (b·S + C_ан)^b = Ks на [1e-60, 10]. */
export function solubilityFromKs(
  Ks: number,
  a: number,
  b: number,
  catExcess = 0,
  anExcess = 0,
  steps = 200,
): SolubilityResult {
  const lnKs = Math.log(Ks);
  const g = (lnS: number): number => {
    const S = Math.exp(lnS);
    const cat = a * S + catExcess;
    const an = b * S + anExcess;
    if (cat <= 0 || an <= 0) return -Infinity;
    return a * Math.log(cat) + b * Math.log(an) - lnKs;
  };
  let lo = Math.log(1e-60);
  let hi = Math.log(10);
  let iterations = 0;
  for (let i = 0; i < steps; i++) {
    iterations++;
    const mid = (lo + hi) / 2;
    const gm = g(mid);
    if (Math.abs(gm) < 1e-14) {
      lo = mid;
      hi = mid;
      break;
    }
    if (gm < 0) lo = mid;
    else hi = mid;
  }
  const lnS = (lo + hi) / 2;
  const S = Math.exp(lnS);
  return {
    S,
    residual: Math.abs(g(lnS)),
    iterations,
    trace: [
      {
        meaning: 'Растворимость из произведения растворимости (log-space бисекция по ln S)',
        symbolic: [tex('(aS + C_{\\text{кат}})^a (bS + C_{\\text{ан}})^b = K_s')],
        substitution: [text(`Ks = ${Ks.toExponential(3)}, a = ${a}, b = ${b}, избытки: ${catExcess} / ${anExcess}`)],
        result: [text(`S = ${S.toExponential(4)} моль/л`)],
      },
    ],
  };
}

/** Концентрация иона металла над осадком гидроксида: [M] = Ks/[OH]^n. */
export function metalHydroxideConcentration(Ks: number, n: number, OH: number): { M: number; residual: number } {
  const M = Ks / Math.pow(OH, n);
  const residual = Math.abs(M * Math.pow(OH, n) - Ks) / Ks;
  return { M, residual };
}

// ── Гидролиз и буферы ─────────────────────────────────────────────────────────

/** pH раствора соли, гидролизующейся по аниону (CH3COONa и т.п.), через протолитический решатель. */
export function saltHydrolysisPH(C: number, Ka: number, pKw = 14): number {
  // pKb сопряжённого основания = pKw − pKa; pKa = −lg Ka, поэтому pKb = pKw + lg Ka
  const pKb = pKw + Math.log10(Ka);
  return solveProtolytic({ pKw, bases: [{ C, pKbs: [pKb] }] }).pH;
}

/** Уравнение Гендерсона–Хассельбаха: pH = pKa + lg(C_осн/C_кисл). */
export function bufferPH(pKa: number, C_acid: number, C_base: number): number {
  return pKa + Math.log10(C_base / C_acid);
}

/** Буферная ёмкость слабокислотного буфера: β ≈ 2.303·(Ka·C·[H]/(Ka + [H])²). */
export function bufferCapacity(pKa: number, C_acid: number, C_base: number, pKw = 14): number {
  const Ka = Math.pow(10, -pKa);
  const H = Math.pow(10, -bufferPH(pKa, C_acid, C_base));
  const OH = Math.pow(10, -(pKw - bufferPH(pKa, C_acid, C_base)));
  const C = C_acid + C_base;
  // β = 2.303·(H + OH + Ka·C·H/(Ka + H)²) — вклад воды обязателен (ТЗ 2.1 #2.2)
  return 2.303 * (H + OH + (Ka * C * H) / Math.pow(Ka + H, 2));
}

/** Добавка сильной кислоты в буфер: проверка исчерпания буфера. */
export function bufferAfterStrongAcid(
  pKa: number,
  C_acid: number,
  C_base: number,
  addedStrongAcid: number,
): { pH: number; exhausted: boolean; remainingBase: number } {
  const remainingBase = C_base - addedStrongAcid;
  if (remainingBase <= 0) {
    // Буфер исчерпан: вся соль переведена в слабую кислоту (C_acid + C_base),
    // а избыток сильной кислоты (addedStrongAcid − C_base) учитывается как strongAnion.
    const pH = solveProtolytic({
      acids: [{ C: C_acid + C_base, pKas: [pKa] }],
      strongCationChargeConc: C_base,
      strongAnionChargeConc: addedStrongAcid,
    }).pH;
    return { pH, exhausted: true, remainingBase: 0 };
  }
  return { pH: bufferPH(pKa, C_acid + addedStrongAcid, remainingBase), exhausted: false, remainingBase };
}

/** Моли вещества по массе и молярной массе. */
export function molesFromMass(mass_g: number, molarMass: number): number {
  return mass_g / molarMass;
}

/** Объём раствора сильного основания для сдвига pH буфера на ΔpH (Пример 13 Т9).
 *  B — буферная ёмкость, моль/(л·pH); V_buf — объём буфера, л; C_н — концентрация добавки, моль/л.
 *  V = B·V_buf·ΔpH / C_н. */
export function volumeForBufferShift(
  B_mol_per_L: number,
  V_buf_L: number,
  deltaPH: number,
  C_n_added: number,
): number {
  if (C_n_added <= 0) throw new Error('volumeForBufferShift: C_н должна быть > 0');
  return (B_mol_per_L * V_buf_L * deltaPH) / C_n_added;
}
