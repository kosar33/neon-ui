/** Тема 1: растворы (концентрации, кристаллогидраты, смешивание, эквиваленты). */

import type { StepTrace } from '../core/tokens.js';
import { tex } from '../core/tokens.js';
import type { Fraction01, Liters, Grams, MolPerL, MolPerKg, GPerMl, GPerMol } from '../core/units.js';

/** Контекст эквивалентов (строго по стандарту ПИМУ / ИЮПАК). */
export interface EquivalenceContext {
  /** f_экв = 1/z <= 1. */
  f_equiv: number;
  /** M_экв = f_экв * M. */
  M_equiv: GPerMol;
  /** C_н = C / f_экв. */
  C_normal: MolPerL;
}

/** Расчёт массовой доли из массы растворённого вещества и массы раствора. */
export function omegaFromMasses(
  m_solute: Grams,
  m_solution: Grams
): { result: Fraction01; trace: StepTrace[] } {
  const omega = m_solute / m_solution;
  const trace: StepTrace[] = [
    {
      meaning: 'Массовая доля — отношение массы растворённого вещества к массе раствора',
      symbolic: [tex('\\omega = \\frac{m_{\\text{в-ва}}}{m_{\\text{р-ра}}}')],
      substitution: [tex(`\\omega = \\frac{${m_solute}}{${m_solution}}`)],
      result: [tex(`\\omega = ${omega.toFixed(4)}`)],
    },
  ];
  return { result: omega as Fraction01, trace };
}

/** Расчёт массы раствора из объёма и плотности. */
export function massFromVolumeDensity(
  V: Liters,
  rho: GPerMl
): { result: Grams; trace: StepTrace[] } {
  const V_ml = V * 1000;
  const m = rho * V_ml;
  const trace: StepTrace[] = [
    {
      meaning: 'Масса раствора = плотность × объём',
      symbolic: [tex('m = \\rho \\cdot V')],
      substitution: [tex(`m = ${rho} \\cdot ${V_ml}`)],
      result: [tex(`m = ${m.toFixed(2)}\\,\\text{г}`)],
    },
  ];
  return { result: m as Grams, trace };
}

/** Расчёт молярной концентрации из массовой доли, плотности и молярной массы. */
export function molarityFromOmega(
  omega: Fraction01,
  rho: GPerMl,
  M: GPerMol
): { result: MolPerL; trace: StepTrace[] } {
  const C = (omega * rho * 1000) / M;
  const trace: StepTrace[] = [
    {
      meaning: 'Молярная концентрация из массовой доли',
      symbolic: [tex('C = \\frac{\\omega \\cdot \\rho \\cdot 1000}{M}')],
      substitution: [tex(`C = \\frac{${omega} \\cdot ${rho} \\cdot 1000}{${M}}`)],
      result: [tex(`C = ${C.toFixed(4)}\\,\\text{моль/л}`)],
    },
  ];
  return { result: C as MolPerL, trace };
}

/** Расчёт моляльной концентрации из молярной, плотности и молярной массы. */
export function molalityFromMolarity(
  C: MolPerL,
  rho: GPerMl,
  M: GPerMol
): { result: MolPerKg; trace: StepTrace[] } {
  const C_m = C / (rho - (C * M) / 1000);
  const trace: StepTrace[] = [
    {
      meaning: 'Моляльная концентрация из молярной',
      symbolic: [tex('C_m = \\frac{C}{\\rho - \\frac{C \\cdot M}{1000}}')],
      substitution: [tex(`C_m = \\frac{${C}}{${rho} - \\frac{${C} \\cdot ${M}}{1000}}`)],
      result: [tex(`C_m = ${C_m.toFixed(4)}\\,\\text{моль/кг}`)],
    },
  ];
  return { result: C_m as MolPerKg, trace };
}

/** Расчёт массы кристаллогидрата из массы воды и массы раствора. */
export function crystallohydrateFromWater(
  m_solution: Grams,
  m_water: Grams
): { result: Grams; trace: StepTrace[] } {
  const m_cryst = m_solution - m_water;
  const trace: StepTrace[] = [
    {
      meaning: 'Масса кристаллогидрата = масса раствора − масса воды',
      symbolic: [tex('m_{\\text{крист}} = m_{\\text{р-ра}} - m_{\\text{воды}}')],
      substitution: [tex(`m_{\\text{крист}} = ${m_solution} - ${m_water}`)],
      result: [tex(`m_{\\text{крист}} = ${m_cryst.toFixed(2)}\\,\\text{г}`)],
    },
  ];
  return { result: m_cryst as Grams, trace };
}

/** Смешивание растворов (по массам): m_воды = ρ₂V₂ − ρ₁V₁. */
export function mixingSolutions(
  V1: Liters,
  rho1: GPerMl,
  V2: Liters,
  rho2: GPerMl
): { m_water: Grams; trace: StepTrace[] } {
  const V1_ml = V1 * 1000;
  const V2_ml = V2 * 1000;
  const m1 = rho1 * V1_ml;
  const m2 = rho2 * V2_ml;
  const m_water = m2 - m1;

  const trace: StepTrace[] = [
    {
      meaning: 'Масса добавленной воды при смешивании',
      symbolic: [tex('m_{\\text{воды}} = \\rho_2 V_2 - \\rho_1 V_1')],
      substitution: [tex(`m_{\\text{воды}} = ${rho2} \\cdot ${V2_ml} - ${rho1} \\cdot ${V1_ml}`)],
      result: [tex(`m_{\\text{воды}} = ${m_water.toFixed(2)}\\,\\text{г}`)],
    },
  ];
  return { m_water: m_water as Grams, trace };
}

/** Вычисление эквивалентного контекста (f_экв, M_экв, C_н). */
export function computeEquivalence(
  z: number,
  M: GPerMol,
  C: MolPerL
): { context: EquivalenceContext; trace: StepTrace[] } {
  const f_equiv = 1 / z;
  const M_equiv = (f_equiv * M) as GPerMol;
  const C_normal = (C / f_equiv) as MolPerL;

  const trace: StepTrace[] = [
    {
      meaning: 'Фактор эквивалентности',
      symbolic: [tex('f_{\\text{экв}} = \\frac{1}{z}')],
      substitution: [tex(`f_{\\text{экв}} = \\frac{1}{${z}}`)],
      result: [tex(`f_{\\text{экв}} = ${f_equiv.toFixed(4)}`)],
    },
    {
      meaning: 'Молярная масса эквивалента',
      symbolic: [tex('M_{\\text{экв}} = f_{\\text{экв}} \\cdot M')],
      substitution: [tex(`M_{\\text{экв}} = ${f_equiv} \\cdot ${M}`)],
      result: [tex(`M_{\\text{экв}} = ${M_equiv.toFixed(4)}\\,\\text{г/моль}`)],
    },
    {
      meaning: 'Нормальная концентрация',
      symbolic: [tex('C_{\\text{н}} = \\frac{C}{f_{\\text{экв}}}')],
      substitution: [tex(`C_{\\text{н}} = \\frac{${C}}{${f_equiv}}`)],
      result: [tex(`C_{\\text{н}} = ${C_normal.toFixed(4)}\\,\\text{моль/л}`)],
    },
  ];

  return { context: { f_equiv, M_equiv, C_normal }, trace };
}

/** Подготовка кристаллогидрата (Пример 4 Темы 1): 500 г 10% CaCl2 из CaCl2·6H2O → 98,65 г + 401,35 мл воды. */
export function crystallohydratePrep(
  targetSolutionMassG: Grams,
  targetOmega: Fraction01,
  M_anhyd: GPerMol,
  watersCount: number
): { m_cryst: Grams; m_water: Grams; m_solution: Grams; trace: StepTrace[] } {
  const M_hydr = M_anhyd + watersCount * 18.015;
  const m_solute = (targetOmega * targetSolutionMassG) as Grams;
  const m_cryst = (m_solute * (M_hydr / M_anhyd)) as Grams;
  const m_water = (targetSolutionMassG - m_cryst) as Grams;
  const trace: StepTrace[] = [
    {
      meaning: 'Масса безводного CaCl2 в растворе',
      symbolic: [tex('m_{\\text{в-ва}} = \\omega \\cdot m_{\\text{р-ра}}')],
      substitution: [tex(`m_{\\text{в-ва}} = ${targetOmega} \\cdot ${targetSolutionMassG}`)],
      result: [tex(`m_{\\text{в-ва}} = ${m_solute.toFixed(2)}\\,\\text{г}`)],
    },
    {
      meaning: 'Масса кристаллогидрата',
      symbolic: [tex('m_{\\text{крист}} = m_{\\text{в-ва}} \\cdot \\frac{M_{\\text{гидр}}}{M_{\\text{ан}}}')],
      substitution: [tex(`m_{\\text{крист}} = ${m_solute} \\cdot \\frac{${M_hydr.toFixed(2)}}{${M_anhyd}}`)],
      result: [tex(`m_{\\text{крист}} = ${m_cryst.toFixed(2)}\\,\\text{г}`)],
    },
    {
      meaning: 'Масса воды',
      symbolic: [tex('m_{\\text{воды}} = m_{\\text{р-ра}} - m_{\\text{крист}}')],
      substitution: [tex(`m_{\\text{воды}} = ${targetSolutionMassG} - ${m_cryst.toFixed(2)}`)],
      result: [tex(`m_{\\text{воды}} = ${m_water.toFixed(2)}\\,\\text{г} \\approx ${m_water.toFixed(2)}\\,\\text{мл}`)],
    },
  ];
  return { m_cryst, m_water, m_solution: targetSolutionMassG, trace };
}

/** Мольная доля растворённого вещества. */
export function moleFraction(n_solute: number, n_solvent: number): { result: Fraction01; trace: StepTrace[] } {
  const x = n_solute / (n_solute + n_solvent);
  return { result: x as Fraction01, trace: [] };
}

/** Объёмная доля. */
export function volumeFraction(V_solute: Liters, V_mixture: Liters): { result: Fraction01; trace: StepTrace[] } {
  return { result: (V_solute / V_mixture) as Fraction01, trace: [] };
}

/** Титр (г/мл). */
export function titer(m_solute: Grams, V_solution: Liters): { result: GPerMl; trace: StepTrace[] } {
  return { result: (m_solute / (V_solution * 1000)) as GPerMl, trace: [] };
}

/** Смешивание по массовым долям: ω_смеси = Σ(m_i·ω_i)/Σ m_i. */
export function mixMassFractions(masses: Grams[], omegas: Fraction01[]): { result: Fraction01; trace: StepTrace[] } {
  if (masses.length !== omegas.length) throw new Error('mixMassFractions: массы и доли должны быть одной длины');
  let m_total = 0;
  let weighted = 0;
  for (let i = 0; i < masses.length; i++) {
    m_total += masses[i];
    weighted += masses[i] * omegas[i];
  }
  return { result: (weighted / m_total) as Fraction01, trace: [] };
}

/** Подготовка разбавлением из концентрированного (Пример 5 Темы 1): 200 мл 0.1 н. H2SO4 из 50% ρ=1.40 → 1.40 мл конц. */
export function dilutionFromConcentrated(
  omegaConc: Fraction01,
  rhoConc: GPerMl,
  targetCNormal: MolPerL,
  targetV: Liters,
  M_equiv: GPerMol
): { V_conc_ml: number; trace: StepTrace[] } {
  const C_mol = targetCNormal; // для H2SO4 f=1/2 учтён вызывающим через M_equiv
  const m_solute_per_l = C_mol * M_equiv; // масса чистого в-ва на литр целевого
  const m_target = m_solute_per_l * targetV;
  const m_conc = m_target / omegaConc;
  const V_conc_ml = m_conc / rhoConc;
  const trace: StepTrace[] = [
    { meaning:'Масса чистого вещества в целевом растворе', symbolic:[tex('m = C_н \\cdot M_{\\text{экв}} \\cdot V')], substitution:[tex(`m = ${targetCNormal} \\cdot ${M_equiv} \\cdot ${targetV}`)], result:[tex(`m = ${m_target.toFixed(3)}\\,\\text{г}`)] },
    { meaning:'Объём концентрированного раствора', symbolic:[tex('V_{\\text{конц}} = \\frac{m}{\\omega \\cdot \\rho}')], substitution:[tex(`V = \\frac{${m_target.toFixed(3)}}{${omegaConc} \\cdot ${rhoConc}}`)], result:[tex(`V_{\\text{конц}} = ${V_conc_ml.toFixed(2)}\\,\\text{мл}`)] },
  ];
  return { V_conc_ml, trace };
}
