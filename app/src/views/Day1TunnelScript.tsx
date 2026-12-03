/** Эталонный сценарий Дня 1 в режиме «Туннель возможностей» (Экраны 0 → 1 → 2 → 2.5 → 3 → 4 → 5 → 6):
 *  - Экран 0: тёмный дрейф молекул (#0b0b0f), динамическое приветствие по времени суток, 1 доминирующая кнопка;
 *  - Экраны 1–2.5: POE кристаллогидрата CaCl₂·6H₂O, 2D-физика рассыпания решётки, ползунок до 19,7 г (мятная вспышка),
 *    100% расшифровка m и M + открытие «Карманного веса молекул M»;
 *  - Экраны 3–4: POE плотности 1 л H₂SO₄ (1080 г), 2D-физика тяжёлых молекул, расшифровка ρ, ω, n, C,
 *    Анти-Google-ссылки <MemorySymbol />, боевая задача №19 с 3-шаговой лесенкой и близнецом;
 *  - Экран 5: нагрев колбы 20→80 °C (1000→1030 мл), моляльность C_m, сухие кнопки выбора (1,25 / 0,75 / 1,00 кг);
 *  - Экран 6: честная идемпотентная оценка FSRS-6 (1 клик, +8 дн. за «Легко», блокировка Хорошо/Легко при пропуске). */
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
  INITIAL_DAY1,
  resolveInitialScreenIdx,
  tunnelHistoryActions,
  tunnelHistoryStore,
} from '../state/tunnelHistory';
import { BalanceBeamSVG } from '../ui/BalanceBeamSVG';
import { ChemFormula } from '../ui/ChemFormula';
import { DayPickerButton } from '../ui/DayPickerButton';
import { DuetEntryStage } from '../ui/DuetEntryStage';
import { InteractiveFormula } from '../ui/InteractiveFormula';
import { ParticleSimCanvas } from '../ui/ParticleSimCanvas';
import { StuckLadderTask, type StuckLadderSpec } from '../ui/StuckLadderTask';
import { ToolsDrawer } from '../ui/ToolsDrawer';

type Day1ScreenId = '0' | '1' | '2' | '2.5' | '3' | '4' | '5' | '6';

const DAY1_SCREENS: { id: Day1ScreenId; label: string }[] = [
  { id: '0', label: 'Вход' },
  { id: '1', label: 'Две банки соли' },
  { id: '2', label: 'Опыт со стаканом' },
  { id: '2.5', label: 'Буквы m и M' },
  { id: '3', label: 'Вес 1 литра' },
  { id: '4', label: 'Плотность и Задача №19' },
  { id: '5', label: 'Нагрев и моляльность' },
  { id: '6', label: 'Итог Дня 1' },
];

const TASK19_SPEC: StuckLadderSpec = {
  id: 'day1-task19',
  title: 'Боевая задача №19 · Методичка ПИМУ',
  condition:
    'Дан 40%-й раствор фосфорной кислоты H₃PO₄ (плотность ρ = 1,25 г/мл; табличный вес коробки-моль M(H₃PO₄) = 98 г/моль). Найди молярную концентрацию C.',
  askLabel: 'Молярная концентрация C',
  unit: 'моль/л',
  expected: 5.102,
  tolerance: 0.06,
  placeholder: 'Введи число...',
  intermediateChecks: [
    {
      value: 1250,
      tolerance: 15,
      hint: 'Верно, 1250 г — это вес всего литра раствора! Теперь возьми 40% от него (умножь на 0,40).',
    },
    {
      value: 500,
      tolerance: 5,
      hint: '500 г — это верный вес чистой кислоты в 1 л! Осталось перевести граммы в моли: раздели на M = 98 г/моль.',
    },
    {
      value: 4.08,
      tolerance: 0.1,
      hint: 'Забыл умножить на плотность ρ = 1,25 г/мл (1 литр этой кислоты весит 1250 г, а не 1000 г!).',
    },
    {
      value: 5102,
      tolerance: 40,
      hint: 'Ошибся в 1000 раз (мл ↔ л): плотность дана в г/мл, а молярность считается на 1 литр (1000 мл).',
    },
    {
      value: 0.0051,
      tolerance: 0.0005,
      hint: 'Ты нашёл моли в 1 миллилитре вместо 1 литра — умножь на 1000!',
    },
  ],
  ladder: [
    {
      prompt: 'Сколько граммов весит ровно 1 литр (1000 мл) этого раствора?',
      formulaHintTex: String.raw`m_{\text{р-ра}} = 1000\ \text{мл} \cdot \rho`,
      expected: 1250,
      tolerance: 2,
      unit: 'г',
      placeholder: 'Масса 1 л в граммах',
      successNote: 'Верно: 1000 · 1,25 = 1250 г весит 1 литр раствора.',
    },
    {
      prompt: 'Из этих 1250 г только 40% — чистая кислота H₃PO₄. Сколько это в граммах?',
      formulaHintTex: String.raw`m_{\text{к-ты}} = m_{\text{р-ра}} \cdot 0{,}40`,
      expected: 500,
      tolerance: 1,
      unit: 'г',
      placeholder: 'Масса чистой кислоты в г',
      successNote: 'Верно: 1250 · 0,40 = 500 г чистой H₃PO₄ (остальные 750 г — вода).',
    },
    {
      prompt: 'Сколько коробок-моль (n) получится из 500 г, если одна коробка весит 98 г/моль?',
      formulaHintTex: String.raw`C = n = \frac{500}{98}`,
      expected: 5.102,
      tolerance: 0.06,
      unit: 'моль/л',
      placeholder: 'Результат деления',
      successNote: 'Отлично: 500 / 98 ≈ 5,102 моль/л!',
    },
  ],
  twin: {
    title: 'Задача-близнец (для честного зачёта)',
    condition:
      'Теперь сам с нуля: дан 30%-й раствор H₃PO₄ (ρ = 1,18 г/мл; M(H₃PO₄) = 98 г/моль). Найди молярную концентрацию C.',
    askLabel: 'Молярная концентрация C',
    unit: 'моль/л',
    expected: 3.612,
    tolerance: 0.06,
    placeholder: 'Введи число...',
  },
};

const GRADES: { g: Grade; label: string; sub: string; color: string }[] = [
  { g: 1, label: 'Снова', sub: 'повторить завтра', color: 'var(--bad)' },
  { g: 2, label: 'Трудно', sub: 'короткий интервал', color: 'var(--co)' },
  { g: 3, label: 'Хорошо', sub: 'стандарт FSRS-6', color: 'var(--ct)' },
  { g: 4, label: 'Легко', sub: 'длинный интервал', color: 'var(--ac)' },
];

export function Day1TunnelScript({
  onOpenDay2,
  seamlessTransition = false,
  initialScreenIdx,
  onSelectDay,
  returnContext = null,
  onReturnBack,
}: {
  onOpenDay2: () => void;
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
  const savedInit = useMemo(() => tunnelHistoryStore.get().day1, []);
  const alreadyCompletedInProgress =
    progress.done.includes('day1-tunnel-complete') || Boolean(progress.reviewedByDay['1:T1']);

  const [completed, setCompleted] = useState(savedInit.completed || alreadyCompletedInProgress);
  const [screenIdx, setScreenIdx] = useState(() =>
    resolveInitialScreenIdx({
      requestedIdx: initialScreenIdx,
      savedScreenIdx: savedInit.screenIdx,
      maxReachedIdx: savedInit.maxReachedIdx,
      completed: savedInit.completed || alreadyCompletedInProgress,
      maxIdx: DAY1_SCREENS.length - 1,
    }),
  );
  const [maxReachedIdx, setMaxReachedIdx] = useState(() =>
    Math.max(
      savedInit.maxReachedIdx,
      savedInit.completed || alreadyCompletedInProgress ? DAY1_SCREENS.length - 1 : 0,
      initialScreenIdx ?? 0,
    ),
  );
  const [toolsOpen, setToolsOpen] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);

  // Экран 1 (POE кристаллогидрат — заблокированный выбор)
  const [jarGuess, setJarGuess] = useState<'exact' | 'stronger' | 'weaker' | null>(savedInit.jarGuess);

  // Экран 2 (Ползунок доводки кристаллогидрата: 10.0 → 25.0 г)
  const [grams, setGrams] = useState(savedInit.grams);
  const saltGrams = (grams * 111) / 219;
  const waterAdded = Math.max(0, 100 - grams);
  const omegaPct = saltGrams; // в 100 г раствора масса соли в граммах численно равна %
  // Целевой мятный статус включается СТРОГО когда округлённое значение равно 10,0% (19,7 г), без нестыковки с 9,9%!
  const roundedOmegaPct = Math.round(omegaPct * 10) / 10;
  const isMintTarget = roundedOmegaPct === 10.0;
  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 520;

  // Экран 3 (POE плотность — заблокированный выбор)
  const [densityGuess, setDensityGuess] = useState<'equal' | 'more' | 'less' | null>(savedInit.densityGuess);

  // Экран 4 (Задача №19)
  const [task19Solved, setTask19Solved] = useState(savedInit.task19Solved);

  // Экран 5 (Нагрев колбы + сухая ловушка моляльности — заблокированный выбор)
  const [tempC, setTempC] = useState(savedInit.tempC);
  const [molalityPick, setMolalityPick] = useState<'1.25' | '0.75' | '1.00' | null>(savedInit.molalityPick);

  // Экран 6 (FSRS-6 идемпотентный итог)
  const reviewKey = `${progress.day}:T1`;
  const existingReview = progress.reviewedByDay[reviewKey];

  const screen = DAY1_SCREENS[screenIdx];
  const greeting = getTimeGreeting();
  const countdown = useExamCountdown(settings.examDate);

  // Решаем один раз на входе: полное приветствие или короткий экран-мостик (< 4 ч / переход дня)
  const showFullGreeting = useMemo(
    () => shouldShowFullGreeting(readLastGreetedAtMs(), Date.now(), seamlessTransition),
    [seamlessTransition],
  );
  const bridgeCopy = useMemo(() => getDayBridgeCopy(1), []);

  // Сохраняем историю прохождения Дня 1 в localStorage
  useEffect(() => {
    tunnelHistoryActions.patchDay1({
      screenIdx,
      maxReachedIdx,
      completed,
      jarGuess,
      grams,
      densityGuess,
      task19Solved,
      tempC,
      molalityPick,
    });
  }, [screenIdx, maxReachedIdx, completed, jarGuess, grams, densityGuess, task19Solved, tempC, molalityPick]);

  // Фиксируем показ приветствия спустя 1,2 с (чтобы React StrictMode не сбил самый первый заход)
  useEffect(() => {
    if (screen.id !== '0' || !showFullGreeting) return;
    const t = window.setTimeout(() => recordGreetingShown(), 1200);
    return () => window.clearTimeout(t);
  }, [screen.id, showFullGreeting]);

  // Открываем «Карманный вес молекул M» на Экране 2.5
  useEffect(() => {
    if (screen.id === '2.5') {
      progressActions.unlockTool('molar_mass_day1');
    }
  }, [screen.id]);

  const jumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(DAY1_SCREENS.length - 1, idx));
    setScreenIdx(clamped);
    setMaxReachedIdx((m) => Math.max(m, clamped));
    if (clamped === DAY1_SCREENS.length - 1) {
      setCompleted(true);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectDay = (targetDay: number) => {
    if (onSelectDay) onSelectDay(targetDay);
    else progressActions.setDay(targetDay);
  };

  const handleResetDay = () => {
    tunnelHistoryActions.resetDay(1);
    setCompleted(false);
    setJarGuess(INITIAL_DAY1.jarGuess);
    setGrams(INITIAL_DAY1.grams);
    setDensityGuess(INITIAL_DAY1.densityGuess);
    setTask19Solved(INITIAL_DAY1.task19Solved);
    setTempC(INITIAL_DAY1.tempC);
    setMolalityPick(INITIAL_DAY1.molalityPick);
    setScreenIdx(1);
    setMaxReachedIdx(1);
    setResetNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const solvedCount = (task19Solved ? 1 : 0) + (molalityPick === '0.75' ? 1 : 0);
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
    progressActions.markDone('day1-tunnel-complete', 10);
    setCompleted(true);
  };

  // ── ЭКРАН 0: OpenAI / Claude Duet хореография на тёмном #0b0b0f ──────────
  if (screen.id === '0') {
    const entryHeadline = showFullGreeting
      ? `${greeting}. ${countdown.headline}.`
      : bridgeCopy.lead;
    const entryFocus = showFullGreeting
      ? 'Зубрить учебник не будем: сначала посмотрим, как молекулы ведут себя в стакане, потом соберём из этого формулу и сразу проверим на задаче с экзамена.'
      : bridgeCopy.focus;

    return (
      <DuetEntryStage
        headline={entryHeadline}
        dayMeta="День 1 · ~35 минут"
        focusText={entryFocus}
        ctaLabel="Начать День 1 →"
        isBridge={!showFullGreeting}
        onStart={() => {
          recordGreetingShown();
          jumpTo(1);
        }}
        header={
          <header className="flex items-center justify-between gap-3 px-5 py-4 max-w-4xl w-full mx-auto">
            <div
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wide num"
              style={{ color: 'rgba(240, 239, 233, 0.72)' }}
            >
              <DayPickerButton currentDay={1} onSelectDay={handleSelectDay} heroVariant />
              <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
              <span style={{ color: '#2de0c3' }} title={`Дата экзамена: ${countdown.dateShortRu}`}>
                {countdown.compactBadge}
              </span>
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
        footerSlot={
          <ToolsDrawer
            open={toolsOpen}
            onClose={() => setToolsOpen(false)}
            day1MolarUnlocked={maxReachedIdx >= 3}
          />
        }
      />
    );
  }

  // ── ЭКРАНЫ 1..6: Чистый Туннель возможностей ──────────────────────────────
  return (
    <div className="lesson-shell">
      <header className="lesson-topbar no-print">
        <div className="lesson-topbar-inner">
          <button
            type="button"
            className="btn btn-sm btn-ghost shrink-0"
            disabled={completed && screenIdx <= 1}
            onClick={() => jumpTo(screenIdx - 1)}
            aria-label="Вернуться на предыдущий шаг"
          >
            ← Назад
          </button>

          {/* Кликабельный переключатель дня + тонкий прогресс-трекер по всем пройденным шагам */}
          <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <DayPickerButton
              currentDay={1}
              label={`День 1 / 46 · ${screen.label}`}
              onSelectDay={handleSelectDay}
            />
            <div className="lesson-segments w-full" role="tablist" aria-label="Шаги Дня 1">
              {DAY1_SCREENS.slice(1).map((s, i) => {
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

      <main className="lesson-stage space-y-6">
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
              <strong style={{ color: 'var(--ct)' }}>День 1 пройден</strong> · листаешь сохранённые решения по полоске шагов сверху
            </span>
            <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={handleResetDay}>
              Пройти заново
            </button>
          </div>
        )}
        {/* ── ЭКРАН 1: POE (Предсказание — две банки соли) ── */}
        {screen.id === '1' && (
          <section className="space-y-6 kinetic-beat">
            <div className="space-y-3">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Опыт 1 · Вода внутри сухой соли
              </div>
              <h1 className="lab-h1">Первая смена. На полке две банки с одной и той же солью.</h1>
              <p className="m-0 text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                Врач попросил приготовить <strong>100 г 10%-го раствора</strong> хлорида кальция.
                В <strong>Банке А</strong> — сухой порошок <ChemFormula tex="\mathrm{CaCl_2}" />.
                В <strong>Банке Б</strong> — кристаллы <ChemFormula tex="\mathrm{CaCl_2 \cdot 6H_2O}" />: они сухие на ощупь, но внутри каждого кристалла заперты 6 молекул воды.
              </p>
            </div>

            <ParticleSimCanvas
              mode="jars"
              height={230}
              ariaLabel="Сравнение Банки А с сухой солью и Банки Б с кристаллогидратом CaCl2·6H2O"
            />

            <div className="card space-y-4">
              <p className="m-0 text-base font-semibold">
                Если отвесить 10 г из Банки Б и долить 90 г воды — каким получится раствор?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'exact' as const, label: 'Ровно 10%' },
                  { id: 'stronger' as const, label: 'Крепче 10%' },
                  { id: 'weaker' as const, label: 'Слабее 10%' },
                ].map((opt) => {
                  const locked = jarGuess !== null;
                  const chosen = jarGuess === opt.id;
                  const isRight = opt.id === 'weaker';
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
                      onClick={() => setJarGuess((prev) => applyLockedChoice(prev, opt.id))}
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

              {jarGuess && (
                <div className="space-y-3 pt-2 kinetic-beat">
                  <div className={jarGuess === 'weaker' ? 'card-tint-ct text-sm' : 'card-tint-co text-sm'}>
                    {jarGuess === 'weaker'
                      ? 'В точку! Часть этих 10 граммов на весах — это спрятанная вода, а не соль. Давай бросим кристаллы в стакан и увидим, насколько слабее.'
                      : 'Популярная ловушка — весы видят 10 г, но внутри кристаллов спрятана вода. Давай бросим их в стакан и посмотрим, что выйдет на самом деле.'}
                  </div>
                  <div className="flex justify-end">
                    <button type="button" className="btn btn-primary btn-lg" onClick={() => jumpTo(2)}>
                      Бросить в стакан →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── ЭКРАН 2: Единый безскролльный экран на 390×660 (падающие кристаллы + ползунок + 1 строка цифр + CTA) ── */}
        {screen.id === '2' && (
          <section className="space-y-3 sm:space-y-4">
            <div className="space-y-1">
              <h1 className="m-0 text-lg sm:text-2xl font-bold tracking-tight leading-snug">
                Кристаллы рассыпались — вода вышла наружу.
              </h1>
              <p className="m-0 text-xs sm:text-sm leading-snug" style={{ color: 'var(--ink-soft)' }}>
                В 10 г вышло всего <strong>5,1%</strong>. Подбери массу из Банки Б так, чтобы стало ровно <strong>10,0%</strong>.
              </p>
            </div>

            <div
              className="rounded-2xl transition-shadow duration-300"
              style={isMintTarget ? { boxShadow: '0 0 0 2px #2de0c3, 0 0 24px rgba(45, 224, 195, 0.28)' } : undefined}
            >
              <ParticleSimCanvas
                mode="dissolve"
                height={isNarrow ? 166 : 210}
                gramsAdded={grams}
                highlightMint={isMintTarget}
                ariaLabel="Падение и растворение кристаллов CaCl2·6H2O в воде"
              />
            </div>

            <div className="card space-y-3 p-3.5 sm:p-5">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="hydrate-slider" className="text-xs sm:text-sm font-semibold">
                  Навеска <ChemFormula tex="\mathrm{CaCl_2 \cdot 6H_2O}" />
                </label>
                <span className="text-lg sm:text-xl font-bold num" style={{ color: isMintTarget ? 'var(--ct)' : 'var(--ac)' }}>
                  {grams.toFixed(1).replace('.', ',')} г
                </span>
              </div>

              <input
                id="hydrate-slider"
                type="range"
                min={10}
                max={25}
                step={0.1}
                value={grams}
                onChange={(e) => setGrams(Number(e.target.value))}
                className="w-full accent-[var(--ac)] cursor-pointer"
              />

              {/* Одна компактная 3-колоночная строка цифр (вместо 3 вертикальных коробок!) */}
              <div
                className="grid grid-cols-3 gap-2 pt-2 border-t text-center"
                style={{ borderColor: 'var(--bd)' }}
              >
                <div>
                  <div className="text-[11px] lab-muted">Концентрация</div>
                  <div className="text-base sm:text-lg font-bold num" style={{ color: isMintTarget ? 'var(--ct)' : 'var(--tx)' }}>
                    {roundedOmegaPct.toFixed(1).replace('.', ',')}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] lab-muted">Чистой соли</div>
                  <div className="text-base sm:text-lg font-bold num">{saltGrams.toFixed(1).replace('.', ',')} г</div>
                </div>
                <div>
                  <div className="text-[11px] lab-muted">Воды долито</div>
                  <div className="text-base sm:text-lg font-bold num">{waterAdded.toFixed(1).replace('.', ',')} г</div>
                </div>
              </div>

              {isMintTarget ? (
                <button type="button" className="btn btn-mint w-full justify-center kinetic-beat" onClick={() => jumpTo(3)}>
                  10,0% — в точку! Откуда взялось 19,7 г? →
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs lab-muted pt-0.5">
                  <span>
                    {roundedOmegaPct < 10.0 ? 'Слабовато — досыпь кристаллов' : 'Крепче 10% — убавь навеску'}
                  </span>
                  <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={() => jumpTo(3)}>
                    К формуле →
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── ЭКРАН 2.5: 100% расшифровка m и M перед формулой ── */}
        {screen.id === '2.5' && (
          <section className="space-y-5 kinetic-beat">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Расшифровка букв · Ни одной загадочной переменной
              </div>
              <h1 className="lab-h1">Две буквы, которые объясняют 19,7 г без зубрёжки</h1>
            </div>

            <div className="card space-y-4 text-[15.5px] leading-relaxed">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="card-subtle space-y-1.5">
                  <div className="text-lg font-bold" style={{ color: 'var(--ac)' }}>
                    <ChemFormula tex="m" /> — маленькая
                  </div>
                  <p className="m-0 text-sm">
                    Обычная масса на весах в граммах. То, что ты насыпаешь ложкой.
                  </p>
                </div>
                <div className="card-subtle space-y-1.5">
                  <div className="text-lg font-bold" style={{ color: 'var(--ct)' }}>
                    <ChemFormula tex="M" /> — большая
                  </div>
                  <p className="m-0 text-sm">
                    Вес одной стандартной «коробки» частиц (<ChemFormula tex="6 \cdot 10^{23}" /> штук — скоро будем звать её просто <em>моль</em>).
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="m-0">
                  Сухая коробка <ChemFormula tex="\mathrm{CaCl_2}" /> весит <strong>111 г</strong>.
                  В кристалле <ChemFormula tex="\mathrm{CaCl_2 \cdot 6H_2O}" /> к ней прилипли 6 коробок воды (<ChemFormula tex="6 \cdot 18 = 108\ \text{г}" />), итого <strong>219 г</strong>.
                </p>
                <p className="m-0">
                  Значит, кристалл тяжелее чистой соли в{' '}
                  <ChemFormula tex="219 / 111 \approx 1{,}97" /> раза — вот откуда на ползунке и вышло <strong>19,7 г</strong>!
                </p>
              </div>

              <div className="card-subtle space-y-4">
                <InteractiveFormula
                  parts={[
                    {
                      kind: 'token',
                      token: {
                        id: 'm_cryst',
                        tex: String.raw`m_{\text{крист}}`,
                        label: 'Масса навески кристаллогидрата (г)',
                        explanation:
                          'Сколько граммов кристаллов CaCl₂·6H₂O нужно отвесить на весах, чтобы внутри них оказалось ровно 10 г чистой соли (19,7 г).',
                        sourceLabel: 'Опыт со стаканом (ползунок)',
                        onJump: () => jumpTo(2),
                      },
                    },
                    { kind: 'op', text: '=' },
                    {
                      kind: 'token',
                      token: {
                        id: 'm_salt',
                        tex: String.raw`m_{\text{соли}}`,
                        label: 'Масса чистой безводной соли (г)',
                        explanation:
                          'Сколько граммов чистой соли CaCl₂ должно попасть в раствор (для 100 г 10%-го раствора — ровно 10 г).',
                      },
                    },
                    { kind: 'op', text: '·' },
                    {
                      kind: 'frac',
                      num: [
                        {
                          kind: 'token',
                          token: {
                            id: 'M_cryst',
                            tex: String.raw`M_{\text{крист}}`,
                            label: 'Молярная масса кристаллогидрата (г/моль)',
                            explanation:
                              'Вес одной коробки-моль кристаллов вместе с 6 прилипшими молекулами воды: 111 + 6·18 = 219 г/моль.',
                          },
                        },
                      ],
                      den: [
                        {
                          kind: 'token',
                          token: {
                            id: 'M_anhyd',
                            tex: String.raw`M_{\text{безв}}`,
                            label: 'Молярная масса сухой соли (г/моль)',
                            explanation:
                              'Вес одной коробки-моль безводного CaCl₂ без воды: 40 + 2·35,5 = 111 г/моль.',
                          },
                        },
                      ],
                    },
                  ]}
                />

                <div className="pt-2 border-t border-[var(--bd)]">
                  <InteractiveFormula
                    caption="И сколько чистой воды долить до нужной массы раствора:"
                    parts={[
                      {
                        kind: 'token',
                        token: {
                          id: 'm_water_add',
                          tex: String.raw`m_{\text{воды долить}}`,
                          label: 'Масса добавляемой воды (г)',
                          explanation:
                            'Поскольку часть воды уже сидит внутри кристаллов (9,7 г), доливаем меньше 90 г — всего 80,3 г.',
                          sourceLabel: 'Опыт со стаканом',
                          onJump: () => jumpTo(2),
                        },
                      },
                      { kind: 'op', text: '=' },
                      {
                        kind: 'token',
                        token: {
                          id: 'm_sol',
                          tex: String.raw`m_{\text{р-ра}}`,
                          label: 'Общая масса готового раствора (г)',
                          explanation: 'Целевая масса раствора по рецепту врача — 100 г.',
                        },
                      },
                      { kind: 'op', text: '−' },
                      {
                        kind: 'token',
                        token: {
                          id: 'm_cryst_2',
                          tex: String.raw`m_{\text{крист}}`,
                          label: 'Масса навески кристаллогидрата (г)',
                          explanation: 'Вся навеска из Банки Б (соль + запертая в ней вода) = 19,7 г.',
                          sourceLabel: 'Опыт со стаканом',
                          onJump: () => jumpTo(2),
                        },
                      },
                    ]}
                  />
                </div>
              </div>

              <div className="card-tint-ct flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold" style={{ color: 'var(--ct)' }}>
                  + Открыт инструмент: Карманный вес молекул <ChemFormula tex="M" />
                </span>
                <button type="button" className="btn btn-sm" onClick={() => setToolsOpen(true)}>
                  Посмотреть в «Инструментах»
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => jumpTo(4)}>
                Дальше: вес одного литра →
              </button>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 3: POE + Физические качающиеся весы BalanceBeamSVG (1000 г vs 1080 г) ── */}
        {screen.id === '3' && (
          <section className="space-y-4 sm:space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Опыт 2 · Почему миллилитр не равен грамму
              </div>
              <h1 className="lab-h1">Ставим на весы 1 литр чистой воды и 1 литр 10%-й серной кислоты.</h1>
              <p className="m-0 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                Слева ровно <strong>1000 г</strong> воды. Что покажут весы справа для литра 10%-й <ChemFormula tex="\mathrm{H_2SO_4}" />?
              </p>
            </div>

            <BalanceBeamSVG mode="density" revealed={Boolean(densityGuess)} />

            <div className="card space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'equal' as const, label: '1000 г' },
                  { id: 'more' as const, label: 'Больше 1000 г' },
                  { id: 'less' as const, label: 'Меньше 1000 г' },
                ].map((opt) => {
                  const locked = densityGuess !== null;
                  const chosen = densityGuess === opt.id;
                  const isRight = opt.id === 'more';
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
                      onClick={() => setDensityGuess((prev) => applyLockedChoice(prev, opt.id))}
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

              {densityGuess && (
                <div className="space-y-3 pt-1 kinetic-beat">
                  <div className={densityGuess === 'more' ? 'card-tint-ct text-sm' : 'card-tint-co text-sm'}>
                    {densityGuess === 'more'
                      ? 'В точку! Правая чаша перевесила до 1080 г — молекула кислоты в 5,4 раза тяжелее молекулы воды.'
                      : 'Смотри на весы: правая чаша перевесила до 1080 г! Заглянем внутрь литровой колбы и увидим почему.'}
                  </div>
                  <div className="flex justify-end">
                    <button type="button" className="btn btn-primary btn-lg" onClick={() => jumpTo(5)}>
                      Взвесить и заглянуть внутрь →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── ЭКРАН 4: 1080 г + 2D-физика + 4 буквы + Задача №19 с 3-шаговой лесенкой ── */}
        {screen.id === '4' && (
          <section className="space-y-6 kinetic-beat">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Молярность · Собираем формулу из 4 букв
              </div>
              <h1 className="lab-h1">На весах 1080 г — каждая молекула кислоты тяжелее воды в 5,4 раза.</h1>
            </div>

            <ParticleSimCanvas
              mode="density"
              height={225}
              ariaLabel="Сравнение плотности 1 л чистой воды (1000 г) и 1 л 10% H2SO4 (1080 г)"
            />

            {/* Расшифровка 4 букв + интерактивная формула, где каждый объект кликабелен */}
            <div className="card space-y-4">
              <div className="text-sm sm:text-base font-semibold">
                Расшифровка каждой буквы (а в формуле ниже можно нажать прямо на любую букву или число):
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-[15px]">
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="\rho" /></strong> (ро) — плотность: сколько граммов весит 1 мл раствора (<strong>1,08 г/мл</strong>).
                </div>
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="\omega" /></strong> (омега) — массовая доля в долях единицы (<strong>10% = 0,10</strong>).
                </div>
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="n" /></strong> — число «коробок-моль» вещества:{' '}
                  <ChemFormula tex="n = m / M" />.
                </div>
                <div className="card-subtle p-3.5 sm:p-4">
                  <strong><ChemFormula tex="C" /></strong> — молярность: сколько моль растворено в <strong>1 литре</strong> раствора (моль/л).
                </div>
              </div>

              <div className="card-subtle p-4 sm:p-5">
                <InteractiveFormula
                  parts={[
                    {
                      kind: 'token',
                      token: {
                        id: 'C',
                        tex: 'C',
                        label: 'Молярная концентрация (моль/л)',
                        explanation:
                          'Сколько коробок-моль чистого вещества содержится ровно в 1 литре (1000 мл) раствора.',
                      },
                    },
                    { kind: 'op', text: '=' },
                    {
                      kind: 'frac',
                      num: [
                        {
                          kind: 'token',
                          token: {
                            id: '1000',
                            tex: '1000',
                            label: 'Перевод миллилитров в 1 литр (мл/л)',
                            explanation:
                              'Плотность ρ даётся в граммах на 1 миллилитр, а молярность C считают на 1 литр. Поэтому 1000 · ρ — это масса целого литра раствора в граммах.',
                            sourceLabel: 'Опыт «Вес 1 литра»',
                            onJump: () => jumpTo(4),
                          },
                        },
                        { kind: 'op', text: '·' },
                        {
                          kind: 'token',
                          token: {
                            id: 'rho',
                            tex: String.raw`\rho`,
                            label: 'Плотность раствора (г/мл)',
                            explanation:
                              'Сколько граммов весит 1 миллилитр раствора. У воды ρ = 1,00 г/мл, у 40%-й H₃PO₄ плотность выше — 1,25 г/мл.',
                            sourceLabel: 'Опыт «Вес 1 литра»',
                            onJump: () => jumpTo(4),
                          },
                        },
                        { kind: 'op', text: '·' },
                        {
                          kind: 'token',
                          token: {
                            id: 'omega',
                            tex: String.raw`\omega`,
                            label: 'Массовая доля вещества (в долях от 1)',
                            explanation:
                              'Какая часть массы раствора приходится на чистое вещество: 40% записываем как 0,40. Произведение 1000 · ρ · ω даёт граммы чистого вещества в 1 литре.',
                            sourceLabel: 'Опыт со стаканом (%)',
                            onJump: () => jumpTo(2),
                          },
                        },
                      ],
                      den: [
                        {
                          kind: 'token',
                          token: {
                            id: 'M',
                            tex: 'M',
                            label: 'Молярная масса вещества (г/моль)',
                            explanation:
                              'Вес одной стандартной «коробки-моль» вещества из таблицы (для H₃PO₄ это 98 г/моль). Делим граммы в 1 л на M — получаем число моль!',
                            sourceLabel: 'Буквы m и M',
                            onJump: () => jumpTo(3),
                          },
                        },
                      ],
                    },
                  ]}
                />
              </div>
            </div>

            {/* Боевая задача №19 + 3-шаговая лесенка + близнец */}
            <StuckLadderTask
              key={`task19-${resetNonce}`}
              spec={TASK19_SPEC}
              onMastered={() => {
                setTask19Solved(true);
                progressActions.markDone('W1-D2-Задача 19', 15);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(4)}>
                ← Назад
              </button>
              <button
                type="button"
                className={task19Solved ? 'btn btn-mint btn-lg' : 'btn btn-primary btn-lg'}
                onClick={() => jumpTo(6)}
              >
                {task19Solved ? 'Дальше: что сломает нагрев? →' : 'Перейти к нагреву колбы →'}
              </button>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 5: Нагрев колбы (1000→1030 мл) + Моляльность + сухие кнопки ── */}
        {screen.id === '5' && (
          <section className="space-y-6 kinetic-beat">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Моляльность · Почему молярность «плывёт» при нагреве
              </div>
              <h1 className="lab-h1">Нагрей колбу — объём вырастет, а число моль останется прежним.</h1>
              <p className="m-0 text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                Потяни ползунок температуры от 20 °C до 80 °C. Молекулы начнут толкаться сильнее, и раствор расширится с <strong>1000 мл</strong> до <strong>1030 мл</strong> — значит, молярность <ChemFormula tex="C" /> упадёт! А вот масса воды в килограммах не меняется никогда.
              </p>
            </div>

            <ParticleSimCanvas
              mode="thermal"
              height={235}
              tempC={tempC}
              ariaLabel="Нагрев раствора в колбе от 20 до 80 °C и расширение объёма от 1000 до 1030 мл"
            />

            <div className="card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="thermal-slider" className="text-sm font-semibold">
                  Температура колбы:
                </label>
                <span className="text-lg font-bold num" style={{ color: tempC > 50 ? 'var(--co)' : 'var(--ac)' }}>
                  {tempC} °C · {Math.round(1000 + ((tempC - 20) / 60) * 30)} мл
                </span>
              </div>
              <input
                id="thermal-slider"
                type="range"
                min={20}
                max={80}
                step={2}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="w-full accent-[var(--co)] cursor-pointer"
              />

              <div className="card-subtle p-4 sm:p-5 space-y-3">
                <div className="text-xs sm:text-sm lab-muted">
                  Поэтому для точных расчётов в медицине и при нагревании вводят моляльность — число <strong>моль</strong> на 1 кг чистой воды:
                </div>
                <InteractiveFormula
                  parts={[
                    {
                      kind: 'token',
                      token: {
                        id: 'Cm',
                        tex: 'C_m',
                        label: 'Моляльность раствора (моль/кг)',
                        explanation:
                          'Число моль растворённого вещества на 1 килограмм чистого растворителя (воды). Не зависит от температуры, потому что масса воды не расширяется при нагреве.',
                      },
                    },
                    { kind: 'op', text: '=' },
                    {
                      kind: 'frac',
                      num: [
                        {
                          kind: 'token',
                          token: {
                            id: 'n_mol',
                            tex: 'n',
                            label: 'Количество вещества (моль)',
                            explanation:
                              'Число коробок-моль чистого вещества: n = m / M. В Задаче №19 это 500 / 98 = 5,102 моль.',
                            sourceLabel: 'Плотность и Задача №19',
                            onJump: () => jumpTo(5),
                          },
                        },
                      ],
                      den: [
                        {
                          kind: 'token',
                          token: {
                            id: 'm_water_kg',
                            tex: String.raw`m_{\text{воды (кг)}}`,
                            label: 'Масса только чистой воды (в килограммах!)',
                            explanation:
                              'Главная ловушка: берётся НЕ масса всего раствора, а именно масса чистой воды (m_р-ра − m_вещества), переведённая в килограммы.',
                            sourceLabel: 'Буквы m и M',
                            onJump: () => jumpTo(3),
                          },
                        },
                      ],
                    },
                  ]}
                />
              </div>
            </div>

            {/* Ловушка на той же бутылке из Задачи №19 — ТОЛЬКО сухие варианты без спойлеров, выбор блокируется! */}
            <div className="card space-y-4">
              <div className="text-xs font-semibold" style={{ color: 'var(--co)' }}>
                Проверка на той же бутылке (Задача №19)
              </div>
              <p className="m-0 text-base font-medium leading-relaxed">
                В 1 литре нашей 40%-й <ChemFormula tex="\mathrm{H_3PO_4}" /> весь раствор весит <strong>1250 г</strong>, а чистой кислоты в нём <strong>500 г</strong> (<strong>5,102 моль</strong>). На какую массу воды в килограммах мы поделим, чтобы найти <ChemFormula tex="C_m" />?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: '1.25' as const, label: '1,25 кг' },
                  { id: '0.75' as const, label: '0,75 кг' },
                  { id: '1.00' as const, label: '1,00 кг' },
                ].map((opt) => {
                  const locked = molalityPick !== null;
                  const chosen = molalityPick === opt.id;
                  const isRight = opt.id === '0.75';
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
                      className="btn btn-lg num flex-col gap-0.5 py-2.5 h-auto"
                      style={{
                        borderColor: border,
                        background: bg,
                        opacity: locked && !chosen && !isRight ? 0.5 : 1,
                      }}
                      onClick={() => {
                        if (molalityPick !== null) return;
                        setMolalityPick(opt.id);
                        if (opt.id === '0.75') {
                          progressActions.markDone('day1-molality-trap', 10);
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

              {molalityPick && (
                <div className={molalityPick === '0.75' ? 'card-tint-ct space-y-2 text-sm kinetic-beat' : 'card-tint-bad space-y-2 text-sm kinetic-beat'}>
                  <div className="font-semibold">
                    {molalityPick === '0.75'
                      ? 'Безупречно! Ты обошёл главную ловушку моляльности.'
                      : 'Попался в классическую ловушку! 1,25 кг — это масса всего раствора, а нам нужна только чистая вода.'}
                  </div>
                  <div className="katex-display-wrap">
                    <ChemFormula
                      tex={String.raw`m_{\text{воды}} = 1250 - 500 = 750\ \text{г} = 0{,}75\ \text{кг} \;\Rightarrow\; C_m = \frac{5{,}102}{0{,}75} = 6{,}803\ \text{моль/кг}`}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(5)}>
                ← Назад
              </button>
              <button
                type="button"
                className={molalityPick ? 'btn btn-mint btn-lg' : 'btn btn-primary btn-lg'}
                onClick={() => jumpTo(7)}
              >
                К итогам Дня 1 →
              </button>
            </div>
          </section>
        )}

        {/* ── ЭКРАН 6: Честный идемпотентный FSRS-6 итог Дня 1 ── */}
        {screen.id === '6' && (
          <section className="card-hero space-y-6 kinetic-beat">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                День 1 из 46 пройден
              </div>
              <h1 className="lab-h1">Зафиксируй День 1 в памяти</h1>
              <p className="m-0 text-sm leading-relaxed lab-muted">
                Сегодня ты разобрался без зубрёжки, почему кристаллогидрат прячет воду, откуда берётся плотность раствора и зачем медицине нужна моляльность.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <div className={task19Solved ? 'card-tint-ct' : 'card-subtle'}>
                <div className="font-semibold">Задача №19 (молярность)</div>
                <div className="text-xs lab-muted">{task19Solved ? 'Решена честно ✓' : 'Пропущена'}</div>
              </div>
              <div className={molalityPick === '0.75' ? 'card-tint-ct' : 'card-subtle'}>
                <div className="font-semibold">Ловушка моляльности</div>
                <div className="text-xs lab-muted">{molalityPick === '0.75' ? 'Пройдена верно ✓' : 'Не пройдена'}</div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--bd)]">
              <div className="text-sm font-semibold">Насколько уверенно держится в голове?</div>

              {!allowEasyGood && !existingReview && (
                <div className="card-tint-co text-xs">
                  Задачи дня пропущены пустыми — оценки «Хорошо» и «Легко» заблокированы. Вернись на шаг 4 или 5 либо честно отметь «Снова / Трудно».
                </div>
              )}

              {existingReview ? (
                <div className="card-tint-ct text-sm font-semibold" role="status" data-review-locked="true">
                  Записано: повтор через +{existingReview.intervalDays} дн.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GRADES.map((item) => {
                    const blocked = item.g >= 3 && !allowEasyGood;
                    return (
                      <button
                        key={item.g}
                        type="button"
                        disabled={blocked}
                        className="btn flex-col py-3 h-auto"
                        style={{ borderColor: item.color }}
                        onClick={() => handleGrade(item.g)}
                      >
                        <span className="font-bold">{item.label}</span>
                        <span className="text-[11px] lab-muted font-normal">{item.sub}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => jumpTo(6)}>
                ← Вернуться к моляльности
              </button>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  setCompleted(true);
                  tunnelHistoryActions.patchDay1({ completed: true });
                  onOpenDay2();
                }}
              >
                Открыть День 2 →
              </button>
            </div>
          </section>
        )}
      </main>

      <ToolsDrawer
        open={toolsOpen}
        onClose={() => setToolsOpen(false)}
        day1MolarUnlocked={maxReachedIdx >= 3}
      />
    </div>
  );
}
