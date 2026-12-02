/** Банк экзаменационных вопросов и задач ПИМУ (реальные формулировки методички).
 *
 *  EXAM_QUESTIONS_45 — 45 вопросов к экзамену (core32: №1–32, extended45: №33–45).
 *  WEEK1_PROBLEMS — условия и проверенные ответы для Дней 1–6 (Темы 1–3).
 *  FORMULA_TEX — эталонные TeX-строки тем 1–10 (рендерятся только через KaTeX).
 *
 *  Файл создан по ТЗ №3 и предназначен для внешней сборки (Neon): изменять его
 *  состав может только lead, Neon только читает.
 */

/** Область действия вопроса. */
export type ExamScope = 'core32' | 'extended45';

export interface ExamQuestion {
  /** Номер вопроса 1..45. */
  id: number;
  scope: ExamScope;
  /** Идентификатор темы учебного плана (см. core/curriculum.ts). */
  topicId: string;
  /** Точная формулировка из методички ПИМУ. */
  title: string;
}

/** 45 вопросов к экзамену. */
export const EXAM_QUESTIONS_45: ExamQuestion[] = [
  // Тема 4 — термодинамика (№1–4)
  { id: 1, scope: 'core32', topicId: 'T4', title: 'Основные понятия термодинамики' },
  { id: 2, scope: 'core32', topicId: 'T4', title: 'I начало, энтальпия, Гесс' },
  { id: 3, scope: 'core32', topicId: 'T4', title: 'II начало, энтропия, Гиббс' },
  { id: 4, scope: 'core32', topicId: 'T4', title: 'Термодинамические условия равновесия, ΔG, сопряжение' },
  // Тема 5 — кинетика (№5–8)
  { id: 5, scope: 'core32', topicId: 'T5', title: 'Предмет кинетики, скорость, молекулярность' },
  { id: 6, scope: 'core32', topicId: 'T5', title: 'Кинетические уравнения, порядок, τ₀.₅, 0/1/2 порядок' },
  { id: 7, scope: 'core32', topicId: 'T5', title: 'Влияние T, Вант-Гофф, Аррениус, Eₐ' },
  { id: 8, scope: 'core32', topicId: 'T5', title: 'Катализ и ферменты' },
  // Тема 6 — равновесие (№9)
  { id: 9, scope: 'core32', topicId: 'T6', title: 'Химическое равновесие, K, изотерма, изобара, Ле Шателье–Браун, стационарное состояние живого организма' },
  // Тема 7A — вода и газы (№10–11)
  { id: 10, scope: 'core32', topicId: 'T7A', title: 'Вода, диаграмма состояния, аномалии' },
  { id: 11, scope: 'core32', topicId: 'T7A', title: 'Растворимость газов, Генри, Генри–Дальтон, Сеченов' },
  // Тема 7B — коллигативные свойства (№12–14)
  { id: 12, scope: 'core32', topicId: 'T7B', title: 'Коллигативные свойства неэлектролитов, Рауль, крио/эбулиометрия' },
  { id: 13, scope: 'core32', topicId: 'T7B', title: 'Осмос, Вант-Гофф, изоосмия, осмолярность, плазмолиз/гемолиз' },
  { id: 14, scope: 'core32', topicId: 'T7B', title: 'Коллигативные свойства электролитов, i' },
  // Тема 8 — электролиты (№15–18, 20)
  { id: 15, scope: 'core32', topicId: 'T8', title: 'Сильные/слабые электролиты, Оствальд' },
  { id: 16, scope: 'core32', topicId: 'T8', title: 'Дебай–Хюккель, активность, ионная сила' },
  { id: 17, scope: 'core32', topicId: 'T8', title: 'Протолитическая теория Бренстеда–Лоури и Льюиса' },
  { id: 18, scope: 'core32', topicId: 'T8', title: 'Автопротолиз воды, pH' },
  { id: 20, scope: 'core32', topicId: 'T8', title: 'Гетерогенные равновесия Kₛ, осадки' },
  // Тема 9 — гидролиз и буферы (№19, 21)
  { id: 19, scope: 'core32', topicId: 'T9', title: 'Гидролиз солей' },
  { id: 21, scope: 'core32', topicId: 'T9', title: 'Буферные системы, Гендерсон–Гассельбах, буферная ёмкость, буферы крови' },
  // Тема 11 — адсорбция (№22–23)
  { id: 22, scope: 'core32', topicId: 'T11_ADS', title: 'Адсорбция на подвижных границах, Гиббс, ПАВ/ПНАВ, Траубе, биомембраны' },
  { id: 23, scope: 'core32', topicId: 'T11_ADS', title: 'Адсорбция на твёрдых телах, Ленгмюр, Ребиндер, гемосорбция, иониты' },
  // Тема 12 — дисперсные системы (№24–26)
  { id: 24, scope: 'core32', topicId: 'T12_COL', title: 'Классификация дисперсных систем' },
  { id: 25, scope: 'core32', topicId: 'T12_COL', title: 'Получение, диализ, искусственная почка, МК/оптика/ДЭС/ζ-потенциал' },
  { id: 26, scope: 'core32', topicId: 'T12_COL', title: 'Устойчивость лиозолей, коагуляция' },
  // Тема 10 — электрохимия (№27–28)
  { id: 27, scope: 'core32', topicId: 'T10', title: 'ОВР-потенциалы, Нернст–Петерс, гальванический элемент' },
  { id: 28, scope: 'core32', topicId: 'T10', title: 'Направление редокс-процессов, связь ЭДС с ΔG и K' },
  // Темы 1–3 — растворы и титриметрия (№29–32)
  { id: 29, scope: 'core32', topicId: 'T1', title: 'Титриметрия, эквивалент, закон эквивалентов' },
  { id: 30, scope: 'core32', topicId: 'T2', title: 'Нейтрализация, кривые, индикаторы' },
  { id: 31, scope: 'core32', topicId: 'T3', title: 'Перманганатометрия' },
  { id: 32, scope: 'core32', topicId: 'T3', title: 'Йодометрия' },
  // Расширенный блок — комплексы (№33–35)
  { id: 33, scope: 'extended45', topicId: 'EXT_CPLX', title: 'Координационная теория Вернера' },
  { id: 34, scope: 'extended45', topicId: 'EXT_CPLX', title: 'Изомерия и классы комплексов' },
  { id: 35, scope: 'extended45', topicId: 'EXT_CPLX', title: 'Комплексоны в медицине и K_нест/K_уст' },
  // Расширенный блок — биогенные элементы (№36–45)
  { id: 36, scope: 'extended45', topicId: 'EXT_BIO_S', title: 'Биогенные s-элементы IA: Na⁺, K⁺ (качественные реакции)' },
  { id: 37, scope: 'extended45', topicId: 'EXT_BIO_S', title: 'Биогенные s-элементы IIA: Mg²⁺, Ca²⁺, Ba²⁺ (качественные реакции)' },
  { id: 38, scope: 'extended45', topicId: 'EXT_BIO_D', title: 'Биогенные d-элементы: Cu/Ag (качественные реакции)' },
  { id: 39, scope: 'extended45', topicId: 'EXT_BIO_D', title: 'Биогенные d-элементы: Cr/Mn (качественные реакции)' },
  { id: 40, scope: 'extended45', topicId: 'EXT_BIO_D', title: 'Биогенные d-элементы: Fe (качественные реакции)' },
  { id: 41, scope: 'extended45', topicId: 'EXT_BIO_P', title: 'Биогенные p-элементы IVA: C (качественные реакции)' },
  { id: 42, scope: 'extended45', topicId: 'EXT_BIO_P', title: 'Биогенные p-элементы VA: P (качественные реакции)' },
  { id: 43, scope: 'extended45', topicId: 'EXT_BIO_P', title: 'Биогенные p-элементы VIA: O/O₃ (качественные реакции)' },
  { id: 44, scope: 'extended45', topicId: 'EXT_BIO_P', title: 'Биогенные p-элементы VIA: S (качественные реакции)' },
  { id: 45, scope: 'extended45', topicId: 'EXT_BIO_P', title: 'Биогенные p-элементы VIIA: F, Cl, Br, I + качественные реакции на анионы' },
];

/** Тип задания недели. */
export type ProblemKind = 'example' | 'problem' | 'control';

export interface WeekProblem {
  /** Номер задания/примера в методичке. */
  id: string;
  kind: ProblemKind;
  /** Точное условие. */
  condition: string;
  /** Проверенный ответ методички. */
  answer: string;
}

export interface WeekDay {
  day: number;
  topicId: string;
  problems: WeekProblem[];
}

/** Дни 1–6 (Темы 1–3): условия и проверенные ответы. */
export const WEEK1_PROBLEMS: WeekDay[] = [
  {
    day: 1,
    topicId: 'T1',
    problems: [
      { id: 'Пример 3', kind: 'example', condition: '10% H₂SO₄ (ρ = 1,08 г/мл; M(H₂SO₄) = 98 г/моль) — найти молярную концентрацию.', answer: 'C = 1,102 моль/л' },
      { id: 'Пример 4', kind: 'example', condition: '500 г 10% раствора CaCl₂ приготовить из CaCl₂·6H₂O (M(CaCl₂) = 111 г/моль; M(CaCl₂·6H₂O) = 219 г/моль).', answer: '98,65 г соли + 401,35 мл воды' },
      { id: 'Пример 6', kind: 'example', condition: '100 г 2% раствора MgSO₄ приготовить из 10% раствора (ρ = 1,1 г/мл).', answer: '18,2 мл 10% раствора + 80 мл воды' },
      { id: 'Задача 1', kind: 'problem', condition: '25 мл 0,5% раствора ZnSO₄ (ρ = 1,02 г/мл): найти массу соли и воды.', answer: '0,1275 г соли; 25,3725 г воды' },
      { id: 'Задача 2', kind: 'problem', condition: '200 г 5% раствора глюкозы приготовить из 15% раствора.', answer: '66,67 г 15% раствора + 133,33 г воды' },
      { id: 'Задача 4', kind: 'problem', condition: '500 мл 8% раствора CuSO₄ (ρ = 1,085 г/мл) из CuSO₄·5H₂O (M(CuSO₄) = 160 г/моль; M(CuSO₄·5H₂O) = 250 г/моль).', answer: '67,89 г купороса + 474,61 г воды' },
      { id: 'Задача 5', kind: 'problem', condition: 'Какую массу AgNO₃ добавить к 500 г воды, чтобы получить 0,05% раствор?', answer: '0,2501 г AgNO₃' },
      { id: 'Задача 6', kind: 'problem', condition: '250 мл 5% раствора MgSO₄ (ρ = 1,03 г/мл) из MgSO₄·7H₂O (M(MgSO₄) = 120 г/моль; M(MgSO₄·7H₂O) = 246 г/моль).', answer: '26,36 г соли + 231,14 г воды' },
      { id: 'Задача 16', kind: 'problem', condition: '9 г глюкозы (M = 180 г/моль) растворили в 500 мл воды — найти моляльность.', answer: '0,1 моль/кг' },
    ],
  },
  {
    day: 2,
    topicId: 'T1',
    problems: [
      { id: 'Пример 2', kind: 'example', condition: '0,2 М Na₂SO₄ (ρ = 1 г/мл; M = 142 г/моль): нормальная концентрация, титр, массовая доля.', answer: '0,4 н; T = 0,0284 г/мл; ω = 2,84%' },
      { id: 'Пример 5', kind: 'example', condition: '200 мл 0,1 н H₂SO₄ приготовить из 50% раствора (ρ = 1,40 г/мл; M(H₂SO₄) = 98 г/моль).', answer: '1,40 мл концентрированной кислоты' },
      { id: 'Задача 7', kind: 'problem', condition: '1500 мл 0,1 н H₂SO₄ из 55% раствора (ρ = 1,45 г/мл; M(H₂SO₄) = 98 г/моль).', answer: '9,22 мл' },
      { id: 'Задача 12', kind: 'problem', condition: '2,1345 г Al₂(SO₄)₃ (M = 342 г/моль) растворить в 200 мл — молярность, нормальность, титр.', answer: 'C = 0,0312 М; 0,1872 н; T = 0,01067 г/мл' },
      { id: 'Задача 19', kind: 'problem', condition: '40% H₃PO₄ (ρ = 1,25 г/мл; M(H₃PO₄) = 98 г/моль): молярная, нормальная и моляльная концентрации.', answer: 'C = 5,102 М; 15,31 н; 6,803 моль/кг' },
    ],
  },
  {
    day: 3,
    topicId: 'T2',
    problems: [
      { id: 'Пример 1', kind: 'example', condition: '10 мл 0,1245 н H₂SO₄ оттитровать 16,5 мл NaOH — C_н NaOH и титр.', answer: 'C_н = 0,0755 н; T = 0,00302 г/мл' },
      { id: 'Пример 3', kind: 'example', condition: '0,2558 г буры (M_экв = 191) оттитровать 12 мл HCl.', answer: 'C_н = 0,1116 н; T = 0,004073 г/мл' },
      { id: 'Пример 4', kind: 'example', condition: '20 мл 0,1 н H₂SO₄ + 8 мл NaOH: C_н NaOH и масса NaOH в 100 мл.', answer: 'C_н = 0,25 н; масса в 100 мл = 1,0 г' },
      { id: 'Задача 1', kind: 'problem', condition: '10 мл 0,1 н HCl + 13 мл NaOH.', answer: 'C_н = 0,0769 н; T = 0,003077 г/мл' },
      { id: 'Задача 4', kind: 'problem', condition: '20 мл NaOH + 22,4 мл 0,1 н HCl — масса NaOH в 100 мл.', answer: '0,448 г NaOH' },
    ],
  },
  {
    day: 4,
    topicId: 'T2',
    problems: [
      { id: 'Пример 2', kind: 'example', condition: '5 мл CH₃COOH (T = 0,026543 г/мл) + 4,7 мл KOH — C_н и индикатор.', answer: 'C_н = 0,4706 н; фенолфталеин' },
      { id: 'Задача 11', kind: 'problem', condition: '10 мл Na₂CO₃ (T = 0,087652 г/мл) + 12,5 мл H₂SO₄.', answer: 'C_н = 1,323 н; T = 0,06483 г/мл' },
      { id: 'Задача 14', kind: 'problem', condition: '200 мл буры: 10 мл оттитровать 13,7 мл 0,0175 н HCl — масса буры.', answer: 'm = 0,9158 г' },
    ],
  },
  {
    day: 5,
    topicId: 'T3',
    problems: [
      { id: 'Пример 4', kind: 'example', condition: '25 мл 0,05 н H₂C₂O₄ + 18,2 мл KMnO₄ — C_н и титр KMnO₄.', answer: 'C_н = 0,0687 н; T = 0,002171 г/мл' },
      { id: 'Пример 5', kind: 'example', condition: '25 мл H₂O₂ + 21,5 мл KMnO₄ (T = 0,004825 г/мл).', answer: 'C_н(H₂O₂) = 0,1776 н; в 200 мл 0,6038 г' },
      { id: 'Задача 8', kind: 'problem', condition: '10 мл 0,032 н K₂Cr₂O₇ + 13,2 мл Na₂S₂O₃ — C_н и титр.', answer: 'C_н = 0,02424 н; T_крист = 0,00601 г/мл; T_безв = 0,00383 г/мл' },
    ],
  },
  {
    day: 6,
    topicId: 'T3',
    problems: [
      { id: 'Рубежный контроль (2)', kind: 'control', condition: '200 мл 0,1 М CH₃COOH приготовить из 80% (ρ = 1,070).', answer: '1,40 мл 80% уксусной кислоты' },
      { id: 'Рубежный контроль (3)', kind: 'control', condition: '5 мл H₂SO₄ + 3,5 мл NaOH (T = 0,004900 г/мл) — масса H₂SO₄ в 100 мл.', answer: '0,4202 г' },
    ],
  },
];

/** Эталонные TeX-строки тем 1–10 (только KaTeX, без $...$ и \ce{}). */
export const FORMULA_TEX = {
  hess: String.raw`\Delta_r H^\circ = \sum_i \nu_i \Delta_f H_i^\circ`,
  gibbs: String.raw`\Delta G = \Delta H - T\Delta S`,
  gibbsEq: String.raw`T_{\text{равн}} = \frac{\Delta H}{\Delta S}`,
  vantHoff: String.raw`\frac{k_2}{k_1} = \gamma^{\frac{\Delta T}{10}}`,
  arrhenius: String.raw`k = A\,e^{-\frac{E_a}{RT}}`,
  firstOrder: String.raw`C = C_0 e^{-kt},\qquad \tau_{0.5} = \frac{\ln 2}{k}`,
  secondOrder: String.raw`\frac{1}{C} = \frac{1}{C_0} + kt`,
  equilibrium: String.raw`K = \frac{\prod [\text{прод}]^{\nu}}{\prod [\text{реаг}]^{\nu}}`,
  isotherm: String.raw`\Delta G = \Delta G^\circ + RT\ln Q`,
  henry: String.raw`C = k_H\,p`,
  henryDalton: String.raw`p_i = x_i\,P_{\text{общ}}`,
  raoult: String.raw`p = p_0\,x_{\text{р-ра}}`,
  cryoscopy: String.raw`\Delta T_{\text{зам}} = K_{\text{зам}}\,C_m\,i`,
  ebullioscopy: String.raw`\Delta T_{\text{кип}} = K_{\text{кип}}\,C_m\,i`,
  vantHoffFactor: String.raw`i = 1 + \alpha\,(n-1)`,
  osmotic: String.raw`\pi = i\,C\,R\,T`,
  debyeHuckel: String.raw`\lg\gamma = -0.509\,z^2\sqrt{I}`,
  ionicStrength: String.raw`I = \frac{1}{2}\sum_i C_i z_i^2`,
  ostwald: String.raw`\alpha = \sqrt{\frac{K_a}{C}}`,
  waterAuto: String.raw`\mathrm{pH} = -\lg a_{\mathrm{H^+}},\qquad K_w = a_{\mathrm{H^+}}a_{\mathrm{OH^-}}`,
  henderson: String.raw`\mathrm{pH} = \mathrm{p}K_a + \lg\frac{C_{\text{осн}}}{C_{\text{кисл}}}`,
  ksp: String.raw`K_s = [\mathrm{M}^{z+}]^a[\mathrm{A}^{z-}]^b`,
  nernst: String.raw`E = E^\circ - \frac{RT}{nF}\ln Q`,
  gibbsEmf: String.raw`\Delta G = -nFE`,
  lnKEmf: String.raw`\ln K = \frac{nFE^\circ}{RT}`,
  adsorption: String.raw`\Gamma = \frac{\Gamma_\infty K C}{1 + K C}`,
  schulzeHardy: String.raw`C_{\text{к}} \propto z^{-6}`,
} as const;