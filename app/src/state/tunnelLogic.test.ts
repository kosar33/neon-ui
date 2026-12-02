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
});
