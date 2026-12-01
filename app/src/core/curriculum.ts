/** Учебный план ПИМУ: реальная экзаменационная программа (Темы 1–12 + Вопросы №1–45),
 *  46-дневный маршрут (6 фаз), веса охвата, SourceLineage.
 *
 *  Граф валидируется тем же validateDAG, что и граф FIRe (fire.ts): ацикличность и
 *  ≤ 4 пререквизитов у каждого узла. Каждый узел хранит dayStart/dayEnd/examQuestions,
 *  а core32 обязан покрывать ровно все вопросы 1..32, extended45 — ровно 1..45. */

import { validateDAG, type FireGraph, type Node as FireNode } from './fire.js';

export type ExamScope = 'core32' | 'extended45';

/** Происхождение данных узла (прослеживаемость к методичке). */
export interface SourceLineage {
  source: string;
  pages?: string;
  provenance: 'standard_reference' | 'errata_corrected';
  note?: string;
}

export interface CurriculumEdge {
  targetId: string;
  /** Вес охвата (0..1]. */
  weight: number;
}

export interface CurriculumNode {
  id: string;
  title: string;
  /** Блок: 'Т1'..'Т12' для тем, 'EXT' для расширенного блока. */
  block: string;
  kind: 'topic' | 'kp';
  /** День начала изучения. */
  dayStart: number;
  /** День окончания изучения. */
  dayEnd: number;
  /** Номера экзаменационных вопросов, покрываемых темой. */
  examQuestions: number[];
  prerequisites: string[];
  encompasses: CurriculumEdge[];
  lineage: SourceLineage;
  scope: ExamScope | 'both';
}

export interface CurriculumGraph {
  nodes: Map<string, CurriculumNode>;
}

const L_TOPIC: SourceLineage = { source: 'Методичка ПИМУ, Темы 1–12', provenance: 'standard_reference' };
const L_EXT: SourceLineage = {
  source: 'Методичка ПИМУ, расширенный блок (№33–45)',
  provenance: 'standard_reference',
  note: 'extended45: биогенные элементы и комплексные соединения',
};
const L_CTRL: SourceLineage = {
  source: 'Методичка ПИМУ, контрольные точки',
  provenance: 'standard_reference',
  note: 'слепая проверка без подсказок',
};

interface Seed {
  id: string;
  title: string;
  block: string;
  kind: 'topic' | 'kp';
  dayStart: number;
  dayEnd: number;
  examQuestions: number[];
  prereq: string[];
  scope: ExamScope | 'both';
  lineage?: SourceLineage;
}

/** Реальная программа ПИМУ: Темы 1–12 + контрольные узлы (core32, вопросы №1–32). */
const CORE_SEEDS: Seed[] = [
  { id: 'T1', title: 'Растворы, концентрации, эквивалент', block: 'Т1', kind: 'topic', dayStart: 1, dayEnd: 2, examQuestions: [29], prereq: [], scope: 'both' },
  { id: 'T2', title: 'Титриметрия, нейтрализация, индикаторы', block: 'Т2', kind: 'topic', dayStart: 3, dayEnd: 4, examQuestions: [29, 30], prereq: ['T1'], scope: 'both' },
  { id: 'T3', title: 'Оксидиметрия, ОВР, перманганатометрия, йодометрия', block: 'Т3', kind: 'topic', dayStart: 5, dayEnd: 6, examQuestions: [27, 31, 32], prereq: ['T2'], scope: 'both' },
  { id: 'T4', title: 'Термодинамика и биоэнергетика', block: 'Т4', kind: 'topic', dayStart: 8, dayEnd: 9, examQuestions: [1, 2, 3, 4], prereq: ['T1'], scope: 'both' },
  { id: 'T5', title: 'Кинетика и катализ', block: 'Т5', kind: 'topic', dayStart: 10, dayEnd: 11, examQuestions: [5, 6, 7, 8], prereq: ['T4'], scope: 'both' },
  { id: 'T6', title: 'Химическое равновесие', block: 'Т6', kind: 'topic', dayStart: 12, dayEnd: 13, examQuestions: [9], prereq: ['T4'], scope: 'both' },
  { id: 'T7A', title: 'Вода, диаграмма состояния, Генри/Дальтон/Сеченов', block: 'Т7', kind: 'topic', dayStart: 15, dayEnd: 15, examQuestions: [10, 11], prereq: ['T1'], scope: 'both' },
  { id: 'T7B', title: 'Коллигативные свойства, Рауль, осмос, осмолярность', block: 'Т7', kind: 'topic', dayStart: 16, dayEnd: 17, examQuestions: [12, 13, 14], prereq: ['T7A'], scope: 'both' },
  { id: 'T8', title: 'Электролиты, Дебай–Хюккель, протолиты, pH, Ks', block: 'Т8', kind: 'topic', dayStart: 18, dayEnd: 19, examQuestions: [15, 16, 17, 18, 20], prereq: ['T1', 'T6'], scope: 'both' },
  { id: 'T9', title: 'Гидролиз солей и буферные системы', block: 'Т9', kind: 'topic', dayStart: 20, dayEnd: 21, examQuestions: [19, 21], prereq: ['T8'], scope: 'both' },
  { id: 'T10', title: 'Электрохимия, Нернст–Петерс, ЭДС, гальв. элементы', block: 'Т10', kind: 'topic', dayStart: 22, dayEnd: 23, examQuestions: [27, 28], prereq: ['T8'], scope: 'both' },
  { id: 'T11_ADS', title: 'Адсорбция на подвижных (Гиббс, Траубе, ПАВ) и твёрдых границах (Ленгмюр, Ребиндер, иониты, гемосорбция)', block: 'Т11', kind: 'topic', dayStart: 24, dayEnd: 25, examQuestions: [22, 23], prereq: ['T7B'], scope: 'both' },
  { id: 'T12_COL', title: 'Дисперсные системы и коллоиды: классификация, диализ/МКО/оптика/ДЭС/ζ, устойчивость/Шульце–Гарди/коагуляция', block: 'Т12', kind: 'topic', dayStart: 26, dayEnd: 27, examQuestions: [24, 25, 26], prereq: ['T11_ADS'], scope: 'both' },
  // Контрольные узлы (слепые проверки без подсказок) + резерв
  { id: 'C7', title: 'Контроль Д7: термодинамика + титриметрия (слепая проверка)', block: 'CTRL', kind: 'kp', dayStart: 7, dayEnd: 7, examQuestions: [], prereq: ['T3', 'T4'], scope: 'both', lineage: L_CTRL },
  { id: 'C14', title: 'Контроль Д14: равновесие + вода/коллигатив (слепая проверка)', block: 'CTRL', kind: 'kp', dayStart: 14, dayEnd: 14, examQuestions: [], prereq: ['T6', 'T7A'], scope: 'both', lineage: L_CTRL },
  { id: 'C28', title: 'Контроль Д28: коллоиды + электрохимия (слепая проверка)', block: 'CTRL', kind: 'kp', dayStart: 28, dayEnd: 28, examQuestions: [], prereq: ['T10', 'T12_COL'], scope: 'both', lineage: L_CTRL },
  { id: 'R29', title: 'Резерв Д29: повторение отстающих тем', block: 'CTRL', kind: 'kp', dayStart: 29, dayEnd: 29, examQuestions: [], prereq: ['C28'], scope: 'both', lineage: L_CTRL },
  { id: 'R30', title: 'Резерв Д30: итоговое повторение core32', block: 'CTRL', kind: 'kp', dayStart: 30, dayEnd: 30, examQuestions: [], prereq: ['R29'], scope: 'both', lineage: L_CTRL },
];

/** Расширенный блок extended45 (вопросы №33–45). */
const EXT_SEEDS: Seed[] = [
  { id: 'EXT_CPLX', title: 'Комплексные соединения: Вернер, изомерия/классы, комплексоны и K_нест', block: 'EXT', kind: 'topic', dayStart: 31, dayEnd: 33, examQuestions: [33, 34, 35], prereq: ['T12_COL'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_BIO_S', title: 'Биогенные s-элементы IA/IIA + аналитические реакции катионов Na+, K+, Mg2+, Ca2+, Ba2+', block: 'EXT', kind: 'topic', dayStart: 34, dayEnd: 36, examQuestions: [36, 37], prereq: ['EXT_CPLX'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_BIO_D', title: 'Биогенные d-элементы Cu/Ag, Cr/Mn, Fe + аналитические реакции', block: 'EXT', kind: 'topic', dayStart: 37, dayEnd: 39, examQuestions: [38, 39, 40], prereq: ['EXT_BIO_S'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_BIO_P', title: 'Биогенные p-элементы IVA–VIIA (C, P, O/O3, S, галогены) + аналитические реакции анионов', block: 'EXT', kind: 'topic', dayStart: 40, dayEnd: 42, examQuestions: [41, 42, 43, 44, 45], prereq: ['EXT_BIO_D'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_FINAL', title: 'Итоговый расчётный тренаж extended45', block: 'EXT', kind: 'kp', dayStart: 43, dayEnd: 45, examQuestions: [], prereq: ['EXT_BIO_P'], scope: 'extended45', lineage: L_EXT },
];

/** Построить граф учебного плана под режим. */
export function buildCurriculum(scope: ExamScope): CurriculumGraph {
  const seeds = scope === 'extended45' ? [...CORE_SEEDS, ...EXT_SEEDS] : CORE_SEEDS;
  const nodes = new Map<string, CurriculumNode>();
  for (const s of seeds) {
    nodes.set(s.id, {
      id: s.id,
      title: s.title,
      block: s.block,
      kind: s.kind,
      dayStart: s.dayStart,
      dayEnd: s.dayEnd,
      examQuestions: [...s.examQuestions],
      prerequisites: [...s.prereq],
      encompasses: [],
      lineage: s.lineage ?? L_TOPIC,
      scope: s.scope,
    });
  }
  // Веса охвата: узел охватывает своих пререквизитов с весом 1/(n+1).
  for (const [, node] of nodes) {
    const n = node.prerequisites.length;
    node.encompasses = node.prerequisites.map((p) => ({ targetId: p, weight: n === 0 ? 1 : 1 / (n + 1) }));
  }
  return { nodes };
}

/** Валидация плана тем же validateDAG, что и граф FIRe. */
export function validateCurriculum(graph: CurriculumGraph): { valid: boolean; error?: string } {
  const fireGraph: FireGraph = {
    nodes: new Map<string, FireNode>(
      [...graph.nodes.values()].map((n) => [
        n.id,
        {
          id: n.id,
          type: n.kind,
          prerequisites: n.prerequisites,
          consecutiveLapses: 0,
          encompasses: n.encompasses,
        },
      ]),
    ),
  };
  const res = validateDAG(fireGraph);
  if (!res.valid) return res;
  for (const [, n] of graph.nodes) {
    if (n.prerequisites.length > 4) return { valid: false, error: `Узел ${n.id} имеет > 4 пререквизитов` };
  }
  return { valid: true };
}

/** Покрытие вопросов: ровно 1..max без пропусков и дублей. */
export function examCoverage(graph: CurriculumGraph): { max: number; questions: number[]; missing: number[]; duplicates: number[] } {
  const all: number[] = [];
  for (const [, n] of graph.nodes) all.push(...n.examQuestions);
  const max = all.length === 0 ? 0 : Math.max(...all);
  const counts = new Map<number, number>();
  for (const q of all) counts.set(q, (counts.get(q) ?? 0) + 1);
  const missing: number[] = [];
  for (let q = 1; q <= max; q++) if (!counts.has(q)) missing.push(q);
  const duplicates = [...counts.entries()].filter(([, c]) => c > 1).map(([q]) => q).sort((a, b) => a - b);
  return { max, questions: [...counts.keys()].sort((a, b) => a - b), missing, duplicates };
}

// ── 46-дневный маршрут ───────────────────────────────────────────────────────

export interface RoutePhase {
  id: string;
  title: string;
  fromDay: number;
  toDay: number;
  focus: string;
  scope: ExamScope;
}

/** 6 фаз 46-дневного маршрута. */
export function build46DayRoute(scope: ExamScope): RoutePhase[] {
  return [
    { id: 'P1', title: 'Прохождение', fromDay: 1, toDay: 30, focus: 'Темы 1–12 + контрольные точки: первичное прохождение, конспект, БОД', scope },
    { id: 'P2', title: 'НГ-буфер', fromDay: 31, toDay: 33, focus: 'Резерв на непредвиденное: сдвиг графика без потери тем', scope },
    { id: 'P3', title: 'Бумага / stragglers', fromDay: 34, toDay: 38, focus: 'Работа с бумажным конспектом, добивание отстающих тем', scope },
    { id: 'P4', title: '3-мин скелеты', fromDay: 39, toDay: 42, focus: 'Тренировка скелетных ответов по 3 минуты на вопрос', scope },
    { id: 'P5', title: '6 Mock Exams', fromDay: 43, toDay: 45, focus: 'Полные пробные экзамены с разбором ошибок', scope },
    { id: 'P6', title: 'Тейпер', fromDay: 46, toDay: 46, focus: 'Лёгкий день: повторение ключевых формул, сон', scope },
  ];
}

/** Проверка покрытия маршрута: 46 дней, фазы без разрывов и наложений. */
export function validateRoute(phases: RoutePhase[]): { valid: boolean; error?: string } {
  if (phases.length === 0) return { valid: false, error: 'Маршрут пуст' };
  let expected = 1;
  for (const p of phases) {
    if (p.fromDay !== expected) return { valid: false, error: `Фаза ${p.id}: разрыв — ожидался день ${expected}, получено ${p.fromDay}` };
    if (p.toDay < p.fromDay) return { valid: false, error: `Фаза ${p.id}: toDay < fromDay` };
    expected = p.toDay + 1;
  }
  if (expected - 1 !== 46) return { valid: false, error: `Маршрут покрывает ${expected - 1} дней, а не 46` };
  return { valid: true };
}

/** Узлы, входящие в план для режима. */
export function nodesForScope(graph: CurriculumGraph, scope: ExamScope): CurriculumNode[] {
  return [...graph.nodes.values()].filter((n) => n.scope === 'both' || n.scope === scope);
}

/** Темы (без контрольных узлов) для режима. */
export function topicsForScope(graph: CurriculumGraph, scope: ExamScope): CurriculumNode[] {
  return nodesForScope(graph, scope).filter((n) => n.kind === 'topic');
}
