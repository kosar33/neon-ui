/** Банк данных ПИМУ «вне книги 2019 г.»: экзаменационные задачи вне PDF, канонические
 *  аналитические реакции и опорные конспекты под билеты.
 *
 *  Предназначен для внешней сборки (Neon): только читается. Состав — lead.
 *  Все значения — из проверенных источников (методичка ПИМУ + шпоры с пометками багов),
 *  ничего не сокращено.
 */

import type { ExamScope } from './pimuExamBank.js';

/** Экзаменационная задача вне PDF 2019 г. */
export interface PhotoTask {
  id: number;
  scope: ExamScope;
  topicId: string;
  prompt: string;
  expected: number | string;
  unit: string;
  /** Ошибка/обрыв в шпоре-первоисточнике (если есть). */
  cheatSheetBug?: string;
}

/** 33 экзаменационные задачи вне PDF 2019 г. */
export const PHOTO_TASKS_33: PhotoTask[] = [
  {
    id: 1,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 'Осмотическое давление 0,9% NaCl (37 °C, α = 1, R = 0,082, ρ = 1).',
    expected: 7.82,
    unit: 'atm',
  },
  {
    id: 2,
    scope: 'core32',
    topicId: 'T8',
    prompt: 'Сколько мл 68% H₂SO₄ (ρ = 1,6 г/мл) нужно для 500 мл раствора с pH = 2.',
    expected: 0.225,
    unit: 'mL',
    cheatSheetBug: 'решение на листе оборвано на 2 = -lg[H+]',
  },
  {
    id: 3,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 'Молярная масса неэлектролита: 1 г в 5 г камфоры (t_пл = 179 °C, K_кр = 40), раствор замерзает при 99 °C.',
    expected: 100,
    unit: 'g/mol',
    cheatSheetBug: 'оборвано на формуле без числа',
  },
  {
    id: 4,
    scope: 'core32',
    topicId: 'T9',
    prompt: 'pH буфера: 0,2 моль CH₃COOH + 0,4 моль CH₃COONa в 0,5 л (pKa = 4,76).',
    expected: 5.06,
    unit: 'pH',
  },
  {
    id: 5,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 'Эритроциты (P = 7,7 атм) при 37 °C в 0,2 М NaCl (α = 1).',
    expected: 10.17,
    unit: 'atm',
  },
  {
    id: 6,
    scope: 'extended45',
    topicId: 'EXT_CPLX',
    prompt: '[Ag⁺] в 0,01 М K[Ag(CN)₂] (K_нест = 1,1·10⁻²¹).',
    expected: 1.4e-8,
    unit: 'mol/L',
  },
  {
    id: 7,
    scope: 'core32',
    topicId: 'T8',
    prompt: 'Сколько мл 10% KOH (ρ = 1,06) нужно для 200 мл раствора с pH = 13.',
    expected: 10.57,
    unit: 'mL',
  },
  {
    id: 8,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 't_зам 4,6 г этанола в 100 мл воды (K_кр = 1,86).',
    expected: -1.86,
    unit: 'C',
  },
  {
    id: 9,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 'P_осм 4,7 г фенола в 500 мл при 25 °C.',
    expected: 2.44,
    unit: 'atm',
  },
  {
    id: 10,
    scope: 'extended45',
    topicId: 'EXT_CPLX',
    prompt: 'Концентрация [CN⁻] в 0,1 М [Cu(CN)₂]⁻ (K_нест = 10⁻²⁴).',
    expected: 5.85e-9,
    unit: 'mol/L',
    cheatSheetBug: 'шпора остановилась на x = [Cu⁺] и забыла умножить на 2 для [CN⁻]',
  },
  {
    id: 11,
    scope: 'core32',
    topicId: 'T9',
    prompt: 'Соотношение C_соли/C_к-ты фосфатного буфера для pH = 7,4 (pKa = 7,21).',
    expected: 1.55,
    unit: 'dimensionless',
  },
  {
    id: 12,
    scope: 'core32',
    topicId: 'T6',
    prompt: 'H₃PO₄ + аденозин ↔ АМФ + H₂O (ΔG = +14 кДж/моль). Найти K при 37 °C.',
    expected: 4.37e-3,
    unit: 'dimensionless',
    cheatSheetBug: 'шпора посчитала lg K = -2,36, назвала это ln K и взяла e^-2.36 = 0,1 (ошибка в 23 раза!)',
  },
  {
    id: 13,
    scope: 'core32',
    topicId: 'T5',
    prompt: 't₀,₅ = 10 сут (1-й порядок). Через сколько дней останется 10% (распад 90%).',
    expected: 33.3,
    unit: 'days',
    cheatSheetBug: 'не доведено до числа',
  },
  {
    id: 14,
    scope: 'extended45',
    topicId: 'EXT_CPLX',
    prompt: 'Где [CN⁻] больше при равной C: [Cu(CN)₂]⁻ (K = 10⁻²⁴) или [Ag(CN)₃]²⁻ (K = 1,6·10⁻²²).',
    expected: '[Ag(CN)3]2-',
    unit: 'dimensionless',
    cheatSheetBug: 'решение отсутствует',
  },
  {
    id: 15,
    scope: 'core32',
    topicId: 'T9',
    prompt: 'Сколько г CH₃COONa (M = 82) добавить к 1 л 0,1 М CH₃COOH для pH = pKa.',
    expected: 8.2,
    unit: 'g',
    cheatSheetBug: 'шпора написала 4,76 г (перепутала массу с pKa!)',
  },
  {
    id: 16,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 't_зам 0,1 моль этиленгликоля в 200 г воды (K_кр = 1,86).',
    expected: -0.93,
    unit: 'C',
    cheatSheetBug: 'шпора нашла Cm = 0,5, но умножила 1,86 на 1 и получила -1,86 °C',
  },
  {
    id: 17,
    scope: 'extended45',
    topicId: 'EXT_CPLX',
    prompt: '[Ag⁺] в 1,0 М (одномолярном) [Ag(NH₃)₂]Cl (K_нест = 4·10⁻⁸).',
    expected: 2.15e-3,
    unit: 'mol/L',
    cheatSheetBug: 'шпора подставила C = 0,1 М вместо 1 М и получила 1e-3',
  },
  {
    id: 18,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 't_кип 0,1 моль BaCl₂ в 500 г воды (полная диссоциация, E = 0,52).',
    expected: 100.312,
    unit: 'C',
    cheatSheetBug: 'шпора написала Δt = 312 °C вместо 100,312 °C',
  },
  {
    id: 19,
    scope: 'core32',
    topicId: 'T8',
    prompt: 'pH 0,01 М бензойной кислоты (Ka = 6,3·10⁻⁵, pKa = 4,2).',
    expected: 3.1,
    unit: 'pH',
  },
  {
    id: 20,
    scope: 'extended45',
    topicId: 'EXT_CPLX',
    prompt: '[Ag⁺] в 0,1 М K[Ag(CN)₂] (K_нест = 1,1·10⁻²¹).',
    expected: 3.02e-8,
    unit: 'mol/L',
  },
  {
    id: 21,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 't_зам 0,1 моль CaCl₂ в 500 г воды при α = 80%.',
    expected: -0.967,
    unit: 'C',
  },
  {
    id: 22,
    scope: 'core32',
    topicId: 'T8',
    prompt: 'pH и [OH⁻] для 0,315 г HNO₃ в 500 мл.',
    expected: 1e-12,
    unit: 'mol/L',
    cheatSheetBug: 'шпора остановилась на pOH = 12, не выписав [OH⁻]',
  },
  {
    id: 23,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 'Изотоничен ли крови (7,7 атм) 1% раствор глюкозы при 37 °C.',
    expected: 1.41,
    unit: 'atm',
  },
  {
    id: 24,
    scope: 'core32',
    topicId: 'T4',
    prompt: 'Найти ΔH°обр(N₂O) для C + 2N₂O → CO₂ + 2N₂ (ΔH° = −556,5 кДж, ΔH_обр(CO₂) = −393,5).',
    expected: 81.5,
    unit: 'kJ/mol',
    cheatSheetBug: 'в уравнении забыта 2 перед N₂O и не поделено 163 на 2',
  },
  {
    id: 25,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 't_зам раствора 10 г NaOH в 200 г воды при α = 0,8.',
    expected: -4.185,
    unit: 'C',
    cheatSheetBug: 'путаница знака в записи Δt_зам = -4,185',
  },
  {
    id: 26,
    scope: 'core32',
    topicId: 'T4',
    prompt: 'Восстановление H₂ оксидов CuO (−129), MnO (−363), PbO (−189) при ΔG(H₂O) = −237,2.',
    expected: 'CuO и PbO',
    unit: 'dimensionless',
    cheatSheetBug: 'в условии опечатка ΔG(H₂O) = -273,3',
  },
  {
    id: 27,
    scope: 'core32',
    topicId: 'T8',
    prompt: 'Сколько мл 40% NaOH (ρ = 1,28) нужно для 500 мл раствора с pH = 12.',
    expected: 0.391,
    unit: 'mL',
  },
  {
    id: 28,
    scope: 'core32',
    topicId: 'T7B',
    prompt: 'Изотоничен ли крови 5% NaCl (37 °C, ρ = 1,02, α = 0,9).',
    expected: 42.1,
    unit: 'atm',
    cheatSheetBug: 'в условии опечатка α = 0,5 вместо 0,9',
  },
  {
    id: 29,
    scope: 'extended45',
    topicId: 'EXT_CPLX',
    prompt: '[Ag⁺] в 0,1 М [Ag(NH₃)₂]Cl + 0,5 М NH₃ (K_нест = 6·10⁻⁸).',
    expected: 2.4e-8,
    unit: 'mol/L',
  },
  {
    id: 30,
    scope: 'core32',
    topicId: 'T5',
    prompt: 'За сколько дней распадётся на 90% изотоп ¹³¹I (t₀,₅ = 8 сут).',
    expected: 26.6,
    unit: 'days',
    cheatSheetBug: 'написано ln 1 = 2,3/x без числа',
  },
  {
    id: 31,
    scope: 'core32',
    topicId: 'T4',
    prompt: 'ΔH° брожения глюкозы по ΔH°сгор(глюк) = −2801,69 и ΔH°сгор(этанола) = −1366,6.',
    expected: -68.49,
    unit: 'kJ/mol',
  },
  {
    id: 32,
    scope: 'core32',
    topicId: 'T5',
    prompt: 'Во сколько раз быстрее гидролиз сахарозы при 37 °C с ферментом (102 → 35 кДж/моль).',
    expected: 1.95e11,
    unit: 'dimensionless',
    cheatSheetBug: 'при данных 37 °C шпора подставила 298 K (получив 10^11.7)!',
  },
  {
    id: 33,
    scope: 'core32',
    topicId: 'T9',
    prompt: 'pH буфера из 1 л 0,1 М NH₃ + 0,5 моль NH₄Cl (pKb = 4,755).',
    expected: 8.546,
    unit: 'pH',
  },
];
/** Каноническая аналитическая реакция. */
export interface AnalyticalReaction {
  /** Ион в форме «Na+» / «CO3^2-». */
  ion: string;
  kind: 'cation' | 'anion';
  reactions: {
    reagent: string;
    conditions?: string;
    product: string;
    note?: string;
  }[];
  /** Цвет пламени (для катионов). */
  flame?: string;
  /** Что мешает определению. */
  interferes?: string;
  /** Чем отличается от родственного иона (для анионов). */
  differential?: string;
  epistemicNote: string;
}

/** Эпистемический статус: стандартный канон практикумов медвузов РФ. */
const EPISTEMIC_CANON =
  'Стандартный канон практикумов медвузов РФ; внутренние протоколы кафедры ПИМУ в открытом доступе не опубликованы.';

/** 22 канонические реакции (11 катионов + 11 анионов) для вопросов №36–45. */
export const ANALYTICAL_REACTIONS_22: AnalyticalReaction[] = [
  // ── Катионы (11) ──────────────────────────────────────────────────────────
  {
    ion: 'Na+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'гексагидроксостибат(V) калия K[Sb(OH)₆]',
        conditions: 'pH 7–8, охлаждение, потирание стенок',
        product: 'белый кристаллический осадок Na[Sb(OH)₆]↓',
      },
    ],
    interferes: 'NH₄⁺, Mg²⁺, кислая среда (HSbO₃↓)',
    flame: 'жёлтое',
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'K+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'гексанитрокобальтат(III) натрия Na₃[Co(NO₂)₆]',
        conditions: 'pH 4–7',
        product: 'жёлтый кристаллический осадок K₂Na[Co(NO₂)₆]↓',
      },
    ],
    interferes: 'NH₄⁺ (удаляют прокаливанием)',
    flame: 'фиолетовое',
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Mg2+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'Na₂HPO₄ + NH₃·H₂O + NH₄Cl',
        conditions: 'pH 9–10',
        product: 'белый кристаллический осадок MgNH₄PO₄↓ («звёздочки»)',
        note: 'NH₄Cl подавляет диссоциацию аммиака, предотвращая Mg(OH)₂↓',
      },
      {
        reagent: 'магнезон-I / магнезон-II',
        conditions: 'щелочная среда',
        product: 'васильково-синий осадок',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Ca2+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'оксалат аммония (NH₄)₂C₂O₄',
        conditions: 'нейтральная или уксуснокислая среда, нагрев',
        product: 'белый осадок CaC₂O₄↓',
        note: 'нерастворим в CH₃COOH, растворим в HCl / HNO₃',
      },
      {
        reagent: 'K₄[Fe(CN)₆] + NH₄Cl',
        product: 'белый (NH₄)₂Ca[Fe(CN)₆]↓',
      },
    ],
    flame: 'кирпично-красное',
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Ba2+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'разбавленная H₂SO₄',
        product: 'белый осадок BaSO₄↓',
        note: 'нерастворим ни в кислотах, ни в щелочах',
      },
      {
        reagent: 'K₂CrO₄',
        conditions: 'ацетатный буфер, pH ~5',
        product: 'жёлтый осадок BaCrO₄↓',
        note: 'в отличие от CaCrO₄, не растворим в CH₃COOH, растворим в HCl',
      },
    ],
    flame: 'жёлто-зелёное',
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Cu2+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'избыток NH₃·H₂O',
        product: 'ярко-синий (васильковый) комплекс [Cu(NH₃)₄]²⁺',
      },
      {
        reagent: 'K₄[Fe(CN)₆]',
        product: 'красно-коричневый осадок Cu₂[Fe(CN)₆]↓',
      },
      {
        reagent: 'NaOH',
        product: 'голубой Cu(OH)₂↓',
        note: 'при кипячении чернеет до CuO',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Ag+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'HCl / хлориды',
        product: 'белый творожистый AgCl↓',
        note: 'нерастворим в HNO₃, растворим в NH₃·H₂O до [Ag(NH₃)₂]⁺',
      },
      {
        reagent: 'K₂CrO₄',
        conditions: 'нейтральная среда',
        product: 'кирпично-красный Ag₂CrO₄↓',
      },
      {
        reagent: 'KI',
        product: 'жёлтый AgI↓',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Mn2+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'NaBiO₃ (на холоду) или PbO₂ / (NH₄)₂S₂O₈ (Ag⁺) в HNO₃',
        product: 'малиново-фиолетовый раствор MnO₄⁻',
        note: '2Mn²⁺ + 5NaBiO₃ + 14H⁺ → 2MnO₄⁻ + 5Bi³⁺ + 5Na⁺ + 7H₂O; мешает Cl⁻',
      },
      {
        reagent: '(NH₄)₂S',
        product: 'телесный осадок MnS↓',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Cr3+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'избыток NaOH',
        product: 'изумрудно-зелёный [Cr(OH)₆]³⁻',
      },
      {
        reagent: 'H₂O₂',
        conditions: 'нагревание',
        product: 'жёлтый CrO₄²⁻',
        note: '2[Cr(OH)₆]³⁻ + 3H₂O₂ → 2CrO₄²⁻ + 2OH⁻ + 8H₂O',
      },
      {
        reagent: 'H₂SO₄ + H₂O₂ + эфир',
        product: 'синий слой CrO₅',
        note: 'подтверждение',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Fe2+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'гексацианоферрат(III) калия K₃[Fe(CN)₆] (красная кровяная соль)',
        product: 'тёмно-синий осадок «турнбулева синь» KFe[Fe(CN)₆]↓',
      },
      {
        reagent: 'NaOH',
        product: 'серо-зелёный Fe(OH)₂↓',
        note: 'буреет на воздухе',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Fe3+',
    kind: 'cation',
    reactions: [
      {
        reagent: 'роданид KSCN / NH₄SCN',
        conditions: 'кислая среда',
        product: 'кроваво-красный раствор Fe(SCN)₃',
        note: 'обесцвечивается KF в [FeF₆]³⁻ и фосфатами',
      },
      {
        reagent: 'K₄[Fe(CN)₆] (жёлтая кровяная соль)',
        product: 'тёмно-синий осадок «берлинская лазурь» Fe₄[Fe(CN)₆]₃↓',
      },
      {
        reagent: 'NaOH',
        product: 'ржаво-бурый Fe(OH)₃↓',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  // ── Анионы (11) ───────────────────────────────────────────────────────────
  {
    ion: 'CO3^2-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'HCl',
        product: 'бесцветный газ CO₂↑ без запаха',
        note: 'мутит Ca(OH)₂',
      },
      {
        reagent: 'MgSO₄ / CaCl₂',
        conditions: 'на холоду',
        product: 'белый осадок',
      },
      {
        reagent: 'фенолфталеин',
        product: 'малиновая окраска (pH > 10)',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'HCO3-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'HCl',
        product: 'CO₂↑',
      },
      {
        reagent: 'Ca²⁺ / Mg²⁺',
        conditions: 'на холоду',
        product: 'осадка НЕТ',
        note: 'появляется только при кипячении',
      },
      {
        reagent: 'фенолфталеин',
        product: 'бесцветный (pH ≈ 8,3)',
      },
    ],
    differential: 'от CO₃²⁻: нет осадка с Ca²⁺/Mg²⁺ на холоду и бесцветный фенолфталеин',
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'C2O4^2-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'CaCl₂',
        conditions: 'нейтральная или уксусная среда',
        product: 'белый CaC₂O₄↓',
        note: 'нерастворим в CH₃COOH, растворим в HCl',
      },
      {
        reagent: 'KMnO₄ в H₂SO₄',
        conditions: '60–80 °C',
        product: 'обесцвечивание и CO₂↑',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'CH3COO-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'концентрированная H₂SO₄',
        conditions: 'нагрев',
        product: 'резкий запах уксуса',
      },
      {
        reagent: 'этанол + концентрированная H₂SO₄',
        conditions: 'нагрев',
        product: 'фруктовый запах этилацетата',
      },
      {
        reagent: 'FeCl₃',
        product: 'красно-бурый раствор',
        note: 'при кипячении бурый осадок основной соли; в отличие от Fe(SCN)₃, обесцвечивается HCl',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'PO4^3-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'AgNO₃',
        conditions: 'нейтральная среда',
        product: 'жёлтый Ag₃PO₄↓',
        note: 'растворим в HNO₃ и NH₃·H₂O, в отличие от AgI',
      },
      {
        reagent: 'молибдат аммония в HNO₃',
        conditions: '40–50 °C',
        product: 'ярко-жёлтый (NH₄)₃[PMo₁₂O₄₀]↓',
      },
      {
        reagent: 'магнезиальная смесь',
        product: 'белый MgNH₄PO₄↓',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'HPO4^2-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'AgNO₃',
        product: 'жёлтый Ag₃PO₄↓',
        note: 'с подкислением фильтрата (H⁺) — отличает от PO₄³⁻',
      },
      {
        reagent: 'прокаливание сухой соли до пирофосфата Na₄P₂O₇, затем AgNO₃',
        product: 'белый осадок Ag₄P₂O₇↓',
      },
    ],
    differential: 'от PO₄³⁻: фильтрат подкисляется (H⁺); пирофосфат даёт белый Ag₄P₂O₇↓',
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'SO4^2-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'BaCl₂ в присутствии HCl',
        product: 'белый BaSO₄↓',
        note: 'нерастворим в кислотах и щелочах; HCl разрушает мешающие CO₃²⁻, PO₄³⁻, C₂O₄²⁻',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'SCN-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'FeCl₃',
        conditions: 'кислая среда',
        product: 'кроваво-красный раствор',
        note: 'обесцвечивается KF и HgCl₂',
      },
      {
        reagent: 'AgNO₃',
        product: 'белый творожистый AgSCN↓',
        note: 'растворим в NH₃·H₂O',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Cl-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'AgNO₃ в HNO₃',
        product: 'белый творожистый AgCl↓',
        note: 'темнеет на свету, нерастворим в HNO₃, легко растворяется в разб. NH₃·H₂O и (NH₄)₂CO₃',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'Br-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'AgNO₃ в HNO₃',
        product: 'бледно-жёлтый AgBr↓',
        note: 'нерастворим в (NH₄)₂CO₃, малорастворим в конц. NH₃',
      },
      {
        reagent: 'хлорная вода Cl₂ + CHCl₃ / гексан',
        product: 'оранжево-бурый органический слой Br₂',
        note: 'избыток Cl₂ обесцвечивает до BrO₃⁻',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
  {
    ion: 'I-',
    kind: 'anion',
    reactions: [
      {
        reagent: 'AgNO₃ в HNO₃',
        product: 'ярко-жёлтый AgI↓',
        note: 'нерастворим ни в HNO₃, ни в NH₃',
      },
      {
        reagent: 'Pb(NO₃)₂',
        product: 'золотистые кристаллы PbI₂↓',
      },
      {
        reagent: 'NaNO₂ + H₂SO₄',
        product: 'фиолетовый слой CHCl₃ / синий крахмал',
        note: 'избирательно окисляет I⁻ (не окисляет Br⁻)',
      },
    ],
    epistemicNote: EPISTEMIC_CANON,
  },
];

/** Опорный конспект под билет. */
export interface TheorySkeleton {
  questionId: number;
  scope: ExamScope;
  essence: string;
  formulasLatex: string[];
  clinicalAnchors: string[];
  traps: string[];
}

/** Опорные конспекты под билеты №10–11, №22–26, №33–35. */
export const EXTRA_THEORY_SKELETONS: TheorySkeleton[] = [
  {
    questionId: 10,
    scope: 'core32',
    essence:
      'Вода, диаграмма состояния, аномалии. Правило фаз Гиббса; тройная и критическая точки; ' +
      'отрицательный наклон кривой Клапейрона–Клаузиуса из-за V_ж < V_тв; водородные связи; ' +
      'максимальная плотность при +4 °C; высокая теплоёмкость и диэлектрическая проницаемость.',
    formulasLatex: [
      'C = 3 - \\Phi',
      'T_{\\text{тройной}} = +0{,}01\\ ^{\\circ}\\mathrm{C},\\quad p = 610{,}6\\ \\text{Па}',
      'T_{\\text{крит}} = 374{,}15\\ ^{\\circ}\\mathrm{C},\\quad p = 22{,}1\\ \\text{МПа}',
      '\\frac{dp}{dT} = \\frac{\\Delta H}{T\\Delta V},\\quad V_{\\text{ж}} < V_{\\text{тв}} \\Rightarrow \\frac{dp}{dT} < 0',
      'E_{\\text{H-связь}} \\approx 20\\ \\text{кДж/моль}',
      'c = 4{,}18\\ \\text{кДж/(кг}\\cdot\\text{К)},\\quad \\varepsilon \\approx 80\\ (20\\ ^{\\circ}\\mathrm{C}),\\ 74\\ (37\\ ^{\\circ}\\mathrm{C})',
    ],
    clinicalAnchors: [
      'Максимальная плотность воды при +4 °C — зимнее «отопление» водоёмов снизу',
      'Высокая теплоёмкость — терморегуляция организма (пот, испарение)',
      'Парадокс ледников: лёд легче воды (V_тв > V_ж)',
    ],
    traps: [
      'Путать знак наклона кривой плавления: у воды он отрицательный, у «нормальных» веществ положительный',
      'Считать, что тройная точка это 0 °C и 1 атм (на самом деле +0,01 °C и 610,6 Па)',
    ],
  },
  {
    questionId: 11,
    scope: 'core32',
    essence:
      'Растворимость газов. Генри, Генри–Дальтон, Бунзен и Оствальд, Сеченов. ' +
      'Клиника: парциальное давление воды в лёгких, ГБО, кессонная болезнь, газовая эмболия.',
    formulasLatex: [
      'C_i = K_{\\Gamma,i}\\,P_i',
      'P_i = y_i\\,P_{\\text{общ}}',
      'P_i = x_i\\,P_{\\text{общ}}',
      '\\lambda = \\alpha\\,\\frac{T}{273{,}15}',
      '\\lg\\frac{S_0}{S} = k_S\\,C_{\\text{эл}}',
    ],
    clinicalAnchors: [
      'P_H2O = 47 мм рт. ст. при 37 °C — парциальное давление водяного пара в лёгких',
      'ГБО 2–3 атм — лечение отравления оксидом углерода (CO) и воздушной эмболии',
      'Кессонная болезнь: N₂ в 5× лучше растворяется в липидах, чем He → заменяют на He–O₂',
      'Газовая эмболия при быстром подъёме (>19 км) — декомпрессия',
    ],
    traps: [
      'Пускать λ (Оствальд) и α (Бунзен): λ = α·T/273,15',
      'Забывать, что Сеченов записан через lg, а не ln',
      'Игнорировать, что при 37 °C парциальное давление воды уже 47 мм рт. ст.',
    ],
  },
  {
    questionId: 22,
    scope: 'core32',
    essence:
      'Адсорбция на подвижных границах. Гиббс, ПАВ/ПНАВ, Траубе, биомембраны, лёгочный сурфактант.',
    formulasLatex: [
      'G_s = \\sigma S',
      '\\Gamma = -\\frac{C}{RT}\\left(\\frac{\\partial\\sigma}{\\partial C}\\right)_T',
      '\\Delta\\sigma = RT\\,\\Gamma_\\infty\\ln(1 + KC)',
      'K_{\\text{Тр}} \\approx 3{,}2,\\quad \\Delta W_{\\text{адс}} \\approx 2{,}8\\text{–}3{,}0\\ \\text{кДж/моль}',
      'S_0 \\approx 0{,}20\\text{–}0{,}22\\ \\text{нм}^2',
      '\\Delta P = \\frac{2\\sigma}{r}',
    ],
    clinicalAnchors: [
      'Лёгочный сурфактант (DPPC) снижает σ, предотвращая спадение альвеол',
      'Желчные кислоты — ПАВ, эмульгируют жиры',
      'Биомембраны по Сингеру–Николсону (жидкостно-мозаичная модель)',
    ],
    traps: [
      'Путать знак в уравнении Гиббса (минус перед C/RT)',
      'Считать, что ПАВ повышают σ (они понижают)',
    ],
  },
  {
    questionId: 23,
    scope: 'core32',
    essence:
      'Адсорбция на твёрдых телах. Физическая vs химическая, Ленгмюр и Фрейндлих, Ребиндер, иониты, хроматография.',
    formulasLatex: [
      '\\Gamma = \\Gamma_\\infty\\,\\frac{KC}{1 + KC}',
      '\\Gamma = k\\,C^{1/n}',
      'E_{\\text{физ}} = 10\\text{–}40\\ \\text{кДж/моль},\\quad E_a = 0',
      'E_{\\text{хим}} = 80\\text{–}400\\ \\text{кДж/моль},\\quad E_a > 0',
    ],
    clinicalAnchors: [
      'Энтеросорбция (уголь, СУМС) при отравлениях',
      'Гемосорбция — внепочечное очищение крови',
      'Ионообмен: M³⁺ > M²⁺ > M⁺; Cs⁺ > … > Li⁺',
      'Хроматография (Цвет) — разделение пигментов',
    ],
    traps: [
      'Считать, что хемосорбция обратима и с E_a = 0',
      'Путать правило Ребиндера (выравнивание полярностей) с правилом Панета–Фаянса',
    ],
  },
  {
    questionId: 24,
    scope: 'core32',
    essence:
      'Классификация дисперсных систем. Четыре независимые классификации: по дисперсности, по В. Оствальду, по лиофильности, по способу образования.',
    formulasLatex: [
      'D = \\frac{1}{d}',
      'S_{\\text{уд}} = \\frac{6}{d} = \\frac{3}{r}',
      '\\Delta G > 0\\ \\text{(лиофобные)},\\quad \\Delta G < 0\\ \\text{(лиофильные)}',
    ],
    clinicalAnchors: [
      'Лиофобные коллоиды (AgI, гидрозоли) — неустойчивы, требуют стабилизаторов',
      'Лиофильные (белки плазмы) — устойчивы, обеспечивают коллоидную защиту',
    ],
    traps: [
      'Границы классов по размеру: >100 нм (грубодисперсные), 1–100 нм (коллоиды), <1 нм (молекулярные)',
      'Считать, что все коллоиды лиофобные',
    ],
  },
  {
    questionId: 25,
    scope: 'core32',
    essence:
      'Получение и свойства коллоидов. Диспергация, пептизация, конденсация; диализ и «искусственная почка»; ' +
      'микро- и кинетические свойства; оптика (Тиндаль); ДЭС и ζ-потенциал.',
    formulasLatex: [
      'v_{\\text{эф}} = \\frac{\\varepsilon\\varepsilon_0\\zeta E}{\\eta}',
      'I \\propto \\lambda^{-4}',
      '\\Delta p_{\\text{онк}} = 25\\text{–}30\\ \\text{мм рт. ст.}',
    ],
    clinicalAnchors: [
      'Диализ и «искусственная почка» — гемодиализ',
      'Ультрафильтрация — разделение белков плазмы',
      'Онкотическое давление 25–30 мм рт. ст. — удержание воды в сосудах',
      'Конус Фарадея–Тиндаля, закон Рэлея (∝ λ⁻⁴) — голубое небо',
    ],
    traps: [
      'Путать диспергацию (дробление) и конденсацию (укрупнение) — это разные пути получения',
      'Считать, что ζ-потенциал равен термодинамическому потенциалу φ₀ поверхности',
      'Забывать про пептизацию (перевод осадка в коллоид)',
    ],
  },
  {
    questionId: 26,
    scope: 'core32',
    essence:
      'Устойчивость лиозолей. Седиментационная, агрегативная и конденсационная устойчивость; ДЛФО; коагуляция и правило Шульце–Гарди; коллоидная защита.',
    formulasLatex: [
      '\\zeta_{\\text{крит}} \\approx 25\\text{–}30\\ \\text{мВ}',
      'P = \\frac{1}{C_{\\text{к}}}',
      'C_{\\text{к}} \\propto z^{-6},\\quad 1 : \\frac{1}{64} : \\frac{1}{729}',
    ],
    clinicalAnchors: [
      'Коллоидная защита белков плазмы (золотое число, гемоглобин)',
      'Перезарядка и чередование зон при коагуляции',
      'Лиотропный ряд Гофмейстера — действие ионов на белки',
    ],
    traps: [
      'Путать P = 1/C_к и C_к: правило Шульце–Гарди записано для C_к (∝ z⁻⁶), а P ∝ z⁶',
      'Считать, что ζ_крит = 0 (на самом деле 25–30 мВ)',
    ],
  },
  {
    questionId: 33,
    scope: 'extended45',
    essence:
      'Координационная теория Вернера. Комплексообразователь, лиганды, координационное число, дентатность; изомерия и классы комплексов.',
    formulasLatex: [
      '[ML_n]^{z+},\\quad \\text{КЧ} = n\\cdot\\text{дентатность}',
      '\\beta_n = \\frac{1}{K_{\\text{нест}}}',
    ],
    clinicalAnchors: [
      'Гемоглобин и миоглобин — комплексы Fe²⁺',
      'Цианиды и оксид углерода — сильные лиганды (отравление)',
    ],
    traps: [
      'Путать КЧ и дентатность (КЧ = число связей, дентатность — число точек захвата)',
      'Считать, что все лиганды монодентатные',
    ],
  },
  {
    questionId: 34,
    scope: 'extended45',
    essence:
      'Устойчивость комплексов. Хелатный эффект, константы нестойкости и устойчивости, связь с ΔG°.',
    formulasLatex: [
      '\\Delta G^\\circ = -2{,}303\\,RT\\lg\\beta_n',
      '\\Delta S > 0\\ \\text{(хелатный эффект)}',
      '\\beta_n = \\frac{1}{K_{\\text{нест}}}',
    ],
    clinicalAnchors: [
      'Хелатный эффект — высокая прочность комплексов металлов с ЭДТА',
      'Пентацин и Тетацин-кальций — хелаты для лечения отравлений',
    ],
    traps: [
      'Путать K_нест и β_n: β_n = 1/K_нест',
      'Забывать множитель 2,303 при переходе lg → ln',
    ],
  },
  {
    questionId: 35,
    scope: 'extended45',
    essence:
      'Комплексоны в медицине. Мед-хелаты: Трилон Б, Тетацин-кальций, Пентацин, Унитиол, D-пеницилламин, Дефероксамин; клинические применения.',
    formulasLatex: [
      '\\mathrm{Na_2H_2\\text{ЭДТА}}\\ (\\text{Трилон Б})',
      '\\mathrm{CaNa_2\\text{ЭДТА}}\\ (\\text{Тетацин-кальций})',
      '\\mathrm{CaNa_3\\text{ДТПА}}\\ (\\text{Пентацин})',
    ],
    clinicalAnchors: [
      'Трилон Б (Na₂H₂ЭДТА) — антикоагулянт in vitro, определение жёсткости воды (в/в опасен связыванием Ca²⁺ плазмы)',
      'Тетацин-кальций (CaNa₂ЭДТА) — отравления тяжёлыми металлами и свинцом',
      'Пентацин (CaNa₃ДТПА) — плутоний, уран',
      'Унитиол — мышьяк, ртуть',
      'D-пеницилламин — болезнь Вильсона–Коновалова (медь)',
      'Дефероксамин — избыток железа',
      'Гемоглобин/Миоглобин: CO связывается в 200–250× прочнее O₂; CN⁻ — цианиды',
      'Цисплатин — противоопухолевый комплекс',
    ],
    traps: [
      'Путать Трилон Б (Na₂H₂ЭДТА, связывает Ca²⁺) и Тетацин-кальций (CaNa₂ЭДТА, безопасен для плазмы)',
      'Путать препараты: Тетацин-кальций и Пентацин — разные хелаты (ЭДТА vs ДТПА)',
      'Считать, что унитиол эффективен при отравлении свинцом',
    ],
  },
];
