/** Экран «Темы и лаборатории»: навигатор по всем темам core32 / extended45,
 *  опорные конспекты (4 опоры с KaTeX), встроенная интерактивная лаборатория,
 *  задачи методички + фото-банка (ProblemCard) и FSRS-6 самооценка с FIRe-зачётом. */
import { useMemo, useState } from 'react';
import { buildCurriculum, nodesForScope } from '../core/curriculum';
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

const GRADES: { g: Grade; label: string; color: string }[] = [
  { g: 1, label: 'Снова', color: 'var(--bad)' },
  { g: 2, label: 'Трудно', color: 'var(--co)' },
  { g: 3, label: 'Хорошо', color: 'var(--ct)' },
  { g: 4, label: 'Легко', color: 'var(--ac)' },
];

export function TopicView({
  activeTopicId,
  onSelectTopic,
}: {
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  const topics = useMemo(() => {
    const curr = buildCurriculum(settings.scope);
    return nodesForScope(curr, settings.scope).filter((n) => n.kind === 'topic');
  }, [settings.scope]);

  const active = useMemo(
    () => topics.find((t) => t.id === activeTopicId) ?? topics[0],
    [topics, activeTopicId],
  );

  const questions = useMemo(
    () => EXAM_QUESTIONS_45.filter((q) => q.topicId === active?.id),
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

  if (!active) return null;

  const fsrs = progress.fsrs[active.id];
  const intervalDays = fsrs ? Math.max(1, Math.round(predictInterval(fsrs.S))) : null;

  const handleReview = (g: Grade) => {
    const out = reviewNode(settings.scope, active.id, g, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: g >= 3 ? 15 : 5,
    });
    const parts = [`Следующий повтор через ${Math.max(1, Math.round(out.predictedIntervalDays))} дн.`];
    if (out.creditedPrereqs.length > 0) parts.push(`FIRe-зачёт базе: ${out.creditedPrereqs.join(', ')}`);
    if (out.penalty.softRepair.length > 0) parts.push(`Освежить базу: ${out.penalty.softRepair.join(', ')}`);
    setReviewMsg(parts.join(' · '));
  };

  return (
    <div className="space-y-5">
      {/* Переключатель тем */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="lab-h1">Темы и лаборатории</h1>
          <span className="text-xs lab-muted">
            {settings.scope === 'extended45' ? 'Полная программа (45 вопросов)' : 'Базовая программа (32 вопроса)'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {topics.map((t) => {
            const isSel = t.id === active.id;
            const hasFsrs = Boolean(progress.fsrs[t.id]);
            return (
              <button
                key={t.id}
                type="button"
                className="btn btn-sm"
                data-active={isSel}
                onClick={() => {
                  onSelectTopic(t.id);
                  setReviewMsg(null);
                }}
              >
                <span className="num font-semibold">
                  {t.id === 'T7A' ? 'Т7А' : t.id === 'T7B' ? 'Т7Б' : t.block}
                </span>
                <span className="hidden sm:inline max-w-[160px] truncate">{t.title.split(',')[0]}</span>
                {hasFsrs && <span style={{ color: 'var(--ct)' }}>●</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Карточка выбранной темы */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ac)' }}>
              {active.block} · Дни {active.dayStart}–{active.dayEnd}
              {active.prerequisites.length > 0 ? ` · База: ${active.prerequisites.join(', ')}` : ''}
            </div>
            <h2 className="lab-h2 text-xl">{active.title}</h2>
          </div>
          {intervalDays !== null && (
            <div className="text-xs lab-muted num">
              Повтор по FSRS-6: ~{intervalDays} дн.
            </div>
          )}
        </div>

        {/* Экзаменационные вопросы темы */}
        {questions.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
              Экзаменационные вопросы темы (отметь закрытые)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {questions.map((q) => {
                const done = progress.closed.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => progressActions.toggleClosed(q.id)}
                    className="text-left p-2.5 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer"
                    style={{
                      background: done ? 'var(--ct-soft)' : 'var(--bg-elev)',
                      borderColor: done ? 'var(--ct)' : 'var(--bd)',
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
          </div>
        )}

        {/* Опорные конспекты (4 опоры: суть, формулы KaTeX, клиника, ловушки) */}
        {skeletons.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[var(--bd)]">
            <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
              Опорные скелеты ответа (для 3-минутного пересказа на экзамене)
            </div>
            <div className="space-y-3">
              {skeletons.map((sk) => (
                <details key={sk.questionId} className="card-subtle group" open={skeletons.length === 1}>
                  <summary className="cursor-pointer font-semibold text-sm flex items-center justify-between gap-2">
                    <span>Вопрос №{sk.questionId} · 4 опоры ответа</span>
                    <span className="text-xs lab-muted">раскрыть / свернуть</span>
                  </summary>
                  <div className="mt-3 space-y-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold lab-muted mb-1">1. Суть</div>
                      <p className="m-0">{sk.essence}</p>
                    </div>
                    {sk.formulasLatex.length > 0 && (
                      <div>
                        <div className="text-xs font-semibold lab-muted mb-1">2. Ключевые формулы</div>
                        <div className="flex flex-wrap gap-3">
                          {sk.formulasLatex.map((f, idx) => (
                            <div key={idx} className="px-2.5 py-1.5 rounded-lg bg-[var(--solid)] border border-[var(--bd)]">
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
          </div>
        )}
      </section>

      {/* Встроенная интерактивная лаборатория */}
      {renderLabForTopic(active.id)}

      {/* Задачи темы с проверкой без спойлеров */}
      {topicProblems.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="lab-h2">Задачи темы ({topicProblems.length})</h2>
            <span className="text-xs lab-muted">Ответы скрыты до первой попытки</span>
          </div>
          <div className="space-y-3">
            {topicProblems.map((tp) => {
              const spec = getTaskSpec(tp.id);
              if (!spec) return null;
              return <ProblemCard key={tp.id} spec={spec} title={tp.title} condition={tp.condition} />;
            })}
          </div>
        </section>
      )}

      {/* FSRS-6 самооценка и FIRe */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="lab-h3">Зафиксировать повторение темы ({active.block})</h3>
            <p className="m-0 text-xs lab-muted">
              Оценка обновляет интервал FSRS-6 и автоматически передаёт зачёт базовым темам (FIRe).
            </p>
          </div>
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
              });
              setReviewMsg(`Тема ${active.block} отмечена как знакомая.`);
            }}
          >
            Уже знаю
          </button>
        </div>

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

        {reviewMsg && <div className="card-tint-ct text-sm">{reviewMsg}</div>}
      </section>
    </div>
  );
}
