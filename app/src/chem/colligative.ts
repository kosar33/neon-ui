/** Тема 7: коллигативные свойства — Генри, Бунзен/Оствальд, Сеченов, Рауль,
 *  криоскопия/эбулиоскопия, осмос, тоничность. */

import { tex, text, type StepTrace } from '../core/tokens.js';
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';
import { PHYSIOLOGICAL_37C } from './referenceData.js';

// ── Генри и Генри–Дальтон ────────────────────────────────────────────────────

/** Закон Генри: C = kH · p. */
export function henryConcentration(kH: number, p: number): number {
  return kH * p;
}

/** Обратный ход закона Генри: p = C / kH. */
export function henryPartialPressure(kH: number, C: number): number {
  return C / kH;
}

/** Закон Генри–Дальтона: p_i = x_i · P_общ. */
export function henryDaltonPartialPressure(x_i: number, P_total: number): number {
  return x_i * P_total;
}

// ── Бунзен / Оствальд ────────────────────────────────────────────────────────

/** Коэффициент абсорбции Оствальда: λ = α·(1 + tC/zeroC_K), где α = V_gas_0/V_liquid.
 *  Ноль Цельсия берётся из CONSTANTS[preset].zeroC_K (pimu: 273, iupac: 273.15) — ТЗ 2.1 #3.1. */
export function ostwaldAbsorption(V_gas_0: number, V_liquid: number, tC: number, preset: ConstantsPreset): number {
  const zero = CONSTANTS[preset].zeroC_K;
  return (V_gas_0 / V_liquid) * (1 + tC / zero);
}

/** Коэффициент Бунзена: объём газа, приведённый к нормальным условиям, на единицу объёма жидкости. */
export function bunsenAbsorption(V_gas_norm: number, V_liquid: number): number {
  return V_gas_norm / V_liquid;
}

// ── Сеченов ──────────────────────────────────────────────────────────────────

export type SechenovBase = 'log10' | 'ln';

/** Уравнение Сеченова: log(S₀/S) = k·C. База логарифма задаётся явно (по умолчанию log10). */
export function sechenovSolubility(S0: number, k: number, C: number, base: SechenovBase = 'log10'): number {
  const logRatio = k * C;
  return base === 'log10' ? S0 / Math.pow(10, logRatio) : S0 / Math.exp(logRatio);
}

/** Обратный ход: коэффициент k по двум растворимостям. */
export function sechenovK(S0: number, S: number, C: number, base: SechenovBase = 'log10'): number {
  const lg = base === 'log10' ? Math.log10 : Math.log;
  return lg(S0 / S) / C;
}

// ── Рауль и Вант-Гофф (i) ────────────────────────────────────────────────────

/** Закон Рауля: p = p₀ · x_растворителя. */
export function raoultPressure(p0: number, x_solvent: number): number {
  return p0 * x_solvent;
}

/** Понижение давления пара: Δp = p₀ · x_растворённого. */
export function raoultLowering(p0: number, x_solute: number): number {
  return p0 * x_solute;
}

/** Изотонический коэффициент: i = 1 + α·(n − 1). */
export function vantHoffI(n: number, alpha: number): number {
  return 1 + alpha * (n - 1);
}

// ── Криоскопия / эбулиоскопия ────────────────────────────────────────────────

export interface ColligativePoint {
  T_C: number;
  deltaT: number;
  trace: StepTrace[];
}

/** T_зам = T0_зам − K·Cm·i. */
export function freezingPoint(T0_freeze_C: number, K_cryo: number, Cm: number, i = 1): ColligativePoint {
  const deltaT = K_cryo * Cm * i;
  return {
    T_C: T0_freeze_C - deltaT,
    deltaT,
    trace: [
      {
        meaning: 'Понижение температуры замерзания: ΔT = K·Cm·i',
        symbolic: [tex('T_{\\text{зам}} = T^0_{\\text{зам}} - K\\,C_m\\,i')],
        substitution: [tex(`T = ${T0_freeze_C} - ${K_cryo} \\cdot ${Cm} \\cdot ${i}`)],
        result: [tex(`T_{\\text{зам}} = ${(T0_freeze_C - deltaT).toFixed(3)}\\,^{\\circ}\\text{C}`)],
      },
    ],
  };
}

/** T_кип = T0_кип + K·Cm·i. */
export function boilingPoint(T0_boil_C: number, K_ebul: number, Cm: number, i = 1): ColligativePoint {
  const deltaT = K_ebul * Cm * i;
  return {
    T_C: T0_boil_C + deltaT,
    deltaT,
    trace: [
      {
        meaning: 'Повышение температуры кипения: ΔT = K·Cm·i',
        symbolic: [tex('T_{\\text{кип}} = T^0_{\\text{кип}} + K\\,C_m\\,i')],
        substitution: [tex(`T = ${T0_boil_C} + ${K_ebul} \\cdot ${Cm} \\cdot ${i}`)],
        result: [tex(`T_{\\text{кип}} = ${(T0_boil_C + deltaT).toFixed(3)}\\,^{\\circ}\\text{C}`)],
      },
    ],
  };
}

// ── Осмос ────────────────────────────────────────────────────────────────────

/** Осмотическое давление, кПа: π = i·C·R·T (C в моль/л, R = 8.314 кПа·л/(моль·К)). */
export function osmoticPressure_kPa(C: number, T_K: number, i = 1, preset: ConstantsPreset = 'pimu'): number {
  return i * C * CONSTANTS[preset].R * T_K;
}

/** Осмотическое давление, атм: π = i·C·R_atm·T. */
export function osmoticPressure_atm(C: number, T_K: number, i = 1, preset: ConstantsPreset = 'pimu'): number {
  return i * C * CONSTANTS[preset].R_atm * T_K;
}

/** Осмолярность, мОсмоль/л: суммарная концентрация частиц. */
export function osmolarity_mOsm_per_L(particleConcentrations_mol_per_L: number[]): number {
  return particleConcentrations_mol_per_L.reduce((a, c) => a + c, 0) * 1000;
}

/** Перевод мм рт. ст. → кПа (1 мм рт. ст. = 0.133322 кПа). */
export function mmHgToKPa(mmHg: number): number {
  return mmHg * 0.133322;
}

/** Обратный перевод кПа → мм рт. ст. */
export function kPaToMmHg(kPa: number): number {
  return kPa / 0.133322;
}

export type Tonicity = 'hypotonic_hemolysis' | 'isotonic' | 'hypertonic_plasmolysis';

/** Классификация по осмолярности (норма [285, 295] мОсмоль/л). */
export function classifyTonicityByOsmolarity(osm_mOsm_per_L: number): Tonicity {
  const [lo, hi] = PHYSIOLOGICAL_37C.osmolarityRange_mOsm_per_L;
  if (osm_mOsm_per_L < lo) return 'hypotonic_hemolysis';
  if (osm_mOsm_per_L > hi) return 'hypertonic_plasmolysis';
  return 'isotonic';
}

/** Классификация по осмотическому давлению, кПа (норма [740, 780] кПа). */
export function classifyTonicityByPressure_kPa(kPa: number): Tonicity {
  const [lo, hi] = PHYSIOLOGICAL_37C.pressureRange_kPa;
  if (kPa < lo) return 'hypotonic_hemolysis';
  if (kPa > hi) return 'hypertonic_plasmolysis';
  return 'isotonic';
}

/** Классификация по осмотическому давлению, атм (норма [7.4, 7.7] атм). */
export function classifyTonicityByPressure_atm(atm: number): Tonicity {
  const [lo, hi] = PHYSIOLOGICAL_37C.pressureRange_atm;
  if (atm < lo) return 'hypotonic_hemolysis';
  if (atm > hi) return 'hypertonic_plasmolysis';
  return 'isotonic';
}

/** Сводная проверка: согласованы ли классификаторы по осмолярности и по давлению (37 °C). */
export function tonicityReport(
  osm_mOsm_per_L: number,
  preset: ConstantsPreset = 'pimu',
): { osmolarity: Tonicity; pressure_kPa: Tonicity; pressure_atm: Tonicity; pi_kPa: number; trace: StepTrace[] } {
  const C = osm_mOsm_per_L / 1000;
  const pi_kPa = osmoticPressure_kPa(C, PHYSIOLOGICAL_37C.T_K, 1, preset);
  return {
    osmolarity: classifyTonicityByOsmolarity(osm_mOsm_per_L),
    pressure_kPa: classifyTonicityByPressure_kPa(pi_kPa),
    pressure_atm: classifyTonicityByPressure_atm(osmoticPressure_atm(C, PHYSIOLOGICAL_37C.T_K, 1, preset)),
    pi_kPa,
    trace: [
      {
        meaning: 'Осмотическое давление раствора при 37 °C',
        symbolic: [tex('\\pi = i\\,C\\,R\\,T')],
        substitution: [text(`π = ${C} · 8.314 · ${PHYSIOLOGICAL_37C.T_K} = ${pi_kPa.toFixed(2)} кПа`)],
        result: [text(`${classifyTonicityByOsmolarity(osm_mOsm_per_L)}`)],
      },
    ],
  };
}

// ── Обратные хелперы: молярная масса по коллигативным свойствам ───────────────

/** Молярная масса неэлектролита по криоскопии: M = i·K_зам·m_сол·1000/(ΔT·m_р-ля).
 *  (m_сол в г, m_р-ля в кг, ΔT в K; результат в г/моль.) */
export function molarMassFromCryoscopy(
  K_cryo: number,
  m_solute_g: number,
  m_solvent_kg: number,
  deltaT_K: number,
  i = 1,
): number {
  if (!(K_cryo > 0) || !(m_solute_g > 0) || !(m_solvent_kg > 0) || !(deltaT_K > 0)) {
    throw new Error('molarMassFromCryoscopy: все величины должны быть > 0');
  }
  return (i * K_cryo * m_solute_g) / (deltaT_K * m_solvent_kg);
}

/** Молярная масса по осмотическому давлению: M = i·m·R·T/(P·V). */
export function molarMassFromOsmotic(
  m_solute_g: number,
  V_L: number,
  P_val: number,
  T_K: number,
  unit: 'kPa' | 'atm' = 'kPa',
  i = 1,
  preset: ConstantsPreset = 'pimu',
): number {
  if (!(m_solute_g > 0) || !(V_L > 0) || !(P_val > 0) || !(T_K > 0)) {
    throw new Error('molarMassFromOsmotic: все величины должны быть > 0');
  }
  const R = unit === 'atm' ? CONSTANTS[preset].R_atm : CONSTANTS[preset].R;
  return (i * m_solute_g * R * T_K) / (P_val * V_L);
}
