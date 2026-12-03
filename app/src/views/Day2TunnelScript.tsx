/** Сценарий Дня 2 в режиме «Туннель возможностей»:
 *  - Эквивалент f_экв = 1/z, молярная масса эквивалента, нормальность C_н и титр T;
 *  - Экран 0: тёмный дрейф (#0b0b0f), живой счётчик до экзамена, Anthropic-построчное проявление;
 *  - Экран 1: POE-загадка про H₂SO₄ vs HCl (сухие кнопки без спойлеров);
 *  - Экран 2: интерактивные весы «билетов H⁺ / OH⁻» (<BalanceBeamSVG mode="tickets" />), открытие инструмента equiv_day2;
 *  - Экран 3: 100% расшифровка букв f_экв, M_экв, C_н, T + Анти-Google ссылки к Дню 1;
 *  - Экран 4: боевые задачи Методички ПИМУ Д2 (Пример 2 и Пример 5) с умной диагностикой, 3-шаговой лесенкой и близнецами;
 *  - Экран 5: идемпотентный итог FSRS-6 (1 клик, защита от накрутки). */
import { useEffect, useMemo, useState } from 'react';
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
  INITIAL_DAY2,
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

type Day2ScreenId = '0' | '1' | '2' | '3' | '4' | '5';

const DAY2_SCREENS: { id: Day2ScreenId; label: string }[] = [
  { id: '0', label: 'Вход' },
  { id: '1', label: 'Загадка двух кислот' },
  { id: '2', label: 'Весы билетов' },
  { id: '3', label: 'Формулы и буквы' },
  { id: '4', label: 'Задачи Дня 2' },
  { id: '5', label: 'Итог Дня 2' },
];

const EXAMPLE2_SPEC: StuckLadderSpec = {
  id: 'day2-example2',
  title: 'Пример 2 · Методичка ПИМУ (титр раствора)',
  condition:
    'Дан 0,2 М раствор сульфата натрия Na₂SO₄ (табличная масса M = 142 г/моль). Вычисли титр T этого раствора — массу соли в 1 миллилитре (г/мл).',
  askLabel: 'Титр T',
  unit: 'г/мл',
  expected: 0.0284,
  tolerance: 0.0008,
  placeholder: 'Например, 0,0284',
  intermediateChecks: [
    {
      value: 28.4,
      tolerance: 0.3,
      hint: '28,4 г — это верная масса соли в целом литре (1000 мл)! Титр считают на 1 мл: раздели на 1000.',
    },
    {
      value: 0.4,
      tolerance: 0.02,
      hint: '0,4 н — верная нормальность! Теперь умножь на M_экв = 71 г/моль и раздели на 1000 мл.',
    },
    {
      value: 71,
      tolerance: 1,
      hint: '71 г/моль — верная молярная масса эквивалента! Осталось умножить на 0,4 н и разделить на 1000.',
    },
    {
      value: 0.0142,
      tolerance: 0.0006,
      hint: 'Ошибся ровно в 2 раза: взял M_экв = 71, но умножил на молярность 0,2 вместо нормальности 0,4!',
    },
  ],
  ladder: [
    {
      prompt: 'Сколько граммов Na₂SO₄ содержится в 1 литре 0,2 М раствора (M = 142 г/моль)?',
      formulaHintTex: String.raw`m = C \cdot M = 0{,}2 \cdot 142`,
      expected: 28.4,
      tolerance: 0.2,
      unit: 'г',
      placeholder: 'Масса в 1 литре (г)',
      successNote: 'Верно: 0,2 · 142 = 28,4 г в 1 литре.',
    },
    {
      prompt: 'Сколько миллилитров в одном литре?',
      formulaHintTex: String.raw`1\ \text{л} = 1000\ \text{мл}`,
      expected: 1000,
      tolerance: 1,
      unit: 'мл',
      placeholder: 'Число мл в 1 л',
      successNote: 'Точно: 1000 мл.',
    },
    {
      prompt: 'Раздели 28,4 г на 1000 мл, чтобы получить титр T в г/мл:',
      formulaHintTex: String.raw`T = \frac{28{,}4}{1000}`,
      expected: 0.0284,
      tolerance: 0.0006,
      unit: 'г/мл',
      placeholder: 'Титр в г/мл',
      successNote: 'Безупречно: T = 0,0284 г/мл!',
    },
  ],
  twin: {
    title: 'Задача-близнец (титр)',
    condition:
      'Теперь сам: дан 0,5 М раствор карбоната натрия Na₂CO₃ (M = 106 г/моль). Вычисли титр T (г/мл).',
    askLabel: 'Титр T',
    unit: 'г/мл',
    expected: 0.053,
    tolerance: 0.001,
    placeholder: 'Введи число...',
  },
};

const EXAMPLE5_SPEC: StuckLadderSpec = {
  id: 'day2-example5',
  title: 'Пример 5 · Методичка ПИМУ (приготовление нормального раствора)',
  condition:
    'Какой объём 50%-й серной кислоты H₂SO₄ (плотность ρ = 1,40 г/мл; M = 98 г/моль) нужен для приготовления 200 мл 0,1 н раствора?',
  askLabel: 'Объём 50%-й кислоты V',
  unit: 'мл',
  expected: 1.4,
  tolerance: 0.05,
  placeholder: 'Введи число...',
  intermediateChecks: [
    {
      value: 0.98,
      tolerance: 0.03,
      hint: '0,98 г — верная масса чистой H₂SO₄! Теперь найди массу 50%-го раствора (÷ 0,50) и переведи в мл (÷ 1,40).',
    },
    {
      value: 1.96,
      tolerance: 0.04,
      hint: '1,96 г — верная масса 50%-го раствора! Осталось перевести граммы в миллилитры: раздели на ρ = 1,40 г/мл.',
    },
    {
      value: 2.8,
      tolerance: 0.08,
      hint: 'Ошибся ровно в 2 раза: у серной кислоты H₂SO₄ два протона (фактор 1/2), значит M_экв = 49, а не 98 г/моль!',
    },
  ],
  ladder: [
    {
      prompt: 'У H₂SO₄ два «билета» H⁺ (z = 2). Чему равна молярная масса эквивалента, если M = 98 г/моль?',
      formulaHintTex: String.raw`M_{\text{экв}} = \frac{M}{2} = \frac{98}{2}`,
      expected: 49,
      tolerance: 0.5,
      unit: 'г/моль',
      placeholder: 'Масса 1 эквивалента',
      successNote: 'Верно: 49 г/моль-экв.',
    },
    {
      prompt: 'Сколько граммов чистой H₂SO₄ нужно для 200 мл (0,2 л) 0,1 н раствора?',
      formulaHintTex: String.raw`m_{\text{к-ты}} = C_{\text{н}} \cdot V(\text{л}) \cdot M_{\text{экв}} = 0{,}1 \cdot 0{,}2 \cdot 49`,
      expected: 0.98,
      tolerance: 0.02,
      unit: 'г',
      placeholder: 'Масса чистой кислоты (г)',
      successNote: 'Верно: 0,98 г чистой кислоты.',
    },
    {
      prompt: 'Из 50%-го раствора (ρ = 1,40 г/мл) масса раствора 0,98 / 0,50 = 1,96 г. Какой это объём?',
      formulaHintTex: String.raw`V = \frac{1{,}96}{1{,}40}`,
      expected: 1.4,
      tolerance: 0.04,
      unit: 'мл',
      placeholder: 'Объём в мл',
      successNote: 'Точно: V = 1,40 мл!',
    },
  ],
  twin: {
    title: 'Задача-близнец (нормальный раствор)',
    condition:
      'Теперь сам: какой объём 40%-й H₂SO₄ (ρ = 1,30 г/мл; M = 98 г/моль) нужен для приготовления 250 мл 0,2 н раствора?',
    askLabel: 'Объём 40%-й кислоты V',
    unit: 'мл',
    expected: 4.71,
    tolerance: 0.09,
    placeholder: 'Введи число...',
  },
};

const GRADES: { g: Grade; label: string; sub: string; color: string }[] = [
  { g: 1, label: 'Снова', sub: 'повторить завтра', color: 'var(--bad)' },
  { g: 2, label: 'Трудно', sub: 'короткий интервал', color: 'var(--co)' },
  { g: 3, label: 'Хорошо', sub: 'стандарт FSRS-6', color: 'var(--ct)' },
  { g: 4, label: 'Легко', sub: 'длинный интервал', color: 'var(--ac)' },
];

export function Day2TunnelScript({
  onPrevDay,
  onOpenDay3,
  seamlessTransition = false,
  initialScreenIdx,
  onSelectDay,
  onJumpToDayStep,
  returnContext = null,
  onReturnBack,
}: {
  onPrevDay: () => void;
  onOpenDay3: () => void;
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

  const savedInit = useMemo(() => tunnelHistoryStore.get().day2, []);
  const alreadyCompletedInProgress =
    progress.done.includes('day2-tunnel-complete') || Boolean(progress.reviewedByDay['2:T1']);

  const showFullGreeting = useMemo(
    () => shouldShowFullGreeting(readLastGreetedAtMs(), Date.now(), seamlessTransition),
    [seamlessTransition],
  );
  const bridgeCopy = useMemo(() => getDayBridgeCopy(2), []);

  const [completed, setCompleted] = useState(savedInit.completed || alreadyCompletedInProgress);
  const [screenIdx, setScreenIdx] = useState(() =>
    resolveInitialScreenIdx({
      requestedIdx: initialScreenIdx,
      savedScreenIdx: savedInit.screenIdx,
      maxReachedIdx: savedInit.maxReachedIdx,
      completed: savedInit.completed || alreadyCompletedInProgress,
      maxIdx: DAY2_SCREENS.length - 1,
    }),
  );
  const [maxReachedIdx, setMaxReachedIdx] = useState(() =>
    Math.max(
      savedInit.maxReachedIdx,
      savedInit.completed || alreadyCompletedInProgress ? DAY2_SCREENS.length - 1 : 0,
      initialScreenIdx ?? 0,
    ),
  );
  const [toolsOpen, setToolsOpen] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);

  // Экран 1 (POE — заблокированный выбор)
  const [poeGuess, setPoeGuess] = useState<'2x' | 'same' | 'half' | null>(savedInit.poeGuess);

  // Экран 2 (Интерактивные весы билетов — 2 обязательных этапа: H₂SO₄ → H₃PO₄)
  const [acidKind, setAcidKind] = useState<'H2SO4' | 'H3PO4'>(savedInit.acidKind);
  const [baseCount, setBaseCount] = useState(savedInit.baseCount);
  const [h2so4Done, setH2so4Done] = useState(savedInit.h2so4Done);
  const [h3po4Done, setH3po4Done] = useState(savedInit.h3po4Done);
  const acidProtons = acidKind === 'H2SO4' ? 2 : 3;
  const acidLabel = acidKind === 'H2SO4' ? 'H₂SO₄' : 'H₃PO₄';
  const isScaleBalanced = baseCount === acidProtons;
  const bothAcidsDone = h2so4Done && h3po4Done;

  // Экран 4 (Задачи Д2)
  const [ex2Solved, setEx2Solved] = useState(savedInit.ex2Solved);
  const [ex5Solved, setEx5Solved] = useState(savedInit.ex5Solved);

  // Экран 5 (FSRS-6)
  const reviewKey = `${progress.day}:T1`;
  const existingReview = progress.reviewedByDay[reviewKey];

  const screen = DAY2_SCREENS[screenIdx];

  // Автоматически фиксируем прохождение каждого из 2 этапов весов
  useEffect(() => {
    if (acidKind === 'H2SO4' && baseCount === 2 && !h2so4Done) {
      setH2so4Done(true);
    }
    if (acidKind === 'H3PO4' && baseCount === 3 && !h3po4Done) {
      setH3po4Done(true);
    }
  }, [acidKind, baseCount, h2so4Done, h3po4Done]);

  // Сохраняем историю прохождения Дня 2 в localStorage
  useEffect(() => {
    tunnelHistoryActions.patchDay2({
      screenIdx,
      maxReachedIdx,
      completed,
      poeGuess,
      acidKind,
      baseCount,
      h2so4Done,
      h3po4Done,
      ex2Solved,
      ex5Solved,
    });
  }, [screenIdx, maxReachedIdx, completed, poeGuess, acidKind, baseCount, h2so4Done, h3po4Done, ex2Solved, ex5Solved]);

  useEffect(() => {
    if (screen.id !== '0' || !showFullGreeting) return;
    const t = window.setTimeout(() => recordGreetingShown(), 1200);
    return () => window.clearTimeout(t);
  }, [screen.id, showFullGreeting]);

  useEffect(() => {
    if (screen.id === '2' && isScaleBalanced) {
      progressActions.unlockTool('equiv_day2');
    }
    if (screen.id === '3') {
      progressActions.unlockTool('equiv_day2');
    }
  }, [screen.id, isScaleBalanced]);

  const jumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(DAY2_SCREENS.length - 1, idx));
    setScreenIdx(clamped);
    setMaxReachedIdx((m) => Math.max(m, clamped));
    if (clamped === DAY2_SCREENS.length - 1) {
      setCompleted(true);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectDay = (targetDay: number) => {
    if (onSelectDay) onSelectDay(targetDay);
    else progressActions.setDay(targetDay);
  };

  const handleResetDay = () => {
    tunnelHistoryActions.resetDay(2);
    setCompleted(false);
    setPoeGuess(INITIAL_DAY2.poeGuess);
    setAcidKind(INITIAL_DAY2.acidKind);
    setBaseCount(INITIAL_DAY2.baseCount);
    setH2so4Done(false);
    setH3po4Done(false);
    setEx2Solved(false);
    setEx5Solved(false);
    setScreenIdx(1);
    setMaxReachedIdx(1);
    setResetNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const solvedCount = (ex2Solved ? 1 : 0) + (ex5Solved ? 1 : 0);
  const allowEasyGood = canRateEasyOrGood(solvedCount, 2);

  const handleGrade = (g: Grade) => {
    if (existingReview) return;
    if (g >= 3 && !allowEasyGood) return;
    const out = reviewNode(settings.scope, 'T1', g, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: g >= 3 ? 25 : 15,
      reviewKey: out.reviewKey,
      reviewRecord: out.reviewRecord,
    });
    progressActions.markDone('day2-tunnel-complete', 10);
    setCompleted(true);
  };

  // ── ЭКРАН 0: OpenAI / Claude Duet хореография (или короткий мостик без приветствия) ──
  if (screen.id === '0') {
    const entryHeadline = showFullGreeting
      ? `${greeting}. ${countdown.headline}.`
      : bridgeCopy.lead;
    const entryFocus = showFullGreeting
      ? 'Молярность ты уже освоил. Сегодня разберёмся, почему химики и врачи в титровании считают не просто молекулы, а «билеты» — эквиваленты.'
      : bridgeCopy.focus;

    return (
      <DuetEntryStage
        headline={entryHeadline}
        dayMeta="День 2 · ~30 минут"
        focusText={entryFocus}
        ctaLabel="Начать День 2 →"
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
                ← День 1
              </button>
              <div
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wide num"
                style={{ color: 'rgba(240, 239, 233, 0.72)' }}
              >
                <DayPickerButton currentDay={2} onSelectDay={handleSelectDay} heroVariant />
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

  // ── ЭКРАНЫ 1..5 ───────────────────────────────────────────────────────────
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
            {completed && screenIdx <= 1 ? '← День 1' : '← Назад'}
          </button>

          <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <DayPickerButton
              currentDay={2}
              label={`День 2 / 46 · ${screen.label}`}
              onSelectDay={handleSelectDay}
            />
            <div className="lesson-segments w-full" role="tablist" aria-label="Шаги Дня 2">
              {DAY2_SCREENS.slice(1).map((s, i) => {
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
              <strong style={{ color: 'var(--ct)' }}>День 2 пройден</strong> · листаешь сохранённые решения по полоске шагов сверху
            </span>
            <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={handleResetDay}>
              Пройти заново
            </button>
          </div>
        )}
        {/* ── ЭКРАН 1: POE (Почему H₂SO₄ сильнее по нейтрализации, чем HCl?) ── */}
        {screen.id === '1' && (
          <section className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Опыт 1 · Билеты нейтрализации
              </div>
              <h1 className="lab-h1">
                На столе два стакана: 1 моль <ChemFormula tex="\mathrm{HCl}" /> и 1 моль <ChemFormula tex="\mathrm{H_2SO_4}" />.
              </h1>
              <p className="m-0 text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                Кислоту нейтрализуют щёлочью <ChemFormula tex="\mathrm{NaOH}" />: каждый ион{' '}
                <ChemFormula tex="\mathrm{H^+}" /> из кислоты соединяется ровно с одним ионом{' '}
                <ChemFormula tex="\mathrm{OH^-}" /> в воду.
              </p>
            </div>

            <div className="card space-y-4">
              <p className="m-0 text-base font-semibold">
                Сколько щёлочи <ChemFormula tex="\mathrm{NaOH}" /> потребует 1 молекула{' '}
                <ChemFormula tex="\mathrm{H_2SO_4}" /> по сравнению с 1 молекулой <ChemFormula tex="\mathrm{HCl}" />?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: '2x' as const, label: 'В 2 раза больше' },
                  { id: 'same' as const, label: 'Столько же' },
                  { id: 'half' as const, label: 'В 2 раза меньше' },
                ].map((opt) => {
                  const locked = poeGuess !== null;
                  const chosen = poeGuess === opt.id;
                  const isRight = opt.id === '2x';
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
                      onClick={() => setPoeGuess((prev) => applyLockedChoice(prev, opt.id))}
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

              {poeGuess && (
                <div className="space-y-3 pt-1 kinetic-beat">
                  <div className={poeGuess === '2x' ? 'card-tint-ct text-sm' : 'card-tint-co text-sm'}>
                    {poeGuess === '2x'
                      ? 'Верно! У H₂SO₄ два протона H⁺ — как два проездных билета. На одну молекулу серной кислоты нужно сразу 2 молекулы NaOH.'
                      : 'Посмотри на индекс у водорода: в HCl один H⁺, а в H₂SO₄ — сразу два H⁺. Проверим это руками на весах билетов!'}
                  </div>
                  <div className="flex justify-end">
                    <button type="button" className="btn btn-primary btn-lg" onClick={() => jumpTo(2)}>
                      Уравнять весы билетов →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── ЭКРАН 2: Интерактивные весы «билетов H⁺ / OH⁻» — 2 последовательных этапа (H₂SO₄ → H₃PO₄) ── */}
        {screen.id === '2' && (
          <section className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                  Опыт 2 · Весы эквивалентов · {bothAcidsDone ? 'Обе кислоты уравнены ✓' : acidKind === 'H2SO4' ? 'Этап 1 из 2' : 'Этап 2 из 2'}
                </span>
                <span className="text-xs font-semibold num" style={{ color: bothAcidsDone ? 'var(--ct)' : 'var(--mu)' }}>
                  Уравнено: {(h2so4Done ? 1 : 0) + (h3po4Done ? 1 : 0)} / 2
                </span>
              </div>
              <h1 className="lab-h1">Уравняй по очереди обе кислоты: сначала H₂SO₄, затем H₃PO₄.</h1>
              <p className="m-0 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                Добавляй молекулы <ChemFormula tex="\mathrm{NaOH}" /> справа, чтобы увидеть, как меняется фактор эквивалентности у двухосновной и трёхосновной кислоты.
              </p>
            </div>

            <BalanceBeamSVG
              mode="tickets"
              acidFormula={acidLabel}
              acidProtons={acidProtons}
              baseCount={baseCount}
            />

            <div className="card space-y-3.5 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="seg-group">
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={acidKind === 'H2SO4'}
                    onClick={() => {
                      setAcidKind('H2SO4');
                      setBaseCount(h2so4Done ? 2 : 1);
                    }}
                  >
                    1. <ChemFormula tex="\mathrm{H_2SO_4}" /> (2 H⁺){h2so4Done ? ' ✓' : ''}
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={acidKind === 'H3PO4'}
                    onClick={() => {
                      setAcidKind('H3PO4');
                      setBaseCount(h3po4Done ? 3 : 1);
                    }}
                  >
                    2. <ChemFormula tex="\mathrm{H_3PO_4}" /> (3 H⁺){h3po4Done ? ' ✓' : ''}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setBaseCount((c) => Math.max(1, c - 1))}
                    aria-label="Убрать одну молекулу NaOH"
                  >
                    − 1 NaOH
                  </button>
                  <span className="text-base font-bold num min-w-[42px] text-center">
                    {baseCount} шт
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => setBaseCount((c) => Math.min(4, c + 1))}
                    aria-label="Добавить одну молекулу NaOH"
                  >
                    + 1 NaOH
                  </button>
                </div>
              </div>

              {bothAcidsDone ? (
                <div className="space-y-2.5 kinetic-beat">
                  <div className="card-tint-ct text-sm">
                    <strong>Обе кислоты уравнены!</strong> У <ChemFormula tex="\mathrm{H_2SO_4}" /> фактор{' '}
                    <ChemFormula tex="f_{\text{экв}} = \frac{1}{2}" />, у <ChemFormula tex="\mathrm{H_3PO_4}" /> —{' '}
                    <ChemFormula tex="f_{\text{экв}} = \frac{1}{3}" />. Теперь закономерность <ChemFormula tex="1/z" /> очевидна.
                  </div>
                  <button type="button" className="btn btn-mint btn-lg w-full justify-center" onClick={() => jumpTo(3)}>
                    Обе кислоты уравнены (1/2 и 1/3)! Собрать формулы →
                  </button>
                </div>
              ) : isScaleBalanced && acidKind === 'H2SO4' && !h3po4Done ? (
                <div className="space-y-2.5 kinetic-beat">
                  <div className="card-tint-ct text-sm">
                    <strong>Этап 1 пройден!</strong> На 1 ион <ChemFormula tex="\mathrm{OH^-}" /> приходится ровно{' '}
                    <ChemFormula tex="\frac{1}{2}" /> молекулы <ChemFormula tex="\mathrm{H_2SO_4}" />. Теперь проверим, что изменится с трёхосновной кислотой <ChemFormula tex="\mathrm{H_3PO_4}" />!
                  </div>
                  <button
                    type="button"
                    className="btn btn-mint btn-lg w-full justify-center"
                    onClick={() => {
                      setAcidKind('H3PO4');
                      setBaseCount(1);
                    }}
                  >
                    Верно (f = 1/2)! Теперь уравняй H₃PO₄ →
                  </button>
                </div>
              ) : isScaleBalanced && acidKind === 'H3PO4' && !h2so4Done ? (
                <div className="space-y-2.5 kinetic-beat">
                  <div className="card-tint-ct text-sm">
                    <strong>Отлично!</strong> У <ChemFormula tex="\mathrm{H_3PO_4}" /> фактор{' '}
                    <ChemFormula tex="\frac{1}{3}" />. Осталось для сравнения уравнять <ChemFormula tex="\mathrm{H_2SO_4}" />!
                  </div>
                  <button
                    type="button"
                    className="btn btn-mint btn-lg w-full justify-center"
                    onClick={() => {
                      setAcidKind('H2SO4');
                      setBaseCount(1);
                    }}
                  >
                    Верно (f = 1/3)! Теперь уравняй H₂SO₄ →
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm lab-muted">
                  <span>
                    {baseCount < acidProtons
                      ? `Не хватает ионов OH⁻ для ${acidLabel} — добавь ещё NaOH`
                      : `Перебор щёлочи для ${acidLabel} — убери лишнюю молекулу NaOH`}
                  </span>
                  <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={() => jumpTo(3)}>
                    Пропустить к формулам →
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── ЭКРАН 3: 100% расшифровка букв f_экв, M_экв, C_н, T + крупная интерактивная формула ── */}
        {screen.id === '3' && (
          <section className="space-y-5 kinetic-beat">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Расшифровка каждой буквы · Связь с Днём 1
              </div>
              <h1 className="lab-h1">4 формулы Дня 2 — все вырастают из числа «билетов» z</h1>
            </div>

            <div className="card space-y-5 p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-[15.5px] leading-relaxed">
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="f_{\text{экв}} = \frac{1}{z}" /></strong> — доля молекулы на 1 «билет» (<ChemFormula tex="z" /> — число <ChemFormula tex="\mathrm{H^+}" />, <ChemFormula tex="\mathrm{OH^-}" /> или заряд катионов соли).
                </div>
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="M_{\text{экв}} = f_{\text{экв}} \cdot M" /></strong> — вес одного эквивалента. Для <ChemFormula tex="\mathrm{H_2SO_4}" />: <ChemFormula tex="98 / 2 = 49" /> г/моль.
                </div>
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="C_{\text{н}} = C \cdot z" /></strong> — нормальность (н): сколько моль-эквивалентов («билетов») в 1 литре.
                </div>
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="T = \frac{m}{V(\text{мл})} = \frac{C \cdot M}{1000}" /></strong> — титр (г/мл): масса чистого вещества ровно в <strong>1 миллилитре</strong>.
                </div>
              </div>

              <div className="card-subtle p-4 sm:p-6">
                <InteractiveFormula
                  parts={[
                    {
                      kind: 'token',
                      token: {
                        id: 'T',
                        tex: 'T',
                        label: 'Титр раствора (г/мл)',
                        explanation:
                          'Сколько граммов чистого вещества находится ровно в 1 миллилитре раствора. Удобно в титровании, когда объёмы измеряют в миллилитрах.',
                      },
                    },
                    { kind: 'op', text: '=' },
                    {
                      kind: 'frac',
                      num: [
                        {
                          kind: 'token',
                          token: {
                            id: 'Cn',
                            tex: String.raw`C_{\text{н}}`,
                            label: 'Нормальная концентрация (моль-экв/л, или н)',
                            explanation:
                              'Сколько «билетов»-эквивалентов растворено в 1 литре раствора: C_н = C · z.',
                            sourceLabel: 'Весы билетов (День 2)',
                            onJump: () => jumpTo(2),
                          },
                        },
                        { kind: 'op', text: '·' },
                        {
                          kind: 'token',
                          token: {
                            id: 'M_eq',
                            tex: String.raw`M_{\text{экв}}`,
                            label: 'Молярная масса эквивалента (г/моль-экв)',
                            explanation:
                              'Вес одного «билета»-эквивалента: M_экв = M / z. Для H₂SO₄ это 98 / 2 = 49 г/моль.',
                            sourceLabel: 'Весы билетов (День 2)',
                            onJump: () => jumpTo(2),
                          },
                        },
                      ],
                      den: [
                        {
                          kind: 'token',
                          token: {
                            id: '1000_a',
                            tex: '1000',
                            label: 'Перевод литра в миллилитры (1 л = 1000 мл)',
                            explanation:
                              'Числитель C_н · M_экв даёт массу вещества в целом литре (1000 мл). Делим на 1000 — получаем массу в 1 мл.',
                          },
                        },
                      ],
                    },
                    { kind: 'op', text: '=' },
                    {
                      kind: 'frac',
                      num: [
                        {
                          kind: 'token',
                          token: {
                            id: 'C_d1',
                            tex: 'C',
                            label: 'Молярность (моль/л) — из Дня 1',
                            explanation:
                              'Сколько целых коробок-моль вещества в 1 литре раствора. При умножении C · M факторы z и 1/z взаимно сокращаются!',
                            sourceLabel: 'День 1 · Плотность и Задача №19',
                            onJump: () =>
                              onJumpToDayStep
                                ? onJumpToDayStep(1, 5, {
                                    day: 2,
                                    screenIdx: 3,
                                    label: 'День 2 · Формулы',
                                  })
                                : onPrevDay(),
                          },
                        },
                        { kind: 'op', text: '·' },
                        {
                          kind: 'token',
                          token: {
                            id: 'M_d1',
                            tex: 'M',
                            label: 'Молярная масса (г/моль) — из Дня 1',
                            explanation:
                              'Табличный вес одной целой коробки-моль вещества. В Дне 1 мы разобрали m и M на примере CaCl₂·6H₂O.',
                            sourceLabel: 'День 1 · Буквы m и M',
                            onJump: () =>
                              onJumpToDayStep
                                ? onJumpToDayStep(1, 3, {
                                    day: 2,
                                    screenIdx: 3,
                                    label: 'День 2 · Формулы',
                                  })
                                : onPrevDay(),
                          },
                        },
                      ],
                      den: [
                        {
                          kind: 'token',
                          token: {
                            id: '1000_b',
                            tex: '1000',
                            label: 'Перевод литра в миллилитры (мл/л)',
                            explanation:
                              'C · M — это граммы вещества в 1 литре; деление на 1000 переводит результат в г/мл (титр).',
                          },
                        },
                      ],
                    },
                  ]}
                />
              </div>

              <div className="card-tint-ct flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold" style={{ color: 'var(--ct)' }}>
                  + Открыт инструмент: Билеты эквивалента <ChemFormula tex="f_{\text{экв}} = 1/z" />
                </span>
                <button type="button" className="btn btn-sm" onClick={() => setToolsOpen(true)}>
                  Открыть «Инструменты»
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => jumpTo(4)}>
                Проверить на задачах Дня 2 →
              </button>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 4: Боевые задачи Д2 (Пример 2 и Пример 5 из Методички ПИМУ) ── */}
        {screen.id === '4' && (
          <section className="space-y-5 kinetic-beat">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Боевая практика · Методичка ПИМУ Д2
              </div>
              <h1 className="lab-h1">Две главные задачи Дня 2</h1>
              <p className="m-0 text-sm lab-muted">
                Если введёшь промежуточное число — система подскажет следующий шаг. Застрянешь — раскрой 3-шаговую лесенку.
              </p>
            </div>

            <StuckLadderTask
              key={`ex2-${resetNonce}`}
              spec={EXAMPLE2_SPEC}
              onMastered={() => {
                setEx2Solved(true);
                progressActions.markDone('W1-D2-Пример 2', 15);
              }}
            />

            <StuckLadderTask
              key={`ex5-${resetNonce}`}
              spec={EXAMPLE5_SPEC}
              onMastered={() => {
                setEx5Solved(true);
                progressActions.markDone('W1-D2-Пример 5', 15);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(3)}>
                ← К формулам
              </button>
              <button
                type="button"
                className={ex2Solved && ex5Solved ? 'btn btn-mint btn-lg' : 'btn btn-primary btn-lg'}
                onClick={() => jumpTo(5)}
              >
                К итогам Дня 2 →
              </button>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 5: Идемпотентный FSRS-6 итог Дня 2 ── */}
        {screen.id === '5' && (
          <section className="card-hero space-y-6 kinetic-beat">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                День 2 из 46 пройден
              </div>
              <h1 className="lab-h1">Зафиксируй День 2 в памяти</h1>
              <p className="m-0 text-sm leading-relaxed lab-muted">
                Теперь ты умеешь считать эквиваленты, переводить молярность в нормальность и находить титр без зубрёжки.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <div className={ex2Solved ? 'card-tint-ct' : 'card-subtle'}>
                <div className="font-semibold">Пример 2 (титр Na₂SO₄)</div>
                <div className="text-xs lab-muted">{ex2Solved ? 'Решён честно ✓' : 'Пропущен'}</div>
              </div>
              <div className={ex5Solved ? 'card-tint-ct' : 'card-subtle'}>
                <div className="font-semibold">Пример 5 (0,1 н H₂SO₄)</div>
                <div className="text-xs lab-muted">{ex5Solved ? 'Решён честно ✓' : 'Пропущен'}</div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--bd)]">
              <div className="text-sm font-semibold">Насколько уверенно держится в голове?</div>

              {!allowEasyGood && !existingReview && (
                <div className="card-tint-co text-xs">
                  Задачи дня пропущены пустыми — оценки «Хорошо» и «Легко» заблокированы. Вернись на шаг 4 либо честно отметь «Снова / Трудно».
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
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(4)}>
                ← Вернуться к задачам
              </button>
              <button
                type="button"
                className="btn btn-mint btn-lg"
                onClick={() => {
                  setCompleted(true);
                  tunnelHistoryActions.patchDay2({ completed: true });
                  onOpenDay3();
                }}
              >
                Открыть День 3 →
              </button>
            </div>
          </section>
        )}
      </main>

      <ToolsDrawer open={toolsOpen} onClose={() => setToolsOpen(false)} />
    </div>
  );
}
