/** Экран «Курс и лаборатории»:
 *  - Вид 1 (Карта курса): строго по теореме группировки (Liu CHI 2020) и R3 (k ≤ 4) —
 *    4 тематических модуля по 3–4 темы вместо 13 кнопок в ряд;
 *  - Вид 2 (Выбранная тема): кнопка «Пройти пошагово →» + 3 чистые вкладки
 *    (Конспект и вопросы | Лаборатория | Задачи), без 4000px простыни. */
import { useMemo, useState } from 'react';
import { buildCurriculum, nodesForScope, type CurriculumNode } from '../core/curriculum';
import { predictInterval, type Grade } from '../core/fsrs6';
import { EXAM_QUESTIONS_45, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { EXTRA_THEORY_SKELETONS, PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { renderLabForTopic } from '../labs';
import { getTaskSpec } from '../state/problemSpecs';
import { progressActions, progressStore } from '../state/progress';
import { markNodeKnown, reviewNode } from '../state/session';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula } from '../ui/ChemFormula';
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
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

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

  const skeletons = useMemo(() => {
    const qIds = new Set(questions.map((q) => q.id));
    return EXTRA_THEORY_SKELETONS.filter((s) => qIds.has(s.questionId));
  }, [questions]);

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
            Задачи ({topicProblems.length})
          </button>
        </div>
      </header>

      {/* Вкладка 1: Конспект, вопросы билетов и FSRS-6 */}
      {subTab === 'overview' && (
        <div className="space-y-5">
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

      {/* Вкладка 2: Интерактивная лаборатория */}
      {subTab === 'lab' && renderLabForTopic(active.id)}

      {/* Вкладка 3: Все задачи темы */}
      {subTab === 'problems' && (
        <section className="space-y-3">
          {topicProblems.length === 0 ? (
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
