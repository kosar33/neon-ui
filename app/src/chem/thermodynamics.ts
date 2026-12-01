/** Тема 4: термодинамика (закон Гесса, ΔG, равновесная температура, энергетическая ценность). */

import { tex, text, type StepTrace } from '../core/tokens.js';
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';
import { THERMO_TABLE, type ThermoEntry } from './referenceData.js';

/** Слагаемое по справочной записи: id из THERMO_TABLE и стехиометрический коэффициент. */
export interface ThermoTerm {
  id: string;
  nu: number;
}

export interface HessResult {
  dH_J: number;
  dS_J_per_K: number;
  dG_J: number;
  trace: StepTrace[];
}

function entryOf(id: string): ThermoEntry {
  const e = THERMO_TABLE.find((x) => x.id === id);
  if (!e) throw new Error(`thermodynamics: нет записи ${id} в THERMO_TABLE`);
  return e;
}

/** ΔrX = Σν·X(продукты) − Σν·X(реагенты) по справочной таблице. */
function delta(products: ThermoTerm[], reactants: ThermoTerm[], pick: (e: ThermoEntry) => number): number {
  const sum = (terms: ThermoTerm[]) => terms.reduce((acc, t) => acc + t.nu * pick(entryOf(t.id)), 0);
  return sum(products) - sum(reactants);
}

function traceOf(label: string, dH_J: number, dS_J_per_K: number, dG_J: number): StepTrace[] {
  return [
    {
      meaning: label,
      symbolic: [tex('\\Delta_r H = \\sum \\nu_i \\Delta_f H_i')],
      substitution: [text(productsLine(dH_J, dS_J_per_K, dG_J))],
      result: [tex(`\\Delta_r H = ${(dH_J / 1000).toFixed(2)}\\,\\text{кДж}`)],
    },
  ];
}

function productsLine(dH_J: number, dS_J_per_K: number, dG_J: number): string {
  return `ΔH = ${(dH_J / 1000).toFixed(2)} кДж; ΔS = ${dS_J_per_K.toFixed(2)} Дж/К; ΔG = ${(dG_J / 1000).toFixed(2)} кДж`;
}

/** Закон Гесса через энтальпии образования. */
export function hessByFormation(products: ThermoTerm[], reactants: ThermoTerm[]): HessResult {
  const dH_J = delta(products, reactants, (e) => e.dHf_kJ) * 1000;
  const dS_J_per_K = delta(products, reactants, (e) => e.S_J_per_K);
  const dG_J = delta(products, reactants, (e) => e.dGf_kJ) * 1000;
  return { dH_J, dS_J_per_K, dG_J, trace: traceOf('Закон Гесса по теплотам образования', dH_J, dS_J_per_K, dG_J) };
}

/** Закон Гесса через энергии Гиббса образования. */
export function hessByGibbs(products: ThermoTerm[], reactants: ThermoTerm[]): HessResult {
  const r = hessByFormation(products, reactants);
  return { ...r, trace: traceOf('Закон Гесса по энергиям Гиббса образования', r.dH_J, r.dS_J_per_K, r.dG_J) };
}

/** Закон Гесса через теплоты сгорания: ΔH = Σν·ΔH_сгор(реагенты) − Σν·ΔH_сгор(продукты). */
export function hessByCombustion(
  products: ThermoTerm[],
  reactants: ThermoTerm[],
  combustion: Record<string, number>,
): HessResult {
  const sum = (terms: ThermoTerm[]) =>
    terms.reduce((acc, t) => {
      const q = combustion[t.id];
      if (q === undefined) throw new Error(`hessByCombustion: нет теплоты сгорания для ${t.id}`);
      return acc + t.nu * q;
    }, 0);
  const dH_J = (sum(reactants) - sum(products)) * 1000;
  const dS_J_per_K = delta(products, reactants, (e) => e.S_J_per_K);
  const dG_J = dH_J - 298.15 * dS_J_per_K;
  return { dH_J, dS_J_per_K, dG_J, trace: traceOf('Закон Гесса по теплотам сгорания', dH_J, dS_J_per_K, dG_J) };
}

/** Линейная комбинация реакций: ΔH = Σ factor·ΔH_i. */
export function hessLinearCombination(terms: { dH_J: number; factor: number }[]): HessResult {
  const dH_J = terms.reduce((acc, t) => acc + t.factor * t.dH_J, 0);
  return { dH_J, dS_J_per_K: 0, dG_J: dH_J, trace: traceOf('Линейная комбинация реакций', dH_J, 0, dH_J) };
}

/** ΔG = ΔH − T·ΔS (входы в СИ: Дж, Дж/К, К). */
export function gibbsDeltaG(
  dH_J: number,
  dS_J_per_K: number,
  T_K: number,
): { dG_J: number; spontaneous: boolean; equilibrium: boolean; trace: StepTrace[] } {
  const dG_J = dH_J - T_K * dS_J_per_K;
  return {
    dG_J,
    spontaneous: dG_J < 0,
    equilibrium: dG_J === 0,
    trace: [
      {
        meaning: 'Энергия Гиббса: ΔG = ΔH − T·ΔS',
        symbolic: [tex('\\Delta G = \\Delta H - T\\Delta S')],
        substitution: [tex(`\\Delta G = ${dH_J} - ${T_K} \\cdot ${dS_J_per_K}`)],
        result: [tex(`\\Delta G = ${(dG_J / 1000).toFixed(2)}\\,\\text{кДж}`)],
      },
    ],
  };
}

/** Температура равновесия T = ΔH/ΔS. При |ΔS| < 1e-9 — null (не Infinity и не NaN). */
export function equilibriumTemperature(
  dH_J: number,
  dS_J_per_K: number,
): { T_K: number | null; trace: StepTrace[] } {
  if (Math.abs(dS_J_per_K) < 1e-9) {
    return {
      T_K: null,
      trace: [
        {
          meaning: 'Температура равновесия не определена: ΔS ≈ 0',
          symbolic: [tex('T = \\frac{\\Delta H}{\\Delta S}')],
          substitution: [text(`ΔS = ${dS_J_per_K} → деление невозможно`)],
          result: [text('T = null (равновесие не достигается сменой температуры)')],
        },
      ],
    };
  }
  const T_K = dH_J / dS_J_per_K;
  return {
    T_K,
    trace: [
      {
        meaning: 'Температура равновесия',
        symbolic: [tex('T = \\frac{\\Delta H}{\\Delta S}')],
        substitution: [tex(`T = \\frac{${dH_J}}{${dS_J_per_K}}`)],
        result: [tex(`T = ${T_K.toFixed(1)}\\,\\text{К}`)],
      },
    ],
  };
}

export type GibbsQuadrant =
  | 'always_spontaneous'
  | 'never_spontaneous'
  | 'spontaneous_high_T'
  | 'spontaneous_low_T'
  | 'at_equilibrium_any_T';

/** Классификация по знакам (ΔH, ΔS) + порог T = ΔH/ΔS. */
export function classifyGibbsQuadrant(
  dH_J: number,
  dS_J_per_K: number,
): { quadrant: GibbsQuadrant; temperatureThreshold_K: number | null } {
  const threshold = Math.abs(dS_J_per_K) < 1e-9 ? null : dH_J / dS_J_per_K;
  if (Math.abs(dH_J) < 1e-9 && Math.abs(dS_J_per_K) < 1e-9) {
    return { quadrant: 'at_equilibrium_any_T', temperatureThreshold_K: null };
  }
  if (dH_J < 0 && dS_J_per_K > 0) return { quadrant: 'always_spontaneous', temperatureThreshold_K: threshold };
  if (dH_J > 0 && dS_J_per_K < 0) return { quadrant: 'never_spontaneous', temperatureThreshold_K: threshold };
  if (dH_J > 0 && dS_J_per_K > 0) return { quadrant: 'spontaneous_high_T', temperatureThreshold_K: threshold };
  if (dH_J < 0 && dS_J_per_K < 0) return { quadrant: 'spontaneous_low_T', temperatureThreshold_K: threshold };
  // Вырожденные случаи: ΔH = 0 или ΔS = 0
  if (Math.abs(dH_J) < 1e-9) {
    return { quadrant: dS_J_per_K > 0 ? 'always_spontaneous' : 'never_spontaneous', temperatureThreshold_K: null };
  }
  return { quadrant: dH_J < 0 ? 'always_spontaneous' : 'never_spontaneous', temperatureThreshold_K: null };
}

// ─────────────────────────────────────────────────────────────────────────────
// Энергетическая ценность (Тема 4, Задача 13)
// ─────────────────────────────────────────────────────────────────────────────

export interface MacroNutrientSpec {
  /** ккал на грамм (калориметрическая, «теоретическая» ценность). */
  kcal: number;
  /** Коэффициент усвоения. */
  dig: number;
}

export interface MacroNutritionSpec {
  fat: MacroNutrientSpec;
  carb: MacroNutrientSpec;
  protein: MacroNutrientSpec;
}

export const MACRO_NUTRITION: MacroNutritionSpec = {
  fat: { kcal: 9.0, dig: 0.94 },
  carb: { kcal: 3.75, dig: 0.956 },
  protein: { kcal: 4.0, dig: 0.845 },
};

/** Удельная ценность в кДж/г (Задача 13) — ОТДЕЛЬНАЯ таблица, не производная от ккал·4.184. */
export const MACRO_KJ_PER_G = { fat: 39.8, carb: 17.2, protein: 17.2 } as const;

export interface Portion {
  fat_g: number;
  carb_g: number;
  protein_g: number;
}

export interface EnergyResult {
  theoretical: number;
  digestible: number;
  unit: 'kcal' | 'kJ';
  trace: StepTrace[];
}

/** Энергетическая ценность порции: режим ккал (с усвоением) или кДж/г. */
export function energyValue(portion: Portion, mode: 'kcal' | 'kJ_per_g'): EnergyResult {
  if (mode === 'kJ_per_g') {
    const theoretical = portion.fat_g * MACRO_KJ_PER_G.fat + portion.carb_g * MACRO_KJ_PER_G.carb + portion.protein_g * MACRO_KJ_PER_G.protein;
    const digestible =
      portion.fat_g * MACRO_KJ_PER_G.fat * MACRO_NUTRITION.fat.dig +
      portion.carb_g * MACRO_KJ_PER_G.carb * MACRO_NUTRITION.carb.dig +
      portion.protein_g * MACRO_KJ_PER_G.protein * MACRO_NUTRITION.protein.dig;
    return {
      theoretical,
      digestible,
      unit: 'kJ',
      trace: [
        {
          meaning: 'Энергетическая ценность в кДж/г (39.8 / 17.2 / 17.2)',
          symbolic: [tex('Q = \\sum m_i \\cdot q_i')],
          substitution: [text(`Q = ${theoretical.toFixed(1)} кДж (теор.), ${digestible.toFixed(1)} кДж (усв.)`)],
          result: [tex(`Q = ${theoretical.toFixed(1)}\\,\\text{кДж}`)],
        },
      ],
    };
  }
  const theoretical = portion.fat_g * MACRO_NUTRITION.fat.kcal + portion.carb_g * MACRO_NUTRITION.carb.kcal + portion.protein_g * MACRO_NUTRITION.protein.kcal;
  const digestible =
    portion.fat_g * MACRO_NUTRITION.fat.kcal * MACRO_NUTRITION.fat.dig +
    portion.carb_g * MACRO_NUTRITION.carb.kcal * MACRO_NUTRITION.carb.dig +
    portion.protein_g * MACRO_NUTRITION.protein.kcal * MACRO_NUTRITION.protein.dig;
  return {
    theoretical,
    digestible,
    unit: 'kcal',
    trace: [
      {
        meaning: 'Энергетическая ценность в ккал (9.0 / 3.75 / 4.0 с учётом усвоения)',
        symbolic: [tex('Q = \\sum m_i \\cdot q_i \\cdot \\eta_i')],
        substitution: [text(`Q = ${theoretical.toFixed(1)} ккал (теор.), ${digestible.toFixed(1)} ккал (усв.)`)],
        result: [tex(`Q = ${digestible.toFixed(1)}\\,\\text{ккал}`)],
      },
    ],
  };
}

/** Перевод ккал → кДж по термохимической калории 4.184. */
export function kcalToKJ(kcal: number): number {
  return kcal * 4.184;
}

/** 25 °C в Кельвинах для пресета (pimu: 273 + 25 = 298; iupac: 273.15 + 25 = 298.15). */
export function temperature25C(preset: ConstantsPreset): number {
  return CONSTANTS[preset].zeroC_K + 25;
}
