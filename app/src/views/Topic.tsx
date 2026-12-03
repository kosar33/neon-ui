/** Экран «Курс и лаборатории»:
 *  - Вид 1 (Карта курса): строго по теореме группировки (Liu CHI 2020) и R3 (k ≤ 4) —
 *    4 тематических модуля по 3–4 темы вместо 13 кнопок в ряд;
 *  - Вид 2 (Выбранная тема): кнопка «Пройти пошагово →» + 3 чистые вкладки
 *    (Конспект и вопросы | Лаборатория | Задачи), без 4000px простыни. */
import { useEffect, useMemo, useState } from 'react';
import { buildCurriculum, nodesForScope, type CurriculumNode } from '../core/curriculum';
import { predictInterval, type Grade } from '../core/fsrs6';
import {
  COMPARISON_TABLES,
  POE_PREDICTIONS,
  SYNTHESIS_BRIDGES,
  TOPIC_AUDITOR_CHECKS,
  getTicketSkeleton,
} from '../data/pedagogyPack';
import { EXAM_QUESTIONS_45, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { TOPIC_INTERACTIVE_FORMULAS } from '../data/topicFormulas';
import { renderLabForTopic } from '../labs';
import { getIonQuizItems } from '../state/ionQuiz';
import { getTaskSpec } from '../state/problemSpecs';
import { progressActions, progressStore } from '../state/progress';
import { markNodeKnown, reviewNode } from '../state/session';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula } from '../ui/ChemFormula';
import { ComparisonTableCard } from '../ui/ComparisonTableCard';
import { InteractiveFormula } from '../ui/InteractiveFormula';
import { IonReactionsQuiz } from '../ui/IonReactionsQuiz';
import { ProblemCard } from '../ui/ProblemCard';
import type { NavApi } from '../App';

type TopicSubTab = 'overview' | 'lab' | 'problems';

interface CourseModule {
  id: string;
  title: string;
  subtitle: string;
  topicIds: string[];
}

const COURSE_MODULES: CourseModule[] = [
  {
    id: 'm1',
    title: '1. Растворы, титриметрия и ОВР',
    subtitle: 'Концентрации, эквиваленты, титрование и метод полуреакций',
    topicIds: ['T1', 'T2', 'T3'],
  },
  {
    id: 'm2',
    title: '2. Энергетика, скорость и равновесие',
    subtitle: 'Закон Гесса, Гиббс, Вант-Гофф, Аррениус и Ле Шателье',
    topicIds: ['T4', 'T5', 'T6'],
  },
  {
    id: 'm3',
    title: '3. Вода, осмос крови, электролиты и буферы',
    subtitle: 'Закон Генри, 285–295 мОсмоль/л, pH, Ks и буферные системы',
    topicIds: ['T7A', 'T7B', 'T8', 'T9'],
  },
  {
    id: 'm4',
    title: '4. Электрохимия, адсорбция и коллоиды',
    subtitle: 'Нернст, ЭДС, Ленгмюр, мицеллы AgI и правило Шульце–Гарди',
    topicIds: ['T10', 'T11_ADS', 'T12_COL'],
  },
  {
    id: 'm5',
    title: '5. Комплексы и биогенные элементы (№33–45)',
    subtitle: 'Константа нестойкости, хелаты и 22 качественные реакции',
    topicIds: ['EXT_CPLX', 'EXT_BIO_S', 'EXT_BIO_D', 'EXT_BIO_P'],
  },
];

const GRADES: { g: Grade; label: string; color: string }[] = [
  { g: 1, label: 'Снова', color: 'var(--bad)' },
  { g: 2, label: 'Трудно', color: 'var(--co)' },
  { g: 3, label: 'Хорошо', color: 'var(--ct)' },
  { g: 4, label: 'Легко', color: 'var(--ac)' },
];

function shortBlockLabel(t: CurriculumNode): string {
  if (t.id === 'T7A') return 'Т7А';
  if (t.id === 'T7B') return 'Т7Б';
  return t.block;
}

export function TopicView({
  activeTopicId,
  onSelectTopic,
  nav,
}: {
  activeTopicId: string | null;
  onSelectTopic: (topicId: string | null) => void;
  nav: NavApi;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const [subTab, setSubTab] = useState<TopicSubTab>('overview');
  const [formulaMode, setFormulaMode] = useState<'explore' | 'cloze'>('explore');
  const [poePick, setPoePick] = useState<number | null>(null);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  useEffect(() => {
    setSubTab('overview');
    setPoePick(null);
    setReviewMsg(null);
  }, [activeTopicId]);

  const topics = useMemo(() => {
    const curr = buildCurriculum(settings.scope);
    return nodesForScope(curr, settings.scope).filter((n) => n.kind === 'topic');
  }, [settings.scope]);

  const topicMap = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);
  const active = activeTopicId ? topicMap.get(activeTopicId) ?? null : null;

  const questions = useMemo(
    () => (active ? EXAM_QUESTIONS_45.filter((q) => q.topicId === active.id) : []),
    [active],
  );

  const skeletons = useMemo(
    () => questions.map((q) => getTicketSkeleton(q.id)),
    [questions],
  );

  const interactiveFormulas = useMemo(
    () => (active ? TOPIC_INTERACTIVE_FORMULAS[active.id] ?? [] : []),
    [active],
  );

  const topicTables = useMemo(
    () => (active ? COMPARISON_TABLES.filter((t) => t.topicIds.includes(active.id)) : []),
    [active],
  );

  const topicBridges = useMemo(
    () => (active ? SYNTHESIS_BRIDGES.filter((b) => b.requiredTopics.includes(active.id)) : []),
    [active],
  );

  const topicPoe = active ? POE_PREDICTIONS[active.id] ?? null : null;
  const topicAuditor = active ? TOPIC_AUDITOR_CHECKS[active.id] ?? [] : [];
  const bioIonGroup =
    active && (active.id === 'EXT_BIO_S' || active.id === 'EXT_BIO_D' || active.id === 'EXT_BIO_P')
      ? active.id
      : null;
  const bioIonCount = useMemo(
    () => (bioIonGroup ? getIonQuizItems(bioIonGroup).length : 0),
    [bioIonGroup],
  );

  const topicProblems = useMemo(() => {
    if (!active) return [];
    const list: { id: string; title: string; condition: string }[] = [];
    for (const wd of WEEK1_PROBLEMS) {
      if (wd.topicId !== active.id) continue;
      for (const p of wd.problems) {
        list.push({ id: `W1-D${wd.day}-${p.id}`, title: `День ${wd.day} · ${p.id}`, condition: p.condition });
      }
    }
    for (const pt of PHOTO_TASKS_33) {
      if (pt.topicId !== active.id) continue;
      if (settings.scope === 'core32' && pt.scope === 'extended45') continue;
      list.push({ id: `PT-${pt.id}`, title: `Экзаменационная задача №${pt.id}`, condition: pt.prompt });
    }
    return list;
  }, [active, settings.scope]);

  // ── ВИД 1: Карта курса по 4–5 модулям (k ≤ 4 в каждом модуле, R3 & Liu CHI 2020) ──
  if (!active) {
    const visibleModules = COURSE_MODULES.filter((m) =>
      m.topicIds.some((id) => topicMap.has(id)),
    );

    return (
      <div className="space-y-6">
        <header className="space-y-1">
          <h1 className="lab-h1">Карта курса и лаборатории</h1>
          <p className="m-0 text-sm lab-muted">
            {settings.scope === 'extended45' ? 'Полная программа · 45 вопросов' : 'Базовая программа · 32 вопроса'}. Выбери любую тему, чтобы пройти её пошагово или открыть лабораторию.
          </p>
        </header>

        <div className="space-y-6">
          {visibleModules.map((mod) => {
            const modTopics = mod.topicIds
              .map((id) => topicMap.get(id))
              .filter((t): t is CurriculumNode => Boolean(t));
            return (
              <section key={mod.id} className="space-y-3">
                <div>
                  <h2 className="lab-h2">{mod.title}</h2>
                  <p className="m-0 text-xs lab-muted">{mod.subtitle}</p>
                </div>

                <div className={modTopics.length === 3 ? 'grid grid-cols-1 md:grid-cols-3 gap-3' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}>
                  {modTopics.map((t) => {
                    const fs = progress.fsrs[t.id];
                    const interval = fs ? Math.max(1, Math.round(predictInterval(fs.S))) : null;
                    const tq = EXAM_QUESTIONS_45.filter((q) => q.topicId === t.id);
                    const doneQ = tq.filter((q) => progress.closed.includes(q.id)).length;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onSelectTopic(t.id);
                          setSubTab('overview');
                          setPoePick(null);
                          setReviewMsg(null);
                        }}
                        className="card text-left transition-colors hover:border-[var(--ac)] cursor-pointer flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="num font-semibold" style={{ color: 'var(--ac)' }}>
                              {shortBlockLabel(t)} · Дни {t.dayStart}–{t.dayEnd}
                            </span>
                            <span className="num lab-muted">
                              {interval !== null ? `повтор через ${interval} дн.` : 'не начата'}
                            </span>
                          </div>
                          <div className="text-base font-semibold leading-snug">{t.title}</div>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs lab-muted pt-1 border-t border-[var(--bd)]">
                          <span className="num">Вопросы: {doneQ}/{tq.length}</span>
                          <span style={{ color: 'var(--ac)' }} className="font-semibold">
                            Открыть →
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // ── ВИД 2: Сфокусированная страница выбранной темы с 3 вкладками ──
  const fsrs = progress.fsrs[active.id];
  const intervalDays = fsrs ? Math.max(1, Math.round(predictInterval(fsrs.S))) : null;
  const reviewKey = `${progress.day}:${active.id}`;
  const existingReview = progress.reviewedByDay[reviewKey];

  const handleReview = (g: Grade) => {
    if (existingReview) return;
    const out = reviewNode(settings.scope, active.id, g, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: g >= 3 ? 15 : 5,
      reviewKey: out.reviewKey,
      reviewRecord: out.reviewRecord,
    });
    const parts = [`Записано: повтор через +${Math.max(1, Math.round(out.predictedIntervalDays))} дн.`];
    if (out.creditedPrereqs.length > 0) parts.push(`зачёт базе: ${out.creditedPrereqs.join(', ')}`);
    if (out.penalty.softRepair.length > 0) parts.push(`освежить базу: ${out.penalty.softRepair.join(', ')}`);
    setReviewMsg(parts.join(' · '));
  };

  return (
    <div className="space-y-5">
      {/* Шапка темы с возвратом к карте курса и запуском пошагового урока */}
      <header className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            className="btn btn-sm btn-ghost -ml-2"
            onClick={() => onSelectTopic(null)}
          >
            ← Все темы курса
          </button>
          {intervalDays !== null && (
            <span className="text-xs lab-muted num">Повтор по FSRS-6 через ~{intervalDays} дн.</span>
          )}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              {shortBlockLabel(active)} · Дни {active.dayStart}–{active.dayEnd}
              {active.prerequisites.length > 0 ? ` · База: ${active.prerequisites.join(', ')}` : ''}
            </div>
            <h1 className="lab-h1">{active.title}</h1>
          </div>

          <button
            type="button"
            className="btn btn-primary shrink-0"
            onClick={() => nav.startSession(active.id)}
          >
            Пройти пошагово →
          </button>
        </div>

        {/* 3 чистые вкладки внутри темы */}
        <div className="seg-group flex-wrap">
          <button
            type="button"
            className="seg-btn"
            data-active={subTab === 'overview'}
            onClick={() => setSubTab('overview')}
          >
            Конспект и вопросы ({questions.length})
          </button>
          <button
            type="button"
            className="seg-btn"
            data-active={subTab === 'lab'}
            onClick={() => setSubTab('lab')}
          >
            Лаборатория
          </button>
          <button
            type="button"
            className="seg-btn"
            data-active={subTab === 'problems'}
            onClick={() => setSubTab('problems')}
          >
            {bioIonGroup ? `Тренажёр ионов (${bioIonCount})` : `Задачи (${topicProblems.length})`}
          </button>
        </div>
      </header>

      {/* Вкладка 1: Интерактивные формулы, таблицы, мосты, вопросы билетов и FSRS-6 */}
      {subTab === 'overview' && (
        <div className="space-y-5">
          {interactiveFormulas.length > 0 && (
            <section className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="lab-h2">Ключевые формулы темы</h2>
                  <p className="m-0 text-xs lab-muted">
                    Нажимай на любую букву или переключись в «Дырявый конспект» для проверки памяти.
                  </p>
                </div>
                <div className="seg-group" role="group" aria-label="Режим формул">
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={formulaMode === 'explore'}
                    onClick={() => setFormulaMode('explore')}
                  >
                    Разбор букв
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={formulaMode === 'cloze'}
                    onClick={() => setFormulaMode('cloze')}
                  >
                    Дырявый конспект
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {interactiveFormulas.map((block, idx) => (
                  <div key={`${active.id}-${idx}-${formulaMode}`} className="card-subtle p-4 space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
                      {block.title}
                    </div>
                    <InteractiveFormula parts={block.parts} clozeMode={formulaMode === 'cloze'} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {topicTables.map((table) => (
            <ComparisonTableCard key={table.id} table={table} />
          ))}

          {topicBridges.map((bridge) => (
            <section key={bridge.id} className="card-tint-ct space-y-3">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ct)' }}>
                  Межтемный мост · {bridge.requiredTopics.join(' ∩ ')}
                </div>
                <h2 className="lab-h2">{bridge.title}</h2>
                <p className="m-0 text-sm">{bridge.summary}</p>
              </div>
              <div className="katex-display-wrap py-1">
                <ChemFormula tex={bridge.formulaTex} display />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {bridge.links.map((lk, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-[var(--solid)] border border-[var(--bd)] space-y-0.5">
                    <div className="font-semibold" style={{ color: 'var(--ac)' }}>{lk.label}</div>
                    <div className="lab-muted">{lk.detail}</div>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {questions.length > 0 && (
            <section className="card space-y-3">
              <h2 className="lab-h2">Экзаменационные вопросы темы</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {questions.map((q) => {
                  const done = progress.closed.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => progressActions.toggleClosed(q.id)}
                      className="text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer"
                      style={{
                        background: done ? 'var(--ct-soft)' : 'var(--fld)',
                        borderColor: done ? 'var(--ct)' : 'transparent',
                      }}
                    >
                      <span className="num font-bold text-sm shrink-0 whitespace-nowrap" style={{ color: done ? 'var(--ct)' : 'var(--mu)' }}>
                        {done ? '✓' : '○'} №{q.id}
                      </span>
                      <span className="text-sm">{q.title}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {skeletons.length > 0 && (
            <section className="card space-y-3">
              <h2 className="lab-h2">Опорные скелеты ответа (4 опоры)</h2>
              <div className="space-y-3">
                {skeletons.map((sk) => (
                  <details key={sk.questionId} className="card-subtle" open={skeletons.length === 1}>
                    <summary className="cursor-pointer font-semibold text-sm flex items-center justify-between gap-2">
                      <span>Вопрос №{sk.questionId} · 4 опоры ответа</span>
                      <span className="text-xs lab-muted">раскрыть</span>
                    </summary>
                    <div className="mt-3 space-y-3 text-sm">
                      <div>
                        <div className="text-xs font-semibold lab-muted mb-1">1. Суть</div>
                        <p className="m-0">{sk.essence}</p>
                      </div>
                      {sk.formulasLatex.length > 0 && (
                        <div>
                          <div className="text-xs font-semibold lab-muted mb-1">2. Ключевые формулы</div>
                          <div className="flex flex-wrap gap-2.5">
                            {sk.formulasLatex.map((f, idx) => (
                              <div key={idx} className="px-3 py-1.5 rounded-lg bg-[var(--solid)] border border-[var(--bd)]">
                                <ChemFormula tex={f} />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {sk.clinicalAnchors.length > 0 && (
                        <div>
                          <div className="text-xs font-semibold lab-muted mb-1">3. Клинические связки</div>
                          <ul className="m-0 pl-4 space-y-1">
                            {sk.clinicalAnchors.map((c, idx) => (
                              <li key={idx}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {sk.traps.length > 0 && (
                        <div className="card-tint-co">
                          <div className="text-xs font-semibold mb-1" style={{ color: 'var(--co)' }}>
                            4. Типичные ловушки экзамена
                          </div>
                          <ul className="m-0 pl-4 space-y-1 text-sm">
                            {sk.traps.map((tr, idx) => (
                              <li key={idx}>{tr}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {topicAuditor.length > 0 && (
            <section className="card space-y-3">
              <div>
                <h2 className="lab-h2">Дотошный аудитор (4 проверки перед задачами)</h2>
                <p className="m-0 text-xs lab-muted">
                  Сначала ответь в уме (выбор метода → стресс-тест → ловушка → мини-проверка), затем раскрой эталон.
                </p>
              </div>
              <div className="space-y-2">
                {topicAuditor.map((chk, idx) => (
                  <details key={`${active.id}-aud-${idx}`} className="card-subtle">
                    <summary className="cursor-pointer font-semibold text-sm flex items-center justify-between gap-2">
                      <span>
                        <span style={{ color: 'var(--ac)' }}>{chk.label}:</span> {chk.prompt}
                      </span>
                      <span className="text-xs lab-muted shrink-0">ответ</span>
                    </summary>
                    <div className="mt-2.5 pt-2.5 border-t border-[var(--bd)] space-y-2 text-sm">
                      <p className="m-0">{chk.answer}</p>
                      {chk.formulaTex && (
                        <div className="katex-display-wrap">
                          <ChemFormula tex={chk.formulaTex} />
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* FSRS-6 фиксация (строго идемпотентна: 1 раз за сессию дня) */}
          <section className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="lab-h3">Зафиксировать повторение темы ({shortBlockLabel(active)})</h3>
                <p className="m-0 text-xs lab-muted">
                  Оценка обновляет интервал FSRS-6 (1 раз за сессию дня) и передаёт зачёт базовым темам.
                </p>
              </div>
              {!existingReview && (
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    const res = markNodeKnown(active.id, progress);
                    progressActions.commitReview({
                      fsrs: res.nextFsrs,
                      fire: progress.fire,
                      bkt: res.nextBkt,
                      xpGain: 5,
                      reviewKey,
                      reviewRecord: {
                        day: progress.day,
                        nodeId: active.id,
                        grade: 4,
                        intervalDays: 8,
                        ts: Date.now(),
                      },
                    });
                    setReviewMsg('Записано: повтор через +8 дн.');
                  }}
                >
                  Уже знаю
                </button>
              )}
            </div>

            {existingReview ? (
              <div className="card-tint-ct text-sm font-semibold" role="status" data-review-locked="true">
                {reviewMsg ?? `Записано: повтор через +${existingReview.intervalDays} дн.`}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {GRADES.map((item) => (
                  <button
                    key={item.g}
                    type="button"
                    className="btn"
                    style={{ borderColor: item.color }}
                    onClick={() => handleReview(item.g)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Вкладка 2: Интерактивная лаборатория + POE-прогноз */}
      {subTab === 'lab' && (
        <div className="space-y-4">
          {topicPoe && (
            <section className="card space-y-3" data-poe-topic={active.id}>
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ac)' }}>
                  POE-прогноз перед опытом (Predict → Observe → Explain)
                </div>
                <div className="text-sm sm:text-base font-semibold">{topicPoe.question}</div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {topicPoe.options.map((opt, idx) => {
                  const isChosen = poePick === idx;
                  const isRight = idx === topicPoe.correctIndex;
                  let border = 'var(--bd-strong)';
                  let bg = 'var(--solid)';
                  if (poePick !== null) {
                    if (isRight) {
                      border = 'var(--ct)';
                      bg = 'var(--ct-soft)';
                    } else if (isChosen) {
                      border = 'var(--bad)';
                      bg = 'var(--bad-soft)';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={poePick !== null && !isChosen && !isRight}
                      onClick={() => setPoePick(idx)}
                      className="text-left px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors"
                      style={{ borderColor: border, background: bg }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {poePick !== null && (
                <div className={poePick === topicPoe.correctIndex ? 'card-tint-ct space-y-2 text-sm' : 'card-tint-bad space-y-2 text-sm'}>
                  <div className="font-semibold">
                    {poePick === topicPoe.correctIndex ? 'Прогноз точный!' : 'Сверь с реальным опытом:'}
                  </div>
                  <p className="m-0">{topicPoe.explanation}</p>
                  {topicPoe.formulaTex && (
                    <div className="katex-display-wrap">
                      <ChemFormula tex={topicPoe.formulaTex} />
                    </div>
                  )}
                  <div className="text-xs lab-muted">{topicPoe.labCheckPrompt}</div>
                </div>
              )}
            </section>
          )}
          {renderLabForTopic(active.id)}
        </div>
      )}

      {/* Вкладка 3: Все задачи темы (или тренажёр ионов для EXT_BIO_S/D/P) */}
      {subTab === 'problems' && (
        <section className="space-y-3">
          {bioIonGroup ? (
            <IonReactionsQuiz lockedGroup={bioIonGroup} />
          ) : topicProblems.length === 0 ? (
            <div className="card text-sm lab-muted">
              Для этой темы нет отдельных расчётных задач — проверь знания в лаборатории и в разделе «Экзамен».
            </div>
          ) : (
            topicProblems.map((tp) => {
              const spec = getTaskSpec(tp.id);
              if (!spec) return null;
              return <ProblemCard key={tp.id} spec={spec} title={tp.title} condition={tp.condition} />;
            })
          )}
        </section>
      )}
    </div>
  );
}
