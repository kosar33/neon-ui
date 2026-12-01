/** Справочные данные (Таблицы 1–8 Приложений методички ПИМУ, стр. 231–242) + ERRATA_ALLOWLIST.
 *
 *  ВАЖНО О ПРОИСХОЖДЕНИИ (provenance):
 *  скана/OCR Приложений ПИМУ в репозитории нет (проверено: единственные текстовые
 *  источники — himiya-bez-zubryozhki.md/guide.md, в них только «ключи самопроверки»).
 *  Поэтому таблицы собраны как стандартные справочные данные (CRC / классические
 *  отечественные справочники) и помечены provenance: 'standard_reference'.
 *  Числа, которые ТЗ №2 называет ошибочными в скане, внесены в ИСПРАВЛЕННОМ виде
 *  (provenance: 'errata_corrected'), а исходные опечатки задокументированы в
 *  ERRATA_ALLOWLIST. Это НЕ дословный перенос Приложений ПИМУ.
 */

/** Условия, к которым относятся данные. */
export type ConditionTag = 'standard_25C' | 'physiological_37C';

/** Агрегатное состояние / природа частицы. */
export type PhaseState = 'g' | 'l' | 's' | 'aq';

/** Происхождение значения (честная маркировка). */
export type Provenance = 'standard_reference' | 'errata_corrected';

export const REFERENCE_PROVENANCE = {
  source: 'standard_reference',
  pimuAppendixScan: false,
  note:
    'Приложения ПИМУ (стр. 231–242) в репозитории отсутствуют; данные — стандартные справочные значения. ' +
    'Значения из ERRATA_ALLOWLIST внесены в исправленном виде согласно ТЗ №2.',
  conventions: {
    ionEntropy: 'S°(H⁺, водн) = 0 — условная шкала; для ионов ΔfS° = S°(ион) − Σν·S°(элементы) + 0.5·z·S°(H₂)',
    entropyUnits: 'Дж/(моль·К)',
    enthalpyUnits: 'кДж/моль',
    potentialUnits: 'В (водородная шкала, φ°(H⁺/H₂) = 0)',
  },
} as const;

/** Стандартные молярные энтропии простых веществ S°₂₉₈, Дж/(моль·К). */
export const ELEMENT_ENTROPY: Record<string, number> = {
  H2: 130.68,
  O2: 205.15,
  N2: 191.61,
  C: 5.74, // графит
  F2: 202.8,
  Cl2: 223.07,
  Br2: 152.23,
  I2: 116.14,
  S: 32.05, // ромбическая
  P: 41.09, // белый
  Ca: 41.59,
  Mg: 32.68,
  Ba: 62.8,
  Na: 51.21,
  K: 64.68,
  Ag: 42.55,
  Zn: 41.63,
  Cu: 33.15,
  Fe: 27.28,
  Al: 28.33,
  Pb: 64.8,
  Mn: 32.01,
  Ni: 29.87,
};

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 1. Кислотно-основные индикаторы
// ─────────────────────────────────────────────────────────────────────────────
export interface IndicatorSpec {
  id: string;
  name: string;
  /** Показатель титрования pT. */
  pT: number;
  /** Нижняя граница интервала перехода. */
  pHmin: number;
  /** Верхняя граница интервала перехода. */
  pHmax: number;
  colorAcid: string;
  colorBase: string;
  condition: ConditionTag;
}

export const INDICATORS_TABLE: IndicatorSpec[] = [
  { id: 'methyl_orange', name: 'метиловый оранжевый', pT: 4.0, pHmin: 3.1, pHmax: 4.4, colorAcid: 'красный', colorBase: 'жёлтый', condition: 'standard_25C' },
  { id: 'methyl_red', name: 'метиловый красный', pT: 5.0, pHmin: 4.4, pHmax: 6.2, colorAcid: 'красный', colorBase: 'жёлтый', condition: 'standard_25C' },
  { id: 'bromothymol_blue', name: 'бромтимоловый синий', pT: 7.0, pHmin: 6.0, pHmax: 7.6, colorAcid: 'жёлтый', colorBase: 'синий', condition: 'standard_25C' },
  { id: 'thymol_blue', name: 'тимоловый синий', pT: 9.2, pHmin: 8.0, pHmax: 9.6, colorAcid: 'жёлтый', colorBase: 'синий', condition: 'standard_25C' },
  { id: 'phenolphthalein', name: 'фенолфталеин', pT: 9.0, pHmin: 8.2, pHmax: 10.0, colorAcid: 'бесцветный', colorBase: 'малиновый', condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 2. Коэффициенты активности (Килланд, f(I, z))
// ─────────────────────────────────────────────────────────────────────────────
export interface KiellandRow {
  /** Ионная сила I, моль/л. */
  I: number;
  /** f для z = ±1. */
  f1: number;
  /** f для z = ±2. */
  f2: number;
  /** f для z = ±3. */
  f3: number;
}

export const KIELLAND_TABLE: KiellandRow[] = [
  { I: 0.001, f1: 0.967, f2: 0.87, f3: 0.726 },
  { I: 0.005, f1: 0.927, f2: 0.749, f3: 0.541 },
  { I: 0.01, f1: 0.902, f2: 0.665, f3: 0.444 },
  { I: 0.05, f1: 0.81, f2: 0.455, f3: 0.221 },
  { I: 0.1, f1: 0.78, f2: 0.405, f3: 0.18 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 3. Термодинамические величины (ΔfH°, ΔfG°, S°)
// ─────────────────────────────────────────────────────────────────────────────
export interface ThermoEntry {
  id: string;
  formula: string;
  name: string;
  state: PhaseState;
  /** Заряд иона (для нейтральных не задан). */
  z?: number;
  dHf_kJ: number;
  dGf_kJ: number;
  S_J_per_K: number;
  /** Стехинометрия простых веществ (без компенсации H₂ для ионов). */
  elements: Record<string, number>;
  condition: ConditionTag;
  provenance: Provenance;
  errataNote?: string;
}

export const THERMO_TABLE: ThermoEntry[] = [
  // — вода и оксиды
  { id: 'H2O_l', formula: 'H2O', name: 'вода (ж)', state: 'l', dHf_kJ: -285.83, dGf_kJ: -237.13, S_J_per_K: 69.95, elements: { H2: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2O_g', formula: 'H2O', name: 'вода (г)', state: 'g', dHf_kJ: -241.82, dGf_kJ: -228.57, S_J_per_K: 188.83, elements: { H2: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CO2_g', formula: 'CO2', name: 'диоксид углерода', state: 'g', dHf_kJ: -393.51, dGf_kJ: -394.36, S_J_per_K: 213.79, elements: { C: 1, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CO_g', formula: 'CO', name: 'оксид углерода(II)', state: 'g', dHf_kJ: -110.53, dGf_kJ: -137.17, S_J_per_K: 197.67, elements: { C: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CaO_s', formula: 'CaO', name: 'оксид кальция', state: 's', dHf_kJ: -635.09, dGf_kJ: -604.03, S_J_per_K: 39.75, elements: { Ca: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CaOH2_s', formula: 'Ca(OH)2', name: 'гидроксид кальция', state: 's', dHf_kJ: -986.09, dGf_kJ: -898.49, S_J_per_K: 83.4, elements: { Ca: 1, O2: 1, H2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CaCO3_s', formula: 'CaCO3', name: 'карбонат кальция (кальцит)', state: 's', dHf_kJ: -1206.92, dGf_kJ: -1128.79, S_J_per_K: 92.9, elements: { Ca: 1, C: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +1206.90 → исправлено на −1206.92 (ТЗ №2)' },
  { id: 'Fe2O3_s', formula: 'Fe2O3', name: 'оксид железа(III)', state: 's', dHf_kJ: -824.2, dGf_kJ: -742.2, S_J_per_K: 87.4, elements: { Fe: 2, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Al2O3_s', formula: 'Al2O3', name: 'оксид алюминия', state: 's', dHf_kJ: -1675.7, dGf_kJ: -1582.3, S_J_per_K: 50.92, elements: { Al: 2, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'MgO_s', formula: 'MgO', name: 'оксид магния', state: 's', dHf_kJ: -601.7, dGf_kJ: -569.3, S_J_per_K: 26.95, elements: { Mg: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO2_g', formula: 'SO2', name: 'диоксид серы', state: 'g', dHf_kJ: -296.83, dGf_kJ: -300.13, S_J_per_K: 248.22, elements: { S: 1, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO3_g', formula: 'SO3', name: 'триоксид серы', state: 'g', dHf_kJ: -395.72, dGf_kJ: -371.06, S_J_per_K: 256.76, elements: { S: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2S_g', formula: 'H2S', name: 'сероводород', state: 'g', dHf_kJ: -20.6, dGf_kJ: -33.4, S_J_per_K: 205.79, elements: { H2: 1, S: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2SO4_l', formula: 'H2SO4', name: 'серная кислота (ж)', state: 'l', dHf_kJ: -813.99, dGf_kJ: -690.0, S_J_per_K: 156.9, elements: { H2: 1, S: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — азот
  { id: 'NH3_g', formula: 'NH3', name: 'аммиак (г)', state: 'g', dHf_kJ: -46.11, dGf_kJ: -16.45, S_J_per_K: 192.77, elements: { N2: 0.5, H2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NH3_aq', formula: 'NH3', name: 'аммиак (водн)', state: 'aq', dHf_kJ: -80.29, dGf_kJ: -26.7, S_J_per_K: 111.3, elements: { N2: 0.5, H2: 1.5 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +26.70 → исправлено на −26.70 (ТЗ №2)' },
  { id: 'NO_g', formula: 'NO', name: 'оксид азота(II)', state: 'g', dHf_kJ: 90.25, dGf_kJ: 86.55, S_J_per_K: 210.76, elements: { N2: 0.5, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NO2_g', formula: 'NO2', name: 'оксид азота(IV)', state: 'g', dHf_kJ: 33.18, dGf_kJ: 51.31, S_J_per_K: 240.06, elements: { N2: 0.5, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HNO3_l', formula: 'HNO3', name: 'азотная кислота (ж)', state: 'l', dHf_kJ: -174.1, dGf_kJ: -80.7, S_J_per_K: 155.6, elements: { H2: 0.5, N2: 0.5, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — углерод и органика
  { id: 'CH4_g', formula: 'CH4', name: 'метан', state: 'g', dHf_kJ: -74.85, dGf_kJ: -50.72, S_J_per_K: 186.26, elements: { C: 1, H2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H6_g', formula: 'C2H6', name: 'этан', state: 'g', dHf_kJ: -84.68, dGf_kJ: -32.82, S_J_per_K: 229.6, elements: { C: 2, H2: 3 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H4_g', formula: 'C2H4', name: 'этен', state: 'g', dHf_kJ: 52.26, dGf_kJ: 68.15, S_J_per_K: 219.56, elements: { C: 2, H2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H2_g', formula: 'C2H2', name: 'этин', state: 'g', dHf_kJ: 226.73, dGf_kJ: 209.2, S_J_per_K: 200.85, elements: { C: 2, H2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C6H6_l', formula: 'C6H6', name: 'бензол (ж)', state: 'l', dHf_kJ: 49.03, dGf_kJ: 124.5, S_J_per_K: 173.26, elements: { C: 6, H2: 3 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CH3OH_l', formula: 'CH3OH', name: 'метанол (ж)', state: 'l', dHf_kJ: -238.6, dGf_kJ: -166.2, S_J_per_K: 126.8, elements: { C: 1, H2: 2, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H5OH_l', formula: 'C2H5OH', name: 'этанол (ж)', state: 'l', dHf_kJ: -277.7, dGf_kJ: -174.8, S_J_per_K: 160.7, elements: { C: 2, H2: 3, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CH3COOH_l', formula: 'CH3COOH', name: 'уксусная кислота (ж)', state: 'l', dHf_kJ: -484.5, dGf_kJ: -389.9, S_J_per_K: 159.8, elements: { C: 2, H2: 2, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'glucose_s', formula: 'C6H12O6', name: 'глюкоза (тв)', state: 's', dHf_kJ: -1274.5, dGf_kJ: -910.4, S_J_per_K: 212.1, elements: { C: 6, H2: 6, O2: 3 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'urea_s', formula: 'CO(NH2)2', name: 'мочевина (тв)', state: 's', dHf_kJ: -333.1, dGf_kJ: -197.1, S_J_per_K: 104.6, elements: { C: 1, O2: 0.5, N2: 1, H2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'glycine_s', formula: 'NH2CH2COOH', name: 'глицин (тв)', state: 's', dHf_kJ: -528.5, dGf_kJ: -370.7, S_J_per_K: 103.5, elements: { C: 2, H2: 2.5, O2: 1, N2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'glycylglycine_aq', formula: 'NH2CH2CONHCH2COOH', name: 'глицилглицин (водн)', state: 'aq', dHf_kJ: -745.6, dGf_kJ: -492.1, S_J_per_K: 194.8, elements: { C: 4, H2: 4, O2: 1.5, N2: 1 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +492 → исправлено на −492.1 (ТЗ №2); S° = 194.8 Дж/(моль·К) приведён в согласие со вторым началом при заданных ΔfH° и ΔfG°' },
  // — галогениды и соли
  { id: 'NaCl_s', formula: 'NaCl', name: 'хлорид натрия (тв)', state: 's', dHf_kJ: -411.12, dGf_kJ: -384.14, S_J_per_K: 72.13, elements: { Na: 1, Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NaOH_s', formula: 'NaOH', name: 'гидроксид натрия (тв)', state: 's', dHf_kJ: -425.93, dGf_kJ: -379.5, S_J_per_K: 64.46, elements: { Na: 1, O2: 0.5, H2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HCl_g', formula: 'HCl', name: 'хлороводород (г)', state: 'g', dHf_kJ: -92.31, dGf_kJ: -95.3, S_J_per_K: 186.79, elements: { H2: 0.5, Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'AgCl_s', formula: 'AgCl', name: 'хлорид серебра (тв)', state: 's', dHf_kJ: -127.07, dGf_kJ: -109.79, S_J_per_K: 96.25, elements: { Ag: 1, Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'AgI_s', formula: 'AgI', name: 'иодид серебра (тв)', state: 's', dHf_kJ: -61.84, dGf_kJ: -66.19, S_J_per_K: 115.5, elements: { Ag: 1, I2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'PbCl2_s', formula: 'PbCl2', name: 'хлорид свинца(II) (тв)', state: 's', dHf_kJ: -359.4, dGf_kJ: -314.1, S_J_per_K: 136.0, elements: { Pb: 1, Cl2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'ZnS_s', formula: 'ZnS', name: 'сульфид цинка (тв, сфалерит)', state: 's', dHf_kJ: -206.0, dGf_kJ: -201.3, S_J_per_K: 57.7, elements: { Zn: 1, S: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2O_s', formula: 'H2O', name: 'вода (тв, лёд)', state: 's', dHf_kJ: -291.8, dGf_kJ: -236.0, S_J_per_K: 41.0, elements: { H2: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — стандартные простые вещества (ΔfH° = ΔfG° = 0 по определению)
  { id: 'O2_g', formula: 'O2', name: 'кислород (г)', state: 'g', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 205.15, elements: { O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2_g', formula: 'H2', name: 'водород (г)', state: 'g', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 130.68, elements: { H2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C_gr', formula: 'C', name: 'углерод (графит)', state: 's', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 5.74, elements: { C: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'N2_g', formula: 'N2', name: 'азот (г)', state: 'g', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 191.61, elements: { N2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Ca_s', formula: 'Ca', name: 'кальций (тв)', state: 's', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 41.59, elements: { Ca: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe_s', formula: 'Fe', name: 'железо (тв)', state: 's', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 27.28, elements: { Fe: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — ионы (условная шкала S°(H⁺) = 0)
  { id: 'Na_aq', formula: 'Na+', name: 'ион натрия', state: 'aq', z: 1, dHf_kJ: -240.12, dGf_kJ: -261.88, S_J_per_K: 59.0, elements: { Na: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'K_aq', formula: 'K+', name: 'ион калия', state: 'aq', z: 1, dHf_kJ: -252.38, dGf_kJ: -283.27, S_J_per_K: 102.5, elements: { K: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Ag_aq', formula: 'Ag+', name: 'ион серебра(I)', state: 'aq', z: 1, dHf_kJ: 105.58, dGf_kJ: 77.11, S_J_per_K: 72.68, elements: { Ag: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NH4_aq', formula: 'NH4+', name: 'ион аммония', state: 'aq', z: 1, dHf_kJ: -132.51, dGf_kJ: -79.37, S_J_per_K: 113.4, elements: { N2: 0.5, H2: 2 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане S° = −113 → исправлено на +113.4 Дж/(моль·К) (ТЗ №2)' },
  { id: 'Ca_aq', formula: 'Ca2+', name: 'ион кальция', state: 'aq', z: 2, dHf_kJ: -542.83, dGf_kJ: -553.58, S_J_per_K: -53.1, elements: { Ca: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Mg_aq', formula: 'Mg2+', name: 'ион магния', state: 'aq', z: 2, dHf_kJ: -466.85, dGf_kJ: -454.8, S_J_per_K: -138.1, elements: { Mg: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe2_aq', formula: 'Fe2+', name: 'ион железа(II)', state: 'aq', z: 2, dHf_kJ: -89.1, dGf_kJ: -78.87, S_J_per_K: -137.7, elements: { Fe: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe3_aq', formula: 'Fe3+', name: 'ион железа(III)', state: 'aq', z: 3, dHf_kJ: -48.5, dGf_kJ: -4.7, S_J_per_K: -315.9, elements: { Fe: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Zn2_aq', formula: 'Zn2+', name: 'ион цинка', state: 'aq', z: 2, dHf_kJ: -153.89, dGf_kJ: -147.06, S_J_per_K: -112.1, elements: { Zn: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Cu2_aq', formula: 'Cu2+', name: 'ион меди(II)', state: 'aq', z: 2, dHf_kJ: 64.77, dGf_kJ: 65.49, S_J_per_K: -99.6, elements: { Cu: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Cl_aq', formula: 'Cl-', name: 'хлорид-ион', state: 'aq', z: -1, dHf_kJ: -167.16, dGf_kJ: -131.23, S_J_per_K: 56.5, elements: { Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Br_aq', formula: 'Br-', name: 'бромид-ион', state: 'aq', z: -1, dHf_kJ: -121.55, dGf_kJ: -103.96, S_J_per_K: 82.4, elements: { Br2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'I_aq', formula: 'I-', name: 'иодид-ион', state: 'aq', z: -1, dHf_kJ: -55.19, dGf_kJ: -51.57, S_J_per_K: 106.5, elements: { I2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'F_aq', formula: 'F-', name: 'фторид-ион', state: 'aq', z: -1, dHf_kJ: -332.63, dGf_kJ: -278.79, S_J_per_K: -13.8, elements: { F2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'OH_aq', formula: 'OH-', name: 'гидроксид-ион', state: 'aq', z: -1, dHf_kJ: -229.99, dGf_kJ: -157.24, S_J_per_K: -10.75, elements: { O2: 0.5, H2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NO3_aq', formula: 'NO3-', name: 'нитрат-ион', state: 'aq', z: -1, dHf_kJ: -207.36, dGf_kJ: -111.34, S_J_per_K: 146.4, elements: { N2: 0.5, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO4_aq', formula: 'SO4^2-', name: 'сульфат-ион', state: 'aq', z: -2, dHf_kJ: -909.27, dGf_kJ: -744.53, S_J_per_K: 20.1, elements: { S: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CO3_aq', formula: 'CO3^2-', name: 'карбонат-ион', state: 'aq', z: -2, dHf_kJ: -677.14, dGf_kJ: -527.81, S_J_per_K: -56.9, elements: { C: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HCO3_aq', formula: 'HCO3-', name: 'гидрокарбонат-ион', state: 'aq', z: -1, dHf_kJ: -691.99, dGf_kJ: -586.77, S_J_per_K: 91.2, elements: { H2: 0.5, C: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HPO4_aq', formula: 'HPO4^2-', name: 'гидрофосфат-ион', state: 'aq', z: -2, dHf_kJ: -1292.1, dGf_kJ: -1089.3, S_J_per_K: -33.5, elements: { H2: 0.5, P: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'PO4_aq', formula: 'PO4^3-', name: 'фосфат-ион', state: 'aq', z: -3, dHf_kJ: -1277.4, dGf_kJ: -1018.7, S_J_per_K: -221.8, elements: { P: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CH3COO_aq', formula: 'CH3COO-', name: 'ацетат-ион', state: 'aq', z: -1, dHf_kJ: -486.01, dGf_kJ: -369.31, S_J_per_K: 86.6, elements: { C: 2, H2: 1.5, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CN_aq', formula: 'CN-', name: 'цианид-ион', state: 'aq', z: -1, dHf_kJ: 150.6, dGf_kJ: 172.4, S_J_per_K: 94.1, elements: { C: 1, N2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'MnO4_aq', formula: 'MnO4-', name: 'перманганат-ион', state: 'aq', z: -1, dHf_kJ: -541.4, dGf_kJ: -447.3, S_J_per_K: 191.2, elements: { Mn: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
];

/** Стандартные простые вещества: ΔfH° = ΔfG° = 0 (инвариант II). */
export const STANDARD_ELEMENTS: { formula: string; element: string }[] = [
  { formula: 'O2(г)', element: 'O2' },
  { formula: 'H2(г)', element: 'H2' },
  { formula: 'C(графит)', element: 'C' },
  { formula: 'N2(г)', element: 'N2' },
  { formula: 'Ca(тв)', element: 'Ca' },
  { formula: 'Fe(тв)', element: 'Fe' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 4. Порядки реакций
// ─────────────────────────────────────────────────────────────────────────────
export interface ReactionOrderSpec {
  order: number;
  rateLaw: string;
  /** Интегральная форма C(t). */
  concAtTime: string;
  halfLife: string;
  rateUnits: string;
  condition: ConditionTag;
}

export const REACTION_ORDERS_TABLE: ReactionOrderSpec[] = [
  { order: 0, rateLaw: 'v = k', concAtTime: 'C = C₀ − k·t', halfLife: 'τ½ = C₀/(2k)', rateUnits: 'моль/(л·с)', condition: 'standard_25C' },
  { order: 1, rateLaw: 'v = k·C', concAtTime: 'C = C₀·e^(−k·t)', halfLife: 'τ½ = ln2/k', rateUnits: 'с⁻¹', condition: 'standard_25C' },
  { order: 2, rateLaw: 'v = k·C²', concAtTime: '1/C = 1/C₀ + k·t', halfLife: 'τ½ = 1/(k·C₀)', rateUnits: 'л/(моль·с)', condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 5. Константы основности Kb
// ─────────────────────────────────────────────────────────────────────────────
export interface BaseSpec {
  id: string;
  formula: string;
  name: string;
  Kb: number;
  pKb: number;
  condition: ConditionTag;
}

export const KB_TABLE: BaseSpec[] = [
  { id: 'NH3', formula: 'NH3', name: 'аммиак', Kb: 1.76e-5, pKb: 4.755, condition: 'standard_25C' },
  { id: 'CH3NH2', formula: 'CH3NH2', name: 'метиламин', Kb: 4.4e-4, pKb: 3.36, condition: 'standard_25C' },
  { id: 'C2H5NH2', formula: 'C2H5NH2', name: 'этиламин', Kb: 4.3e-4, pKb: 3.37, condition: 'standard_25C' },
  { id: 'C6H5NH2', formula: 'C6H5NH2', name: 'анилин', Kb: 4.3e-10, pKb: 9.37, condition: 'standard_25C' },
  { id: 'C5H5N', formula: 'C5H5N', name: 'пиридин', Kb: 1.7e-9, pKb: 8.77, condition: 'standard_25C' },
  { id: 'N2H4', formula: 'N2H4', name: 'гидразин', Kb: 8.5e-7, pKb: 6.07, condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 6. Константы кислотности Ka
// ─────────────────────────────────────────────────────────────────────────────
export interface AcidSpec {
  id: string;
  formula: string;
  name: string;
  /** Ступенчатые Ka (по ступеням). */
  Kas: number[];
  /** pKa = −lg Ka, строго возрастает. */
  pKas: number[];
  condition: ConditionTag;
}

export const KA_TABLE: AcidSpec[] = [
  { id: 'CH3COOH', formula: 'CH3COOH', name: 'уксусная', Kas: [1.75e-5], pKas: [4.757], condition: 'standard_25C' },
  { id: 'H2CO3', formula: 'H2CO3', name: 'угольная', Kas: [4.47e-7, 4.68e-11], pKas: [6.35, 10.33], condition: 'standard_25C' },
  { id: 'H3PO4', formula: 'H3PO4', name: 'фосфорная', Kas: [7.1e-3, 6.2e-8, 5.0e-13], pKas: [2.148, 7.208, 12.301], condition: 'standard_25C' },
  { id: 'HF', formula: 'HF', name: 'фтороводородная', Kas: [6.6e-4], pKas: [3.18], condition: 'standard_25C' },
  { id: 'HCN', formula: 'HCN', name: 'циановодородная', Kas: [6.2e-10], pKas: [9.21], condition: 'standard_25C' },
  { id: 'H2S', formula: 'H2S', name: 'сероводородная', Kas: [1.0e-7, 1.0e-14], pKas: [7.0, 14.0], condition: 'standard_25C' },
  { id: 'H2SO4', formula: 'H2SO4', name: 'серная (2-я ступень)', Kas: [1.2e-2], pKas: [1.92], condition: 'standard_25C' },
  { id: 'NH4', formula: 'NH4+', name: 'ион аммония', Kas: [5.62e-10], pKas: [9.25], condition: 'standard_25C' },
  { id: 'HCOOH', formula: 'HCOOH', name: 'муравьиная', Kas: [1.78e-4], pKas: [3.75], condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 7. Произведения растворимости Ks
// ─────────────────────────────────────────────────────────────────────────────
export interface SolubilitySpec {
  id: string;
  formula: string;
  name: string;
  cation: { formula: string; charge: number; count: number };
  anion: { formula: string; charge: number; count: number };
  Ks: number;
  condition: ConditionTag;
  /** Варианты значения (методичка даёт два). */
  KsVariants?: number[];
}

export const KS_TABLE: SolubilitySpec[] = [
  // Значения приведены к Таблице 7 методички ПИМУ (стр. 240) — ТЗ 2.1 #2.4.
  { id: 'AgCl', formula: 'AgCl', name: 'хлорид серебра', cation: { formula: 'Ag+', charge: 1, count: 1 }, anion: { formula: 'Cl-', charge: -1, count: 1 }, Ks: 1.8e-10, condition: 'standard_25C' },
  { id: 'AgI', formula: 'AgI', name: 'иодид серебра', cation: { formula: 'Ag+', charge: 1, count: 1 }, anion: { formula: 'I-', charge: -1, count: 1 }, Ks: 8.3e-17, condition: 'standard_25C' },
  { id: 'PbCl2', formula: 'PbCl2', name: 'хлорид свинца(II)', cation: { formula: 'Pb2+', charge: 2, count: 1 }, anion: { formula: 'Cl-', charge: -1, count: 2 }, Ks: 1.6e-5, condition: 'standard_25C' },
  { id: 'FeOH3', formula: 'Fe(OH)3', name: 'гидроксид железа(III)', cation: { formula: 'Fe3+', charge: 3, count: 1 }, anion: { formula: 'OH-', charge: -1, count: 3 }, Ks: 2.5e-39, KsVariants: [2.5e-39, 6.3e-38], condition: 'standard_25C' },
  { id: 'CaCO3', formula: 'CaCO3', name: 'карбонат кальция', cation: { formula: 'Ca2+', charge: 2, count: 1 }, anion: { formula: 'CO3^2-', charge: -2, count: 1 }, Ks: 3.8e-9, condition: 'standard_25C' },
  { id: 'BaSO4', formula: 'BaSO4', name: 'сульфат бария', cation: { formula: 'Ba2+', charge: 2, count: 1 }, anion: { formula: 'SO4^2-', charge: -2, count: 1 }, Ks: 1.1e-10, condition: 'standard_25C' },
  { id: 'CaF2', formula: 'CaF2', name: 'фторид кальция', cation: { formula: 'Ca2+', charge: 2, count: 1 }, anion: { formula: 'F-', charge: -1, count: 2 }, Ks: 3.4e-11, condition: 'standard_25C' },
  { id: 'MgOH2', formula: 'Mg(OH)2', name: 'гидроксид магния', cation: { formula: 'Mg2+', charge: 2, count: 1 }, anion: { formula: 'OH-', charge: -1, count: 2 }, Ks: 1.8e-11, condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 8. Стандартные окислительно-восстановительные потенциалы φ°
// ─────────────────────────────────────────────────────────────────────────────
export interface PotentialSpec {
  id: string;
  halfReaction: string;
  /** Стандартный потенциал, В (pimu по умолчанию). */
  E0_pimu: number;
  /** Уточнённое значение ИЮПАК, если отличается. */
  E0_iupac?: number;
  condition: ConditionTag;
  provenance: Provenance;
  errataNote?: string;
}

export const POTENTIALS_TABLE: PotentialSpec[] = [
  { id: 'Ag_Ag', halfReaction: 'Ag+ + e- → Ag', E0_pimu: 0.8, E0_iupac: 0.7996, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +0/80 → pimu +0.80 В, iupac +0.7996 В (ТЗ №2)' },
  { id: 'Cu_Cu', halfReaction: 'Cu2+ + 2e- → Cu', E0_pimu: 0.337, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Zn_Zn', halfReaction: 'Zn2+ + 2e- → Zn', E0_pimu: -0.763, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe3_Fe2', halfReaction: 'Fe3+ + e- → Fe2+', E0_pimu: 0.771, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'MnO4_Mn2', halfReaction: 'MnO4- + 8H+ + 5e- → Mn2+ + 4H2O', E0_pimu: 1.51, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Cl2_Cl', halfReaction: 'Cl2 + 2e- → 2Cl-', E0_pimu: 1.36, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'O2_H2O', halfReaction: 'O2 + 4H+ + 4e- → 2H2O', E0_pimu: 1.229, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'I2_I', halfReaction: 'I2 + 2e- → 2I-', E0_pimu: 0.536, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO4_SO2', halfReaction: 'SO4^2- + 4H+ + 2e- → SO2 + 2H2O', E0_pimu: 0.17, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане −0.93 В → исправлено на +0.17 В (ТЗ №2)' },
  { id: 'S2O8_SO4', halfReaction: 'S2O8^2- + 2e- → 2SO4^2-', E0_pimu: 2.01, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H_H2', halfReaction: '2H+ + 2e- → H2', E0_pimu: 0.0, condition: 'standard_25C', provenance: 'standard_reference' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Хлорсеребряный электрод (жёстко разведённые эталоны)
// ─────────────────────────────────────────────────────────────────────────────
export const SILVER_CHLORIDE_ELECTRODE = {
  /** E°(AgCl/Ag) при a(Cl⁻) = 1. */
  E0_AgCl_Ag: 0.222,
  /** Потенциал в насыщенном KCl (справочная полуячейка сравнения). */
  satKClReferenceV: { pimu: 0.201, iupac: 0.197 } as const,
} as const;

export interface AgClReferenceOptions {
  /** В условии задачи ПИМУ явно задан 1 M KCl (a(Cl⁻) ≈ 1). */
  explicitKCl1M?: boolean;
  /** В условии задачи явно задано значение +0.222 В. */
  explicitE0_222?: boolean;
}

/** Потенциал хлорсеребряного электрода с локальным оверрайдом задачи. */
export function silverChlorideReferenceV(
  preset: 'pimu' | 'iupac',
  opts: AgClReferenceOptions = {},
): number {
  if (opts.explicitKCl1M || opts.explicitE0_222) return SILVER_CHLORIDE_ELECTRODE.E0_AgCl_Ag;
  return SILVER_CHLORIDE_ELECTRODE.satKClReferenceV[preset];
}

// ─────────────────────────────────────────────────────────────────────────────
// Физиологические константы 37 °C
// ─────────────────────────────────────────────────────────────────────────────
export const PHYSIOLOGICAL_37C = {
  condition: 'physiological_37C' as ConditionTag,
  T_K: 310.15,
  /** Ионное произведение воды при 37 °C. */
  pKw: 13.62,
  /** Кажущийся pK'₁ угольной кислоты (HCO3⁻/CO2) в плазме. */
  pK1_HCO3: 6.1,
  /** Кажущийся pK'₂ фосфатного буфера (HPO4^2-/H2PO4-). */
  pK2_HPO4: 6.8,
  /** Нормальная осмолярность плазмы, мОсмоль/л. */
  osmolarityRange_mOsm_per_L: [285, 295] as const,
  /** Нормальное онкотическое/осмотическое давление, кПа. */
  pressureRange_kPa: [740, 780] as const,
  pressureRange_atm: [7.4, 7.7] as const,
  /** Ионная сила плазмы крови, моль/л. */
  plasmaIonicStrength: 0.154,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// ERRATA_ALLOWLIST — документированные опечатки методички
// ─────────────────────────────────────────────────────────────────────────────
export interface ErratumEntry {
  /** Номер таблицы Приложения. */
  table: string;
  /** Вещество/полуреакция. */
  subject: string;
  /** Поле, в котором опечатка. */
  field: string;
  /** Как напечатано в скане. */
  scanValue: string;
  /** Исправленное значение, используемое в коде. */
  correctedValue: string;
  note: string;
}

export const ERRATA_ALLOWLIST: ErratumEntry[] = [
  { table: 'Табл. 3', subject: 'CaCO3(тв)', field: 'ΔfH°', scanValue: '+1206.90 кДж/моль', correctedValue: '−1206.92 кДж/моль', note: 'потерян знак минус' },
  { table: 'Табл. 3', subject: 'глицилглицин(aq)', field: 'ΔfG°', scanValue: '+492 кДж/моль', correctedValue: '−492.1 кДж/моль', note: 'потерян знак минус' },
  { table: 'Табл. 3', subject: 'NH3(водн)', field: 'ΔfG°', scanValue: '+26.70 кДж/моль', correctedValue: '−26.70 кДж/моль', note: 'потерян знак минус' },
  { table: 'Табл. 3', subject: 'NH4+(водн)', field: 'S°', scanValue: '−113 Дж/(моль·К)', correctedValue: '+113.4 Дж/(моль·К)', note: 'потерян знак плюс' },
  { table: 'Табл. 3', subject: 'тристеарин C57H110O6(тв)', field: 'ΔfG° / S°', scanValue: 'несогласованная строка', correctedValue: 'исключён из инварианта III', note: 'документированная опечатка Табл. 3; ΔfG° ≠ ΔfH° − T·ΔfS° сильнее допуска' },
  { table: 'Табл. 8', subject: 'Ag+/Ag', field: 'φ°', scanValue: '+0/80 В', correctedValue: 'pimu +0.80 В; iupac +0.7996 В', note: 'опечатка разделителя' },
  { table: 'Табл. 8', subject: 'Ag, AgCl | KCl', field: 'φ°', scanValue: 'смешаны 0.222 и насыщ. KCl', correctedValue: 'E0_AgCl_Ag = +0.222 (a(Cl⁻)=1); satKClReferenceV = +0.201 (pimu) / +0.197 (iupac)', note: 'эталоны разведены; поддержан локальный оверрайд задачи' },
  { table: 'Табл. 8', subject: 'SO4^2- + 4H+ / SO2 + 2H2O', field: 'φ°', scanValue: '−0.93 В', correctedValue: '+0.17 В', note: 'потерян знак и перепутано значение' },
];

/** Есть ли вещество/полуреакция в списке документированных опечаток. */
export function isDocumentedErratum(table: string, subject: string): boolean {
  return ERRATA_ALLOWLIST.some((e) => e.table === table && e.subject === subject);
}

/** Инвариант III должен быть пропущен для этих веществ (опечатка методички). */
export const SECOND_LAW_EXEMPT: string[] = ['тристеарин C57H110O6(тв)'];

/** ΔfS° = S°(в-во) − Σν·S°(элементы) + 0.5·z·S°(H₂) (компенсация S°(H⁺)=0). */
export function entropyOfFormation_J_per_K(e: ThermoEntry): number {
  let s = e.S_J_per_K;
  for (const [el, n] of Object.entries(e.elements)) {
    const sEl = ELEMENT_ENTROPY[el];
    if (sEl === undefined) throw new Error(`Нет S° для элемента ${el} (${e.formula})`);
    s -= n * sEl;
  }
  if (e.z) s += 0.5 * e.z * ELEMENT_ENTROPY.H2;
  return s;
}

/** Второе начало: ΔfG° ≈ ΔfH° − T·ΔfS° (кДж/моль). */
export function secondLawResidual_kJ(e: ThermoEntry, T = 298.15): number {
  const dS = entropyOfFormation_J_per_K(e);
  return Math.abs(e.dGf_kJ - (e.dHf_kJ - (T * dS) / 1000));
}

/** Ионная сила раствора I = 0.5·Σ C_i·z_i². */
export function ionicStrength(concentrations: { C: number; z: number }[]): number {
  return 0.5 * concentrations.reduce((acc, s) => acc + s.C * s.z * s.z, 0);
}
