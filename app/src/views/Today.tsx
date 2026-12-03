/** Экран «Сегодня» в режиме «Открытый доступ (весь курс)»:
 *  - Без мусорных аббревиатур («БОД»), без противоречий «+25 XP vs 0/45» и без случайного «Вопроса №1» на Дне 1;
 *  - Показывает реальный счётчик до экзамена, текущий шаг маршрута, привязанный экзаменационный вопрос темы
 *    и быстрый возврат в пошаговый Туннель. */
import { useMemo, useState } from 'react';
import { build46DayRoute, buildCurriculum } from '../core/curriculum';
import type { Grade } from '../core/fsrs6';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { useExamCountdown } from '../state/examCountdown';
import { isBlindAuditDue, progressActions, progressStore } from '../state/progress';
import { markNodeKnown, reviewNode, todayQueue, type QueueItem } from '../state/session';
import { settingsActions, settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import type { NavApi } from '../App';

const GRADE_BTNS: { grade: Grade; label: string; tone?: string }[] = [
  { grade: 1, label: 'Снова', tone: 'var(--bad)' },
  { grade: 2, label: 'Трудно', tone: 'var(--co)' },
  { grade: 3, label: 'Хорошо', tone: 'var(--ct)' },
  { grade: 4, label: 'Легко', tone: 'var(--ac)' },
];

/** Чистое описание фазы без внутренних аббревиатур вроде «БОД». */
function cleanPhaseFocus(phaseId: string, fallback: string): string {
  if (phaseId === 'P1') return 'Темы 1–12 и контрольные точки: разбор сути, лаборатории и задачи без зубрёжки.';
  return fallback.replace(/,?\s*БОД/gi, '');
}

export function TodayView({ nav }: { nav: NavApi }) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const countdown = useExamCountdown(settings.examDate);
  const [showCalendar, setShowCalendar] = useState(false);
  const [reviewingNodeId, setReviewingNodeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const phases = useMemo(() => build46DayRoute(settings.scope), [settings.scope]);
  const curriculum = useMemo(() => buildCurriculum(settings.scope), [settings.scope]);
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

  const primaryItem: QueueItem | undefined = plan.items[0];
  const secondaryItems = plan.items.slice(1);

  // Вопрос билетов, который относится ИМЕННО к текущей теме дня (а не случайный №1 на Дне 1!)
  const topicExamQuestion = useMemo(() => {
    const node = primaryItem?.nodeId ? curriculum.nodes.get(primaryItem.nodeId) : undefined;
    if (node && node.examQuestions.length > 0) {
      const qId = node.examQuestions.find((id) => !progress.closed.includes(id)) ?? node.examQuestions[0];
      return EXAM_QUESTIONS_45.find((q) => q.id === qId) ?? null;
    }
    return null;
  }, [curriculum, primaryItem, progress.closed]);

  const launchItem = (item: QueueItem) => {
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
    if (item.nodeId && (item.kind === 'new_topic' || item.kind === 'warmup' || item.kind === 'straggler' || item.kind === 'skeleton')) {
      nav.startSession(item.nodeId);
      return;
    }
    nav.go('topic');
  };

  const primaryCtaLabel = (item: QueueItem): string => {
    if (item.kind === 'control') return `Начать слепой контроль Д${progress.day} →`;
    if (item.kind === 'mock') return 'Вытянуть пробный билет →';
    if (item.kind === 'taper') return 'Открыть лист формул →';
    if (item.kind === 'bugcard') return 'Открыть тренажёр →';
    return 'Начать занятие →';
  };

  const handleGrade = (nodeId: string, grade: Grade) => {
    const out = reviewNode(settings.scope, nodeId, grade, progress);
    if (out.alreadyRecorded) {
      setFeedback(`Оценка на сегодня уже записана: повтор через +${out.predictedIntervalDays} дн.`);
      setReviewingNodeId(null);
      return;
    }
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: grade >= 3 ? 10 : 5,
      reviewKey: out.reviewKey,
      reviewRecord: out.reviewRecord,
    });
    setFeedback(`Записано: повтор через +${Math.max(1, Math.round(out.predictedIntervalDays))} дн.`);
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
    setFeedback(`Тема отмечена как знакомая — шагнём дальше без лишних повторов.`);
    setReviewingNodeId(null);
  };

  const hasGuidedTunnel = progress.day >= 1 && progress.day <= 4;

  return (
    <div className="space-y-6">
      {/* Верхняя спокойная строка дня + реальный счётчик экзамена */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
            <span style={{ color: 'var(--ac)' }}>
              День {progress.day} из 46 · {plan.phase.title}
            </span>
            <span className="lab-muted" aria-hidden="true">·</span>
            <span className="num" style={{ color: 'var(--ct)' }}>
              {countdown.headline} ({countdown.dateShortRu})
            </span>
          </div>
          <div className="text-xs lab-muted">{cleanPhaseFocus(plan.phase.id, plan.phase.focus)}</div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="btn btn-sm"
            disabled={progress.day <= 1}
            onClick={() => progressActions.setDay(progress.day - 1)}
            aria-label="Предыдущий день"
          >
            ←
          </button>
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

      {/* 1. ГЛАВНЫЙ ФОКУС ДНЯ */}
      {primaryItem && (
        <section className="card-hero space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold" style={{ color: primaryItem.urgent ? 'var(--co)' : 'var(--mu)' }}>
              {primaryItem.reason}
            </div>
            <h1 className="lab-h1">{primaryItem.title}</h1>
            <p className="m-0 text-sm sm:text-base lab-muted max-w-2xl">
              {primaryItem.subtitle}
            </p>
          </div>

          {primaryItem.nodeId && (primaryItem.kind === 'new_topic' || primaryItem.kind === 'warmup' || primaryItem.kind === 'straggler') && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs lab-muted">
              <span>1. Разминка FSRS</span>
              <span aria-hidden="true">·</span>
              <span>2. POE и лаборатория</span>
              <span aria-hidden="true">·</span>
              <span>3. Формулы и Cloze</span>
              <span aria-hidden="true">·</span>
              <span>4. Задачи и аудитор</span>
              <span aria-hidden="true">·</span>
              <span>5. Итог</span>
            </div>
          )}

          {plan.fatigueGuard && (
            <div className="card-tint-co text-sm">
              Сегодня выбран щадящий ритм — достаточно короткого закрепления без перегрузки.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasGuidedTunnel ? (
              <button
                type="button"
                className="btn btn-mint btn-lg"
                onClick={() => settingsActions.setTunnelMode(true)}
              >
                Пройти День {progress.day} в Туннеле →
              </button>
            ) : (
              <button
                type="button"
                className={`btn btn-lg ${primaryItem.kind === 'control' || primaryItem.kind === 'mock' ? 'btn-mint' : 'btn-primary'}`}
                onClick={() => launchItem(primaryItem)}
              >
                {primaryCtaLabel(primaryItem)}
              </button>
            )}

            {primaryItem.nodeId && (primaryItem.kind === 'new_topic' || primaryItem.kind === 'warmup' || primaryItem.kind === 'straggler') && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => nav.go('topic', { topicId: primaryItem.nodeId })}
              >
                Открыть материалы и лабораторию
              </button>
            )}
          </div>
        </section>
      )}

      {isBlindAuditDue(progress) && (
        <section className="card-tint-ac flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="space-y-0.5">
            <div className="font-semibold" style={{ color: 'var(--ac)' }}>
              Готов слепой аудит памяти (накоплено ≥ 120 XP)
            </div>
            <div className="text-xs lab-muted">
              3 задачи из изученных тем без ярлыка, подсказок и справочника — проверяем перенос в долгую память.
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary shrink-0"
            onClick={() => nav.go('exam', { examMode: 'audit' })}
          >
            Пройти аудит →
          </button>
        </section>
      )}

      {/* 2. Спокойная сводка прогресса без искусственных XP-шкал */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              Закрыто вопросов: <strong className="num" style={{ color: 'var(--ct)' }}>{closedCount}/{totalQ}</strong>
            </span>
            <span className="lab-muted" aria-hidden="true">·</span>
            <span>
              Решено задач: <strong className="num">{progress.done.length}</strong>
            </span>
            <span className="lab-muted" aria-hidden="true">·</span>
            <button
              type="button"
              className="btn-ghost p-0 text-sm cursor-pointer underline-offset-4 hover:underline"
              style={{ color: openTraps > 0 ? 'var(--co)' : 'var(--mu)' }}
              onClick={() => nav.go('archive')}
            >
              Ловушек в архиве: <strong className="num">{openTraps}</strong>
            </button>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setShowCalendar((v) => !v)}
          >
            {showCalendar ? 'Скрыть карту 46 дней' : 'Карта 46 дней (6 фаз)'}
          </button>
        </div>

        {topicExamQuestion && (
          <div className="text-xs lab-muted">
            Экзаменационный вопрос этой темы:{' '}
            <strong style={{ color: 'var(--tx)' }}>
              №{topicExamQuestion.id}. {topicExamQuestion.title}
            </strong>
          </div>
        )}

        {showCalendar && (
          <div className="pt-2 border-t border-[var(--bd)] grid grid-cols-2 sm:grid-cols-3 gap-2">
            {phases.map((ph) => {
              const active = progress.day >= ph.fromDay && progress.day <= ph.toDay;
              const passed = progress.day > ph.toDay;
              return (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => progressActions.setDay(ph.fromDay)}
                  className="text-left p-2.5 rounded-xl border transition-colors cursor-pointer"
                  style={{
                    background: active ? 'var(--ac-soft)' : 'var(--fld)',
                    borderColor: active ? 'var(--ac)' : passed ? 'var(--ct)' : 'transparent',
                  }}
                >
                  <div className="text-xs font-semibold num" style={{ color: active ? 'var(--ac)' : passed ? 'var(--ct)' : 'var(--mu)' }}>
                    Дни {ph.fromDay}–{ph.toDay}
                  </div>
                  <div className="text-sm font-semibold">{ph.title}</div>
                  <div className="text-xs lab-muted leading-snug">{cleanPhaseFocus(ph.id, ph.focus)}</div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {feedback && (
        <div className="card-tint-ct flex items-center justify-between gap-3 text-sm">
          <span>{feedback}</span>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFeedback(null)}>
            ✕
          </button>
        </div>
      )}

      {/* 3. Дополнительные шаги дня (если есть повторы) */}
      {secondaryItems.length > 0 && (
        <section className="space-y-3">
          <h2 className="lab-h2">Также в плане на сегодня</h2>
          <div className="space-y-2.5">
            {secondaryItems.map((item) => {
              const isReviewOpen = reviewingNodeId === item.nodeId && Boolean(item.nodeId);
              const existingDayReview = item.nodeId ? progress.reviewedByDay[`${progress.day}:${item.nodeId}`] : undefined;
              return (
                <article
                  key={item.id}
                  className="card space-y-3"
                  style={item.urgent ? { borderColor: 'color-mix(in srgb, var(--co) 48%, transparent)' } : undefined}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="text-xs lab-muted">{item.reason}</div>
                      <h3 className="lab-h3">{item.title}</h3>
                      <p className="m-0 text-sm lab-muted">{item.subtitle}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.nodeId && (item.kind === 'warmup' || item.kind === 'new_topic' || item.kind === 'straggler') && !existingDayReview && (
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => setReviewingNodeId(isReviewOpen ? null : item.nodeId!)}
                        >
                          Оценить память
                        </button>
                      )}
                      {existingDayReview && (
                        <span className="text-xs font-semibold num" style={{ color: 'var(--ct)' }}>
                          Повтор через +{existingDayReview.intervalDays} дн.
                        </span>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => launchItem(item)}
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
                        Уже знаю
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
