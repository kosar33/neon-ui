/** Чистый FSRS-6: 21 дефолтный вес, внутридневная ветка, mean_reversion с неклэмпнутым D₀(4). */

import { StudyDayIndex } from './units.js';

/** Оценка (Grade): 1 = Again, 2 = Hard, 3 = Good, 4 = Easy. */
export type Grade = 1 | 2 | 3 | 4;

/** Снимок суточного аккумулятора FIRe (совместим с fire.ts DayAnchor). */
export interface FireDayAnchorSnapshot {
  /** Начальная стабильность. */
  S0: number;
  /** Начальный день (дней с последнего повторения). */
  t0Days: number;
  /** Начальная извлекаемость. */
  R0: number;
  /** Референсный Grade (min(G_parent, 3)). */
  refGrade: Grade;
  /** Накопленный вес. */
  wCum: number;
}

/** Состояние карточки FSRS-6. */
export interface FSRS6State {
  /** Трудность (Difficulty), [1, 10]. */
  D: number;
  /** Стабильность (Stability), в днях. */
  S: number;
  /** День последнего повторения (локальные сутки со сдвигом границы). */
  lastReviewDay: StudyDayIndex;
  /** Число повторений. */
  reps?: number;
  /** Число провалов (lapses). */
  lapses?: number;
  /** Серия последовательных провалов. */
  consecutiveLapses?: number;
  /** Метка времени последнего повторения (мс). */
  lastReviewAtMs?: number;
  /** Снимок суточного аккумулятора FIRe. */
  fireDayAnchor?: FireDayAnchorSnapshot;
}

/** Параметры FSRS-6 (21 вес). */
export interface FSRS6Params {
  w: number[]; // w[0..20]
}

/** Дефолтные веса FSRS-6 (точный 21-весовой вектор). */
export const DEFAULT_FSRS6_WEIGHTS: number[] = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835,
  0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];

/** Вычисление индекса дня (локальные сутки со сдвигом границы в rolloverHour). */
export function getStudyDayIndex(tsMs: number, rolloverHour: number = 4): StudyDayIndex {
  const offsetMs = rolloverHour * 60 * 60 * 1000;
  const adjustedMs = tsMs - offsetMs;
  const dayIndex = Math.floor(adjustedMs / (24 * 60 * 60 * 1000));
  return StudyDayIndex(dayIndex);
}

/** Непрерывная извлекаемость R(t, S) для ранжирования (FSRS-6, w[20]). */
export function retrievability(t: number, S_prev: number, w: number[] = DEFAULT_FSRS6_WEIGHTS): number {
  // ТЗ 1.5: истинная степенная кривая FSRS-6 с показателем -w[20] (golden 0.8094 при (30,10)).
  if (S_prev <= 0 || !Number.isFinite(w[20]) || w[20] <= 0) return 0;
  if (t <= 0) return 1;
  const factor = Math.pow(0.9, -1 / w[20]) - 1;
  const r = Math.pow(1 + factor * (t / S_prev), -w[20]);
  return Number.isFinite(r) ? r : 0;
}
/** Инициализация состояния при первом ответе (new card). */
export function initState(G: Grade, w: number[]): FSRS6State {
  const S_0 = w[G - 1]; // w[0..3]
  const D_0 = clamp(w[4] - Math.exp(w[5] * (G - 1)) + 1, 1, 10);
  return {
    D: D_0,
    S: S_0,
    lastReviewDay: StudyDayIndex(0),
    reps: 1,
    lapses: 0,
    consecutiveLapses: 0,
  };
}

/** Обновление состояния при повторении. */
export function nextState(
  state: FSRS6State,
  G: Grade,
  reviewDay: StudyDayIndex,
  w: number[]
): FSRS6State {
  const isSameDay = reviewDay === state.lastReviewDay;

  let next: FSRS6State;
  // Явный вызов nextState сбрасывает суточный якорь (fire.ts пересчитает его заново).
  const cleared: FSRS6State = { ...state, fireDayAnchor: undefined } as FSRS6State;
  if (isSameDay) {
    // Внутридневная ветка
    next = sameDayUpdate(cleared, G, w);
  } else {
    // Межсуточная ветка
    const t = reviewDay - state.lastReviewDay;
    next = nextDayUpdate(cleared, G, t, reviewDay, w);
  }

  const reps = (state.reps ?? 0) + 1;
  const isLapse = G === 1;
  const lapses = (state.lapses ?? 0) + (isLapse ? 1 : 0);
  const consecutiveLapses = isLapse ? (state.consecutiveLapses ?? 0) + 1 : 0;

  return { ...next, reps, lapses, consecutiveLapses };
}

/** Межсуточное обновление (экспортируется для FIRe updateDayAnchor). */
export function nextDayUpdate(
  state: FSRS6State,
  G: Grade,
  t: number,
  reviewDay: StudyDayIndex,
  w: number[]
): FSRS6State {
  const { D: D_prev, S: S_prev } = state;
  const R = retrievability(t, S_prev, w);

  // mean_reversion: неклэмпнутое D₀(4)
  const D_0_4_unclamped = w[4] - Math.exp(w[5] * 3) + 1; // ≈ -4.7716
  const dD = -w[6] * (G - 3); // Easy → D падает, Again → D растёт
  const D_next = D_prev + (dD * (10 - D_prev)) / 9;
  const D_final = clamp(w[7] * D_0_4_unclamped + (1 - w[7]) * D_next, 1, 10);

  let S_new: number;
  if (G === 1) {
    // Провал: потолок S_f
    const S_f_raw =
      w[11] * Math.pow(D_prev, -w[12]) * (Math.pow(S_prev + 1, w[13]) - 1) * Math.exp(w[14] * (1 - R));
    S_new = Math.max(0.01, Math.min(S_prev / Math.exp(w[17] * w[18]), S_f_raw));
  } else {
    // Успех: S_r от D_prev
    const S_success =
      S_prev *
      (Math.exp(w[8]) *
        (11 - D_prev) *
        Math.pow(S_prev, -w[9]) *
        (Math.exp(w[10] * (1 - R)) - 1) *
        hardPenalty(G, w[15]) *
        easyBonus(G, w[16]) +
        1);
    S_new = Math.max(0.01, S_success);
  }

  return { ...state, D: D_final, S: S_new, lastReviewDay: reviewDay };
}

/** Внутридневное обновление (S_same = S * exp(w[17] * (G - 3 + w[18])) * S^(-w[19])). */
export function sameDayUpdate(state: FSRS6State, G: Grade, w: number[]): FSRS6State {
  const { D, S } = state;
  const factor = Math.exp(w[17] * (G - 3 + w[18])) * Math.pow(S, -w[19]);
  let S_same = S * factor;

  // Пол S_same >= S строго при sameDayFloorMinGrade = 3 (Good, Easy)
  if (G >= 3) {
    S_same = Math.max(S, S_same);
  }

  return { ...state, D, S: S_same, lastReviewDay: state.lastReviewDay };
}

/** hardPenalty: G=2 → w[15], иначе 1. */
function hardPenalty(G: Grade, w15: number): number {
  return G === 2 ? w15 : 1;
}

/** easyBonus: G=4 → w[16], иначе 1. */
function easyBonus(G: Grade, w16: number): number {
  return G === 4 ? w16 : 1;
}

/** Clamp значения в [min, max]. */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** Прогноз интервала (для UI). */
export function predictInterval(S: number): number {
  return Math.max(1, Math.round(S * 0.9));
}