import { describe, it, expect } from 'vitest';
import { INITIAL_PROGRESS, type Progress } from './progress';
import {
  reviewNode,
  canRateEasyOrGood,
  getTimeGreeting,
  buildContextualBrief,
  formatTraceNumber,
} from './session';
import { BLIND_MIX_PAIRS } from './blindMixData';
import { getDefaultExamDate, getExamCountdown, pluralizeDays } from './examCountdown';
import { WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { diagnoseTaskAnswer, type IntermediateDiagnostic } from '../ui/StuckLadderTask';
import { phAtVolume, titrationJumpPH } from '../chem/protolyticSolver';
import {
  GREETING_COOLDOWN_MS,
  getDayBridgeCopy,
  shouldShowFullGreeting,
} from './sessionGreeting';
import {
  applyLockedChoice,
  getTunnelDayStatus,
  INITIAL_TUNNEL_HISTORY,
  resolveInitialScreenIdx,
  resolveTunnelDayRoute,
} from './tunnelHistory';
import { TOPIC_INTERACTIVE_FORMULAS } from '../data/topicFormulas';

describe('Туннель возможностей · FSRS-6 идемпотентность и багфиксы', () => {
  it('первое закрытие T1 с оценкой Легко (4) даёт интервал ~8 дн., а не 909 дн., и блокирует повторную накрутку', () => {
    const start: Progress = { ...INITIAL_PROGRESS, day: 1 };
    const first = reviewNode('core32', 'T1', 4, start);

    expect(first.alreadyRecorded).toBe(false);
    expect(first.predictedIntervalDays).toBeGreaterThanOrEqual(6);
    expect(first.predictedIntervalDays).toBeLessThanOrEqual(10);

    // Фиксируем запись как это делает progressActions.commitReview
    let current: Progress = {
      ...start,
      fsrs: first.nextFsrs,
      fire: first.nextFire,
      bkt: first.nextBkt,
      reviewedByDay: {
        ...start.reviewedByDay,
        [first.reviewKey]: first.reviewRecord,
      },
    };
    const initialStability = current.fsrs.T1.S;

    // 10 повторных кликов по «Легко» в тот же день не меняют стабильность и интервал
    for (let i = 0; i < 10; i++) {
      const again = reviewNode('core32', 'T1', 4, current);
      expect(again.alreadyRecorded).toBe(true);
      expect(again.predictedIntervalDays).toBe(first.predictedIntervalDays);
      expect(again.nextFsrs.T1.S).toBe(initialStability);
      current = {
        ...current,
        fsrs: again.nextFsrs,
      };
    }
  });

  it('первое закрытие T1 с оценкой Хорошо (3) даёт 2–4 дня, а не раздутый интервал', () => {
    const res = reviewNode('core32', 'T1', 3, { ...INITIAL_PROGRESS, day: 1 });
    expect(res.alreadyRecorded).toBe(false);
    expect(res.predictedIntervalDays).toBeGreaterThanOrEqual(2);
    expect(res.predictedIntervalDays).toBeLessThanOrEqual(4);
  });

  it('canRateEasyOrGood блокирует Хорошо/Легко при полностью пропущенных задачах', () => {
    expect(canRateEasyOrGood(0, 2)).toBe(false);
    expect(canRateEasyOrGood(0, 1)).toBe(false);
    expect(canRateEasyOrGood(1, 2)).toBe(true);
    expect(canRateEasyOrGood(2, 2)).toBe(true);
    expect(canRateEasyOrGood(0, 0)).toBe(true);
  });

  it('formatTraceNumber округляет длинные JS-дроби вроде 1.1011419249592171 и сохраняет короткие числа', () => {
    expect(formatTraceNumber('C = 1.1011419249592171 моль/л')).toBe('C = 1,101 моль/л');
    expect(formatTraceNumber('C = 1{,}1011419249592171')).toBe('C = 1{,}101');
    expect(formatTraceNumber('19,7 г и 98 г/моль')).toBe('19,7 г и 98 г/моль');
  });

  it('getTimeGreeting и buildContextualBrief адаптируются к времени суток, ловушкам и усталости', () => {
    expect(getTimeGreeting(8)).toBe('Доброе утро');
    expect(getTimeGreeting(14)).toBe('Добрый день');
    expect(getTimeGreeting(20)).toBe('Добрый вечер');
    expect(getTimeGreeting(2)).toBe('Доброй ночи');

    const withTrap: Progress = {
      ...INITIAL_PROGRESS,
      day: 3,
      traps: [
        {
          id: 'trap-1',
          code: 'ML_NOT_CONVERTED_TO_L',
          taskId: 'D1-P1',
          taskPrompt: '...',
          entered: '500',
          hint: 'Не перевёл мл в литры',
          topicId: 'T1',
          ts: Date.now(),
          resolved: false,
        },
      ],
    };
    const trapBrief = buildContextualBrief(withTrap, 'core32', 19);
    expect(trapBrief.headline).toMatch(/разминки/);
    expect(trapBrief.compressed).toBe(false);

    const fatigued: Progress = {
      ...INITIAL_PROGRESS,
      day: 5,
      bkt: { T1: { PL: 0.35, completedSessions: 3, consecutiveLapses: 3 } },
      tSolveRatios: [2.2, 2.4, 2.3],
      peekingCount: 5,
      attemptCount: 6,
    };
    const fatigueBrief = buildContextualBrief(fatigued, 'core32', 21);
    expect(fatigueBrief.compressed).toBe(true);
    expect(fatigueBrief.headline).toMatch(/сжал план вдвое/);
  });

  it('в Слепом миксе нет спойлеров (~292 мОсмоль/л и 4,76 + lg), а в Дне 1 заданы табличные M и нет сырых _', () => {
    const mix7 = BLIND_MIX_PAIRS.find((p) => p.id === 'mix-7');
    expect(mix7).toBeDefined();
    for (const card of [mix7!.cardA, mix7!.cardB]) {
      for (const opt of card.options) {
        expect(opt).not.toMatch(/292/);
        expect(opt).not.toMatch(/150\s*мОсмоль/);
      }
    }

    const mix8 = BLIND_MIX_PAIRS.find((p) => p.id === 'mix-8');
    expect(mix8).toBeDefined();
    for (const card of [mix8!.cardA, mix8!.cardB]) {
      expect(card.prompt).not.toMatch(/4,76\s*\+\s*lg/);
      expect(card.question).not.toMatch(/4,76\s*\+\s*lg/);
    }

    const day1 = WEEK1_PROBLEMS.find((d) => d.day === 1);
    expect(day1).toBeDefined();
    for (const p of day1!.problems) {
      expect(p.condition).not.toMatch(/[A-Za-zА-Яа-я]_[A-Za-zА-Яа-я]/);
    }
    for (const id of ['Пример 3', 'Пример 4', 'Задача 4', 'Задача 6', 'Задача 16']) {
      const prob = day1!.problems.find((p) => p.id === id);
      expect(prob?.condition).toMatch(/M\s*[(=]/);
    }
  });

  it('реальный календарный счётчик по умолчанию целится в ближайшее 16 января и верно склоняет дни', () => {
    expect(getDefaultExamDate(new Date(2026, 11, 1))).toBe('2027-01-16');
    expect(getDefaultExamDate(new Date(2027, 0, 10))).toBe('2027-01-16');
    expect(getDefaultExamDate(new Date(2027, 0, 16))).toBe('2027-01-16');
    expect(getDefaultExamDate(new Date(2027, 0, 17))).toBe('2028-01-16');

    expect(pluralizeDays(1)).toBe('день');
    expect(pluralizeDays(2)).toBe('дня');
    expect(pluralizeDays(5)).toBe('дней');
    expect(pluralizeDays(11)).toBe('дней');
    expect(pluralizeDays(21)).toBe('день');
    expect(pluralizeDays(46)).toBe('дней');

    const dec1 = getExamCountdown('2027-01-16', new Date(2026, 11, 1, 13, 0));
    expect(dec1.daysLeft).toBe(46);
    expect(dec1.headline).toBe('До экзамена 46 дней');
    expect(dec1.dateShortRu).toBe('16 января');

    const jan15 = getExamCountdown('2027-01-16', new Date(2027, 0, 15, 18, 0));
    expect(jan15.daysLeft).toBe(1);
    expect(jan15.headline).toBe('До экзамена 1 день');

    const examDay = getExamCountdown('2027-01-16', new Date(2027, 0, 16, 8, 30));
    expect(examDay.daysLeft).toBe(0);
    expect(examDay.headline).toBe('Экзамен сегодня');
  });

  it('diagnoseTaskAnswer распознаёт промежуточные ответы Задачи №19 (1250, 500, 4,08, 5102) и финальный ответ 5,102', () => {
    const checks: IntermediateDiagnostic[] = [
      { value: 1250, tolerance: 15, hint: 'вес всего литра' },
      { value: 500, tolerance: 5, hint: 'чистой кислоты' },
      { value: 4.08, tolerance: 0.1, hint: 'забыл плотность' },
      { value: 5102, tolerance: 40, hint: 'в 1000 раз' },
    ];
    const r1250 = diagnoseTaskAnswer('1250', 5.102, 0.06, checks);
    expect(r1250.ok).toBe(false);
    expect(r1250.isIntermediate).toBe(true);
    expect(r1250.hint).toMatch(/весь|литр/);

    const r500 = diagnoseTaskAnswer('500', 5.102, 0.06, checks);
    expect(r500.isIntermediate).toBe(true);
    expect(r500.hint).toMatch(/кислот/);

    const r408 = diagnoseTaskAnswer('4,08', 5.102, 0.06, checks);
    expect(r408.isIntermediate).toBe(true);
    expect(r408.hint).toMatch(/плотност/);

    const r5102 = diagnoseTaskAnswer('5102', 5.102, 0.06, checks);
    expect(r5102.isIntermediate).toBe(true);
    expect(r5102.hint).toMatch(/1000/);

    const rOk = diagnoseTaskAnswer('5,102', 5.102, 0.06, checks);
    expect(rOk.ok).toBe(true);
    expect(rOk.valid).toBe(true);
  });

  it('округление концентрации кристаллогидрата строго различает 19,6 г (9,9%) и 19,7 г (10,0%)', () => {
    const rounded = (g: number) => Math.round(((g * 111) / 219) * 10) / 10;
    expect(rounded(19.6)).toBe(9.9);
    expect(rounded(19.6) === 10.0).toBe(false);
    expect(rounded(19.7)).toBe(10.0);
    expect(rounded(19.7) === 10.0).toBe(true);
    expect(rounded(19.8)).toBe(10.0);
    expect(rounded(19.9)).toBe(10.1);
  });

  it('S-кривая Дней 3–4 (protolyticSolver): у CH₃COOH точка эквивалентности щелочная (pH > 7), фенолфталеин в скачке, метилоранж мимо', () => {
    const phEq = phAtVolume(0.1, 25, 4.76, 0.1, 25, 'weak_acid');
    expect(phEq).toBeGreaterThan(8.5);
    expect(phEq).toBeLessThan(9.0);

    const jump = titrationJumpPH(0.1, 25, 4.76, 0.1, 0.001, 'weak_acid');
    expect(jump.V_eq).toBeCloseTo(25, 4);
    expect(9.0 >= jump.jumpLo && 9.0 <= jump.jumpHi).toBe(true);
    expect(4.0 >= jump.jumpLo && 4.0 <= jump.jumpHi).toBe(false);
  });

  it('анти-двойное приветствие: < 4 ч или seamlessTransition скрывают приветствие и показывают короткий мостик без «Добрый день/вечер»', () => {
    const now = 1_760_000_000_000;
    expect(shouldShowFullGreeting(null, now, false)).toBe(true);
    expect(shouldShowFullGreeting(now - 2 * 3600 * 1000, now, false)).toBe(false);
    expect(shouldShowFullGreeting(now - GREETING_COOLDOWN_MS + 1000, now, false)).toBe(false);
    expect(shouldShowFullGreeting(now - GREETING_COOLDOWN_MS, now, false)).toBe(true);
    expect(shouldShowFullGreeting(now - 5 * 3600 * 1000, now, false)).toBe(true);
    expect(shouldShowFullGreeting(null, now, true)).toBe(false);

    for (const d of [1, 2, 3, 4, 12]) {
      const bridge = getDayBridgeCopy(d, 'Окислительно-восстановительные реакции');
      expect(bridge.lead).not.toMatch(/Доброе утро|Добрый день|Добрый вечер|Доброй ночи/i);
      expect(bridge.focus).not.toMatch(/Доброе утро|Добрый день|Добрый вечер|Доброй ночи/i);
      expect(bridge.lead.length).toBeGreaterThan(10);
      expect(bridge.focus.length).toBeGreaterThan(10);
    }
  });

  it('applyLockedChoice навсегда фиксирует первый выбор и не позволяет подменить неверный ответ на верный', () => {
    expect(applyLockedChoice<'exact' | 'weaker'>(null, 'exact')).toBe('exact');
    expect(applyLockedChoice<'exact' | 'weaker'>('exact', 'weaker')).toBe('exact');
    expect(applyLockedChoice<'exact' | 'weaker'>('weaker', 'exact')).toBe('weaker');
  });

  it('resolveInitialScreenIdx открывает новый день с Экрана 0, пройденный/начатый — сразу в режиме просмотра шагов, а прыжок из формулы — на запрошенном шаге', () => {
    // Свежий день
    expect(
      resolveInitialScreenIdx({
        savedScreenIdx: 0,
        maxReachedIdx: 0,
        completed: false,
        maxIdx: 7,
      }),
    ).toBe(0);

    // Начатый или пройденный день: не сбрасывается на Экран 0
    expect(
      resolveInitialScreenIdx({
        savedScreenIdx: 5,
        maxReachedIdx: 7,
        completed: true,
        maxIdx: 7,
      }),
    ).toBe(5);
    expect(
      resolveInitialScreenIdx({
        savedScreenIdx: 0,
        maxReachedIdx: 7,
        completed: true,
        maxIdx: 7,
      }),
    ).toBe(1);

    // Явный прыжок из формулы всегда в приоритете
    expect(
      resolveInitialScreenIdx({
        requestedIdx: 3,
        savedScreenIdx: 5,
        maxReachedIdx: 7,
        completed: true,
        maxIdx: 7,
      }),
    ).toBe(3);
  });

  it('getTunnelDayStatus корректно отражает переходы todo → started → done', () => {
    const baseProgress: Progress = { ...INITIAL_PROGRESS, day: 1 };
    expect(getTunnelDayStatus(1, INITIAL_TUNNEL_HISTORY, baseProgress)).toBe('todo');

    const startedHistory = {
      ...INITIAL_TUNNEL_HISTORY,
      day1: { ...INITIAL_TUNNEL_HISTORY.day1, maxReachedIdx: 3, screenIdx: 3 },
    };
    expect(getTunnelDayStatus(1, startedHistory, baseProgress)).toBe('started');

    const doneHistory = {
      ...INITIAL_TUNNEL_HISTORY,
      day1: { ...INITIAL_TUNNEL_HISTORY.day1, completed: true, maxReachedIdx: 7 },
    };
    expect(getTunnelDayStatus(1, doneHistory, baseProgress)).toBe('done');

    // Дни 5–46: сессии сохраняют статусы todo → started → done
    expect(getTunnelDayStatus(8, INITIAL_TUNNEL_HISTORY, baseProgress)).toBe('todo');
    const startedDay8 = {
      ...INITIAL_TUNNEL_HISTORY,
      sessions: { 8: { stepIdx: 1, maxReachedIdx: 1, completed: false, topicId: 'T4' } },
    };
    expect(getTunnelDayStatus(8, startedDay8, baseProgress)).toBe('started');
    const doneDay8 = {
      ...INITIAL_TUNNEL_HISTORY,
      sessions: { 8: { stepIdx: 4, maxReachedIdx: 4, completed: true, topicId: 'T4' } },
    };
    expect(getTunnelDayStatus(8, doneDay8, baseProgress)).toBe('done');
  });

  it('resolveTunnelDayRoute корректно маршрутизирует все 46 дней (Контроли Д7/14/21/28, Скелеты Д39–42, Билеты Д43–45, Тейпер Д46) и не падает в T1', () => {
    const p: Progress = { ...INITIAL_PROGRESS, day: 1 };

    // Дни 1–4: сценарии
    for (const d of [1, 2, 3, 4]) {
      expect(resolveTunnelDayRoute(d, 'core32', 45, p).kind).toBe('script');
    }

    // День 5–6: ОВР (T3)
    const d5 = resolveTunnelDayRoute(5, 'core32', 45, p);
    expect(d5.kind).toBe('topic');
    if (d5.kind === 'topic') expect(d5.topicId).toBe('T3');

    // Контрольные точки Д7, Д14, Д21, Д28
    for (const ctrlDay of [7, 14, 21, 28] as const) {
      const r = resolveTunnelDayRoute(ctrlDay, 'core32', 45, p);
      expect(r.kind).toBe('control');
      if (r.kind === 'control') expect(r.controlDay).toBe(ctrlDay);
    }

    // День 8: Термодинамика (T4)
    const d8 = resolveTunnelDayRoute(8, 'core32', 45, p);
    expect(d8.kind).toBe('topic');
    if (d8.kind === 'topic') expect(d8.topicId).toBe('T4');

    // Дни 39–42: 3-минутные скелеты
    for (const d of [39, 40, 41, 42]) {
      expect(resolveTunnelDayRoute(d, 'core32', 45, p).kind).toBe('skeleton');
    }

    // Дни 43–45: пробные билеты
    for (const d of [43, 44, 45]) {
      expect(resolveTunnelDayRoute(d, 'core32', 45, p).kind).toBe('mock');
    }

    // День 46: тейпер
    expect(resolveTunnelDayRoute(46, 'core32', 45, p).kind).toBe('taper');

    // В Фазе 1 (Дни 5–28) ни один день не падает в T1 (у каждого дня своя тема или контроль)
    for (let d = 5; d <= 28; d++) {
      const r = resolveTunnelDayRoute(d, 'core32', 45, p);
      if (r.kind === 'topic') {
        expect(r.topicId).not.toBe('T1');
      }
    }

    // Дни 29–38 возвращают валидную тему повторения или «Найди баг»
    for (let d = 29; d <= 38; d++) {
      const r = resolveTunnelDayRoute(d, 'core32', 45, p);
      expect(['topic', 'bugcard']).toContain(r.kind);
    }
  });

  it('TOPIC_INTERACTIVE_FORMULAS покрывает все темы курса (T1..T12_COL, EXT_CPLX) кликабельными токенами', () => {
    const requiredTopics = [
      'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7A', 'T7B', 'T8', 'T9', 'T10', 'T11_ADS', 'T12_COL', 'EXT_CPLX',
    ];
    for (const tid of requiredTopics) {
      const blocks = TOPIC_INTERACTIVE_FORMULAS[tid];
      expect(blocks, `missing interactive formulas for ${tid}`).toBeDefined();
      expect(blocks.length).toBeGreaterThan(0);
      expect(blocks[0].parts.length).toBeGreaterThan(0);
    }
  });
});
