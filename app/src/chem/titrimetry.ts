/** Темы 2–3: титриметрия (закон эквивалентов, кривая титрования, индикаторы, оксидиметрия). */

import { text, tex, type StepTrace } from '../core/tokens.js';
import type { MolPerL, Liters } from '../core/units.js';
import { titrationJumpPH } from './protolyticSolver.js';

/** Закон эквивалентов (прямое титрование). */
export function equivalenceLaw(
  C1: MolPerL,
  V1: Liters,
  C2: MolPerL
): { V2: Liters; trace: StepTrace[] } {
  const V2 = (C1 * V1) / C2;
  const trace: StepTrace[] = [
    {
      meaning: 'Закон эквивалентов: n₁ = n₂',
      symbolic: [tex('C_1 V_1 = C_2 V_2')],
      substitution: [tex(`${C1} \\cdot ${V1} = ${C2} \\cdot V_2`)],
      result: [tex(`V_2 = ${V2.toFixed(4)}\\,\\text{л}`)],
    },
  ];
  return { V2: V2 as Liters, trace };
}

/** Обратное титрование: избыток титранта. */
export function backTitration(
  C_titrant: MolPerL,
  V_titrant: Liters,
  C_back: MolPerL,
  V_back: Liters,
  V_analyte: Liters = V_titrant
): { C_analyte: MolPerL; trace: StepTrace[] } {
  const n_titrant = C_titrant * V_titrant;
  const n_back = C_back * V_back;
  const n_analyte = n_titrant - n_back;
  const C_analyte = (n_analyte / V_analyte) as MolPerL;

  const trace: StepTrace[] = [
    {
      meaning: 'Количество вещества титранта',
      symbolic: [tex('n_{\\text{титр}} = C_{\\text{титр}} \\cdot V_{\\text{титр}}')],
      substitution: [tex(`n_{\\text{титр}} = ${C_titrant} \\cdot ${V_titrant}`)],
      result: [tex(`n_{\\text{титр}} = ${n_titrant.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Количество вещества при обратном титровании',
      symbolic: [tex('n_{\\text{обр}} = C_{\\text{обр}} \\cdot V_{\\text{обр}}')],
      substitution: [tex(`n_{\\text{обр}} = ${C_back} \\cdot ${V_back}`)],
      result: [tex(`n_{\\text{обр}} = ${n_back.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Количество вещества аналита (избыток)',
      symbolic: [tex('n_{\\text{ан}} = n_{\\text{титр}} - n_{\\text{обр}}')],
      substitution: [tex(`n_{\\text{ан}} = ${n_titrant} - ${n_back}`)],
      result: [tex(`n_{\\text{ан}} = ${n_analyte.toFixed(6)}\\,\\text{моль}`)],
    },
  ];

  return { C_analyte, trace };
}

/** Расчёт скачка титрования (±0.1% V_eq) напрямую в V_eq·(1 ± 0.001) без поиска по сетке.
 *  pH считается решателем protolyticSolver (сильная кислота / слабая кислота / слабое основание).
 */
export const INDICATORS: Record<string, { pT: number; color: string }> = {
  'метиловый оранжевый': { pT: 4.0, color: 'красный → жёлтый' },
  'метиловый красный': { pT: 5.0, color: 'красный → жёлтый' },
  'бромтимоловый синий': { pT: 7.0, color: 'жёлтый → синий' },
  'тимоловый синий': { pT: 9.2, color: 'жёлтый → синий' },
  фенолфталеин: { pT: 9.0, color: 'бесцветный → малиновый' },
};

export function titrationJump(
  C_analyte: MolPerL,
  V_analyte: Liters,
  pKa_analyte: number,
  analyteKind: 'strong_acid'|'weak_acid'|'weak_base' = 'weak_acid'
): { jumpLo: number; jumpHi: number; trace: StepTrace[] } {
  // Согласованные литры: титрант той же концентрации, V_eq = V_analyte.
  const C_titrant = C_analyte;
  const { jumpLo, jumpHi } = titrationJumpPH(C_analyte, V_analyte, pKa_analyte, C_titrant, 0.001, analyteKind);

  const trace: StepTrace[] = [
    {
      meaning: 'Скачок титрования: ±0.1% от V_eq (вычислен напрямую в V_eq·(1 ± 0.001))',
      symbolic: [tex('\\Delta V = 0.001 \\cdot V_{\\text{eq}}')],
      substitution: [tex(`\\Delta V = 0.001 \\cdot ${V_analyte}`)],
      result: [tex(`\\Delta V = ${(V_analyte * 0.001 * 1000).toFixed(4)}\\,\\text{мл}`)],
    },
    {
      meaning: 'Диапазон скачка pH',
      symbolic: [tex('[pH_{\\text{lo}}, pH_{\\text{hi}}]')],
      substitution: [text('Решатель Бьеррума в V_eq·(1 ± 0.001)')],
      result: [tex(`[${jumpLo.toFixed(2)}, ${jumpHi.toFixed(2)}]`)],
    },
  ];

  return { jumpLo, jumpHi, trace };
}

/** Таблица индикаторов (Таблица 1 методички ПИМУ). */

/** Подбор индикатора: pT ∈ [jumpLo, jumpHi], минимизация |pT - pH_eq|. */
export function selectIndicator(
  jumpLo: number,
  jumpHi: number,
  pH_eq: number
): { indicator: string; pT: number; trace: StepTrace[] } {
  let bestIndicator = '';
  let bestPT = 0;
  let minDistance = Infinity;

  for (const [name, { pT }] of Object.entries(INDICATORS)) {
    if (pT >= jumpLo && pT <= jumpHi) {
      const distance = Math.abs(pT - pH_eq);
      if (distance < minDistance) {
        minDistance = distance;
        bestIndicator = name;
        bestPT = pT;
      }
    }
  }

  const trace: StepTrace[] = [
    {
      meaning: 'Критерий выбора индикатора: pT ∈ [jumpLo, jumpHi]',
      symbolic: [tex('pT \\in [pH_{\\text{lo}}, pH_{\\text{hi}}]')],
      substitution: [tex(`pT \\in [${jumpLo.toFixed(2)}, ${jumpHi.toFixed(2)}]`)],
      result: [text(`Индикатор: ${bestIndicator} (pT = ${bestPT})`)],
    },
  ];

  return { indicator: bestIndicator, pT: bestPT, trace };
}

/** Оксидиметрия: f_экв(KMnO4) по среде. */
export function kMnO4_f_equiv(
  medium: 'кислая' | 'нейтральная' | 'щелочная'
): { f_equiv: number; trace: StepTrace[] } {
  const f_map: Record<string, number> = {
    кислая: 1 / 5, // MnO4⁻ → Mn²⁺ (5e⁻)
    нейтральная: 1 / 3, // MnO4⁻ → MnO2 (3e⁻)
    щелочная: 1 / 1, // MnO4⁻ → MnO4²⁻ (1e⁻)
  };

  const f_equiv = f_map[medium];
  const trace: StepTrace[] = [
    {
      meaning: `Фактор эквивалентности KMnO₄ в ${medium} среде`,
      symbolic: [tex(`f_{\\text{экв}} = ${f_equiv}`)],
      substitution: [text(`Среда: ${medium}`)],
      result: [tex(`f_{\\text{экв}} = ${f_equiv}`)],
    },
  ];

  return { f_equiv, trace };
}

/** Стандартизация в перманганатометрии (установка титра по щавелевой кислоте). */
export function standardizePermanganate(
  m_H2C2O4: number,
  V_KMnO4: Liters,
  M_H2C2O4: number
): { C_KMnO4: MolPerL; trace: StepTrace[] } {
  const n_H2C2O4 = m_H2C2O4 / M_H2C2O4;
  const n_KMnO4 = n_H2C2O4 * (2 / 5); // 2 KMnO4 + 5 H2C2O4
  const C_KMnO4 = (n_KMnO4 / V_KMnO4) as MolPerL;

  const trace: StepTrace[] = [
    {
      meaning: 'Количество вещества щавелевой кислоты',
      symbolic: [tex('n_{\\text{H}_2\\text{C}_2\\text{O}_4} = \\frac{m}{M}')],
      substitution: [tex(`n = \\frac{${m_H2C2O4}}{${M_H2C2O4}}`)],
      result: [tex(`n = ${n_H2C2O4.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Стехиометрия: 2 KMnO₄ + 5 H₂C₂O₄',
      symbolic: [tex('n_{\\text{KMnO}_4} = \\frac{2}{5} n_{\\text{H}_2\\text{C}_2\\text{O}_4}')],
      substitution: [tex(`n = \\frac{2}{5} \\cdot ${n_H2C2O4}`)],
      result: [tex(`n = ${n_KMnO4.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Концентрация KMnO₄',
      symbolic: [tex('C_{\\text{KMnO}_4} = \\frac{n}{V}')],
      substitution: [tex(`C = \\frac{${n_KMnO4}}{${V_KMnO4}}`)],
      result: [tex(`C = ${C_KMnO4.toFixed(4)}\\,\\text{моль/л}`)],
    },
  ];

  return { C_KMnO4, trace };
}
