/** Оркестратор учебного дня (46 дней, 6 фаз): связывает FSRS-6, FIRe, BKT, FatigueGuard
 *  и генератор билетов без спойлеров с учебным планом ПИМУ. */
import {
  build46DayRoute,
  buildCurriculum,
  nodesForScope,
  type CurriculumNode,
  type ExamScope,
  type RoutePhase,
} from '../core/curriculum';
import {
  DEFAULT_FSRS6_WEIGHTS,
  initState,
  nextState,
  predictInterval,
  retrievability,
  type FSRS6State,
  type Grade,
} from '../core/fsrs6';
import {
  DEFAULT_BKT_PARAMS,
  applyLapsePenalty,
  conditionalIntervalCap,
  examDateTargeting,
  propagateCredit,
  shouldActivateFatigueGuard,
  skipKnownAction,
  updateBKT,
  updateDayAnchor,
  type BKTState,
  type DayAnchor,
  type FireGraph,
  type LapsePenalty,
  type Node as FireNode,
} from '../core/fire';
import { parseChemNumber } from '../core/inputParser';
import { StudyDayIndex } from '../core/units';
import type { TicketItem } from '../core/ticketGenerator';
import { EXAM_QUESTIONS_45, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { EXTRA_THEORY_SKELETONS, PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import type { BudgetXP } from './settings';
import type { Progress, SessionReviewRecord } from './progress';
import { getDefaultExamDate, getExamCountdown } from './examCountdown';

export interface ParsedLabInput {
  value: number;
  ok: boolean;
  hint?: string;
}

/** Единый парсер числовых полей всех 12 лабораторий поверх parseChemNumber. */
export function parseLabNumber(raw: string, fallback: number): ParsedLabInput {
  const res = parseChemNumber(raw);
  if (res.ok && res.value !== undefined && Number.isFinite(res.value)) {
    return { value: res.value, ok: true };
  }
  return { value: fallback, ok: false, hint: res.hint };
}

/** Сборка графа FIRe с прикреплёнными FSRS-6 состояниями пользователя. */
export function buildFireGraphWithProgress(scope: ExamScope, progress: Progress): FireGraph {
  const curr = buildCurriculum(scope);
  const nodes = new Map<string, FireNode>();
  for (const [id, n] of curr.nodes) {
    const fs = progress.fsrs[id];
    nodes.set(id, {
      id: n.id,
      type: n.kind,
      prerequisites: [...n.prerequisites],
      consecutiveLapses: fs?.consecutiveLapses ?? 0,
      encompasses: [...n.encompasses],
      fsrsState: fs,
    });
  }
  return { nodes };
}

export function getPhaseForDay(day: number, scope: ExamScope): RoutePhase {
  const phases = build46DayRoute(scope);
  return phases.find((p) => day >= p.fromDay && day <= p.toDay) ?? phases[0];
}

export function getGlobalBKT(progress: Progress): BKTState {
  const vals = Object.values(progress.bkt);
  if (vals.length === 0) return { PL: DEFAULT_BKT_PARAMS.pL0, completedSessions: 0, consecutiveLapses: 0 };
  const totalSessions = vals.reduce((s, b) => s + b.completedSessions, 0);
  const maxLapses = vals.reduce((m, b) => Math.max(m, b.consecutiveLapses), 0);
  const avgPL = vals.reduce((s, b) => s + b.PL, 0) / vals.length;
  return { PL: avgPL, completedSessions: totalSessions, consecutiveLapses: maxLapses };
}

/** Тихая проверка FatigueGuard (без показа метрик/индикаторов). */
export function isFatigueGuardActive(progress: Progress): boolean {
  const globalBkt = getGlobalBKT(progress);
  const avgRatio =
    progress.tSolveRatios.length > 0
      ? progress.tSolveRatios.reduce((a, b) => a + b, 0) / progress.tSolveRatios.length
      : 1;
  const peekingRate = progress.attemptCount > 0 ? progress.peekingCount / progress.attemptCount : 0;
  return shouldActivateFatigueGuard(globalBkt, avgRatio, peekingRate);
}

/** Поиск отстающих узлов (stragglers: reps ≥ 5, lapses ≥ 2, S < 30). */
export function findStragglers(scope: ExamScope, progress: Progress): CurriculumNode[] {
  const curr = buildCurriculum(scope);
  const out: CurriculumNode[] = [];
  for (const n of nodesForScope(curr, scope)) {
    const fs = progress.fsrs[n.id];
    if (!fs) continue;
    if ((fs.reps ?? 0) >= 5 && (fs.lapses ?? 0) >= 2 && fs.S < 30) {
      out.push(n);
    }
  }
  return out;
}

export type QueueKind =
  | 'warmup'
  | 'new_topic'
  | 'control'
  | 'straggler'
  | 'skeleton'
  | 'mock'
  | 'taper'
  | 'bugcard';

export interface QueueItem {
  id: string;
  kind: QueueKind;
  title: string;
  subtitle: string;
  xp: number;
  nodeId?: string;
  questionIds?: number[];
  urgent?: boolean;
  reason: string;
}

export interface TodayPlan {
  day: number;
  phase: RoutePhase;
  fatigueGuard: boolean;
  budgetXP: number;
  effectiveBudgetXP: number;
  items: QueueItem[];
}

/** Единая очередь дня на все 46 дней и 6 фаз маршрута. */
export function todayQueue(
  scope: ExamScope,
  day: number,
  budgetXP: BudgetXP,
  progress: Progress,
): TodayPlan {
  const phase = getPhaseForDay(day, scope);
  const fatigueGuard = isFatigueGuardActive(progress);
  const curr = buildCurriculum(scope);
  const graph = buildFireGraphWithProgress(scope, progress);
  const allNodes = nodesForScope(curr, scope);
  const items: QueueItem[] = [];
  const usedNodeIds = new Set<string>();

  const effectiveBudgetXP = fatigueGuard ? Math.max(20, Math.round(budgetXP * 0.65)) : budgetXP;
  const reviewBudget = budgetXP === 30 ? 2 : budgetXP === 60 ? 5 : 3;

  // ── Фаза 6: День 46 — Тейпер (лёгкий день формул и сна) ────────────────────
  if (day >= 46) {
    items.push(
      {
        id: 'taper-formulas',
        kind: 'taper',
        title: 'Карта ключевых формул (День 46)',
        subtitle: 'Спокойный просмотр формул без новых задач и перегрузки.',
        xp: 10,
        reason: 'Тейпер перед экзаменом',
      },
      {
        id: 'taper-traps',
        kind: 'bugcard',
        title: 'Быстрый просмотр личного архива ловушек',
        subtitle: 'Вспомнить 3 главных правила и закрыть учебник до 21:00.',
        xp: 5,
        reason: 'Консолидация памяти перед сном',
      },
    );
    return { day, phase, fatigueGuard, budgetXP, effectiveBudgetXP: 15, items };
  }

  // ── Фаза 2: Дни 31–33 — НГ-буфер (15–20 XP лёгкого поддержания) ────────────
  if (day >= 31 && day <= 33) {
    const dueWarmup = collectDueNodes(graph, curr.nodes, day, 2);
    for (const n of dueWarmup) {
      usedNodeIds.add(n.id);
      items.push({
        id: `ny-fsrs-${n.id}`,
        kind: 'warmup',
        nodeId: n.id,
        title: `Короткое повторение: ${n.title}`,
        subtitle: `Поддержка памяти в НГ-буфере (${n.block}).`,
        xp: 8,
        questionIds: n.examQuestions,
        reason: 'FSRS-6 поддержание без перегрузки',
      });
    }
    if (scope === 'extended45') {
      const extNode = curr.nodes.get('EXT_CPLX');
      if (extNode && !usedNodeIds.has(extNode.id)) {
        items.push({
          id: `ny-ext-${extNode.id}`,
          kind: 'new_topic',
          nodeId: extNode.id,
          title: extNode.title,
          subtitle: 'Расширенный блок №33–35 (в спокойном темпе).',
          xp: 10,
          questionIds: extNode.examQuestions,
          reason: 'Маршрут extended45 · День ' + day,
        });
      }
    }
    items.push({
      id: `ny-bug-${day}`,
      kind: 'bugcard',
      title: '1 карточка «Найди баг»',
      subtitle: 'Лёгкая разминка внимания (5 мин), затем отдых.',
      xp: 5,
      reason: 'НГ-буфер (15–20 XP)',
    });
    return { day, phase, fatigueGuard, budgetXP, effectiveBudgetXP: 20, items };
  }

  // ── Фаза 5: Дни 43–45 — 6 Mock Exams (2 полных билета в день) ──────────────
  if (day >= 43 && day <= 45) {
    const pairIndex = (day - 43) * 2 + 1;
    items.push(
      {
        id: `mock-${day}-a`,
        kind: 'mock',
        title: `Пробный билет №${pairIndex} (слепой режим)`,
        subtitle: '2 вопроса из разных блоков + 1 расчётная/ОВР задача без подсказок.',
        xp: 20,
        reason: 'Фаза 5 · 6 Mock Exams',
      },
      {
        id: `mock-${day}-b`,
        kind: 'mock',
        title: `Пробный билет №${pairIndex + 1} (слепой режим)`,
        subtitle: 'Разбор ошибок и занесение слабых мест в FSRS-6.',
        xp: 20,
        reason: 'Фаза 5 · 6 Mock Exams',
      },
    );
    const targeted = examDateTargeting(graph, StudyDayIndex(day), StudyDayIndex(46), 2, fatigueGuard);
    for (const tid of targeted) {
      const n = curr.nodes.get(tid);
      if (!n) continue;
      items.push({
        id: `mock-fix-${n.id}`,
        kind: 'warmup',
        nodeId: n.id,
        title: `Добор до экзамена: ${n.title}`,
        subtitle: 'Прогнозируемая извлекаемость к экзамену < 90%.',
        xp: 10,
        questionIds: n.examQuestions,
        urgent: true,
        reason: 'Exam-Date Targeting',
      });
    }
    return { day, phase, fatigueGuard, budgetXP, effectiveBudgetXP, items };
  }

  // ── Фаза 4: Дни 39–42 — 3-минутные скелеты ответов ────────────────────────
  if (day >= 39 && day <= 42) {
    const targeted = examDateTargeting(
      graph,
      StudyDayIndex(day),
      StudyDayIndex(46),
      reviewBudget,
      fatigueGuard,
    );
    for (const tid of targeted) {
      const n = curr.nodes.get(tid);
      if (!n) continue;
      usedNodeIds.add(n.id);
      items.push({
        id: `edt-${n.id}`,
        kind: 'warmup',
        nodeId: n.id,
        title: `Повтор к экзамену: ${n.title}`,
        subtitle: `Вопросы ${n.examQuestions.length ? '№' + n.examQuestions.join(', ') : n.block}.`,
        xp: 10,
        questionIds: n.examQuestions,
        urgent: true,
        reason: 'Exam-Date Targeting (R_exam < 90%)',
      });
    }
    const maxQ = scope === 'extended45' ? 45 : 32;
    const unclosed = EXAM_QUESTIONS_45.filter((q) => q.id <= maxQ && !progress.closed.includes(q.id));
    const batch = unclosed.slice(0, fatigueGuard ? 2 : 4);
    for (const q of batch) {
      items.push({
        id: `skel-q${q.id}`,
        kind: 'skeleton',
        nodeId: q.topicId,
        title: `3-мин скелет: Вопрос №${q.id} — ${q.title}`,
        subtitle: '4 опоры ответа по памяти: суть, формулы, клиника, ловушка.',
        xp: 8,
        questionIds: [q.id],
        reason: 'Фаза 4 · 3-минутные скелеты',
      });
    }
    if (scope === 'extended45') {
      const extToday = allNodes.filter((n) => n.scope === 'extended45' && day >= n.dayStart && day <= n.dayEnd);
      for (const n of extToday) {
        if (!usedNodeIds.has(n.id)) {
          items.push({
            id: `ext-p4-${n.id}`,
            kind: 'new_topic',
            nodeId: n.id,
            title: n.title,
            subtitle: `Расширенный блок (${n.block}).`,
            xp: 12,
            questionIds: n.examQuestions,
            reason: 'Маршрут extended45',
          });
        }
      }
    }
    return { day, phase, fatigueGuard, budgetXP, effectiveBudgetXP, items };
  }

  // ── Фаза 3: Дни 34–38 — Бумага и stragglers ───────────────────────────────
  if (day >= 34 && day <= 38) {
    const stragglers = findStragglers(scope, progress);
    for (const s of stragglers.slice(0, 2)) {
      usedNodeIds.add(s.id);
      items.push({
        id: `straggler-${s.id}`,
        kind: 'straggler',
        nodeId: s.id,
        title: `Добивание сложной темы: ${s.title}`,
        subtitle: 'Высокое число срывов — прорешать на бумаге с нуля.',
        xp: 15,
        questionIds: s.examQuestions,
        urgent: true,
        reason: 'Straggler (reps ≥ 5, lapses ≥ 2, S < 30)',
      });
    }
    const targeted = examDateTargeting(
      graph,
      StudyDayIndex(day),
      StudyDayIndex(46),
      reviewBudget,
      fatigueGuard,
    );
    for (const tid of targeted) {
      const n = curr.nodes.get(tid);
      if (!n || usedNodeIds.has(n.id)) continue;
      usedNodeIds.add(n.id);
      items.push({
        id: `p3-edt-${n.id}`,
        kind: 'warmup',
        nodeId: n.id,
        title: `Повторение к экзамену: ${n.title}`,
        subtitle: 'Закрепление стабильности перед билетами.',
        xp: 10,
        questionIds: n.examQuestions,
        reason: 'Exam-Date Targeting',
      });
    }
    if (scope === 'extended45') {
      const extToday = allNodes.filter((n) => n.scope === 'extended45' && day >= n.dayStart && day <= n.dayEnd);
      for (const n of extToday) {
        if (!usedNodeIds.has(n.id)) {
          usedNodeIds.add(n.id);
          items.push({
            id: `p3-ext-${n.id}`,
            kind: 'new_topic',
            nodeId: n.id,
            title: n.title,
            subtitle: `Биогенные элементы и качественные реакции (№${n.examQuestions.join(', ')}).`,
            xp: 15,
            questionIds: n.examQuestions,
            reason: 'Маршрут extended45 · День ' + day,
          });
        }
      }
    }
    items.push({
      id: `p3-paper-${day}`,
      kind: 'bugcard',
      title: 'Перенос на бумагу + Слепой микс',
      subtitle: '1 уравнение ОВР на листе + 2 контрастные задачи без ярлыка темы.',
      xp: 12,
      reason: 'Фаза 3 · Перенос навыка на бумагу',
    });
    return { day, phase, fatigueGuard, budgetXP, effectiveBudgetXP, items };
  }

  // ── Фаза 1: Дни 1–30 — Прохождение тем 1–12 + контроли Д7/Д14/Д21/Д28 ────
  // 1) Разминка: FSRS-6 due + FIRe lapse repair
  const dueNodes = collectDueNodes(graph, curr.nodes, day, fatigueGuard ? 1 : reviewBudget);
  for (const n of dueNodes) {
    usedNodeIds.add(n.id);
    items.push({
      id: `warmup-${n.id}`,
      kind: 'warmup',
      nodeId: n.id,
      title: `Разминка FSRS-6: ${n.title}`,
      subtitle: 'Вспомнить ключевые формулы и 1 задачу без подглядывания.',
      xp: 10,
      questionIds: n.examQuestions,
      reason: 'Повторение по кривой забывания FSRS-6',
    });
  }

  // 2) Слепые контроли (Д7, Д14, Д21, Д28)
  if (day === 7 || day === 14 || day === 21 || day === 28) {
    const ctrlNodeId = day === 7 ? 'C7' : day === 14 ? 'C14' : day === 28 ? 'C28' : 'T9';
    const ctrlTitle =
      day === 7
        ? 'Слепой контроль Д7: Растворы, титриметрия и ОВР'
        : day === 14
          ? 'Слепой контроль Д14: Термодинамика, кинетика и равновесие'
          : day === 21
            ? 'Слепой контроль Д21: Коллигатив, электролиты, гидролиз и буферы'
            : 'Слепой контроль Д28: Электрохимия, адсорбция и коллоиды';
    usedNodeIds.add(ctrlNodeId);
    items.push({
      id: `control-d${day}`,
      kind: 'control',
      nodeId: ctrlNodeId,
      title: ctrlTitle,
      subtitle: 'Справочник и подсказки временно заблокированы. Проверка реальной памяти.',
      xp: 25,
      urgent: true,
      reason: `Контрольная точка · День ${day}`,
    });
  }

  // 3) Тема текущего дня
  const todayTopics = allNodes.filter(
    (n) => n.kind === 'topic' && day >= n.dayStart && day <= n.dayEnd && !usedNodeIds.has(n.id),
  );
  for (const t of todayTopics) {
    usedNodeIds.add(t.id);
    items.push({
      id: `topic-${t.id}`,
      kind: 'new_topic',
      nodeId: t.id,
      title: t.title,
      subtitle: `Блок ${t.block} · ${t.examQuestions.length === 1 ? 'экзаменационный вопрос' : 'экзаменационные вопросы'} №${t.examQuestions.join(', ')}.`,
      xp: 25,
      questionIds: t.examQuestions,
      reason: `План Дня ${day} из 46`,
    });
  }

  // 4) Резервные дни 29–30 или fallback если день не попал в topic
  if (items.length === 0 || day === 29 || day === 30) {
    const reserveNode = curr.nodes.get(day === 29 ? 'R29' : 'R30');
    const unreviewed = allNodes.filter((n) => n.kind === 'topic' && !progress.fsrs[n.id]);
    const target = unreviewed[0] ?? reserveNode;
    if (target) {
      items.push({
        id: `reserve-${target.id}`,
        kind: 'warmup',
        nodeId: target.id,
        title: `Резерв и закрепление: ${target.title}`,
        subtitle: 'Закрыть незавершённые темы и обновить FSRS-карточки.',
        xp: 20,
        questionIds: target.examQuestions,
        reason: `Резерв · День ${day}`,
      });
    }
  }

  // 5) При высоком бюджете (60 XP) и без FatigueGuard добавляем 1 задачу «Найди баг / Слепой микс»
  if (budgetXP === 60 && !fatigueGuard) {
    items.push({
      id: `bonus-mix-${day}`,
      kind: 'bugcard',
      title: 'Бонус (60 мин): «Найди баг» или Слепой микс',
      subtitle: 'Тренировка различения формул без ярлыка темы.',
      xp: 10,
      reason: 'Расширенный дневной бюджет (60 XP)',
    });
  }

  return { day, phase, fatigueGuard, budgetXP, effectiveBudgetXP, items };
}

function collectDueNodes(
  graph: FireGraph,
  currNodes: Map<string, CurriculumNode>,
  currentDay: number,
  limit: number,
): CurriculumNode[] {
  const scored: { node: CurriculumNode; R: number; hasLapse: boolean }[] = [];
  for (const [id, fn] of graph.nodes) {
    const fs = fn.fsrsState;
    if (!fs) continue;
    const cn = currNodes.get(id);
    if (!cn || cn.kind !== 'topic') continue;
    const t = Math.max(0, currentDay - Number(fs.lastReviewDay));
    const R = retrievability(t, fs.S, DEFAULT_FSRS6_WEIGHTS);
    const hasLapse = (fs.consecutiveLapses ?? 0) >= 1;
    if (R < 0.9 || hasLapse || t >= Math.max(1, predictInterval(fs.S))) {
      scored.push({ node: cn, R, hasLapse });
    }
  }
  scored.sort((a, b) => {
    if (a.hasLapse !== b.hasLapse) return a.hasLapse ? -1 : 1;
    return a.R - b.R;
  });
  return scored.slice(0, Math.max(0, limit)).map((s) => s.node);
}

export interface ReviewOutcome {
  nodeId: string;
  nextFsrs: Record<string, FSRS6State>;
  nextFire: Record<string, DayAnchor>;
  nextBkt: Record<string, BKTState>;
  predictedIntervalDays: number;
  creditedPrereqs: string[];
  penalty: LapsePenalty;
  fatigueGuard: boolean;
  reviewKey: string;
  reviewRecord: SessionReviewRecord;
  alreadyRecorded: boolean;
}

/** Полный цикл повторения узла: строго идемпотентный в рамках (день, узел),
 *  при первом закрытии вызывает только initState(grade) без накрутки nextState. */
export function reviewNode(
  scope: ExamScope,
  nodeId: string,
  grade: Grade,
  progress: Progress,
  tSolveSec = 45,
  tNormSec = 60,
): ReviewOutcome {
  const reviewKey = `${progress.day}:${nodeId}`;
  const existingRecord = progress.reviewedByDay?.[reviewKey];
  if (existingRecord) {
    return {
      nodeId,
      nextFsrs: progress.fsrs,
      nextFire: progress.fire,
      nextBkt: progress.bkt,
      predictedIntervalDays: existingRecord.intervalDays,
      creditedPrereqs: [],
      penalty: { softRepair: [], hardBlocked: [] },
      fatigueGuard: isFatigueGuardActive(progress),
      reviewKey,
      reviewRecord: existingRecord,
      alreadyRecorded: true,
    };
  }

  const dayIdx = StudyDayIndex(progress.day);
  const w = DEFAULT_FSRS6_WEIGHTS;
  const prevFsrs = progress.fsrs[nodeId];
  const isFirstClose = !prevFsrs;

  const updatedState: FSRS6State = prevFsrs
    ? nextState(prevFsrs, grade, dayIdx, w)
    : { ...initState(grade, w), lastReviewDay: dayIdx, lastReviewAtMs: Date.now() };
  updatedState.lastReviewAtMs = Date.now();

  const nextFsrs: Record<string, FSRS6State> = { ...progress.fsrs, [nodeId]: updatedState };
  const nextFire: Record<string, DayAnchor> = { ...progress.fire };

  // Граф с обновлённым состоянием для FIRe
  const graph = buildFireGraphWithProgress(scope, { ...progress, fsrs: nextFsrs });
  const node = graph.nodes.get(nodeId);
  const creditedPrereqs: string[] = [];

  if (node && grade >= 3) {
    // Начисление implicit credit пререквизитам через propagateCredit + updateDayAnchor
    for (const prereqId of node.prerequisites) {
      const prereqNode = graph.nodes.get(prereqId);
      if (!prereqNode) continue;
      const edge = (node.encompasses ?? []).find((e) => e.targetId === prereqId);
      const baseWeight = edge ? edge.weight : 0.5;
      const wEff = Math.min(0.95, Math.max(0.1, propagateCredit(graph, prereqId, baseWeight, 2)));
      const anchor = updateDayAnchor(
        nextFire[prereqId],
        prereqNode,
        grade,
        dayIdx,
        w,
        wEff,
        updatedState.S,
      );
      nextFire[prereqId] = anchor;
      creditedPrereqs.push(prereqId);
      if (nextFsrs[prereqId]) {
        nextFsrs[prereqId] = {
          ...nextFsrs[prereqId],
          S: Math.max(nextFsrs[prereqId].S, anchor.S_day),
          fireDayAnchor: {
            S0: anchor.S0,
            t0Days: anchor.t0Days,
            R0: anchor.R0,
            refGrade: anchor.refGrade,
            wCum: anchor.wCum,
          },
        };
      }
    }
  }

  const penalty: LapsePenalty =
    grade === 1 ? applyLapsePenalty(graph, nodeId) : { softRepair: [], hardBlocked: [] };

  // BKT-обновление
  const prevBkt: BKTState = progress.bkt[nodeId] ?? {
    PL: DEFAULT_BKT_PARAMS.pL0,
    completedSessions: 0,
    consecutiveLapses: 0,
  };
  const updatedBkt = updateBKT(prevBkt, grade, tSolveSec, tNormSec, DEFAULT_BKT_PARAMS);
  const nextBkt: Record<string, BKTState> = { ...progress.bkt, [nodeId]: updatedBkt };

  // Ограничение интервала до экзамена (День 46)
  const daysLeft = Math.max(1, 46 - progress.day);
  let predictedIntervalDays: number;
  if (isFirstClose) {
    // При первом закрытии узла — честный стартовый интервал из initState(grade): Легко ≈ 8 дн., Хорошо ≈ 2 дн.
    predictedIntervalDays = Math.min(daysLeft, Math.max(1, Math.round(updatedState.S)));
  } else {
    const rawInterval = predictInterval(updatedState.S);
    const rAtExam = retrievability(daysLeft, updatedState.S, w);
    predictedIntervalDays = Math.min(
      daysLeft,
      Math.max(1, Math.round(conditionalIntervalCap(rawInterval, rAtExam, daysLeft))),
    );
  }

  const fatigueGuard = isFatigueGuardActive({ ...progress, bkt: nextBkt });
  const reviewRecord: SessionReviewRecord = {
    day: progress.day,
    nodeId,
    grade,
    intervalDays: predictedIntervalDays,
    ts: Date.now(),
  };

  return {
    nodeId,
    nextFsrs,
    nextFire,
    nextBkt,
    predictedIntervalDays,
    creditedPrereqs,
    penalty,
    fatigueGuard,
    reviewKey,
    reviewRecord,
    alreadyRecorded: false,
  };
}

/** Можно ли ставить «Хорошо / Легко» — блокируем, если в сессии были задачи и все пропущены пустыми. */
export function canRateEasyOrGood(solvedCount: number, totalRequired: number): boolean {
  if (totalRequired <= 0) return true;
  return solvedCount > 0;
}

/** Приветствие по часу суток (0..23). */
export function getTimeGreeting(hour = new Date().getHours()): string {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 12) return 'Доброе утро';
  if (h >= 12 && h < 18) return 'Добрый день';
  if (h >= 18 && h < 23) return 'Добрый вечер';
  return 'Доброй ночи';
}

export interface ContextualBrief {
  greeting: string;
  headline: string;
  detail: string;
  compressed: boolean;
}

/** Контекстное приветствие для экрана входа в Туннель возможностей с реальным счётчиком до экзамена. */
export function buildContextualBrief(
  progress: Progress,
  scope: ExamScope,
  hour = new Date().getHours(),
  examDateIso = getDefaultExamDate(),
  now: Date = new Date(),
): ContextualBrief {
  const greeting = getTimeGreeting(hour);
  const countdown = getExamCountdown(examDateIso, now);
  const fatigued = isFatigueGuardActive(progress);
  const openTrap = progress.traps.find((t) => !t.resolved);

  if (fatigued) {
    return {
      greeting,
      headline: `${greeting}. Темп сегодня плотный — сжал план вдвое.`,
      detail: `${countdown.headline} (${countdown.dateShortRu}). Сделаем короткое закрепление без перегруза, чтобы сохранить ясную голову.`,
      compressed: true,
    };
  }

  if (openTrap && progress.day > 1) {
    return {
      greeting,
      headline: `${greeting}. С возвращением — начнём с 4-минутной разминки на прошлую ловушку.`,
      detail: `${countdown.headline}. Ранее попалась ошибка: «${openTrap.hint}». Освежим её и спокойно пойдём дальше по Дню ${progress.day}.`,
      compressed: false,
    };
  }

  const curr = buildCurriculum(scope);
  const todayTopic = nodesForScope(curr, scope).find(
    (n) => n.kind === 'topic' && progress.day >= n.dayStart && progress.day <= n.dayEnd,
  );
  return {
    greeting,
    headline: `${greeting}. ${countdown.headline}.`,
    detail: todayTopic
      ? `Сегодня в фокусе: ${todayTopic.title}. Идём шаг за шагом, без лишнего шума.`
      : `Спокойное повторение и закрепление ключевых формул по плану Дня ${progress.day}.`,
    compressed: false,
  };
}

/** Округление «сырых» JS-дробей (≥ 5 знаков после точки/запятой, например 1.1011419249592171) до 3–4 значащих цифр. */
export function formatTraceNumber(raw: string): string {
  return raw.replace(/\d+(?:[.,]|\{,\})\d{5,}(?:e[+-]?\d+)?/gi, (match) => {
    const hasTexComma = match.includes('{,}');
    const hasComma = match.includes(',');
    const normalized = match.replace('{,}', '.').replace(',', '.');
    const num = Number(normalized);
    if (!Number.isFinite(num)) return match;
    if (Math.abs(num) >= 1e6 || (Math.abs(num) > 0 && Math.abs(num) < 1e-3)) {
      const exp = num.toExponential(3);
      return hasTexComma ? exp.replace('.', '{,}') : hasComma ? exp.replace('.', ',') : exp;
    }
    const rounded = Number(num.toPrecision(4));
    const str = String(rounded);
    if (hasTexComma) return str.replace('.', '{,}');
    if (hasComma) return str.replace('.', ',');
    return str.replace('.', ',');
  });
}

/** Действие «Уже знаю» (skipKnownAction из core/fire.ts). */
export function markNodeKnown(
  nodeId: string,
  progress: Progress,
): { nextBkt: Record<string, BKTState>; nextFsrs: Record<string, FSRS6State> } {
  const prevBkt: BKTState = progress.bkt[nodeId] ?? {
    PL: DEFAULT_BKT_PARAMS.pL0,
    completedSessions: 0,
    consecutiveLapses: 0,
  };
  const nextBkt = { ...progress.bkt, [nodeId]: skipKnownAction(prevBkt) };
  const existing = progress.fsrs[nodeId];
  const nextFsrs = existing
    ? progress.fsrs
    : {
        ...progress.fsrs,
        [nodeId]: {
          ...initState(4, DEFAULT_FSRS6_WEIGHTS),
          lastReviewDay: StudyDayIndex(progress.day),
        },
      };
  return { nextBkt, nextFsrs };
}

/** Уровень затухания решённого примера по BKT P(L) (Renkl Example Fading). */
export type FadingLevel = 'full' | 'partial' | 'minimal';

export function exampleFadingLevel(bkt: BKTState | undefined): FadingLevel {
  const pl = bkt?.PL ?? 0.1;
  if (pl < 0.5) return 'full';
  if (pl <= 0.8) return 'partial';
  return 'minimal';
}

/** Сборка пула билетных элементов для buildTicket(...) + toBlindItemDTO(item, false). */
export function buildTicketPool(scope: ExamScope): TicketItem[] {
  const curr = buildCurriculum(scope);
  const items: TicketItem[] = [];

  for (const q of EXAM_QUESTIONS_45) {
    if (scope === 'core32' && q.scope === 'extended45') continue;
    const node = curr.nodes.get(q.topicId);
    const skeleton = EXTRA_THEORY_SKELETONS.find((s) => s.questionId === q.id);
    items.push({
      id: `Q${q.id}`,
      kind: 'question',
      block: node?.block ?? q.topicId,
      topicLabel: node?.title ?? q.topicId,
      lawName: q.title,
      mediumBadge: '',
      hints: skeleton ? skeleton.clinicalAnchors.slice(0, 2) : ['Опиши суть, формулу, клиническую связь и типичную ловушку.'],
      answer: skeleton
        ? `${skeleton.essence} | Ловушки: ${skeleton.traps.join('; ')}`
        : `Опора по вопросу №${q.id}: ${q.title} (${node?.title ?? q.topicId}).`,
      prompt: `Вопрос №${q.id}. ${q.title}`,
      scope: q.scope,
      difficulty: q.id <= 14 ? 1 : q.id <= 32 ? 2 : 3,
    });
  }

  // Задачи Недели 1 + Фото-задачи 33
  for (const wd of WEEK1_PROBLEMS) {
    const node = curr.nodes.get(wd.topicId);
    for (const p of wd.problems) {
      items.push({
        id: `W1-D${wd.day}-${p.id}`,
        kind: 'problem',
        block: node?.block ?? wd.topicId,
        topicLabel: node?.title ?? wd.topicId,
        lawName: `День ${wd.day} · ${p.id}`,
        mediumBadge: wd.topicId === 'T3' ? 'ОВР' : '',
        hints: ['Запиши дано в СИ/литрах, проверь эквивалент и размерность.'],
        answer: p.answer,
        prompt: p.condition,
        scope: 'both',
        difficulty: p.kind === 'control' ? 3 : p.kind === 'problem' ? 2 : 1,
      });
    }
  }

  for (const pt of PHOTO_TASKS_33) {
    if (scope === 'core32' && pt.scope === 'extended45') continue;
    const node = curr.nodes.get(pt.topicId);
    items.push({
      id: `PT-${pt.id}`,
      kind: 'problem',
      block: node?.block ?? pt.topicId,
      topicLabel: node?.title ?? pt.topicId,
      lawName: `Экзаменационная задача №${pt.id}`,
      mediumBadge: '',
      hints: pt.cheatSheetBug ? [`Типичная ошибка шпоры: ${pt.cheatSheetBug}`] : ['Проверь единицы измерения и температуру в Кельвинах.'],
      answer: `${pt.expected} ${pt.unit === 'dimensionless' ? '' : pt.unit}`.trim(),
      prompt: pt.prompt,
      scope: pt.scope,
      difficulty: 2,
    });
  }

  return items;
}
