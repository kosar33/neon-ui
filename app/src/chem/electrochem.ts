/** Тема 10: электрохимия — проводимость, ЭДС гальванического элемента, Нернст/Петерс,
 *  мембранный потенциал, ΔG и ln K, разведённый хлорсеребряный электрод. */

import { CONSTANTS, type ConstantsPreset } from '../core/units.js';
import { gcd } from '../lib/chem.js';
import { silverChlorideReferenceV, type AgClReferenceOptions } from './referenceData.js';

export type ConductivityUnit = 'S/cm' | 'S/m';
export type ConductivityMode = 'molar' | 'equivalent';

/** Перевод удельной проводимости в СИ (S/m). */
export function kappaToSI(kappa: number, unit: ConductivityUnit): number {
  return unit === 'S/cm' ? kappa * 100 : kappa;
}

/** Молярная (mode='molar') или эквивалентная (mode='equivalent') проводимость, S·м²/моль.
 *  C — молярная концентрация, моль/л; n_eq — число эквивалентов на моль. */
export function conductivity(
  kappa: number,
  C: number,
  unit: ConductivityUnit = 'S/m',
  mode: ConductivityMode = 'molar',
  n_eq = 1,
): number {
  const kSI = kappaToSI(kappa, unit);
  const C_m3 = C * 1000; // моль/л → моль/м³
  const denom = mode === 'molar' ? C_m3 : C_m3 * n_eq;
  return denom === 0 ? 0 : kSI / denom;
}

/** Степень диссоциации по отношению проводимостей: α = Λ/Λ₀. */
export function degreeOfDissociation(Lambda: number, Lambda0: number): number {
  return Lambda0 === 0 ? 0 : Lambda / Lambda0;
}

/** ЭДС гальванического элемента: E = E_катод − E_анод, неотрицательная (≥ 0). */
export function galvanicCellEMF(E_cathode: number, E_anode: number): number {
  return Math.max(0, E_cathode - E_anode);
}

/** Знаковое направление ОВР: E_окислитель − E_восстановитель (может быть < 0). */
export function redoxDirection(E_oxidizer: number, E_reducer: number): number {
  return E_oxidizer - E_reducer;
}

/** НОК наимменьшее общее кратное: n = lcm(n₁, n₂). */
export function lcm(a: number, b: number): number {
  if (a <= 0 || b <= 0) throw new Error('lcm: аргументы должны быть положительными');
  return (a * b) / gcd(a, b);
}

/** Потенциал Нернста при произвольной T: E = E° − (R·T/(n·F))·ln Q. */
export function nernstPotential(
  E0: number,
  n: number,
  T_K: number,
  Q: number,
  preset: ConstantsPreset = 'pimu',
): number {
  const { R, F } = CONSTANTS[preset];
  if (Q <= 0) return E0;
  return E0 - (R * T_K) / (n * F) * Math.log(Q);
}

/** Форма Петерса (десятичный логарифм): E = E° − (2.303·R·T/(n·F))·lg Q. */
export function petersPotential(
  E0: number,
  n: number,
  T_K: number,
  Q: number,
  preset: ConstantsPreset = 'pimu',
): number {
  const { R, F } = CONSTANTS[preset];
  if (Q <= 0) return E0;
  return E0 - (2.302585 * R * T_K) / (n * F) * Math.log10(Q);
}

/** Мембранный потенциал: φ_внутри − φ_снаружи = (R·T/(z·F))·ln(C_снаружи/C_внутри).
 *  Для K⁺ (0.14 внутри / 0.005 снаружи) → ≈ −89.0 мВ; для Ca²⁺ (2e-6 / 5e-4, z=2, 310 K) → ≈ +74.4 мВ. */
export function membranePotential(
  C_in: number,
  C_out: number,
  z: number,
  T_K: number,
  preset: ConstantsPreset = 'pimu',
): number {
  const { R, F } = CONSTANTS[preset];
  if (C_in <= 0 || C_out <= 0 || z === 0) return 0;
  return (R * T_K) / (z * F) * Math.log(C_out / C_in);
}

/** ΔG = −n·F·ΔE (Дж/моль). */
export function gibbsFromEMF(n: number, E: number, preset: ConstantsPreset = 'pimu'): number {
  return -n * CONSTANTS[preset].F * E;
}

/** ln K = n·F·ΔE°/(R·T). */
export function lnKFromEMF(n: number, E0: number, T_K: number, preset: ConstantsPreset = 'pimu'): number {
  const { R, F } = CONSTANTS[preset];
  return (n * F * E0) / (R * T_K);
}

/** K из ΔE°: K = exp(n·F·ΔE°/(R·T)). */
export function equilibriumFromEMF(n: number, E0: number, T_K: number, preset: ConstantsPreset = 'pimu'): number {
  return Math.exp(lnKFromEMF(n, E0, T_K, preset));
}

/** Потенциал хлорсеребряного электрода: 0.222 В (a(Cl⁻)=1) либо 0.201/0.197 В (насыщ. KCl). */
export function silverChloridePotential(
  preset: ConstantsPreset = 'pimu',
  opts: AgClReferenceOptions = {},
): number {
  return silverChlorideReferenceV(preset, opts);
}