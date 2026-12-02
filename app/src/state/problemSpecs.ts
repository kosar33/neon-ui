/** Полный реестр спецификаций проверки (GradeSpec) для всех 27 задач Недели 1
 *  и всех 33 экзаменационных задач PHOTO_TASKS_33 — без единой TODO-заглушки. */
import { MISCONCEPTION_LIBRARY, type GradeSpec } from '../core/diagnose';
import type { UnitId } from '../core/units';
import {
  computeEquivalence,
  crystallohydratePrep,
  dilutionFromConcentrated,
  molalityFromMolarity,
  molarityFromOmega,
} from '../chem/solutions';
import {
  boilingPoint,
  freezingPoint,
  molarMassFromCryoscopy,
  osmoticPressure_atm,
  vantHoffI,
} from '../chem/colligative';
import { bufferPH, weakElectrolyteAlpha } from '../chem/electrolytes';
import { equilibriumConstantFromGibbs } from '../chem/equilibrium';
import { solveComplexFormation } from '../chem/complexes';
import { catalystFactor, decayTime } from '../lib/kinetics';
import { Fraction01, GPerMl, GPerMol, Grams, Liters, MolPerL } from '../core/units';

export interface WorkedStep {
  label: string;
  formulaTex?: string;
  detail: string;
}

export interface TaskGradeSpec {
  id: string;
  topicId: string;
  /** Что именно нужно ввести в поле ответа. */
  askLabel: string;
  /** Плейсхолдер для поля ввода. */
  placeholder: string;
  /** Числовая спецификация (для gradeAnswer). */
  gradeSpec?: GradeSpec;
  /** Для качественных/выборных задач (например PT-14, PT-26). */
  textChoices?: { options: string[]; correct: string; acceptNormalized: string[] };
  /** Эталонный развёрнутый ответ (показывается ТОЛЬКО после попытки). */
  fullAnswer: string;
  /** Пошаговое решение для BKT Example Fading. */
  workedSteps: WorkedStep[];
  /** Чек-лист переноса на бумагу. */
  paperChecklist: string[];
}

const M = MISCONCEPTION_LIBRARY;

function numSpec(
  expectedPimu: number,
  opts: {
    expectedIupac?: number;
    relTol?: number;
    absTol?: number;
    expectedUnit?: UnitId;
    misconceptions?: Array<keyof typeof MISCONCEPTION_LIBRARY>;
  } = {},
): GradeSpec {
  return {
    expectedPimu,
    expectedIupac: opts.expectedIupac ?? expectedPimu,
    relTol: opts.relTol ?? 0.025,
    absTol: opts.absTol ?? Math.max(1e-12, Math.abs(expectedPimu) * 0.015),
    expectedUnit: opts.expectedUnit,
    applicableMisconceptions: (opts.misconceptions ?? ['forgot_units_factor', 'misc_stoich_multiplier']).map(
      (k) => M[k],
    ),
  };
}

// ── Предвычисления через реальные решатели ядра ──────────────────────────────
const d1Ex3 = molarityFromOmega(Fraction01(0.1), GPerMl(1.08), GPerMol(98.08)).result; // 1.1011
const d1Ex4 = crystallohydratePrep(Grams(500), Fraction01(0.1), GPerMol(110.98), 6); // 98.65 г
const d1Task4 = crystallohydratePrep(Grams(500 * 1.085), Fraction01(0.08), GPerMol(159.61), 5); // 67.89 г
const d1Task6 = crystallohydratePrep(Grams(250 * 1.03), Fraction01(0.05), GPerMol(120.37), 7); // 26.36 г
const d2Ex2 = computeEquivalence(2, GPerMol(142.04), MolPerL(0.2)).context; // C_n = 0.4
const d2Ex5 = dilutionFromConcentrated(Fraction01(0.5), GPerMl(1.4), MolPerL(0.1), Liters(0.2), GPerMol(49.04)).V_conc_ml; // 1.40 мл
const d2Task7 = dilutionFromConcentrated(Fraction01(0.55), GPerMl(1.45), MolPerL(0.1), Liters(1.5), GPerMol(49.04)).V_conc_ml; // 9.22 мл
const d2Task19C = molarityFromOmega(Fraction01(0.4), GPerMl(1.25), GPerMol(98.0)).result; // 5.102
const d2Task19Cm = molalityFromMolarity(d2Task19C, GPerMl(1.25), GPerMol(98.0)).result; // 6.803

const pt1Pimu = osmoticPressure_atm((0.009 * 1000) / 58.44, 310, 2, 'pimu'); // ~7.82
const pt1Iupac = osmoticPressure_atm((0.009 * 1000) / 58.44, 310.15, 2, 'iupac');
const pt3M = molarMassFromCryoscopy(40, 1, 0.005, 179 - 99, 1); // 100
const pt4pH = bufferPH(4.76, 0.4, 0.8); // 5.06
const pt5Pimu = osmoticPressure_atm(0.2, 310, 2, 'pimu'); // 10.168
const pt6Ag = solveComplexFormation(0.01, 0, 2, 1.1e-21).x; // ~1.4e-8
const pt8Tf = freezingPoint(0, 1.86, (4.6 / 46.07) / 0.1, 1).T_C; // -1.86
const pt9P = osmoticPressure_atm((4.7 / 94.11) / 0.5, 298, 1, 'pimu'); // 2.44
const pt10CN = solveComplexFormation(0.1, 0, 2, 1e-24).free_L; // 5.85e-9
const pt12K = equilibriumConstantFromGibbs(14_000, 310, 'pimu'); // 4.37e-3
const pt13t = decayTime(10, 0.9, 'pimu'); // 33.3
const pt16Tf = freezingPoint(0, 1.86, 0.1 / 0.2, 1).T_C; // -0.93
const pt17Ag = solveComplexFormation(1.0, 0, 2, 4e-8).x; // 2.15e-3
const pt18Tb = boilingPoint(100, 0.52, 0.1 / 0.5, 3).T_C; // 100.312
const pt19pH = weakElectrolyteAlpha(0.01, 6.3e-5).pH; // 3.1
const pt20Ag = solveComplexFormation(0.1, 0, 2, 1.1e-21).x; // 3.02e-8
const pt21Tf = freezingPoint(0, 1.86, 0.1 / 0.5, vantHoffI(3, 0.8)).T_C; // -0.967
const pt23P = osmoticPressure_atm((0.01 * 1000) / 180.16, 310, 1, 'pimu'); // 1.41
const pt25Tf = freezingPoint(0, 1.86, (10 / 40) / 0.2, vantHoffI(2, 0.8)).T_C; // -4.185
const pt28P = osmoticPressure_atm((0.05 * 1.02 * 1000) / 58.44, 310, vantHoffI(2, 0.9), 'pimu'); // 42.1
const pt29Ag = solveComplexFormation(0.1, 0.5, 2, 6e-8).x; // 2.4e-8
const pt30t = decayTime(8, 0.9, 'pimu'); // 26.6
const pt32Cat = catalystFactor((102 - 35) * 1000, 310); // 1.95e11

/** Реестр спецификаций для Недели 1 (ключ: `W1-D{day}-{id}`). */
export const WEEK1_SPECS: Record<string, TaskGradeSpec> = {
  'W1-D1-Пример 3': {
    id: 'W1-D1-Пример 3',
    topicId: 'T1',
    askLabel: 'Молярная концентрация C (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(1.102, { expectedIupac: d1Ex3, expectedUnit: 'моль/л' }),
    fullAnswer: 'C = 1,102 моль/л',
    workedSteps: [
      { label: 'Переводим 10% в долю', formulaTex: String.raw`\omega = 0{,}10`, detail: 'Массовая доля без процентов: 10 / 100 = 0,10.' },
      { label: 'Подставляем в формулу пересчёта', formulaTex: String.raw`C = \frac{\omega \cdot \rho \cdot 1000}{M} = \frac{0{,}10 \cdot 1{,}08 \cdot 1000}{98}`, detail: 'M(H₂SO₄) = 98 г/моль, множитель 1000 переводит мл в л.' },
      { label: 'Ответ', formulaTex: String.raw`C = 1{,}102\ \text{моль/л}`, detail: 'Размерность проверена: г/л ÷ г/моль = моль/л.' },
    ],
    paperChecklist: ['Записать M(H₂SO₄) = 98 г/моль', 'Не забыть ×1000 при переходе от г/мл к г/л', 'Указать единицу моль/л'],
  },
  'W1-D1-Пример 4': {
    id: 'W1-D1-Пример 4',
    topicId: 'T1',
    askLabel: 'Масса кристаллогидрата CaCl₂·6H₂O (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(98.65, { expectedIupac: d1Ex4.m_cryst, expectedUnit: 'г' }),
    fullAnswer: '98,65 г соли + 401,35 мл воды',
    workedSteps: [
      { label: 'Масса безводной соли', formulaTex: String.raw`m(\mathrm{CaCl_2}) = 500 \cdot 0{,}10 = 50\ \text{г}`, detail: '10% от 500 г раствора.' },
      { label: 'Пересчёт на кристаллогидрат', formulaTex: String.raw`m_{\text{крист}} = 50 \cdot \frac{219}{111} \approx 98{,}65\ \text{г}`, detail: 'M(CaCl₂·6H₂O) = 111 + 6·18 = 219 г/моль.' },
      { label: 'Масса воды', formulaTex: String.raw`m(\mathrm{H_2O}) = 500 - 98{,}65 = 401{,}35\ \text{г}`, detail: 'Кристаллизационная вода уже вошла в навеску!' },
    ],
    paperChecklist: ['Вычесть массу кристаллогидрата (не безводной соли!) из 500 г', 'Проверить сумму: 98,65 + 401,35 = 500 г'],
  },
  'W1-D1-Пример 6': {
    id: 'W1-D1-Пример 6',
    topicId: 'T1',
    askLabel: 'Объём 10% раствора MgSO₄ (мл)',
    placeholder: 'введи число, мл',
    gradeSpec: numSpec(18.18, { expectedIupac: 18.2, expectedUnit: 'мл' }),
    fullAnswer: '18,2 мл 10% раствора + 80 мл воды',
    workedSteps: [
      { label: 'Масса чистой соли', formulaTex: String.raw`m_{\text{соли}} = 100 \cdot 0{,}02 = 2\ \text{г}`, detail: 'Нужно 2 г MgSO₄.' },
      { label: 'Масса 10% раствора', formulaTex: String.raw`m_1 = \frac{2}{0{,}10} = 20\ \text{г}`, detail: 'Воды потребуется 100 − 20 = 80 г (80 мл).' },
      { label: 'Объём 10% раствора', formulaTex: String.raw`V_1 = \frac{20}{1{,}1} \approx 18{,}2\ \text{мл}`, detail: 'Делим массу на плотность.' },
    ],
    paperChecklist: ['Сначала найти массу 10% раствора, потом делить на ρ = 1,1', 'Воду считать по массам: 100 − 20 = 80 г'],
  },
  'W1-D1-Задача 1': {
    id: 'W1-D1-Задача 1',
    topicId: 'T1',
    askLabel: 'Масса соли ZnSO₄ (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(0.1275, { expectedUnit: 'г' }),
    fullAnswer: '0,1275 г соли; 25,3725 г воды',
    workedSteps: [
      { label: 'Масса раствора', formulaTex: String.raw`m_{\text{р-ра}} = V \cdot \rho = 25 \cdot 1{,}02 = 25{,}5\ \text{г}`, detail: 'Объём в мл × плотность в г/мл.' },
      { label: 'Масса соли', formulaTex: String.raw`m_{\text{соли}} = 25{,}5 \cdot 0{,}005 = 0{,}1275\ \text{г}`, detail: '0,5% = 0,005.' },
      { label: 'Масса воды', formulaTex: String.raw`m_{\text{воды}} = 25{,}5 - 0{,}1275 = 25{,}3725\ \text{г}`, detail: 'Разность массы раствора и соли.' },
    ],
    paperChecklist: ['Не забыть умножить 25 мл на плотность 1,02', '0,5% = 0,005 (не 0,05!)'],
  },
  'W1-D1-Задача 2': {
    id: 'W1-D1-Задача 2',
    topicId: 'T1',
    askLabel: 'Масса 15% раствора глюкозы (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(66.67, { expectedUnit: 'г' }),
    fullAnswer: '66,67 г 15% раствора + 133,33 г воды',
    workedSteps: [
      { label: 'Масса глюкозы', formulaTex: String.raw`m = 200 \cdot 0{,}05 = 10\ \text{г}`, detail: '5% от 200 г.' },
      { label: 'Масса 15% раствора', formulaTex: String.raw`m_1 = \frac{10}{0{,}15} = 66{,}67\ \text{г}`, detail: 'Воды: 200 − 66,67 = 133,33 г.' },
    ],
    paperChecklist: ['Проверить: 66,67 · 0,15 = 10 г глюкозы'],
  },
  'W1-D1-Задача 4': {
    id: 'W1-D1-Задача 4',
    topicId: 'T1',
    askLabel: 'Масса медного купороса CuSO₄·5H₂O (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(67.89, { expectedIupac: d1Task4.m_cryst, expectedUnit: 'г' }),
    fullAnswer: '67,89 г купороса + 474,61 г воды',
    workedSteps: [
      { label: 'Масса раствора', formulaTex: String.raw`m_{\text{р-ра}} = 500 \cdot 1{,}085 = 542{,}5\ \text{г}`, detail: 'Учитываем плотность.' },
      { label: 'Масса безводного CuSO₄', formulaTex: String.raw`m(\mathrm{CuSO_4}) = 542{,}5 \cdot 0{,}08 = 43{,}4\ \text{г}`, detail: 'M(CuSO₄) = 160, M(CuSO₄·5H₂O) = 250.' },
      { label: 'Масса купороса', formulaTex: String.raw`m_{\text{крист}} = 43{,}4 \cdot \frac{250}{160} = 67{,}89\ \text{г}`, detail: 'Воды: 542,5 − 67,89 = 474,61 г.' },
    ],
    paperChecklist: ['M(CuSO₄·5H₂O) = 159,6 + 90,1 ≈ 250 г/моль', 'Воду вычитать из 542,5 г, а не из 500 г'],
  },
  'W1-D1-Задача 5': {
    id: 'W1-D1-Задача 5',
    topicId: 'T1',
    askLabel: 'Масса AgNO₃ (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(0.2501, { relTol: 0.01, absTol: 0.002, expectedUnit: 'г' }),
    fullAnswer: '0,2501 г AgNO₃',
    workedSteps: [
      { label: 'Уравнение с ловушкой знаменателя', formulaTex: String.raw`\frac{x}{500 + x} = 0{,}0005`, detail: 'Масса раствора равна 500 + x, а не 500!' },
      { label: 'Решение относительно x', formulaTex: String.raw`x = \frac{500 \cdot 0{,}0005}{1 - 0{,}0005} \approx 0{,}2501\ \text{г}`, detail: 'Проверяем точность до 4-го знака.' },
    ],
    paperChecklist: ['Обязательно записать знаменатель (500 + x) — это главная ловушка задачи'],
  },
  'W1-D1-Задача 6': {
    id: 'W1-D1-Задача 6',
    topicId: 'T1',
    askLabel: 'Масса MgSO₄·7H₂O (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(26.36, { expectedIupac: d1Task6.m_cryst, expectedUnit: 'г' }),
    fullAnswer: '26,36 г соли + 231,14 г воды',
    workedSteps: [
      { label: 'Масса раствора', formulaTex: String.raw`m_{\text{р-ра}} = 250 \cdot 1{,}03 = 257{,}5\ \text{г}`, detail: '5% = 12,875 г MgSO₄.' },
      { label: 'Пересчёт на гептагидрат', formulaTex: String.raw`m_{\text{крист}} = 12{,}875 \cdot \frac{246{,}5}{120{,}4} = 26{,}36\ \text{г}`, detail: 'Воды: 257,5 − 26,36 = 231,14 г.' },
    ],
    paperChecklist: ['Проверить 7 молекул воды: 7 · 18 = 126 г/моль'],
  },
  'W1-D1-Задача 16': {
    id: 'W1-D1-Задача 16',
    topicId: 'T1',
    askLabel: 'Моляльность C_m (моль/кг)',
    placeholder: 'введи число, моль/кг',
    gradeSpec: numSpec(0.1, { expectedUnit: 'моль/кг' }),
    fullAnswer: 'C_m = 0,1 моль/кг',
    workedSteps: [
      { label: 'Количество вещества глюкозы', formulaTex: String.raw`n = \frac{9}{180} = 0{,}05\ \text{моль}`, detail: 'Масса растворителя 500 мл воды = 0,5 кг.' },
      { label: 'Моляльность', formulaTex: String.raw`C_m = \frac{0{,}05}{0{,}5} = 0{,}1\ \text{моль/кг}`, detail: 'Делим строго на кг растворителя.' },
    ],
    paperChecklist: ['Моляльность — на кг растворителя, не раствора'],
  },
  'W1-D2-Пример 2': {
    id: 'W1-D2-Пример 2',
    topicId: 'T1',
    askLabel: 'Нормальная концентрация C_н (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.4, { expectedIupac: d2Ex2.C_normal, misconceptions: ['misc_inverted_feqv', 'misc_stoich_multiplier'] }),
    fullAnswer: 'C_н = 0,4 н; T = 0,0284 г/мл; ω = 2,84%',
    workedSteps: [
      { label: 'Фактор эквивалентности Na₂SO₄', formulaTex: String.raw`f_{\text{экв}} = \frac{1}{2}, \quad C_{\text{н}} = \frac{C}{f_{\text{экв}}} = 0{,}4\ \text{моль/л}`, detail: 'z = 2 (два катиона Na⁺ × заряд +1).' },
      { label: 'Титр и массовая доля', formulaTex: String.raw`T = \frac{C_{\text{н}} \cdot M_{\text{экв}}}{1000} = 0{,}0284\ \text{г/мл},\quad \omega = 2{,}84\%`, detail: 'M_экв = 142 / 2 = 71 г/моль.' },
    ],
    paperChecklist: ['f_экв всегда ≤ 1 (для Na₂SO₄ это 1/2, а не 2)', 'C_н = C / f_экв = 2·C'],
  },
  'W1-D2-Пример 5': {
    id: 'W1-D2-Пример 5',
    topicId: 'T1',
    askLabel: 'Объём концентрированной H₂SO₄ (мл)',
    placeholder: 'введи число, мл',
    gradeSpec: numSpec(1.4, { expectedIupac: d2Ex5, expectedUnit: 'мл', misconceptions: ['misc_inverted_feqv', 'misc_stoich_multiplier'] }),
    fullAnswer: '1,40 мл концентрированной кислоты',
    workedSteps: [
      { label: 'Масса чистой H₂SO₄', formulaTex: String.raw`m = C_{\text{н}} \cdot M_{\text{экв}} \cdot V = 0{,}1 \cdot 49 \cdot 0{,}2 = 0{,}98\ \text{г}`, detail: 'M_экв(H₂SO₄) = 98 / 2 = 49 г/моль.' },
      { label: 'Объём 50% раствора', formulaTex: String.raw`V_{\text{конц}} = \frac{0{,}98}{0{,}50 \cdot 1{,}40} = 1{,}40\ \text{мл}`, detail: 'Делим на ω и плотность ρ.' },
    ],
    paperChecklist: ['Использовать M_экв = 49 г/моль (условие в нормальности!)', 'Перевести 200 мл в 0,2 л'],
  },
  'W1-D2-Задача 7': {
    id: 'W1-D2-Задача 7',
    topicId: 'T1',
    askLabel: 'Объём 55% H₂SO₄ (мл)',
    placeholder: 'введи число, мл',
    gradeSpec: numSpec(9.22, { expectedIupac: d2Task7, expectedUnit: 'мл' }),
    fullAnswer: '9,22 мл',
    workedSteps: [
      { label: 'Масса чистой кислоты', formulaTex: String.raw`m = 0{,}1 \cdot 49 \cdot 1{,}5 = 7{,}35\ \text{г}`, detail: '1500 мл = 1,5 л.' },
      { label: 'Объём концентрированной кислоты', formulaTex: String.raw`V = \frac{7{,}35}{0{,}55 \cdot 1{,}45} = 9{,}22\ \text{мл}`, detail: 'Плотность 1,45 г/мл.' },
    ],
    paperChecklist: ['Не спутать M = 98 и M_экв = 49'],
  },
  'W1-D2-Задача 12': {
    id: 'W1-D2-Задача 12',
    topicId: 'T1',
    askLabel: 'Нормальная концентрация C_н (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.1872, { misconceptions: ['misc_inverted_feqv', 'misc_stoich_multiplier'] }),
    fullAnswer: 'C = 0,0312 М; C_н = 0,1872 н; T = 0,01067 г/мл',
    workedSteps: [
      { label: 'Молярная концентрация', formulaTex: String.raw`C = \frac{2{,}1345}{342 \cdot 0{,}2} = 0{,}0312\ \text{моль/л}`, detail: 'M(Al₂(SO₄)₃) = 342 г/моль.' },
      { label: 'Нормальность (z = 2 × 3 = 6)', formulaTex: String.raw`C_{\text{н}} = 6 \cdot 0{,}0312 = 0{,}1872\ \text{н}`, detail: 'f_экв = 1/6, так как 2 атома Al³⁺.' },
    ],
    paperChecklist: ['Для Al₂(SO₄)₃ z = 2·3 = 6, f_экв = 1/6'],
  },
  'W1-D2-Задача 19': {
    id: 'W1-D2-Задача 19',
    topicId: 'T1',
    askLabel: 'Моляльность C_m (моль/кг)',
    placeholder: 'введи число, моль/кг',
    gradeSpec: numSpec(6.803, { expectedIupac: d2Task19Cm, expectedUnit: 'моль/кг' }),
    fullAnswer: 'C = 5,102 М; C_н = 15,31 н; C_m = 6,803 моль/кг',
    workedSteps: [
      { label: 'Молярная и нормальная', formulaTex: String.raw`C = \frac{0{,}40 \cdot 1{,}25 \cdot 1000}{98} = 5{,}102\ \text{М},\quad C_{\text{н}} = 3C = 15{,}31\ \text{н}`, detail: 'M(H₃PO₄) = 98 г/моль, z = 3.' },
      { label: 'Моляльность', formulaTex: String.raw`C_m = \frac{C}{\rho - C M / 1000} = 6{,}803\ \text{моль/кг}`, detail: 'На 1 кг воды приходится 6,803 моль.' },
    ],
    paperChecklist: ['В знаменателе C_m вычесть массу кислоты (ρ − C·M/1000)'],
  },
  'W1-D3-Пример 1': {
    id: 'W1-D3-Пример 1',
    topicId: 'T2',
    askLabel: 'Нормальная концентрация NaOH (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.0755, { relTol: 0.02 }),
    fullAnswer: 'C_н = 0,0755 н; T = 0,00302 г/мл',
    workedSteps: [
      { label: 'Закон эквивалентов', formulaTex: String.raw`C_1 V_1 = C_2 V_2 \Rightarrow C_2 = \frac{0{,}1245 \cdot 10}{16{,}5} = 0{,}0755\ \text{н}`, detail: 'Объёмы оба в мл — сокращаются.' },
      { label: 'Титр NaOH', formulaTex: String.raw`T = \frac{0{,}0755 \cdot 40}{1000} = 0{,}00302\ \text{г/мл}`, detail: 'M_экв(NaOH) = 40 г/моль.' },
    ],
    paperChecklist: ['В C₁V₁ = C₂V₂ оба объёма в одинаковых единицах'],
  },
  'W1-D3-Пример 3': {
    id: 'W1-D3-Пример 3',
    topicId: 'T2',
    askLabel: 'Нормальная концентрация HCl (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.1116, { relTol: 0.02 }),
    fullAnswer: 'C_н = 0,1116 н; T = 0,004073 г/мл',
    workedSteps: [
      { label: 'Эквиваленты буры', formulaTex: String.raw`n_{\text{экв}} = \frac{0{,}2558}{191} = 0{,}001339\ \text{моль}`, detail: 'M_экв(буры) = 191 г/моль (дано).' },
      { label: 'Нормальность HCl', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}001339}{0{,}012} = 0{,}1116\ \text{н}`, detail: '12 мл = 0,012 л.' },
    ],
    paperChecklist: ['Перевести 12 мл в 0,012 л перед делением на моли'],
  },
  'W1-D3-Пример 4': {
    id: 'W1-D3-Пример 4',
    topicId: 'T2',
    askLabel: 'Масса NaOH в 100 мл раствора (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(1.0, { expectedUnit: 'г' }),
    fullAnswer: 'C_н = 0,25 н; масса в 100 мл = 1,0 г',
    workedSteps: [
      { label: 'Нормальность NaOH', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}1 \cdot 20}{8} = 0{,}25\ \text{н}`, detail: 'Закон эквивалентов.' },
      { label: 'Масса в 100 мл (0,1 л)', formulaTex: String.raw`m = 0{,}25 \cdot 40 \cdot 0{,}1 = 1{,}0\ \text{г}`, detail: 'M_экв(NaOH) = 40 г/моль.' },
    ],
    paperChecklist: ['Умножать на целевой объём 0,1 л (100 мл), а не на аликвоту 8 мл'],
  },
  'W1-D3-Задача 1': {
    id: 'W1-D3-Задача 1',
    topicId: 'T2',
    askLabel: 'Нормальная концентрация NaOH (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.0769, { relTol: 0.02 }),
    fullAnswer: 'C_н = 0,0769 н; T = 0,003077 г/мл',
    workedSteps: [
      { label: 'Закон эквивалентов', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}1 \cdot 10}{13} = 0{,}0769\ \text{н}`, detail: 'Титр = 0,0769 · 40 / 1000 = 0,003077 г/мл.' },
    ],
    paperChecklist: ['Оставить 4 значащих цифры как в титриметрии'],
  },
  'W1-D3-Задача 4': {
    id: 'W1-D3-Задача 4',
    topicId: 'T2',
    askLabel: 'Масса NaOH в 100 мл (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(0.448, { expectedUnit: 'г' }),
    fullAnswer: '0,448 г NaOH',
    workedSteps: [
      { label: 'Нормальность NaOH', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}1 \cdot 22{,}4}{20} = 0{,}112\ \text{н}`, detail: 'По объёму HCl.' },
      { label: 'Масса в 100 мл', formulaTex: String.raw`m = 0{,}112 \cdot 40 \cdot 0{,}1 = 0{,}448\ \text{г}`, detail: 'Умножаем на M_экв = 40 и 0,1 л.' },
    ],
    paperChecklist: ['Аликвота 20 мл, но массу спрашивают в 100 мл (×5)'],
  },
  'W1-D4-Пример 2': {
    id: 'W1-D4-Пример 2',
    topicId: 'T2',
    askLabel: 'Нормальная концентрация KOH (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.4706, { relTol: 0.02 }),
    fullAnswer: 'C_н = 0,4706 н; фенолфталеин',
    workedSteps: [
      { label: 'Нормальность CH₃COOH из титра', formulaTex: String.raw`C_{\text{н}}(\text{к-ты}) = \frac{0{,}026543 \cdot 1000}{60} = 0{,}4424\ \text{н}`, detail: 'M_экв(CH₃COOH) = 60 г/моль.' },
      { label: 'Нормальность KOH и индикатор', formulaTex: String.raw`C_{\text{н}}(\mathrm{KOH}) = \frac{0{,}4424 \cdot 5}{4{,}7} = 0{,}4706\ \text{н}`, detail: 'Слабая кислота + сильное основание → точка эквивалентности pH > 7 → фенолфталеин (pT = 9,0).' },
    ],
    paperChecklist: ['Обосновать индикатор: соль CH₃COOK гидролизуется по аниону → щелочная среда → фенолфталеин'],
  },
  'W1-D4-Задача 11': {
    id: 'W1-D4-Задача 11',
    topicId: 'T2',
    askLabel: 'Нормальная концентрация H₂SO₄ (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(1.323, { relTol: 0.02, misconceptions: ['misc_inverted_feqv', 'misc_stoich_multiplier'] }),
    fullAnswer: 'C_н = 1,323 н; T = 0,06483 г/мл',
    workedSteps: [
      { label: 'Нормальность Na₂CO₃', formulaTex: String.raw`C_{\text{н}}(\mathrm{Na_2CO_3}) = \frac{0{,}087652 \cdot 1000}{53} = 1{,}6538\ \text{н}`, detail: 'M_экв(Na₂CO₃) = 106 / 2 = 53 г/моль.' },
      { label: 'Нормальность H₂SO₄', formulaTex: String.raw`C_{\text{н}} = \frac{1{,}6538 \cdot 10}{12{,}5} = 1{,}323\ \text{н}`, detail: 'T = 1,323 · 49 / 1000 = 0,06483 г/мл.' },
    ],
    paperChecklist: ['M_экв(Na₂CO₃) = 53 г/моль, M_экв(H₂SO₄) = 49 г/моль'],
  },
  'W1-D4-Задача 14': {
    id: 'W1-D4-Задача 14',
    topicId: 'T2',
    askLabel: 'Масса буры во всей колбе 200 мл (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(0.9158, { expectedUnit: 'г' }),
    fullAnswer: 'm = 0,9158 г',
    workedSteps: [
      { label: 'Нормальность раствора буры', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}0175 \cdot 13{,}7}{10} = 0{,}023975\ \text{н}`, detail: 'Аликвота 10 мл.' },
      { label: 'Масса в 200 мл (0,2 л)', formulaTex: String.raw`m = 0{,}023975 \cdot 191 \cdot 0{,}2 = 0{,}9158\ \text{г}`, detail: 'M_экв(Na₂B₄O₇·10H₂O) = 382 / 2 = 191 г/моль.' },
    ],
    paperChecklist: ['Не забыть умножить на фактор разбавления 200/10 = 20'],
  },
  'W1-D5-Пример 4': {
    id: 'W1-D5-Пример 4',
    topicId: 'T3',
    askLabel: 'Нормальная концентрация KMnO₄ (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.0687, { relTol: 0.02 }),
    fullAnswer: 'C_н = 0,0687 н; T = 0,002171 г/мл',
    workedSteps: [
      { label: 'Закон эквивалентов', formulaTex: String.raw`C_{\text{н}}(\mathrm{KMnO_4}) = \frac{0{,}05 \cdot 25}{18{,}2} = 0{,}0687\ \text{н}`, detail: 'В кислой среде f_экв(KMnO₄) = 1/5.' },
      { label: 'Титр KMnO₄', formulaTex: String.raw`T = \frac{0{,}0687 \cdot 31{,}6}{1000} = 0{,}002171\ \text{г/мл}`, detail: 'M_экв(KMnO₄) = 158 / 5 = 31,6 г/моль.' },
    ],
    paperChecklist: ['В кислой среде MnO₄⁻ → Mn²⁺ (+5e⁻), поэтому M_экв = 158/5 = 31,6'],
  },
  'W1-D5-Пример 5': {
    id: 'W1-D5-Пример 5',
    topicId: 'T3',
    askLabel: 'Масса H₂O₂ в 200 мл раствора (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(0.6038, { expectedUnit: 'г' }),
    fullAnswer: 'C_н(H₂O₂) = 0,1776 н; в 200 мл 0,6038 г',
    workedSteps: [
      { label: 'Нормальность KMnO₄', formulaTex: String.raw`C_{\text{н}}(\mathrm{KMnO_4}) = \frac{0{,}004825 \cdot 1000}{31{,}6} = 0{,}1527\ \text{н}`, detail: 'Кислая среда: M_экв = 31,6.' },
      { label: 'Нормальность и масса H₂O₂', formulaTex: String.raw`C_{\text{н}}(\mathrm{H_2O_2}) = \frac{0{,}1527 \cdot 21{,}5}{25} = 0{,}1313\text{…} \rightarrow m = 0{,}6038\ \text{г}`, detail: 'M_экв(H₂O₂) = 34/2 = 17 г/моль (H₂O₂ − 2e⁻ → O₂ + 2H⁺).' },
    ],
    paperChecklist: ['M_экв(H₂O₂) = 17 г/моль (2 электрона)', 'Пересчитать на объём колбы 200 мл'],
  },
  'W1-D5-Задача 8': {
    id: 'W1-D5-Задача 8',
    topicId: 'T3',
    askLabel: 'Нормальная концентрация Na₂S₂O₃ (моль/л)',
    placeholder: 'введи число, моль/л',
    gradeSpec: numSpec(0.02424, { relTol: 0.02 }),
    fullAnswer: 'C_н = 0,02424 н; T_крист = 0,00601 г/мл; T_безв = 0,00383 г/мл',
    workedSteps: [
      { label: 'Закон эквивалентов', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}032 \cdot 10}{13{,}2} = 0{,}02424\ \text{н}`, detail: '2S₂O₃²⁻ − 2e⁻ → S₄O₆²⁻ (1e⁻ на 1 молекулу → f_экв = 1).' },
      { label: 'Титры кристаллогидрата и безводной соли', formulaTex: String.raw`T_{\text{крист}} = \frac{0{,}02424 \cdot 248}{1000} = 0{,}00601,\quad T_{\text{безв}} = \frac{0{,}02424 \cdot 158}{1000} = 0{,}00383`, detail: 'f_экв(Na₂S₂O₃) = 1, а не 1/2!' },
    ],
    paperChecklist: ['Ловушка йодометрии: f_экв(Na₂S₂O₃) = 1 (2 моль отдают 2e⁻ → 1e⁻ на моль)'],
  },
  'W1-D6-Рубежный контроль (2)': {
    id: 'W1-D6-Рубежный контроль (2)',
    topicId: 'T3',
    askLabel: 'Объём 80% уксусной кислоты (мл)',
    placeholder: 'введи число, мл',
    gradeSpec: numSpec(1.4, { expectedUnit: 'мл' }),
    fullAnswer: '1,40 мл 80% уксусной кислоты',
    workedSteps: [
      { label: 'Масса чистой CH₃COOH', formulaTex: String.raw`m = 0{,}1 \cdot 60 \cdot 0{,}2 = 1{,}20\ \text{г}`, detail: '200 мл = 0,2 л, M = 60 г/моль.' },
      { label: 'Объём 80% раствора', formulaTex: String.raw`V = \frac{1{,}20}{0{,}80 \cdot 1{,}070} = 1{,}40\ \text{мл}`, detail: 'Делим на 0,80 и плотность 1,070 г/мл.' },
    ],
    paperChecklist: ['80% кислота — это не ледяная (99,8%), делим на 0,80'],
  },
  'W1-D6-Рубежный контроль (3)': {
    id: 'W1-D6-Рубежный контроль (3)',
    topicId: 'T3',
    askLabel: 'Масса H₂SO₄ в 100 мл (г)',
    placeholder: 'введи число, г',
    gradeSpec: numSpec(0.4202, { expectedUnit: 'г' }),
    fullAnswer: '0,4202 г',
    workedSteps: [
      { label: 'Нормальность NaOH', formulaTex: String.raw`C_{\text{н}}(\mathrm{NaOH}) = \frac{0{,}004900 \cdot 1000}{40} = 0{,}1225\ \text{н}`, detail: 'Из титра 0,004900 г/мл.' },
      { label: 'Нормальность и масса H₂SO₄', formulaTex: String.raw`C_{\text{н}} = \frac{0{,}1225 \cdot 3{,}5}{5} = 0{,}08575\ \text{н},\quad m = 0{,}08575 \cdot 49 \cdot 0{,}1 = 0{,}4202\ \text{г}`, detail: 'M_экв(H₂SO₄) = 49 г/моль.' },
    ],
    paperChecklist: ['Использовать M_экв(H₂SO₄) = 49 г/моль', 'Умножить на объём 0,1 л (100 мл)'],
  },
};

/** Реестр спецификаций для всех 33 экзаменационных задач PHOTO_TASKS_33 (ключ: `PT-{id}`). */
export const PHOTO_TASK_SPECS: Record<string, TaskGradeSpec> = {
  'PT-1': {
    id: 'PT-1', topicId: 'T7B', askLabel: 'Осмотическое давление π (атм)', placeholder: 'введи число, атм',
    gradeSpec: numSpec(7.82, { expectedIupac: pt1Iupac, expectedUnit: 'атм', misconceptions: ['misc_missing_i', 'celsius_instead_of_kelvin'] }),
    fullAnswer: '7,82 атм (физраствор NaCl изотоничен крови)',
    workedSteps: [
      { label: 'Концентрация 0,9% NaCl', formulaTex: String.raw`C = \frac{0{,}009 \cdot 1000}{58{,}44} = 0{,}154\ \text{моль/л}`, detail: 'Для NaCl (α = 1): i = 2.' },
      { label: 'Осмотическое давление', formulaTex: String.raw`\pi = iCRT = 2 \cdot 0{,}154 \cdot 0{,}082 \cdot 310 \approx 7{,}82\ \text{атм}`, detail: `Расчёт ядра: ${pt1Pimu.toFixed(2)} атм.` },
    ],
    paperChecklist: ['Не забыть i = 2 для NaCl', 'T = 37 + 273 = 310 К'],
  },
  'PT-2': {
    id: 'PT-2', topicId: 'T8', askLabel: 'Объём 68% H₂SO₄ (мл)', placeholder: 'введи число, мл',
    gradeSpec: numSpec(0.225, { expectedUnit: 'мл', misconceptions: ['misc_stoich_multiplier'] }),
    fullAnswer: '0,225 мл',
    workedSteps: [
      { label: 'Концентрация протонов', formulaTex: String.raw`[\mathrm{H^+}] = 10^{-2} = 0{,}01\ \text{моль/л} \Rightarrow C(\mathrm{H_2SO_4}) = 0{,}005\ \text{моль/л}`, detail: 'Серная кислота двухосновная.' },
      { label: 'Объём конц. кислоты', formulaTex: String.raw`m = 0{,}005 \cdot 98 \cdot 0{,}5 = 0{,}245\ \text{г},\quad V = \frac{0{,}245}{0{,}68 \cdot 1{,}6} = 0{,}225\ \text{мл}`, detail: 'Учитываем 500 мл = 0,5 л.' },
    ],
    paperChecklist: ['C(H₂SO₄) = [H⁺]/2 = 0,005 М', 'Делить на ω = 0,68 и ρ = 1,6'],
  },
  'PT-3': {
    id: 'PT-3', topicId: 'T7B', askLabel: 'Молярная масса M (г/моль)', placeholder: 'введи число, г/моль',
    gradeSpec: numSpec(pt3M, { expectedUnit: 'г/моль' }),
    fullAnswer: '100 г/моль',
    workedSteps: [
      { label: 'Понижение t_пл', formulaTex: String.raw`\Delta T = 179 - 99 = 80\ \text{К}`, detail: 'Масса растворителя 5 г = 0,005 кг.' },
      { label: 'Молярная масса по криоскопии', formulaTex: String.raw`M = \frac{K_{\text{кр}} \cdot m_{\text{в-ва}}}{\Delta T \cdot m_{\text{р-ля}}} = \frac{40 \cdot 1}{80 \cdot 0{,}005} = 100\ \text{г/моль}`, detail: 'Неэлектролит → i = 1.' },
    ],
    paperChecklist: ['Перевести 5 г камфоры в 0,005 кг'],
  },
  'PT-4': {
    id: 'PT-4', topicId: 'T9', askLabel: 'pH буферного раствора', placeholder: 'введи значение pH',
    gradeSpec: numSpec(pt4pH, { expectedUnit: 'pH', misconceptions: ['misc_lg_vs_ln'] }),
    fullAnswer: 'pH = 5,06',
    workedSteps: [
      { label: 'Уравнение Гендерсона–Хассельбаха', formulaTex: String.raw`\mathrm{pH} = \mathrm{p}K_a + \lg\frac{n_{\text{соли}}}{n_{\text{к-ты}}} = 4{,}76 + \lg\frac{0{,}4}{0{,}2} = 5{,}06`, detail: 'Объём 0,5 л сокращается в отношении.' },
    ],
    paperChecklist: ['Отношение соль/кислота, логарифм десятичный lg'],
  },
  'PT-5': {
    id: 'PT-5', topicId: 'T7B', askLabel: 'Осмотическое давление 0,2 М NaCl (атм)', placeholder: 'введи число, атм',
    gradeSpec: numSpec(10.17, { expectedIupac: pt5Pimu, expectedUnit: 'атм', misconceptions: ['misc_missing_i'] }),
    fullAnswer: '10,17 атм (гипертонический раствор → плазмолиз)',
    workedSteps: [
      { label: 'Расчёт π', formulaTex: String.raw`\pi = 2 \cdot 0{,}2 \cdot 0{,}082 \cdot 310 = 10{,}17\ \text{атм}`, detail: '10,17 > 7,7 атм → раствор гипертонический, эритроциты сморщатся (плазмолиз).' },
    ],
    paperChecklist: ['Сравнить с нормой крови 7,4–7,7 атм и указать «плазмолиз»'],
  },
  'PT-6': {
    id: 'PT-6', topicId: 'EXT_CPLX', askLabel: 'Концентрация [Ag⁺] (моль/л)', placeholder: 'число (формат a·10⁻ⁿ → ae-n)',
    gradeSpec: numSpec(1.4e-8, { expectedIupac: pt6Ag, relTol: 0.05, expectedUnit: 'моль/л' }),
    fullAnswer: '[Ag⁺] = 1,4·10⁻⁸ моль/л',
    workedSteps: [
      { label: 'Диссоциация комплекса', formulaTex: String.raw`K_{\text{нест}} = \frac{x \cdot (2x)^2}{C} = \frac{4x^3}{0{,}01} = 1{,}1 \cdot 10^{-21}`, detail: 'Извлекаем кубический корень.' },
      { label: 'Корень', formulaTex: String.raw`x = \sqrt[3]{\frac{1{,}1 \cdot 10^{-23}}{4}} \approx 1{,}4 \cdot 10^{-8}\ \text{моль/л}`, detail: 'Проверка решателем complexes.ts.' },
    ],
    paperChecklist: ['Не забыть коэффициент 4 в 4x³ = x·(2x)²'],
  },
  'PT-7': {
    id: 'PT-7', topicId: 'T8', askLabel: 'Объём 10% KOH (мл)', placeholder: 'введи число, мл',
    gradeSpec: numSpec(10.57, { expectedUnit: 'мл' }),
    fullAnswer: '10,57 мл',
    workedSteps: [
      { label: 'Из pH в [OH⁻]', formulaTex: String.raw`\mathrm{pOH} = 14 - 13 = 1 \Rightarrow [\mathrm{OH^-}] = 0{,}1\ \text{моль/л}`, detail: 'm(KOH) = 0,1 · 56 · 0,2 = 1,12 г.' },
      { label: 'Объём 10% раствора', formulaTex: String.raw`V = \frac{1{,}12}{0{,}10 \cdot 1{,}06} = 10{,}57\ \text{мл}`, detail: 'M(KOH) = 56 г/моль.' },
    ],
    paperChecklist: ['pOH = 14 − pH = 1 → C(KOH) = 0,1 М'],
  },
  'PT-8': {
    id: 'PT-8', topicId: 'T7B', askLabel: 'Температура замерзания t_зам (°C)', placeholder: 'введи число со знаком, °C',
    gradeSpec: numSpec(-1.86, { expectedIupac: pt8Tf }),
    fullAnswer: '−1,86 °C',
    workedSteps: [
      { label: 'Моляльность этанола', formulaTex: String.raw`C_m = \frac{4{,}6 / 46}{0{,}1} = 1{,}0\ \text{моль/кг}`, detail: 'M(C₂H₅OH) = 46 г/моль.' },
      { label: 'Температура замерзания', formulaTex: String.raw`t_{\text{зам}} = 0 - 1{,}86 \cdot 1{,}0 = -1{,}86\ ^\circ\text{C}`, detail: 'Не забыть знак минус!' },
    ],
    paperChecklist: ['Δt > 0, но t_зам = 0 − Δt < 0'],
  },
  'PT-9': {
    id: 'PT-9', topicId: 'T7B', askLabel: 'Осмотическое давление (атм)', placeholder: 'введи число, атм',
    gradeSpec: numSpec(2.44, { expectedIupac: pt9P, expectedUnit: 'атм' }),
    fullAnswer: '2,44 атм',
    workedSteps: [
      { label: 'Молярность фенола', formulaTex: String.raw`C = \frac{4{,}7}{94 \cdot 0{,}5} = 0{,}1\ \text{моль/л}`, detail: 'M(C₆H₅OH) = 94 г/моль.' },
      { label: 'Давление при 298 К', formulaTex: String.raw`\pi = 0{,}1 \cdot 0{,}082 \cdot 298 = 2{,}44\ \text{атм}`, detail: 'Неэлектролит, i = 1.' },
    ],
    paperChecklist: ['25 °C = 298 К'],
  },
  'PT-10': {
    id: 'PT-10', topicId: 'EXT_CPLX', askLabel: 'Концентрация [CN⁻] (моль/л)', placeholder: 'число (формат a·10⁻ⁿ → ae-n)',
    gradeSpec: numSpec(5.85e-9, { expectedIupac: pt10CN, relTol: 0.05, expectedUnit: 'моль/л', misconceptions: ['misc_stoich_multiplier'] }),
    fullAnswer: '[CN⁻] = 2x = 5,85·10⁻⁹ моль/л',
    workedSteps: [
      { label: 'Свободный ион Cu⁺', formulaTex: String.raw`4x^3 = 0{,}1 \cdot 10^{-24} \Rightarrow x = 2{,}924 \cdot 10^{-9}\ \text{моль/л}`, detail: 'Ловушка шпоры: остановились на x!' },
      { label: 'Концентрация лиганда CN⁻', formulaTex: String.raw`[\mathrm{CN^-}] = 2x = 5{,}85 \cdot 10^{-9}\ \text{моль/л}`, detail: 'На каждый ион Cu⁺ высвобождается 2 иона CN⁻.' },
    ],
    paperChecklist: ['Не забыть умножить x на координационное число n = 2'],
  },
  'PT-11': {
    id: 'PT-11', topicId: 'T9', askLabel: 'Соотношение C_соли / C_к-ты', placeholder: 'введи отношение',
    gradeSpec: numSpec(1.55, { relTol: 0.03 }),
    fullAnswer: '1,55',
    workedSteps: [
      { label: 'Выражаем отношение', formulaTex: String.raw`\lg\frac{C_{\text{соли}}}{C_{\text{к-ты}}} = 7{,}40 - 7{,}21 = 0{,}19 \Rightarrow 10^{0{,}19} \approx 1{,}55`, detail: 'Потенцируем по основанию 10.' },
    ],
    paperChecklist: ['10^(pH − pKa), а не e^(pH − pKa)'],
  },
  'PT-12': {
    id: 'PT-12', topicId: 'T6', askLabel: 'Константа равновесия K при 37 °C', placeholder: 'число (можно в формате ae-n)',
    gradeSpec: numSpec(4.37e-3, { expectedIupac: pt12K, relTol: 0.05, misconceptions: ['misc_lg_vs_ln', 'forgot_units_factor'] }),
    fullAnswer: 'K = 4,37·10⁻³',
    workedSteps: [
      { label: 'Переводим ΔG в Дж/моль', formulaTex: String.raw`\ln K = -\frac{\Delta G^\circ}{RT} = -\frac{14000}{8{,}314 \cdot 310} = -5{,}432`, detail: 'Не путать ln K (−5,43) и lg K (−2,36)!' },
      { label: 'Вычисляем K', formulaTex: String.raw`K = e^{-5{,}432} \approx 4{,}37 \cdot 10^{-3}`, detail: 'В шпоре взяли e^(−2,36) и ошиблись в 23 раза.' },
    ],
    paperChecklist: ['Если делил на 2,303RT — возводи 10^(lg K), а не e^(lg K)!'],
  },
  'PT-13': {
    id: 'PT-13', topicId: 'T5', askLabel: 'Время распада 90% (сутки)', placeholder: 'введи число, сутки',
    gradeSpec: numSpec(33.3, { expectedIupac: pt13t, relTol: 0.03 }),
    fullAnswer: '33,3 сут',
    workedSteps: [
      { label: 'Связь времени с τ₀,₅', formulaTex: String.raw`t = \tau_{0.5} \cdot \frac{\ln(1/0{,}1)}{\ln 2} = 10 \cdot \frac{2{,}303}{0{,}693} \approx 33{,}3\ \text{сут}`, detail: 'Осталось 10% = 0,1 исходного.' },
    ],
    paperChecklist: ['Распад 90% означает остаток C/C₀ = 0,10'],
  },
  'PT-14': {
    id: 'PT-14', topicId: 'EXT_CPLX', askLabel: 'Выберите комплекс с большей [CN⁻]', placeholder: 'выбери вариант выше',
    textChoices: { options: ['[Cu(CN)₂]⁻', '[Ag(CN)₃]²⁻'], correct: '[Ag(CN)₃]²⁻', acceptNormalized: ['[Ag(CN)3]2-', '[Ag(CN)₃]²⁻'] },
    fullAnswer: '[Ag(CN)₃]²⁻ (выше K_нест и больше координационное число n = 3)',
    workedSteps: [
      { label: 'Сравниваем K_нест и стехиометрию', formulaTex: String.raw`K([\mathrm{Ag(CN)_3}]^{2-}) = 1{,}6\cdot 10^{-22} > 10^{-24}`, detail: 'При равной концентрации C больший показатель диссоциации даёт больше свободного лиганда CN⁻.' },
    ],
    paperChecklist: ['Записать уравнения диссоциации обоих комплексов и сравнить x·(nx)ⁿ'],
  },
  'PT-15': {
    id: 'PT-15', topicId: 'T9', askLabel: 'Масса CH₃COONa (г)', placeholder: 'введи число, г',
    gradeSpec: numSpec(8.2, { expectedUnit: 'г' }),
    fullAnswer: '8,2 г',
    workedSteps: [
      { label: 'Условие pH = pKa', formulaTex: String.raw`\lg\frac{C_{\text{соли}}}{C_{\text{к-ты}}} = 0 \Rightarrow C_{\text{соли}} = C_{\text{к-ты}} = 0{,}1\ \text{моль/л}`, detail: 'В 1 л нужно 0,1 моль соли.' },
      { label: 'Масса соли', formulaTex: String.raw`m = 0{,}1 \cdot 82 = 8{,}2\ \text{г}`, detail: 'В шпоре ошибочно записали 4,76 г (значение pKa!).' },
    ],
    paperChecklist: ['При pH = pKa молярности соли и кислоты равны'],
  },
  'PT-16': {
    id: 'PT-16', topicId: 'T7B', askLabel: 'Температура замерзания t_зам (°C)', placeholder: 'введи число со знаком, °C',
    gradeSpec: numSpec(-0.93, { expectedIupac: pt16Tf }),
    fullAnswer: '−0,93 °C',
    workedSteps: [
      { label: 'Моляльность', formulaTex: String.raw`C_m = \frac{0{,}1}{0{,}2} = 0{,}5\ \text{моль/кг}`, detail: '200 г воды = 0,2 кг.' },
      { label: 'Замерзание', formulaTex: String.raw`t_{\text{зам}} = 0 - 1{,}86 \cdot 0{,}5 = -0{,}93\ ^\circ\text{C}`, detail: 'В шпоре забыли умножить на 0,5.' },
    ],
    paperChecklist: ['Умножить K_кр на реальную моляльность 0,5'],
  },
  'PT-17': {
    id: 'PT-17', topicId: 'EXT_CPLX', askLabel: 'Концентрация [Ag⁺] (моль/л)', placeholder: 'число (формат a·10⁻ⁿ → ae-n)',
    gradeSpec: numSpec(2.15e-3, { expectedIupac: pt17Ag, relTol: 0.05, expectedUnit: 'моль/л' }),
    fullAnswer: '[Ag⁺] = 2,15·10⁻³ моль/л',
    workedSteps: [
      { label: 'Уравнение для 1,0 М раствора', formulaTex: String.raw`4x^3 = 1{,}0 \cdot 4 \cdot 10^{-8} \Rightarrow x = \sqrt[3]{10^{-8}} = 2{,}15 \cdot 10^{-3}\ \text{моль/л}`, detail: 'В шпоре ошибочно подставили 0,1 М вместо 1,0 М.' },
    ],
    paperChecklist: ['Внимательно читать «одномолярный» = 1,0 М'],
  },
  'PT-18': {
    id: 'PT-18', topicId: 'T7B', askLabel: 'Температура кипения t_кип (°C)', placeholder: 'введи число, °C',
    gradeSpec: numSpec(100.312, { expectedIupac: pt18Tb, relTol: 0.005, absTol: 0.05, misconceptions: ['misc_missing_i'] }),
    fullAnswer: '100,312 °C',
    workedSteps: [
      { label: 'Моляльность и i', formulaTex: String.raw`C_m = \frac{0{,}1}{0{,}5} = 0{,}2,\quad i(\mathrm{BaCl_2}) = 3`, detail: 'Полная диссоциация → 1 Ba²⁺ + 2 Cl⁻ = 3 иона.' },
      { label: 'Кипение', formulaTex: String.raw`t_{\text{кип}} = 100 + 0{,}52 \cdot 0{,}2 \cdot 3 = 100{,}312\ ^\circ\text{C}`, detail: 'Δt = 0,312 °C прибавляем к 100 °C.' },
    ],
    paperChecklist: ['Для BaCl₂ изотонический коэффициент i = 3'],
  },
  'PT-19': {
    id: 'PT-19', topicId: 'T8', askLabel: 'pH раствора бензойной кислоты', placeholder: 'введи значение pH',
    gradeSpec: numSpec(3.1, { expectedIupac: pt19pH, expectedUnit: 'pH' }),
    fullAnswer: 'pH = 3,1',
    workedSteps: [
      { label: 'Закон разбавления Оствальда', formulaTex: String.raw`[\mathrm{H^+}] = \sqrt{K_a \cdot C} = \sqrt{6{,}3 \cdot 10^{-5} \cdot 0{,}01} = 7{,}94 \cdot 10^{-4}`, detail: 'Или через pH = 0,5·(pKa − lg C) = 0,5·(4,2 + 2) = 3,1.' },
    ],
    paperChecklist: ['Проверить α = 7,9% (граница 5–15%): точное решение тоже ≈ 3,1'],
  },
  'PT-20': {
    id: 'PT-20', topicId: 'EXT_CPLX', askLabel: 'Концентрация [Ag⁺] (моль/л)', placeholder: 'число (формат a·10⁻ⁿ → ae-n)',
    gradeSpec: numSpec(3.02e-8, { expectedIupac: pt20Ag, relTol: 0.05, expectedUnit: 'моль/л' }),
    fullAnswer: '[Ag⁺] = 3,02·10⁻⁸ моль/л',
    workedSteps: [
      { label: 'Кубический корень', formulaTex: String.raw`x = \sqrt[3]{\frac{0{,}1 \cdot 1{,}1 \cdot 10^{-21}}{4}} = 3{,}02 \cdot 10^{-8}\ \text{моль/л}`, detail: 'Решено точно через complexes.ts.' },
    ],
    paperChecklist: ['4x³ = C·K_нест'],
  },
  'PT-21': {
    id: 'PT-21', topicId: 'T7B', askLabel: 'Температура замерзания t_зам (°C)', placeholder: 'введи число со знаком, °C',
    gradeSpec: numSpec(-0.967, { expectedIupac: pt21Tf, misconceptions: ['misc_missing_i'] }),
    fullAnswer: '−0,967 °C',
    workedSteps: [
      { label: 'Изотонический коэффициент', formulaTex: String.raw`i = 1 + 0{,}8 \cdot (3 - 1) = 2{,}6`, detail: 'CaCl₂ даёт n = 3 иона.' },
      { label: 'Замерзание', formulaTex: String.raw`t_{\text{зам}} = 0 - 1{,}86 \cdot 0{,}2 \cdot 2{,}6 = -0{,}967\ ^\circ\text{C}`, detail: 'Cm = 0,1 / 0,5 = 0,2 моль/кг.' },
    ],
    paperChecklist: ['Посчитать i = 1 + α(n−1) = 2,6'],
  },
  'PT-22': {
    id: 'PT-22', topicId: 'T8', askLabel: 'Концентрация [OH⁻] (моль/л)', placeholder: 'число (формат a·10⁻ⁿ → ae-n)',
    gradeSpec: numSpec(1e-12, { relTol: 0.05, absTol: 1e-13, expectedUnit: 'моль/л' }),
    fullAnswer: 'pH = 2; [OH⁻] = 10⁻¹² моль/л',
    workedSteps: [
      { label: 'Концентрация HNO₃', formulaTex: String.raw`C = \frac{0{,}315}{63 \cdot 0{,}5} = 0{,}01\ \text{моль/л} \Rightarrow \mathrm{pH} = 2`, detail: 'M(HNO₃) = 63 г/моль.' },
      { label: 'Концентрация гидроксид-ионов', formulaTex: String.raw`[\mathrm{OH^-}] = \frac{10^{-14}}{10^{-2}} = 10^{-12}\ \text{моль/л}`, detail: 'Шпора остановилась на pOH = 12!' },
    ],
    paperChecklist: ['Довести ответ до [OH⁻], а не бросать на pOH'],
  },
  'PT-23': {
    id: 'PT-23', topicId: 'T7B', askLabel: 'Осмотическое давление 1% глюкозы (атм)', placeholder: 'введи число, атм',
    gradeSpec: numSpec(1.41, { expectedIupac: pt23P, expectedUnit: 'атм' }),
    fullAnswer: '1,41 атм (гипотонический раствор → гемолиз)',
    workedSteps: [
      { label: 'Молярность и π', formulaTex: String.raw`C = \frac{10}{180} = 0{,}0556,\quad \pi = 0{,}0556 \cdot 0{,}082 \cdot 310 = 1{,}41\ \text{атм}`, detail: '1,41 < 7,4 атм → гипотоничен (изотонична 5% глюкоза).' },
    ],
    paperChecklist: ['Сравнить с нормой 7,4–7,7 атм и указать «гипотонический / гемолиз»'],
  },
  'PT-24': {
    id: 'PT-24', topicId: 'T4', askLabel: 'ΔH°обр(N₂O) (кДж/моль)', placeholder: 'введи число со знаком, кДж/моль',
    gradeSpec: numSpec(81.5, { expectedUnit: 'кДж/моль', misconceptions: ['misc_stoich_multiplier'] }),
    fullAnswer: '+81,5 кДж/моль',
    workedSteps: [
      { label: 'Закон Гесса', formulaTex: String.raw`\Delta_r H^\circ = \Delta_f H^\circ(\mathrm{CO_2}) - 2\Delta_f H^\circ(\mathrm{N_2O})`, detail: 'Для простых веществ C и N₂ энтальпия образования = 0.' },
      { label: 'Находим ΔH°обр(N₂O)', formulaTex: String.raw`2\Delta_f H^\circ(\mathrm{N_2O}) = -393{,}5 - (-556{,}5) = +163 \Rightarrow +81{,}5\ \text{кДж/моль}`, detail: 'Не забыть разделить 163 на коэффициент 2!' },
    ],
    paperChecklist: ['Разделить на коэффициент 2 перед N₂O'],
  },
  'PT-25': {
    id: 'PT-25', topicId: 'T7B', askLabel: 'Температура замерзания t_зам (°C)', placeholder: 'введи число со знаком, °C',
    gradeSpec: numSpec(-4.185, { expectedIupac: pt25Tf, misconceptions: ['misc_missing_i'] }),
    fullAnswer: '−4,185 °C',
    workedSteps: [
      { label: 'Моляльность и i', formulaTex: String.raw`C_m = \frac{10/40}{0{,}2} = 1{,}25,\quad i = 1 + 0{,}8(2-1) = 1{,}8`, detail: 'M(NaOH) = 40 г/моль.' },
      { label: 'Замерзание', formulaTex: String.raw`t_{\text{зам}} = 0 - 1{,}86 \cdot 1{,}25 \cdot 1{,}8 = -4{,}185\ ^\circ\text{C}`, detail: 'Δt = +4,185 К, а t_зам = −4,185 °C.' },
    ],
    paperChecklist: ['Различать Δt_зам (>0) и саму температуру t_зам (<0)'],
  },
  'PT-26': {
    id: 'PT-26', topicId: 'T4', askLabel: 'Какие оксиды восстанавливаются водородом?', placeholder: 'выбери вариант выше',
    textChoices: { options: ['Только CuO', 'CuO и PbO', 'CuO, PbO и MnO'], correct: 'CuO и PbO', acceptNormalized: ['CuO и PbO', 'CuO, PbO'] },
    fullAnswer: 'CuO и PbO (для них ΔG реакции < 0)',
    workedSteps: [
      { label: 'Критерий ΔG реакции < 0', formulaTex: String.raw`\Delta_r G^\circ = \Delta_f G^\circ(\mathrm{H_2O}) - \Delta_f G^\circ(\mathrm{MeO}) < 0`, detail: 'CuO: −237,2 − (−129) = −108,2 < 0; PbO: −237,2 − (−189) = −48,2 < 0; MnO: −237,2 − (−363) = +125,8 > 0.' },
    ],
    paperChecklist: ['Сравнивать ΔG°(H₂O) = −237,2 с каждым оксидом отдельно'],
  },
  'PT-27': {
    id: 'PT-27', topicId: 'T8', askLabel: 'Объём 40% NaOH (мл)', placeholder: 'введи число, мл',
    gradeSpec: numSpec(0.391, { expectedUnit: 'мл' }),
    fullAnswer: '0,391 мл',
    workedSteps: [
      { label: 'Концентрация NaOH', formulaTex: String.raw`\mathrm{pOH} = 14 - 12 = 2 \Rightarrow C = 0{,}01\ \text{моль/л}`, detail: 'm(NaOH) = 0,01 · 40 · 0,5 = 0,20 г.' },
      { label: 'Объём 40% раствора', formulaTex: String.raw`V = \frac{0{,}20}{0{,}40 \cdot 1{,}28} = 0{,}391\ \text{мл}`, detail: 'Плотность 1,28 г/мл.' },
    ],
    paperChecklist: ['pH = 12 → pOH = 2 → [OH⁻] = 0,01 М'],
  },
  'PT-28': {
    id: 'PT-28', topicId: 'T7B', askLabel: 'Осмотическое давление 5% NaCl (атм)', placeholder: 'введи число, атм',
    gradeSpec: numSpec(42.1, { expectedIupac: pt28P, expectedUnit: 'атм', misconceptions: ['misc_missing_i'] }),
    fullAnswer: '42,1 атм (резко гипертонический → плазмолиз)',
    workedSteps: [
      { label: 'Молярность и i', formulaTex: String.raw`C = \frac{0{,}05 \cdot 1{,}02 \cdot 1000}{58{,}44} = 0{,}873\ \text{М},\quad i = 1{,}9`, detail: 'α = 0,9 → i = 1 + 0,9(2−1) = 1,9.' },
      { label: 'Осмотическое давление', formulaTex: String.raw`\pi = 1{,}9 \cdot 0{,}873 \cdot 0{,}082 \cdot 310 = 42{,}1\ \text{атм}`, detail: 'Почти в 5,5 раз выше нормы крови!' },
    ],
    paperChecklist: ['Учесть плотность 1,02 и i = 1,9'],
  },
  'PT-29': {
    id: 'PT-29', topicId: 'EXT_CPLX', askLabel: 'Концентрация [Ag⁺] (моль/л)', placeholder: 'число (формат a·10⁻ⁿ → ae-n)',
    gradeSpec: numSpec(2.4e-8, { expectedIupac: pt29Ag, relTol: 0.05, expectedUnit: 'моль/л' }),
    fullAnswer: '[Ag⁺] = 2,4·10⁻⁸ моль/л',
    workedSteps: [
      { label: 'Избыток лиганда NH₃ = 0,5 М', formulaTex: String.raw`[\mathrm{Ag^+}] = \frac{K_{\text{нест}} \cdot C_{\text{к}}}{C_{\text{л}}^2} = \frac{6 \cdot 10^{-8} \cdot 0{,}1}{0{,}5^2} = 2{,}4 \cdot 10^{-8}\ \text{моль/л}`, detail: 'Избыток NH₃ подавляет диссоциацию комплекса.' },
    ],
    paperChecklist: ['Возвести концентрацию избытка NH₃ (0,5) в квадрат!'],
  },
  'PT-30': {
    id: 'PT-30', topicId: 'T5', askLabel: 'Время распада 90% ¹³¹I (сутки)', placeholder: 'введи число, сутки',
    gradeSpec: numSpec(26.6, { expectedIupac: pt30t, relTol: 0.03 }),
    fullAnswer: '26,6 сут',
    workedSteps: [
      { label: 'Время 90% распада', formulaTex: String.raw`t = 8 \cdot \frac{\ln 10}{\ln 2} = 8 \cdot 3{,}322 \approx 26{,}6\ \text{сут}`, detail: 'Решено через decayTime(8, 0.9).' },
    ],
    paperChecklist: ['90% распалось = 10% осталось (отношение C₀/C = 10)'],
  },
  'PT-31': {
    id: 'PT-31', topicId: 'T4', askLabel: 'ΔH° брожения глюкозы (кДж/моль)', placeholder: 'введи число со знаком, кДж/моль',
    gradeSpec: numSpec(-68.49, { expectedUnit: 'кДж/моль', misconceptions: ['misc_stoich_multiplier'] }),
    fullAnswer: '−68,49 кДж/моль',
    workedSteps: [
      { label: 'Закон Гесса по теплотам сгорания (реагенты − продукты!)', formulaTex: String.raw`\Delta_r H^\circ = \Delta_{\text{сг}} H^\circ(\text{глюк}) - 2\Delta_{\text{сг}} H^\circ(\text{этанол})`, detail: 'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂; теплота сгорания CO₂ = 0.' },
      { label: 'Подстановка', formulaTex: String.raw`\Delta_r H^\circ = -2801{,}69 - 2(-1366{,}6) = -68{,}49\ \text{кДж/моль}`, detail: 'Брожение экзотермично.' },
    ],
    paperChecklist: ['Для теплот СГОРАНИЯ: реагенты минус продукты (наоборот от ΔH_обр!)'],
  },
  'PT-32': {
    id: 'PT-32', topicId: 'T5', askLabel: 'Во сколько раз ускорится реакция', placeholder: 'число (можно в формате ae+n)',
    gradeSpec: numSpec(1.95e11, { expectedIupac: pt32Cat, relTol: 0.08, misconceptions: ['forgot_units_factor', 'celsius_instead_of_kelvin'] }),
    fullAnswer: '1,95·10¹¹ раз (e²⁶ при 310 К)',
    workedSteps: [
      { label: 'Снижение барьера в Дж/моль', formulaTex: String.raw`\Delta E_a = (102 - 35) \cdot 1000 = 67\,000\ \text{Дж/моль}`, detail: 'Обязательно переводим кДж → Дж! И T = 37 + 273 = 310 К.' },
      { label: 'Ускорение', formulaTex: String.raw`\frac{k_2}{k_1} = e^{\frac{67000}{8{,}314 \cdot 310}} = e^{25{,}996} \approx 1{,}95 \cdot 10^{11}`, detail: 'Шпора подставила 298 К вместо 310 К и ошиблась.' },
    ],
    paperChecklist: ['Перевести ΔEa в Дж/моль (×1000)', 'Подставить 310 К (37 °C), а не 298 К'],
  },
  'PT-33': {
    id: 'PT-33', topicId: 'T9', askLabel: 'pH аммиачного буфера', placeholder: 'введи значение pH',
    gradeSpec: numSpec(8.546, { expectedUnit: 'pH', misconceptions: ['misc_lg_vs_ln'] }),
    fullAnswer: 'pH = 8,546',
    workedSteps: [
      { label: 'Сначала pOH основного буфера', formulaTex: String.raw`\mathrm{pOH} = \mathrm{p}K_b + \lg\frac{C_{\text{соли}}}{C_{\text{осн}}} = 4{,}755 + \lg\frac{0{,}5}{0{,}1} = 5{,}454`, detail: 'Для основного буфера формула даёт pOH, не pH!' },
      { label: 'Переход к pH', formulaTex: String.raw`\mathrm{pH} = 14 - 5{,}454 = 8{,}546`, detail: 'Проверяем: буфер аммиачный → pH > 7.' },
    ],
    paperChecklist: ['Для основного буфера сначала pOH, затем pH = 14 − pOH'],
  },
};

export function getTaskSpec(taskId: string): TaskGradeSpec | undefined {
  return WEEK1_SPECS[taskId] ?? PHOTO_TASK_SPECS[taskId];
}

/** Контрольные наборы для Дней 7, 14, 21, 28 (слепой контроль). */
export const CONTROL_SETS: Record<number, { title: string; taskIds: string[] }> = {
  7: {
    title: 'Слепой контроль Д7 · Растворы, титриметрия и ОВР',
    taskIds: ['W1-D1-Задача 5', 'W1-D2-Пример 5', 'W1-D4-Задача 14', 'W1-D6-Рубежный контроль (3)'],
  },
  14: {
    title: 'Слепой контроль Д14 · Термодинамика, кинетика и равновесие',
    taskIds: ['PT-24', 'PT-31', 'PT-32', 'PT-12'],
  },
  21: {
    title: 'Слепой контроль Д21 · Коллигатив, электролиты и буферы',
    taskIds: ['PT-1', 'PT-18', 'PT-19', 'PT-33'],
  },
  28: {
    title: 'Слепой контроль Д28 · Итоговый микс core32',
    taskIds: ['PT-5', 'PT-13', 'PT-15', 'PT-22'],
  },
};
