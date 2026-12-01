/** Сессия: граф FIRe из curriculum, очередь дня, FSRS-6/FIRe/BKT обновления. */
import {
  buildCurriculum,
  examCoverage,
  nodesForScope,
  type CurriculumGraph,
  type ExamScope,
} from '../core/curriculum';
import {
  examDateTargeting,
  updateDayAnchor,
  updateBKT,
  applyLapsePenalty,
  type FireGraph,
  type Node as FireNode,
  type BKTState,
} from '../core/fire';
import {
  DEFAULT_FSRS6_WEIGHTS,
  getStudyDayIndex,
  initState,
  nextDayUpdate,
  predictInterval,
  type FSRS6State,
} from '../core/fsrs6';
import { gradeAnswer, type GradeResult, type GradeSpec } from '../core/diagnose';
import type { Grade } from '../core/fsrs6';
import { StudyDayIndex } from '../core/units';

/** FireGraph из учебного плана (те же узлы, что и в curriculum). */
export function curriculumGraph(scope: ExamScope): FireGraph {
  const g: CurriculumGraph = buildCurriculum(scope);
  const nodes = new Map<string, FireNode>();
  for (const [id, n] of g.nodes) {
    nodes.set(id, {
      id,
      type: n.kind,
      prerequisites: n.prerequisites,
      consecutiveLapses: 0,
      encompasses: n.encompasses,
    });
  }
  return { nodes };
}

/** Узлы, входящие в режим. */
export function scopeNodes(scope: ExamScope) {
  return nodesForScope(buildCurriculum(scope), scope);
}

/** Покрытие вопросов (32 или 45). */
export function coverage(scope: ExamScope) {
  return examCoverage(buildCurriculum(scope));
}

/** Очередь дня: FIRe examDateTargeting с бюджетом и защитой от усталости. */
export function todayQueue(scope: ExamScope, day: number, budget: number, fatigueGuard = false): string[] {
  const graph = curriculumGraph(scope);
  const today = getStudyDayIndex(Date.now());
  const exam = StudyDayIndex(today + Math.max(0, 46 - day));
  return examDateTargeting(graph, today, exam, budget, fatigueGuard);
}

/** Оценка ответа: diagnose.gradeAnswer + спецификация. */
export function grade(raw: string, spec: GradeSpec): GradeResult {
  return gradeAnswer(raw, spec);
}

export interface ReviewOutcome {
  fsrs: FSRS6State;
  fire: ReturnType<typeof updateDayAnchor>;
  bkt: BKTState;
  intervalDays: number;
  penalty: ReturnType<typeof applyLapsePenalty>;
}

/** Полный цикл: FSRS-6 + FIRe + BKT + штраф за лapse. */
export function reviewNode(
  nodeId: string,
  G: Grade,
  _day: number,
  prev: { fsrs?: FSRS6State; fire?: ReturnType<typeof updateDayAnchor>; bkt?: BKTState },
  w: number[] = DEFAULT_FSRS6_WEIGHTS,
): ReviewOutcome {
  const today = getStudyDayIndex(Date.now());
  const s0 = prev.fsrs ?? initState(G, w);
  const fsrs = nextDayUpdate(s0, G, 0, today, w);
  const graph = curriculumGraph('core32');
  const node = graph.nodes.get(nodeId) ?? {
    id: nodeId,
    type: 'topic' as const,
    prerequisites: [],
    consecutiveLapses: 0,
    encompasses: [],
  };
  const fire = updateDayAnchor(prev.fire, node, G, today, w, 1, 0);
  const bkt = updateBKT(prev.bkt ?? { PL: 0.5, completedSessions: 0, consecutiveLapses: 0 }, G, 0, 1);
  return {
    fsrs,
    fire,
    bkt,
    intervalDays: predictInterval(fsrs.S),
    penalty: applyLapsePenalty(graph, nodeId),
  };
}
