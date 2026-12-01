/** Тема 6: химическое равновесие — реакционная дробь, изотерма/изобара,
 *  универсальный перепараметризованный log-delta ICE-решатель.
 *
 *  Ключевая идея решателя (ТЗ №2): не вычитать близкие числа. Вместо x считаем
 *  δ = |x − x_boundary| в логарифмическом масштабе u = ln δ, а концентрации
 *  восстанавливаем по формулам (C_i0 − ν_i·x_base) ± ν_i·e^u, что позволяет
 *  устойчиво решать задачи с K_c от 1e-50 до 1e+50.
 */

import { text, tex, type StepTrace } from '../core/tokens.js';
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';

/** Частица в ICE-постановке. */
export interface IceSpecies {
  id: string;
  /** Начальная концентрация, моль/л. */
  C0: number;
  /** Стехиометрический коэффициент (всегда > 0). */
  nu: number;
  side: 'reactant' | 'product';
  /** Фаза: 's' и 'l' не входят в Q (твёрдые и чистые жидкости). */
  phase?: 'g' | 'aq' | 's' | 'l';
}

export interface IceResult {
  /** Сдвиг реакции x (моль/л). */
  x: number;
  concentrations: Record<string, number>;
  Q: number;
  K: number;
  /** |Q − K|/K, посчитанная устойчиво через expm1(lnQ − lnK). */
  relativeError: number;
  iterations: number;
  branch: 'upper' | 'lower';
  trace: StepTrace[];
}

/** Концентрации при заданном сдвиге x. */
function concentrationsAt(species: IceSpecies[], x: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of species) out[s.id] = s.side === 'reactant' ? s.C0 - s.nu * x : s.C0 + s.nu * x;
  return out;
}

/** ln Q (твёрдые и чистые жидкости не входят). Возвращает ±Infinity в вырожденных случаях. */
function lnQ(species: IceSpecies[], conc: Record<string, number>): number {
  let sum = 0;
  for (const s of species) {
    if (s.phase === 's' || s.phase === 'l') continue;
    const c = conc[s.id];
    if (c <= 0) return s.side === 'product' ? -Infinity : Infinity;
    sum += (s.side === 'product' ? 1 : -1) * s.nu * Math.log(c);
  }
  return sum;
}

/** Границы интервала сдвига: x_min — по продуктам, x_max — по реагентам. */
function extentBounds(species: IceSpecies[]): { x_min: number; x_max: number } {
  let x_min = 0;
  let x_max = Number.POSITIVE_INFINITY;
  for (const s of species) {
    if (s.side === 'reactant' && s.nu > 0) x_max = Math.min(x_max, s.C0 / s.nu);
    if (s.side === 'product' && s.nu > 0) x_min = Math.max(x_min, -s.C0 / s.nu);
  }
  if (!Number.isFinite(x_max)) x_max = x_min + 1;
  return { x_min, x_max };
}

/** Концентрации при δ у границы — формулы ТЗ без вычитания близких чисел. */
function concentrationsAtDelta(
  species: IceSpecies[],
  delta: number,
  branch: 'upper' | 'lower',
  x_min: number,
  x_max: number,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of species) {
    if (branch === 'upper') {
      // x = x_max − δ  ⇒  реагент: (C0 − ν·x_max) + ν·δ; продукт: (C0 + ν·x_max) − ν·δ
      out[s.id] = s.side === 'reactant' ? s.C0 - s.nu * x_max + s.nu * delta : s.C0 + s.nu * x_max - s.nu * delta;
    } else {
      // x = x_min + δ  ⇒  реагент: (C0 − ν·x_min) − ν·δ; продукт: (C0 + ν·x_min) + ν·δ
      out[s.id] = s.side === 'reactant' ? s.C0 - s.nu * x_min - s.nu * delta : s.C0 + s.nu * x_min + s.nu * delta;
    }
  }
  return out;
}

/** Решение ICE: f(x) = ln Q(x) − ln K_c, бисекция по u = ln δ. */
export function solveEquilibriumICE(
  species: IceSpecies[],
  K: number,
  options: { steps?: number; tolerance?: number } = {},
): IceResult {
  const steps = options.steps ?? 80;
  const tolerance = options.tolerance ?? 1e-13;
  const { x_min, x_max } = extentBounds(species);
  const span = x_max - x_min;
  if (!(K > 0) || !(span > 0)) throw new Error('solveEquilibriumICE: нужны K > 0 и непустой интервал сдвига');
  const lnK = Math.log(K);

  const fAtDelta = (delta: number, branch: 'upper' | 'lower'): number => {
    const conc = concentrationsAtDelta(species, delta, branch, x_min, x_max);
    return lnQ(species, conc) - lnK;
  };

  const branch: 'upper' | 'lower' =
    lnQ(species, concentrationsAt(species, x_min + span / 2)) - lnK < 0 ? 'upper' : 'lower';

  // Бисекция по u = ln δ, δ ∈ [span·1e-18, span]. Знак f на левой границе определяет направление поиска.
  // δ может быть сколь угодно малой: для K_c = 1e-50 корень лежит при δ ≈ 2.6e-25 (≈ 300 декад запаса)
  let uLo = Math.log(span) - 300 * Math.LN10;
  let uHi = Math.log(span);
  const fLo0 = fAtDelta(Math.exp(uLo), branch);
  const increasing = fLo0 < 0; // f растёт с δ (ветвь lower) либо убывает (ветвь upper)
  let iterations = 0;
  for (let i = 0; i < steps; i++) {
    iterations++;
    const uMid = (uLo + uHi) / 2;
    const f = fAtDelta(Math.exp(uMid), branch);
    if (Math.abs(f) < tolerance) {
      uLo = uMid;
      uHi = uMid;
      break;
    }
    // increasing: f<0 ⇒ корень правее; убывает: f>0 ⇒ корень правее
    const rootIsRight = increasing ? f < 0 : f > 0;
    if (rootIsRight) uLo = uMid;
    else uHi = uMid;
  }
  const delta = Math.exp((uLo + uHi) / 2);
  const x = branch === 'upper' ? x_max - delta : x_min + delta;
  const conc = concentrationsAtDelta(species, delta, branch, x_min, x_max);
  const lnQv = lnQ(species, conc);
  const Q = Number.isFinite(lnQv) ? Math.exp(lnQv) : lnQv > 0 ? Infinity : 0;
  const relativeError = Number.isFinite(lnQv) ? Math.abs(Math.expm1(lnQv - lnK)) : Infinity;

  return {
    x,
    concentrations: conc,
    Q,
    K,
    relativeError,
    iterations,
    branch,
    trace: [
      {
        meaning: 'Решение ICE в log-пространстве (δ = |x − граница|, u = ln δ)',
        symbolic: [tex('K_c = \\frac{\\prod [\\text{прод}]^{\\nu}}{\\prod [\\text{реаг}]^{\\nu}}')],
        substitution: [text(`ветвь: ${branch}; δ = ${delta.toExponential(6)}; x = ${x.toExponential(6)}`)],
        result: [text(`Q = ${Q.toExponential(6)} при K_c = ${K.toExponential(6)}; |Q−K|/K = ${relativeError.toExponential(3)}`)],
      },
    ],
  };
}

/** Реакционная дробь Q по текущим концентрациям. */
export function reactionQuotient(species: IceSpecies[], concentrations: Record<string, number>): number {
  const l = lnQ(species, concentrations);
  return Number.isFinite(l) ? Math.exp(l) : l > 0 ? Infinity : 0;
}

/** Изотерма: K = exp(−ΔG/(R·T)). */
export function equilibriumConstantFromGibbs(dG_J: number, T_K: number, preset: ConstantsPreset = 'iupac'): number {
  const R = CONSTANTS[preset].R;
  return Math.exp(-dG_J / (R * T_K));
}

/** Изобара Вант-Гоффа: ln(K2/K1) = (ΔH/R)·(1/T1 − 1/T2). */
export function vanTHoffIsobar(
  dH_J: number,
  T1_K: number,
  T2_K: number,
  K1: number,
  preset: ConstantsPreset = 'iupac',
): number {
  const R = CONSTANTS[preset].R;
  const lnK2 = Math.log(K1) + (dH_J / R) * (1 / T1_K - 1 / T2_K);
  return Math.exp(lnK2);
}

/** Сравнение Q и K: направление сдвига. */
export function equilibriumDirection(Q: number, K: number): 'forward' | 'reverse' | 'equilibrium' {
  if (Q < K) return 'forward';
  if (Q > K) return 'reverse';
  return 'equilibrium';
}
