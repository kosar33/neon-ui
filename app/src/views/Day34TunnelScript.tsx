/** Сценарий Дней 3–4 в режиме «Туннель возможностей»:
 *  - Титриметрия, закон эквивалентов C₁·V₁ = C₂·V₂, реальная S-кривая нейтрализации и подбор индикатора;
 *  - Экран 0: тёмный дрейф (#0b0b0f), живой счётчик до экзамена, Anthropic-построчное проявление;
 *  - Экран 1: физические весы закона эквивалентов (<BalanceBeamSVG mode="equiv" />) с ползунком V₂;
 *  - Экран 2: интерактивная бюретка + колба со сменой окраски + живая S-кривая и скачок pH,
 *    вычисляемые напрямую через phAtVolume() и titrationJumpPH() из src/chem/protolyticSolver.ts;
 *  - Экран 3: экзаменационная задача Дня 3 или Дня 4 (<StuckLadderTask />) + сухой выбор без спойлеров;
 *  - Экран 4: идемпотентный итог FSRS-6 (1 клик, защита от накрутки). */
import { useEffect, useMemo, useState } from 'react';
import { phAtVolume, titrationJumpPH } from '../chem/protolyticSolver';
import type { Grade } from '../core/fsrs6';
import { useExamCountdown } from '../state/examCountdown';
import { progressActions, progressStore } from '../state/progress';
import { canRateEasyOrGood, getTimeGreeting, reviewNode } from '../state/session';
import {
  getDayBridgeCopy,
  readLastGreetedAtMs,
  recordGreetingShown,
  shouldShowFullGreeting,
} from '../state/sessionGreeting';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import {
  applyLockedChoice,
  INITIAL_DAY3,
  INITIAL_DAY4,
  resolveInitialScreenIdx,
  tunnelHistoryActions,
  tunnelHistoryStore,
} from '../state/tunnelHistory';
import { BalanceBeamSVG } from '../ui/BalanceBeamSVG';
import { ChemFormula } from '../ui/ChemFormula';
import { DayPickerButton } from '../ui/DayPickerButton';
import { DuetEntryStage } from '../ui/DuetEntryStage';
import { InteractiveFormula } from '../ui/InteractiveFormula';
import { StuckLadderTask, type StuckLadderSpec } from '../ui/StuckLadderTask';
import { ToolsDrawer } from '../ui/ToolsDrawer';

type Day34ScreenId = '0' | '1' | '2' | '3' | '4';

const DAY34_SCREENS: { id: Day34ScreenId; label: string }[] = [
  { id: '0', label: 'Вход' },
  { id: '1', label: 'Весы C₁V₁ = C₂V₂' },
  { id: '2', label: 'Бюретка и S-кривая' },
  { id: '3', label: 'Боевая задача' },
  { id: '4', label: 'Итог дня' },
];

const DAY3_TASK_SPEC: StuckLadderSpec = {
  id: 'day3-titration-direct',
  title: 'Боевая задача Дня 3 · Прямое титрование (ПИМУ)',
  condition:
    'На титрование 20,0 мл раствора соляной кислоты HCl пошло 15,0 мл 0,10 н раствора NaOH. Найди нормальность раствора кислоты C(HCl).',
  askLabel: 'Нормальность C(HCl)',
  unit: 'н',
  expected: 0.075,
  tolerance: 0.003,
  placeholder: 'Например, 0,075',
  intermediateChecks: [
    {
      value: 1.5,
      tolerance: 0.05,
      hint: '1,5 ммоль-экв — верно, это произведение C₂·V₂! Осталось разделить на объём кислоты V₁ = 20,0 мл.',
    },
    {
      value: 0.133,
      tolerance: 0.008,
      hint: 'Перепутал объёмы местами: нужно делить на объём неизвестной кислоты V₁ = 20,0 мл, а не на 15,0 мл.',
    },
  ],
  ladder: [
    {
      prompt: 'Сколько ммоль-экв щёлочи пошло на титрование (C₂ · V₂ = 0,10 · 15,0)?',
      formulaHintTex: String.raw`n_{\text{экв}} = C_2 \cdot V_2 = 0{,}10 \cdot 15{,}0`,
      expected: 1.5,
      tolerance: 0.05,
      unit: 'ммоль-экв',
      placeholder: 'Произведение C₂·V₂',
      successNote: 'Верно: 1,5 ммоль-экв NaOH (и ровно столько же HCl в колбе!).',
    },
    {
      prompt: 'В каком объёме раствора HCl (V₁) находятся эти 1,5 ммоль-экв?',
      formulaHintTex: String.raw`V_1 = 20{,}0\ \text{мл}`,
      expected: 20,
      tolerance: 0.2,
      unit: 'мл',
      placeholder: 'Объём V₁ в мл',
      successNote: 'Точно: 20,0 мл.',
    },
    {
      prompt: 'Раздели 1,5 на 20,0, чтобы найти нормальность C₁:',
      formulaHintTex: String.raw`C_1 = \frac{1{,}5}{20{,}0}`,
      expected: 0.075,
      tolerance: 0.002,
      unit: 'н',
      placeholder: 'Нормальность C₁',
      successNote: 'Безупречно: C(HCl) = 0,075 н!',
    },
  ],
  twin: {
    title: 'Задача-близнец (прямое титрование)',
    condition:
      'Теперь сам: на титрование 25,0 мл раствора HCl пошло 20,0 мл 0,10 н NaOH. Найди нормальность C(HCl).',
    askLabel: 'Нормальность C(HCl)',
    unit: 'н',
    expected: 0.08,
    tolerance: 0.003,
    placeholder: 'Введи число...',
  },
};

const DAY4_TASK_SPEC: StuckLadderSpec = {
  id: 'day4-titration-mass',
  title: 'Боевая задача Дня 4 · Масса вещества по титрованию (ПИМУ)',
  condition:
    'На титрование пробы соляной кислоты HCl (M = 36,5 г/моль; z = 1) пошло 18,0 мл 0,10 н раствора NaOH. Вычисли массу HCl в пробе в миллиграммах (мг).',
  askLabel: 'Масса HCl в пробе',
  unit: 'мг',
  expected: 65.7,
  tolerance: 0.9,
  placeholder: 'Например, 65,7',
  intermediateChecks: [
    {
      value: 1.8,
      tolerance: 0.05,
      hint: '1,8 ммоль-экв — верное количество эквивалентов! Умножь на M_экв(HCl) = 36,5 г/моль, чтобы получить миллиграммы.',
    },
    {
      value: 0.0657,
      tolerance: 0.002,
      hint: '0,0657 г — верная масса в граммах! Переведи в миллиграммы: умножь на 1000.',
    },
  ],
  ladder: [
    {
      prompt: 'Сколько ммоль-экв NaOH израсходовано (C · V = 0,10 · 18,0)?',
      formulaHintTex: String.raw`n_{\text{экв}} = 0{,}10 \cdot 18{,}0`,
      expected: 1.8,
      tolerance: 0.05,
      unit: 'ммоль-экв',
      placeholder: 'ммоль-экв',
      successNote: 'Верно: 1,8 ммоль-экв NaOH — и ровно 1,8 ммоль-экв HCl в пробе.',
    },
    {
      prompt: 'Чему равна молярная масса эквивалента HCl (M = 36,5 г/моль, z = 1)?',
      formulaHintTex: String.raw`M_{\text{экв}}(\mathrm{HCl}) = \frac{36{,}5}{1}`,
      expected: 36.5,
      tolerance: 0.2,
      unit: 'г/моль',
      placeholder: 'M_экв в г/моль',
      successNote: 'Верно: 36,5 г/моль (1 ммоль весит 36,5 мг).',
    },
    {
      prompt: 'Умножь 1,8 ммоль на 36,5 мг/ммоль, чтобы найти массу HCl в пробе:',
      formulaHintTex: String.raw`m = 1{,}8 \cdot 36{,}5`,
      expected: 65.7,
      tolerance: 0.8,
      unit: 'мг',
      placeholder: 'Масса в мг',
      successNote: 'Точно: 65,7 мг HCl!',
    },
  ],
  twin: {
    title: 'Задача-близнец (масса по титрованию)',
    condition:
      'Теперь сам: на титрование пробы HCl (M = 36,5 г/моль) пошло 12,0 мл 0,10 н NaOH. Найди массу HCl в миллиграммах (мг).',
    askLabel: 'Масса HCl в пробе',
    unit: 'мг',
    expected: 43.8,
    tolerance: 0.8,
    placeholder: 'Введи число...',
  },
};

const GRADES: { g: Grade; label: string; sub: string; color: string }[] = [
  { g: 1, label: 'Снова', sub: 'повторить завтра', color: 'var(--bad)' },
  { g: 2, label: 'Трудно', sub: 'короткий интервал', color: 'var(--co)' },
  { g: 3, label: 'Хорошо', sub: 'стандарт FSRS-6', color: 'var(--ct)' },
  { g: 4, label: 'Легко', sub: 'длинный интервал', color: 'var(--ac)' },
];

/** Окраска раствора в колбе в зависимости от pH и выбранного индикатора. */
function getFlaskColor(pH: number, indicator: 'phen' | 'mo'): { fill: string; label: string } {
  if (indicator === 'phen') {
    if (pH < 8.2) return { fill: 'rgba(130, 195, 255, 0.26)', label: 'Бесцветный (pH < 8,2)' };
    if (pH < 9.6) return { fill: 'rgba(244, 114, 182, 0.48)', label: 'Бледно-розовый (переход!)' };
    return { fill: 'rgba(225, 29, 116, 0.72)', label: 'Малиновый (pH > 9,6)' };
  }
  if (pH < 3.1) return { fill: 'rgba(239, 68, 68, 0.62)', label: 'Красный (pH < 3,1)' };
  if (pH < 4.4) return { fill: 'rgba(249, 115, 22, 0.62)', label: 'Оранжевый (переход!)' };
  return { fill: 'rgba(250, 204, 21, 0.62)', label: 'Жёлтый (pH > 4,4)' };
}

export function Day34TunnelScript({
  day,
  onPrevDay,
  onNextDay,
  seamlessTransition = false,
  initialScreenIdx,
  onSelectDay,
  onJumpToDayStep,
  returnContext = null,
  onReturnBack,
}: {
  day: 3 | 4;
  onPrevDay: () => void;
  onNextDay: () => void;
  seamlessTransition?: boolean;
  initialScreenIdx?: number;
  onSelectDay?: (targetDay: number) => void;
  onJumpToDayStep?: (
    targetDay: number,
    targetScreenIdx: number,
    from?: { day: number; screenIdx: number; label: string },
  ) => void;
  returnContext?: { day: number; screenIdx: number; label: string } | null;
  onReturnBack?: () => void;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const countdown = useExamCountdown(settings.examDate);
  const greeting = getTimeGreeting();

  const savedInit = useMemo(
    () => (day === 3 ? tunnelHistoryStore.get().day3 : tunnelHistoryStore.get().day4),
    [day],
  );
  const alreadyCompletedInProgress =
    progress.done.includes(`day${day}-tunnel-complete`) || Boolean(progress.reviewedByDay[`${day}:T2`]);

  const showFullGreeting = useMemo(
    () => shouldShowFullGreeting(readLastGreetedAtMs(), Date.now(), seamlessTransition),
    [day, seamlessTransition],
  );
  const bridgeCopy = useMemo(() => getDayBridgeCopy(day), [day]);

  const [completed, setCompleted] = useState(savedInit.completed || alreadyCompletedInProgress);
  const [screenIdx, setScreenIdx] = useState(() =>
    resolveInitialScreenIdx({
      requestedIdx: initialScreenIdx,
      savedScreenIdx: savedInit.screenIdx,
      maxReachedIdx: savedInit.maxReachedIdx,
      completed: savedInit.completed || alreadyCompletedInProgress,
      maxIdx: DAY34_SCREENS.length - 1,
    }),
  );
  const [maxReachedIdx, setMaxReachedIdx] = useState(() =>
    Math.max(
      savedInit.maxReachedIdx,
      savedInit.completed || alreadyCompletedInProgress ? DAY34_SCREENS.length - 1 : 0,
      initialScreenIdx ?? 0,
    ),
  );
  const [toolsOpen, setToolsOpen] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);

  // Экран 1: Весы C₁·V₁ = C₂·V₂ (слева 20 мл × 0,10 н = 2,00 ммоль-экв)
  const [v2Scale, setV2Scale] = useState(savedInit.v2Scale);
  const leftEquiv = 2.0;
  const rightEquiv = Number((v2Scale * 0.1).toFixed(2));
  const scaleBalanced = Math.abs(rightEquiv - leftEquiv) <= 0.05;

  // Экран 2: Интерактивная бюретка + живая S-кривая из protolyticSolver.ts
  const [analyteKind, setAnalyteKind] = useState<'strong_acid' | 'weak_acid'>(savedInit.analyteKind);
  const [indicator, setIndicator] = useState<'phen' | 'mo'>(savedInit.indicator);
  const [volAdded, setVolAdded] = useState(savedInit.volAdded);
  const [dropPulse, setDropPulse] = useState(0);

  // Параметры титрования: 25 мл 0,10 М кислоты титруем 0,10 М NaOH → V_eq = 25,0 мл
  const C_a = 0.1;
  const V_a = 25;
  const C_t = 0.1;
  const pKa = 4.76; // CH₃COOH

  const currentPH = useMemo(
    () => phAtVolume(C_a, V_a, pKa, C_t, volAdded, analyteKind),
    [volAdded, analyteKind],
  );

  const jump = useMemo(
    () => titrationJumpPH(C_a, V_a, pKa, C_t, 0.001, analyteKind),
    [analyteKind],
  );

  // Точки S-кривой с плотной выборкой вблизи скачка V_eq = 25 мл
  const curvePoints = useMemo(() => {
    const vs: number[] = [];
    for (let v = 0; v <= 40; v += 1) vs.push(v);
    for (const fine of [24.2, 24.5, 24.8, 24.95, 25.0, 25.05, 25.2, 25.5, 25.8]) {
      vs.push(fine);
    }
    vs.sort((a, b) => a - b);
    return vs.map((V) => ({ V, pH: phAtVolume(C_a, V_a, pKa, C_t, V, analyteKind) }));
  }, [analyteKind]);

  const indicatorPT = indicator === 'phen' ? 9.0 : 4.0;
  const indicatorFitsJump = indicatorPT >= jump.jumpLo && indicatorPT <= jump.jumpHi;
  const flaskStyle = getFlaskColor(currentPH, indicator);

  // Экран 3: Боевые задачи + сухой MCQ без спойлеров (заблокированный выбор)
  const [taskSolved, setTaskSolved] = useState(savedInit.taskSolved);
  const [mcqPick, setMcqPick] = useState<string | null>(savedInit.mcqPick);
  const mcqCorrectId = day === 3 ? 'phen' : 'alkaline';

  // Экран 4: FSRS-6 идемпотентность
  const reviewKey = `${progress.day}:T2`;
  const existingReview = progress.reviewedByDay[reviewKey];

  const screen = DAY34_SCREENS[screenIdx];

  // Сохраняем историю прохождения Дня 3 или 4 в localStorage
  useEffect(() => {
    tunnelHistoryActions.patchDay34(day, {
      screenIdx,
      maxReachedIdx,
      completed,
      v2Scale,
      analyteKind,
      indicator,
      volAdded,
      taskSolved,
      mcqPick,
    });
  }, [day, screenIdx, maxReachedIdx, completed, v2Scale, analyteKind, indicator, volAdded, taskSolved, mcqPick]);

  useEffect(() => {
    if (screen.id !== '0' || !showFullGreeting) return;
    const t = window.setTimeout(() => recordGreetingShown(), 1200);
    return () => window.clearTimeout(t);
  }, [screen.id, showFullGreeting]);

  const jumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(DAY34_SCREENS.length - 1, idx));
    setScreenIdx(clamped);
    setMaxReachedIdx((m) => Math.max(m, clamped));
    if (clamped === DAY34_SCREENS.length - 1) {
      setCompleted(true);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectDay = (targetDay: number) => {
    if (onSelectDay) onSelectDay(targetDay);
    else progressActions.setDay(targetDay);
  };

  const handleResetDay = () => {
    tunnelHistoryActions.resetDay(day);
    const base = day === 3 ? INITIAL_DAY3 : INITIAL_DAY4;
    setCompleted(false);
    setV2Scale(base.v2Scale);
    setAnalyteKind(base.analyteKind);
    setIndicator(base.indicator);
    setVolAdded(base.volAdded);
    setTaskSolved(false);
    setMcqPick(null);
    setScreenIdx(1);
    setMaxReachedIdx(1);
    setResetNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const addDrop = (delta: number) => {
    setVolAdded((prev) => {
      const next = Math.max(0, Math.min(40, Math.round((prev + delta) * 10) / 10));
      return next;
    });
    if (delta > 0) setDropPulse((p) => p + 1);
  };

  const solvedCount = (taskSolved ? 1 : 0) + (mcqPick === mcqCorrectId ? 1 : 0);
  const allowEasyGood = canRateEasyOrGood(solvedCount, 2);

  const handleGrade = (g: Grade) => {
    if (existingReview) return;
    if (g >= 3 && !allowEasyGood) return;
    const out = reviewNode(settings.scope, 'T2', g, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: g >= 3 ? 25 : 15,
      reviewKey: out.reviewKey,
      reviewRecord: out.reviewRecord,
    });
    progressActions.markDone(`day${day}-tunnel-complete`, 10);
    setCompleted(true);
  };

  // Координаты графика S-кривой (viewBox 0 0 280 185)
  const plotX = (v: number) => 34 + (v / 40) * 232;
  const plotY = (ph: number) => 160 - (Math.max(0, Math.min(14, ph)) / 14) * 142;
  const curvePath = curvePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${plotX(pt.V).toFixed(1)} ${plotY(pt.pH).toFixed(1)}`)
    .join(' ');

  // ── ЭКРАН 0: OpenAI / Claude Duet хореография (или короткий мостик без приветствия) ──
  if (screen.id === '0') {
    const entryHeadline = showFullGreeting
      ? `${greeting}. ${countdown.headline}.`
      : bridgeCopy.lead;
    const entryFocus = showFullGreeting
      ? day === 3
        ? 'Сегодня капаем щёлочь из бюретки в колбу с кислотой и видим вживую, почему одна-единственная капля резко меняет pH на 6 единиц.'
        : 'Закрепляем титрование слабых кислот: почему точка эквивалентности уксусной кислоты лежит в щелочной области и как по объёму найти массу пробы.'
      : bridgeCopy.focus;

    return (
      <DuetEntryStage
        headline={entryHeadline}
        dayMeta={`День ${day} · Титриметрия · ~30 минут`}
        focusText={entryFocus}
        ctaLabel={`Начать День ${day} →`}
        isBridge={!showFullGreeting}
        onStart={() => {
          recordGreetingShown();
          jumpTo(1);
        }}
        header={
          <header className="flex items-center justify-between gap-2 px-5 py-4 max-w-4xl w-full mx-auto">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                className="btn btn-sm btn-ghost shrink-0"
                style={{ color: 'rgba(240, 239, 233, 0.78)' }}
                onClick={onPrevDay}
              >
                ← День {day - 1}
              </button>
              <div
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wide num"
                style={{ color: 'rgba(240, 239, 233, 0.72)' }}
              >
                <DayPickerButton currentDay={day} onSelectDay={handleSelectDay} heroVariant />
                <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
                <span style={{ color: '#2de0c3' }}>{countdown.compactBadge}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-sm shrink-0"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                borderColor: 'rgba(255, 255, 255, 0.16)',
                color: '#f0efe9',
              }}
              onClick={() => setToolsOpen(true)}
            >
              Инструменты
            </button>
          </header>
        }
        footerSlot={<ToolsDrawer open={toolsOpen} onClose={() => setToolsOpen(false)} />}
      />
    );
  }

  // ── ЭКРАНЫ 1..4 ───────────────────────────────────────────────────────────
  return (
    <div className="lesson-shell">
      <header className="lesson-topbar no-print">
        <div className="lesson-topbar-inner">
          <button
            type="button"
            className="btn btn-sm btn-ghost shrink-0"
            onClick={() => (completed && screenIdx <= 1 ? onPrevDay() : jumpTo(screenIdx - 1))}
            aria-label="Вернуться на предыдущий шаг"
          >
            {completed && screenIdx <= 1 ? `← День ${day - 1}` : '← Назад'}
          </button>

          <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <DayPickerButton
              currentDay={day}
              label={`День ${day} / 46 · ${screen.label}`}
              onSelectDay={handleSelectDay}
            />
            <div className="lesson-segments w-full" role="tablist" aria-label={`Шаги Дня ${day}`}>
              {DAY34_SCREENS.slice(1).map((s, i) => {
                const idx = i + 1;
                const state = idx < screenIdx ? 'done' : idx === screenIdx ? 'current' : 'todo';
                const canClick = completed || idx <= maxReachedIdx || idx <= screenIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="lesson-seg"
                    data-state={state}
                    disabled={!canClick}
                    title={s.label}
                    aria-label={`Перейти к шагу: ${s.label}`}
                    onClick={() => canClick && jumpTo(idx)}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm shrink-0"
            onClick={() => setToolsOpen(true)}
          >
            Инструменты
          </button>
        </div>
      </header>

      <main className="lesson-stage space-y-5">
        {returnContext && onReturnBack && (
          <div className="card-tint-ct flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span>Ты перешёл из формулы, чтобы освежить понятие.</span>
            <button type="button" className="btn btn-sm btn-primary shrink-0" onClick={onReturnBack}>
              ← Вернуться: {returnContext.label}
            </button>
          </div>
        )}

        {!returnContext && completed && (
          <div className="card-subtle flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="lab-muted">
              <strong style={{ color: 'var(--ct)' }}>День {day} пройден</strong> · листаешь сохранённые решения по полоске шагов сверху
            </span>
            <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={handleResetDay}>
              Пройти заново
            </button>
          </div>
        )}
        {/* ── ЭКРАН 1: Весы закона эквивалентов C₁·V₁ = C₂·V₂ ── */}
        {screen.id === '1' && (
          <section className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Опыт 1 · Закон эквивалентов в титровании
              </div>
              <h1 className="lab-h1">
                В колбе 20 мл 0,10 н кислоты. Подбери объём 0,10 н щёлочи до равновесия.
              </h1>
            </div>

            <BalanceBeamSVG
              mode="equiv"
              leftEquiv={leftEquiv}
              rightEquiv={rightEquiv}
              leftCaption="20 мл · 0,10 н HCl"
              rightCaption={`${v2Scale.toFixed(1).replace('.', ',')} мл · 0,10 н NaOH`}
            />

            <div className="card space-y-3.5 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="equiv-v2-slider" className="text-sm font-semibold">
                  Объём титранта <ChemFormula tex="V_2(\mathrm{NaOH})" />
                </label>
                <span className="text-lg font-bold num" style={{ color: scaleBalanced ? 'var(--ct)' : 'var(--ac)' }}>
                  {v2Scale.toFixed(1).replace('.', ',')} мл
                </span>
              </div>

              <input
                id="equiv-v2-slider"
                type="range"
                min={5}
                max={35}
                step={0.5}
                value={v2Scale}
                onChange={(e) => setV2Scale(Number(e.target.value))}
                className="w-full accent-[var(--ac)] cursor-pointer"
              />

              <div className="card-subtle p-4 sm:p-5">
                <InteractiveFormula
                  parts={[
                    {
                      kind: 'token',
                      token: {
                        id: 'C1',
                        tex: 'C_1',
                        label: 'Нормальность раствора в колбе (н)',
                        explanation:
                          'Нормальная концентрация анализируемого раствора (кислоты HCl): сколько моль-эквивалентов в 1 литре.',
                        sourceLabel: 'День 2 · Формулы нормальности',
                        onJump: () =>
                          onJumpToDayStep
                            ? onJumpToDayStep(2, 3, {
                                day,
                                screenIdx: 1,
                                label: `День ${day} · Весы`,
                              })
                            : onPrevDay(),
                      },
                    },
                    { kind: 'op', text: '·' },
                    {
                      kind: 'token',
                      token: {
                        id: 'V1',
                        tex: 'V_1',
                        label: 'Объём пробы в колбе (мл)',
                        explanation:
                          'Сколько миллилитров исследуемой кислоты отобрали пипеткой в колбу (в опыте выше — 20,0 мл).',
                      },
                    },
                    { kind: 'op', text: '=' },
                    {
                      kind: 'token',
                      token: {
                        id: 'C2',
                        tex: 'C_2',
                        label: 'Нормальность титранта в бюретке (н)',
                        explanation:
                          'Точно известная нормальная концентрация раствора NaOH в бюретке (0,10 н).',
                        sourceLabel: 'День 2 · Формулы нормальности',
                        onJump: () =>
                          onJumpToDayStep
                            ? onJumpToDayStep(2, 3, {
                                day,
                                screenIdx: 1,
                                label: `День ${day} · Весы`,
                              })
                            : onPrevDay(),
                      },
                    },
                    { kind: 'op', text: '·' },
                    {
                      kind: 'token',
                      token: {
                        id: 'V2',
                        tex: 'V_2',
                        label: 'Объём титранта из бюретки (мл)',
                        explanation:
                          'Сколько миллилитров NaOH ушло ровно до точки эквивалентности, когда число «билетов» H⁺ и OH⁻ сравнялось.',
                      },
                    },
                  ]}
                />
              </div>

              {scaleBalanced ? (
                <button type="button" className="btn btn-mint w-full justify-center kinetic-beat" onClick={() => jumpTo(2)}>
                  2,00 = 2,00 ммоль-экв — в точку! К живой бюретке →
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs lab-muted">
                  <span>
                    {rightEquiv < leftEquiv ? 'Кислота ещё перевешивает — долей титрант' : 'Перетитровал — убавь объём NaOH'}
                  </span>
                  <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={() => jumpTo(2)}>
                    К бюретке →
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── ЭКРАН 2: Интерактивная бюретка + колба + живая S-кривая из protolyticSolver.ts ── */}
        {screen.id === '2' && (
          <section className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Опыт 2 · Живая бюретка и кривая нейтрализации (точный расчёт Бьеррума)
              </div>
              <h1 className="m-0 text-xl sm:text-2xl font-bold tracking-tight">
                Капни 1 каплю у 25,0 мл — увидишь скачок pH и вспышку индикатора.
              </h1>
            </div>

            {/* Переключатели кислоты и индикатора */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="seg-group">
                <button
                  type="button"
                  className="seg-btn"
                  data-active={analyteKind === 'strong_acid'}
                  onClick={() => setAnalyteKind('strong_acid')}
                >
                  Сильная HCl
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  data-active={analyteKind === 'weak_acid'}
                  onClick={() => setAnalyteKind('weak_acid')}
                >
                  Слабая CH₃COOH
                </button>
              </div>

              <div className="seg-group">
                <button
                  type="button"
                  className="seg-btn"
                  data-active={indicator === 'phen'}
                  onClick={() => setIndicator('phen')}
                >
                  Фенолфталеин (9,0)
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  data-active={indicator === 'mo'}
                  onClick={() => setIndicator('mo')}
                >
                  Метилоранж (4,0)
                </button>
              </div>
            </div>

            {/* Визуальная сцена: Бюретка с колбой + Живая S-кривая */}
            <div
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-2xl p-3"
              style={{
                background: '#0b0b0f',
                border: indicatorFitsJump
                  ? '1px solid rgba(45, 224, 195, 0.35)'
                  : '1px solid rgba(255, 118, 118, 0.45)',
              }}
            >
              {/* Левая часть: Бюретка + колба Эрленмейера */}
              <div className="sm:col-span-5 flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 180 185"
                  className="w-full max-w-[190px] h-auto"
                  role="img"
                  aria-label={`Бюретка и колба с раствором, добавлено ${volAdded.toFixed(1)} мл, pH ${currentPH.toFixed(2)}, цвет: ${flaskStyle.label}`}
                >
                  {/* Бюретка сверху */}
                  <rect x={82} y={8} width={16} height={66} rx={3} fill="rgba(240,239,233,0.08)" stroke="rgba(240,239,233,0.45)" strokeWidth={1.3} />
                  {/* Уровень NaOH внутри бюретки */}
                  <rect
                    x={84}
                    y={12 + (volAdded / 40) * 52}
                    width={12}
                    height={Math.max(4, 60 - (volAdded / 40) * 52)}
                    rx={2}
                    fill="rgba(45, 224, 195, 0.55)"
                  />
                  {/* Краник и носик */}
                  <rect x={76} y={72} width={28} height={5} rx={2.5} fill="#8b85ff" />
                  <path d="M 88 77 L 90 88 L 92 77 Z" fill="rgba(240,239,233,0.65)" />

                  {/* Падающая капля (анимируется через key={dropPulse}) */}
                  <circle
                    key={dropPulse}
                    cx={90}
                    cy={102}
                    r={3.2}
                    fill="#2de0c3"
                    opacity={volAdded > 0 ? 0.9 : 0.25}
                  />

                  {/* Колба Эрленмейера */}
                  <path
                    d="M 76 105 L 76 122 L 46 168 Q 43 174 50 174 L 130 174 Q 137 174 134 168 L 104 122 L 104 105 Z"
                    fill="rgba(240,239,233,0.06)"
                    stroke="rgba(240,239,233,0.5)"
                    strokeWidth={1.6}
                  />
                  {/* Жидкость внутри колбы с живым цветом индикатора */}
                  <path
                    d={`M ${64 - (volAdded / 40) * 5} ${145 - (volAdded / 40) * 8} L 49 168 Q 47 172 52 172 L 128 172 Q 133 172 131 168 L ${116 + (volAdded / 40) * 5} ${145 - (volAdded / 40) * 8} Z`}
                    fill={flaskStyle.fill}
                    style={{ transition: 'fill 0.22s ease' }}
                  />
                  <text x={90} y={163} textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">
                    pH {currentPH.toFixed(2).replace('.', ',')}
                  </text>
                </svg>
                <div className="text-[11px] font-medium text-center" style={{ color: 'rgba(240,239,233,0.82)' }}>
                  {flaskStyle.label}
                </div>
              </div>

              {/* Правая часть: Живая S-кривая из protolyticSolver.ts */}
              <div className="sm:col-span-7 flex flex-col justify-center">
                <svg
                  viewBox="0 0 280 185"
                  className="w-full h-auto"
                  role="img"
                  aria-label={`Кривая титрования pH от объёма NaOH, скачок от ${jump.jumpLo.toFixed(1)} до ${jump.jumpHi.toFixed(1)}`}
                >
                  {/* Сетка pH = 7 */}
                  <line x1={34} y1={plotY(7)} x2={266} y2={plotY(7)} stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                  {/* Зона скачка pH из titrationJumpPH */}
                  <rect
                    x={34}
                    y={plotY(jump.jumpHi)}
                    width={232}
                    height={Math.max(4, plotY(jump.jumpLo) - plotY(jump.jumpHi))}
                    fill="rgba(45, 224, 195, 0.13)"
                  />
                  {/* Линия pT выбранного индикатора */}
                  <line
                    x1={34}
                    y1={plotY(indicatorPT)}
                    x2={266}
                    y2={plotY(indicatorPT)}
                    stroke={indicatorFitsJump ? '#2de0c3' : '#ff7676'}
                    strokeWidth={1.4}
                    strokeDasharray="5 3"
                  />
                  <text
                    x={indicatorPT >= 7 ? 40 : 262}
                    y={plotY(indicatorPT) - 5}
                    textAnchor={indicatorPT >= 7 ? 'start' : 'end'}
                    fill={indicatorFitsJump ? '#2de0c3' : '#ff7676'}
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    pT = {indicatorPT.toFixed(1).replace('.', ',')} {indicatorFitsJump ? '✓ в скачке' : '✕ мимо скачка'}
                  </text>

                  {/* Вертикаль V_eq = 25 мл */}
                  <line
                    x1={plotX(25)}
                    y1={18}
                    x2={plotX(25)}
                    y2={160}
                    stroke="rgba(139, 133, 255, 0.32)"
                    strokeDasharray="2 3"
                  />

                  {/* Оси */}
                  <line x1={34} y1={18} x2={34} y2={160} stroke="rgba(240,239,233,0.4)" strokeWidth={1.2} />
                  <line x1={34} y1={160} x2={266} y2={160} stroke="rgba(240,239,233,0.4)" strokeWidth={1.2} />
                  {[0, 7, 14].map((phTick) => (
                    <text key={phTick} x={28} y={plotY(phTick) + 3.5} textAnchor="end" fill="rgba(240,239,233,0.65)" fontSize="9.5">
                      {phTick}
                    </text>
                  ))}
                  {[0, 25, 40].map((vTick) => (
                    <text key={vTick} x={plotX(vTick)} y={174} textAnchor="middle" fill="rgba(240,239,233,0.65)" fontSize="9.5">
                      {vTick} мл
                    </text>
                  ))}

                  {/* Живая S-кривая */}
                  <path d={curvePath} fill="none" stroke="#8b85ff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />

                  {/* Текущая точка */}
                  <circle
                    cx={plotX(volAdded)}
                    cy={plotY(currentPH)}
                    r={5}
                    fill="#2de0c3"
                    stroke="#0b0b0f"
                    strokeWidth={1.8}
                  />
                </svg>
              </div>
            </div>

            {/* Панель управления бюреткой */}
            <div className="card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="burette-slider" className="text-xs sm:text-sm font-semibold">
                  Добавлено 0,10 М NaOH: <span className="num text-base" style={{ color: 'var(--ac)' }}>{volAdded.toFixed(1).replace('.', ',')} мл</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <button type="button" className="btn btn-sm" onClick={() => setVolAdded(24.9)}>
                    К скачку (24,9)
                  </button>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => addDrop(0.1)}>
                    +1 капля (0,1 мл)
                  </button>
                </div>
              </div>

              <input
                id="burette-slider"
                type="range"
                min={0}
                max={40}
                step={0.1}
                value={volAdded}
                onChange={(e) => setVolAdded(Number(e.target.value))}
                className="w-full accent-[var(--ac)] cursor-pointer"
              />

              <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center" style={{ borderColor: 'var(--bd)' }}>
                <div>
                  <div className="text-[11px] lab-muted">Текущий pH</div>
                  <div className="text-base font-bold num">{currentPH.toFixed(2).replace('.', ',')}</div>
                </div>
                <div>
                  <div className="text-[11px] lab-muted">Скачок pH</div>
                  <div className="text-base font-bold num">
                    {jump.jumpLo.toFixed(1).replace('.', ',')}–{jump.jumpHi.toFixed(1).replace('.', ',')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] lab-muted">Индикатор</div>
                  <div className="text-sm font-bold" style={{ color: indicatorFitsJump ? 'var(--ct)' : 'var(--bad)' }}>
                    {indicatorFitsJump ? 'Попадает ✓' : 'Ошибка ✕'}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => jumpTo(3)}>
                  Закрепить на задаче Дня {day} →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 3: Боевая задача Дня 3 или 4 + сухой MCQ без спойлеров ── */}
        {screen.id === '3' && (
          <section className="space-y-5 kinetic-beat">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Практика · Методичка ПИМУ · День {day}
              </div>
              <h1 className="lab-h1">
                {day === 3 ? 'Расчёт титрования и выбор индикатора' : 'Масса аналита по титрованию и точка эквивалентности'}
              </h1>
            </div>

            <StuckLadderTask
              key={`day${day}-task-${resetNonce}`}
              spec={day === 3 ? DAY3_TASK_SPEC : DAY4_TASK_SPEC}
              onMastered={() => {
                setTaskSolved(true);
                progressActions.markDone(`day${day}-titration-task`, 15);
              }}
            />

            {/* Сухой MCQ без спойлеров — выбор блокируется сразу после клика */}
            <div className="card space-y-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--co)' }}>
                Экзаменационный вопрос · Без подсказок в вариантах
              </div>
              <p className="m-0 text-base font-medium leading-relaxed">
                {day === 3
                  ? 'Какой индикатор подойдёт для титрования слабой уксусной кислоты CH₃COOH раствором сильной щёлочи NaOH?'
                  : 'Какая реакция среды будет в точке эквивалентности при титровании слабой кислоты CH₃COOH раствором NaOH?'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(day === 3
                  ? [
                      { id: 'mo', label: 'Метиловый оранжевый' },
                      { id: 'phen', label: 'Фенолфталеин' },
                      { id: 'none', label: 'Никакой не подойдёт' },
                    ]
                  : [
                      { id: 'acidic', label: 'Кислая (pH < 7)' },
                      { id: 'neutral', label: 'Нейтральная (pH = 7)' },
                      { id: 'alkaline', label: 'Щелочная (pH > 7)' },
                    ]
                ).map((opt) => {
                  const locked = mcqPick !== null;
                  const chosen = mcqPick === opt.id;
                  const isRight = opt.id === mcqCorrectId;
                  let border: string | undefined;
                  let bg: string | undefined;
                  if (locked) {
                    if (isRight) {
                      border = 'var(--ct)';
                      bg = 'var(--ct-soft)';
                    } else if (chosen) {
                      border = 'var(--bad)';
                      bg = 'var(--bad-soft)';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={locked}
                      data-choice-locked={locked ? 'true' : 'false'}
                      data-chosen={chosen ? 'true' : 'false'}
                      className="btn btn-lg flex-col gap-0.5 py-2.5 h-auto"
                      style={{
                        borderColor: border,
                        background: bg,
                        opacity: locked && !chosen && !isRight ? 0.5 : 1,
                      }}
                      onClick={() => {
                        if (mcqPick !== null) return;
                        const lockedPick = applyLockedChoice(mcqPick, opt.id);
                        setMcqPick(lockedPick);
                        if (lockedPick === mcqCorrectId) {
                          progressActions.markDone(`day${day}-titration-mcq`, 10);
                        }
                      }}
                    >
                      <span>{opt.label}</span>
                      {locked && chosen && (
                        <span className="text-[11px] font-semibold" style={{ color: isRight ? 'var(--ct)' : 'var(--bad)' }}>
                          {isRight ? 'Твой выбор · верно ✓' : 'Твой выбор'}
                        </span>
                      )}
                      {locked && !chosen && isRight && (
                        <span className="text-[11px] font-semibold" style={{ color: 'var(--ct)' }}>
                          Верный ответ
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {mcqPick && (
                <div className={mcqPick === mcqCorrectId ? 'card-tint-ct text-sm kinetic-beat' : 'card-tint-bad text-sm kinetic-beat'}>
                  {day === 3
                    ? mcqPick === 'phen'
                      ? 'В точку! У CH₃COOH + NaOH скачок pH сдвинут в щелочную область (~7,7–10,0), туда попадает только фенолфталеин (pT = 9,0).'
                      : 'Посмотри на S-кривую на прошлом шаге: для слабой CH₃COOH скачок начинается выше pH 7,7 — метилоранж (pT = 4,0) сработает слишком рано!'
                    : mcqPick === 'alkaline'
                      ? 'Безупречно! В точке эквивалентности образуется ацетат натрия CH₃COONa, который гидролизуется по аниону — pH ≈ 8,7 > 7.'
                      : 'Ловушка! pH = 7 бывает только у сильной кислоты с сильной щёлочью. Ацетат натрия CH₃COONa даёт щелочную среду (pH > 7).'}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(2)}>
                ← К бюретке
              </button>
              <button
                type="button"
                className={taskSolved && mcqPick === mcqCorrectId ? 'btn btn-mint btn-lg' : 'btn btn-primary btn-lg'}
                onClick={() => jumpTo(4)}
              >
                К итогам Дня {day} →
              </button>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 4: Идемпотентный FSRS-6 итог Дня 3 / 4 ── */}
        {screen.id === '4' && (
          <section className="card-hero space-y-6 kinetic-beat">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                День {day} из 46 пройден
              </div>
              <h1 className="lab-h1">Зафиксируй День {day} в памяти</h1>
              <p className="m-0 text-sm leading-relaxed lab-muted">
                Закон эквивалентов, скачок на кривой нейтрализации и выбор индикатора отработаны на живой модели.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <div className={taskSolved ? 'card-tint-ct' : 'card-subtle'}>
                <div className="font-semibold">Расчётная задача Дня {day}</div>
                <div className="text-xs lab-muted">{taskSolved ? 'Решена честно ✓' : 'Пропущена'}</div>
              </div>
              <div className={mcqPick === mcqCorrectId ? 'card-tint-ct' : 'card-subtle'}>
                <div className="font-semibold">{day === 3 ? 'Выбор индикатора' : 'Среда в точке эквивалентности'}</div>
                <div className="text-xs lab-muted">{mcqPick === mcqCorrectId ? 'Отвечено верно ✓' : 'Не пройдено'}</div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--bd)]">
              <div className="text-sm font-semibold">Насколько уверенно держится в голове?</div>

              {!allowEasyGood && !existingReview && (
                <div className="card-tint-co text-xs">
                  Задачи дня пропущены пустыми — оценки «Хорошо» и «Легко» заблокированы. Вернись на шаг 3 либо честно отметь «Снова / Трудно».
                </div>
              )}

              {existingReview ? (
                <div className="card-tint-ct text-sm font-semibold" role="status" data-review-locked="true">
                  Записано: повтор через +{existingReview.intervalDays} дн. (FSRS-6 зафиксирован за День {progress.day}).
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GRADES.map((item) => {
                    const blocked = item.g >= 3 && !allowEasyGood;
                    return (
                      <button
                        key={item.g}
                        type="button"
                        className="btn flex-col py-2.5 h-auto"
                        disabled={blocked}
                        style={{ borderColor: blocked ? undefined : item.color }}
                        onClick={() => handleGrade(item.g)}
                      >
                        <span className="font-semibold text-sm">{item.label}</span>
                        <span className="text-[11px] lab-muted">{item.sub}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(3)}>
                ← Вернуться к задаче
              </button>
              <button
                type="button"
                className="btn btn-mint btn-lg"
                onClick={() => {
                  setCompleted(true);
                  tunnelHistoryActions.patchDay34(day, { completed: true });
                  onNextDay();
                }}
              >
                Открыть День {day + 1} →
              </button>
            </div>
          </section>
        )}
      </main>

      <ToolsDrawer open={toolsOpen} onClose={() => setToolsOpen(false)} />
    </div>
  );
}
