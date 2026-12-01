/** Экран «Сегодня»: 46-дневный маршрут (6 фаз), очередь дня из FSRS-6/FIRe/Exam-Date Targeting,
 *  тихая защита от усталости и быстрая оценка повторения. */
import { useMemo, useState } from 'react';
import { build46DayRoute } from '../core/curriculum';
import type { Grade } from '../core/fsrs6';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { progressActions, progressStore } from '../state/progress';
import { settingsStore } from '../state/settings';
import { markNodeKnown, reviewNode, todayQueue, type QueueItem } from '../state/session';
import { useStore } from '../state/store';
import { Bar } from '../ui/Bar';
import { Pair } from '../ui/Pair';
import type { NavApi } from '../App';

const GRADE_BTNS: { grade: Grade; label: string; tone?: string }[] = [
  { grade: 1, label: 'Снова', tone: 'var(--bad)' },
  { grade: 2, label: 'Трудно', tone: 'var(--co)' },
  { grade: 3, label: 'Хорошо', tone: 'var(--ct)' },
  { grade: 4, label: 'Легко', tone: 'var(--ac)' },
];

function pluralSteps(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'шагов';
  if (mod10 === 1) return 'шаг';
  if (mod10 >= 2 && mod10 <= 4) return 'шага';
  return 'шагов';
}

export function TodayView({ nav }: { nav: NavApi }) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const [reviewingNodeId, setReviewingNodeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const phases = useMemo(() => build46DayRoute(settings.scope), [settings.scope]);
  const plan = useMemo(
    () => todayQueue(settings.scope, progress.day, settings.budgetXP, progress),
    [settings.scope, progress.day, settings.budgetXP, progress],
  );

  const totalQ = settings.scope === 'extended45' ? 45 : 32;
  const closedCount = useMemo(
    () => progress.closed.filter((id) => id <= totalQ).length,
    [progress.closed, totalQ],
  );
  const openTraps = useMemo(
    () => progress.traps.filter((t) => !t.resolved).length,
    [progress.traps],
  );

  const handleOpenItem = (item: QueueItem) => {
    if (item.kind === 'control') {
      nav.go('exam', { examMode: 'control', controlDay: progress.day });
      return;
    }
    if (item.kind === 'mock') {
      nav.go('exam', { examMode: 'mock' });
      return;
    }
    if (item.kind === 'taper') {
      nav.go('reference');
      return;
    }
    if (item.kind === 'bugcard') {
      nav.go('trainer', { trainerMode: item.id.includes('mix') ? 'mix' : 'bugs' });
      return;
    }
    if (item.nodeId) {
      nav.go('topic', { topicId: item.nodeId });
      return;
    }
    nav.go('topic');
  };

  const handleGrade = (nodeId: string, grade: Grade) => {
    const out = reviewNode(settings.scope, nodeId, grade, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: grade >= 3 ? 10 : 5,
    });
    const creditNote =
      out.creditedPrereqs.length > 0 ? ` · зачёт базы: ${out.creditedPrereqs.join(', ')}` : '';
    const repairNote =
      out.penalty.softRepair.length > 0 ? ` · подтянуть базу: ${out.penalty.softRepair.join(', ')}` : '';
    setFeedback(`Интервал повтора: ${Math.max(1, Math.round(out.predictedIntervalDays))} дн.${creditNote}${repairNote}`);
    setReviewingNodeId(null);
  };

  const handleSkipKnown = (nodeId: string) => {
    const res = markNodeKnown(nodeId, progress);
    progressActions.commitReview({
      fsrs: res.nextFsrs,
      fire: progress.fire,
      bkt: res.nextBkt,
      xpGain: 5,
    });
    setFeedback(`Тема ${nodeId} отмечена как знакомая — шагнём дальше без лишних повторов.`);
    setReviewingNodeId(null);
  };

  const nextUnclosed = useMemo(
    () => EXAM_QUESTIONS_45.find((q) => q.id <= totalQ && !progress.closed.includes(q.id)),
    [progress.closed, totalQ],
  );

  return (
    <div className="space-y-5">
      {/* Шапка дня + управление днём 1..46 */}
      <header className="card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ac)' }}>
              {plan.phase.id} · {plan.phase.title}
            </div>
            <h1 className="lab-h1">
              День {progress.day} из 46
            </h1>
            <p className="m-0 text-sm lab-muted">{plan.phase.focus}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-sm"
              disabled={progress.day <= 1}
              onClick={() => progressActions.setDay(progress.day - 1)}
              aria-label="Предыдущий день"
            >
              ←
            </button>
            <label className="flex items-center gap-1.5 text-sm">
              <span className="lab-muted hidden sm:inline">День:</span>
              <select
                className="select-input"
                value={progress.day}
                onChange={(e) => progressActions.setDay(Number(e.target.value))}
                aria-label="Выбор дня маршрута"
              >
                {Array.from({ length: 46 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    День {d}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn btn-sm"
              disabled={progress.day >= 46}
              onClick={() => progressActions.setDay(progress.day + 1)}
              aria-label="Следующий день"
            >
              →
            </button>
          </div>
        </div>

        {/* Лента 6 фаз маршрута */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
          {phases.map((ph) => {
            const active = progress.day >= ph.fromDay && progress.day <= ph.toDay;
            const passed = progress.day > ph.toDay;
            return (
              <button
                key={ph.id}
                type="button"
                onClick={() => progressActions.setDay(ph.fromDay)}
                className="text-left p-2 rounded-lg border transition-colors cursor-pointer"
                style={{
                  background: active ? 'var(--ac-soft)' : 'var(--bg-elev)',
                  borderColor: active ? 'var(--ac)' : passed ? 'var(--ct)' : 'var(--bd)',
                }}
              >
                <div className="text-[11px] font-semibold num" style={{ color: active ? 'var(--ac)' : passed ? 'var(--ct)' : 'var(--mu)' }}>
                  Д{ph.fromDay}–{ph.toDay}
                </div>
                <div className="text-xs font-medium truncate" style={{ color: 'var(--tx)' }}>
                  {ph.title}
                </div>
              </button>
            );
          })}
        </div>

        <Bar
          label="Дневной прогресс (XP)"
          value={progress.xpDay === progress.day ? progress.xpToday : 0}
          max={plan.effectiveBudgetXP}
          tone="ct"
        />

        {plan.fatigueGuard && (
          <div className="card-tint-co text-sm">
            Сегодня выбран щадящий ритм — достаточно короткого закрепления без перегрузки, чтобы память успела уложиться.
          </div>
        )}
      </header>

      {/* Ключевые метрики маршрута */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Pair
          label="Закрыто экзаменационных вопросов"
          value={`${closedCount} / ${totalQ}`}
          hint={nextUnclosed ? `Следующий: №${nextUnclosed.id} ${nextUnclosed.title}` : 'Все вопросы программы закрыты!'}
          tone="ct"
        />
        <Pair
          label="Решено задач и уравнений"
          value={String(progress.done.length)}
          hint="27 задач недели 1 + 33 фото-задачи + 25 ОВР"
          tone="ac"
        />
        <Pair
          label="Неразобранные ловушки"
          value={String(openTraps)}
          hint={openTraps > 0 ? 'Загляни в Архив, чтобы закрыть слабые места' : 'Ловушек в очереди нет'}
          tone={openTraps > 0 ? 'co' : 'default'}
        />
      </div>

      {feedback && (
        <div className="card-tint-ct flex items-center justify-between gap-3 text-sm">
          <span>{feedback}</span>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFeedback(null)}>
            ✕
          </button>
        </div>
      )}

      {/* Очередь задач на сегодня */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="lab-h2">План на День {progress.day}</h2>
          <span className="text-xs lab-muted num">{plan.items.length} {pluralSteps(plan.items.length)}</span>
        </div>

        <div className="space-y-3">
          {plan.items.map((item) => {
            const isReviewOpen = reviewingNodeId === item.nodeId && Boolean(item.nodeId);
            return (
              <article
                key={item.id}
                className="card space-y-3"
                style={item.urgent ? { borderColor: 'color-mix(in srgb, var(--co) 55%, transparent)' } : undefined}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="text-xs font-medium" style={{ color: item.urgent ? 'var(--co)' : 'var(--mu)' }}>
                      {item.reason} · +{item.xp} XP
                    </div>
                    <h3 className="lab-h3 text-base">{item.title}</h3>
                    <p className="m-0 text-sm lab-muted">{item.subtitle}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.nodeId && (item.kind === 'warmup' || item.kind === 'new_topic' || item.kind === 'straggler') && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setReviewingNodeId(isReviewOpen ? null : item.nodeId!)}
                      >
                        Оценить память
                      </button>
                    )}
                    <button
                      type="button"
                      className={`btn btn-sm ${item.kind === 'control' || item.kind === 'mock' ? 'btn-mint' : 'btn-primary'}`}
                      onClick={() => handleOpenItem(item)}
                    >
                      Открыть →
                    </button>
                  </div>
                </div>

                {isReviewOpen && item.nodeId && (
                  <div className="pt-3 border-t border-[var(--bd)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {GRADE_BTNS.map((b) => (
                        <button
                          key={b.grade}
                          type="button"
                          className="btn btn-sm"
                          style={{ borderColor: b.tone }}
                          onClick={() => handleGrade(item.nodeId!, b.grade)}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => handleSkipKnown(item.nodeId!)}
                    >
                      Уже знаю (пропустить)
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Быстрые переходы */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button type="button" className="card text-left hover:border-[var(--ac)] transition-colors cursor-pointer" onClick={() => nav.go('trainer', { trainerMode: 'redox' })}>
          <div className="text-xs lab-muted">Тренажёр ОВР</div>
          <div className="font-semibold mt-0.5">25 уравнений полуреакциями →</div>
        </button>
        <button type="button" className="card text-left hover:border-[var(--ac)] transition-colors cursor-pointer" onClick={() => nav.go('trainer', { trainerMode: 'mix' })}>
          <div className="text-xs lab-muted">Слепой микс</div>
          <div className="font-semibold mt-0.5">12 контрастных пар-двойников →</div>
        </button>
        <button type="button" className="card text-left hover:border-[var(--ac)] transition-colors cursor-pointer" onClick={() => nav.go('exam', { examMode: 'mock' })}>
          <div className="text-xs lab-muted">Пробный билет</div>
          <div className="font-semibold mt-0.5">2 вопроса + 1 задача без подсказок →</div>
        </button>
      </section>
    </div>
  );
}
