/** Комплексообразование (№33–35): диссоциация комплекса по константе нестойкости.
 *
 *  K_нест · (C_к − x) = x · (C_л + n·x)^n,  где x = [M] — свободный металл ∈ (0, C_к),
 *  [ML_n] = C_к − x, [L] = C_л + n·x.
 *
 *  Бисекция по u = ln x на [ln 1e-60, ln C_к]; f(u) строго убывает, поэтому
 *  fm > 0 ⇒ uLo = uMid, иначе uHi = uMid. Логарифмическая параметризация позволяет
 *  одновременно ловить x ~ 1e-8 (малые K_нест) и x ~ C_к (большие K_нест). */

import { text, tex, type StepTrace } from '../core/tokens.js';

export interface ComplexResult {
  /** x = [M], свободный металл, моль/л. */
  x: number;
  /** [ML_n] = C_к − x. */
  complexConc: number;
  /** [L] = C_л + n·x. */
  free_L: number;
  /** Относительная невязка уравнения. */
  residual: number;
  iterations: number;
  trace: StepTrace[];
}

/** Решение K_нест·(C_к − x) = x·(C_л + n·x)^n бисекцией по u = ln x. */
export function solveComplexFormation(
  C_complex: number,
  C_L_excess: number,
  n: number,
  K_instab: number,
  options: { steps?: number; tolerance?: number } = {},
): ComplexResult {
  const steps = options.steps ?? 200;
  const tolerance = options.tolerance ?? 1e-14;
  if (C_complex <= 0 || K_instab <= 0 || n <= 0) {
    throw new Error('solveComplexFormation: нужны C_к > 0, K_нест > 0, n > 0');
  }
  const lnK = Math.log(K_instab);

  // f(u) = ln K + ln(C_к − e^u) − u − n·ln(C_л + n·e^u), u = ln x — строго убывает.
  const f = (u: number): number => {
    const x = Math.exp(u);
    const complexLeft = C_complex - x;
    if (complexLeft <= 0) return -Infinity; // x → C_к ⇒ f → −∞
    const freeL = C_L_excess + n * x;
    if (freeL <= 0) return Infinity;
    return lnK + Math.log(complexLeft) - u - n * Math.log(freeL);
  };

  let uLo = Math.log(1e-60);
  let uHi = Math.log(C_complex);
  let iterations = 0;
  for (let i = 0; i < steps; i++) {
    iterations++;
    const uMid = (uLo + uHi) / 2;
    const fm = f(uMid);
    if (!Number.isFinite(fm) || Math.abs(fm) < tolerance) {
      uLo = uMid;
      uHi = uMid;
      break;
    }
    if (fm > 0) uLo = uMid; // f убывает: f>0 ⇒ корень правее
    else uHi = uMid;
  }
  const x = Math.exp((uLo + uHi) / 2);
  const complexConc = C_complex - x;
  const free_L = C_L_excess + n * x;
  // Невязка в лог-пространстве — устойчива при x → 0 и при x → C_к.
  const lnLhs = lnK + (complexConc > 0 ? Math.log(complexConc) : -Infinity);
  const lnRhs = x > 0 && free_L > 0 ? Math.log(x) + n * Math.log(free_L) : -Infinity;
  const residual = Number.isFinite(lnLhs) && Number.isFinite(lnRhs) ? Math.abs(Math.expm1(lnLhs - lnRhs)) : Infinity;

  return {
    x,
    complexConc,
    free_L,
    residual,
    iterations,
    trace: [
      {
        meaning: 'Диссоциация комплекса: K_нест·(C_к − x) = x·(C_л + n·x)^n (бисекция по ln x)',
        symbolic: [tex('K_{\\text{нест}} = \\frac{[M][L]^n}{[ML_n]}')],
        substitution: [text(`C_к = ${C_complex}, C_л = ${C_L_excess}, n = ${n}, K_нест = ${K_instab.toExponential(4)}`)],
        result: [text(`[M] = ${x.toExponential(6)} моль/л; невязка = ${residual.toExponential(2)}`)],
      },
    ],
  };
}

/** Концентрация свободного лиганда: [L] = C_л + n·x. */
export function freeLigand(C_L_excess: number, n: number, x: number): number {
  return C_L_excess + n * x;
}

/** Степень диссоциации комплекса: α = x / C_к. */
export function complexDegree(C_complex: number, x: number): number {
  return C_complex === 0 ? 0 : x / C_complex;
}