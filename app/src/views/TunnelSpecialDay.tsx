/** Туннельная оболочка для специальных дней маршрута (без ложного падения в T1):
 *  - Слепые контроли Д7, Д14, Д21, Д28 (ExamView mode="control");
 *  - 3-минутные скелеты Д39–42 (ExamView mode="checklist" + переход к целевой теме);
 *  - 6 Mock Exams Д43–45 (ExamView mode="mock");
 *  - НГ-буфер / «Найди баг» (TrainerView mode="bug");
 *  - День 46 Тейпер (спокойная карта формул и ловушек, ReferenceView). */
import { useEffect, useState } from 'react';
import { progressActions } from '../state/progress';
import {
  tunnelHistoryActions,
  tunnelHistoryStore,
  type TunnelDayRoute,
} from '../state/tunnelHistory';
import { DayPickerButton } from '../ui/DayPickerButton';
import { ToolsDrawer } from '../ui/ToolsDrawer';
import { ExamView, type ExamMode } from './Exam';
import { ReferenceView } from './Reference';
import { TrainerView, type TrainerMode } from './Trainer';

type SpecialRoute = Extract<
  TunnelDayRoute,
  { kind: 'control' | 'mock' | 'skeleton' | 'bugcard' | 'taper' }
>;

export function TunnelSpecialDayView({
  route,
  onSelectDay,
  onNextDay,
  onPrevDay,
  onOpenTopic,
  onOpenPrint,
}: {
  route: SpecialRoute;
  onSelectDay: (targetDay: number) => void;
  onNextDay: () => void;
  onPrevDay: () => void;
  onOpenTopic?: (topicId: string) => void;
  onOpenPrint?: () => void;
}) {
  const saved = tunnelHistoryStore.get().sessions[route.day];
  const [completed, setCompleted] = useState(Boolean(saved?.completed));
  const [toolsOpen, setToolsOpen] = useState(false);

  const initialExamMode: ExamMode =
    route.kind === 'control' ? 'control' : route.kind === 'mock' ? 'mock' : 'checklist';
  const [examMode, setExamMode] = useState<ExamMode>(initialExamMode);
  const [trainerMode, setTrainerMode] = useState<TrainerMode>('bugs');

  // Фиксируем, что день открыт (для корректного статуса в DayPickerButton и возврата в просмотр)
  useEffect(() => {
    tunnelHistoryActions.patchSessionDay(route.day, {
      stepIdx: 0,
      maxReachedIdx: Math.max(saved?.maxReachedIdx ?? 0, 1),
      completed,
    });
  }, [route.day, completed]);

  const badgeLabel =
    route.kind === 'control'
      ? `Слепой контроль Д${route.controlDay}`
      : route.kind === 'mock'
        ? 'Пробный билет'
        : route.kind === 'skeleton'
          ? '3-мин скелеты'
          : route.kind === 'taper'
            ? 'Тейпер · формулы'
            : 'Разминка «Найди баг»';

  const handleComplete = () => {
    setCompleted(true);
    tunnelHistoryActions.patchSessionDay(route.day, {
      stepIdx: 0,
      maxReachedIdx: 1,
      completed: true,
    });
    progressActions.markDone(`day${route.day}-special-complete`, 15);
  };

  const handleReset = () => {
    tunnelHistoryActions.resetSessionDay(route.day);
    setCompleted(false);
    tunnelHistoryActions.patchSessionDay(route.day, {
      stepIdx: 0,
      maxReachedIdx: 1,
      completed: false,
    });
  };

  return (
    <div className="lesson-shell" data-special-day-kind={route.kind} data-day={route.day}>
      <header className="lesson-topbar no-print">
        <div className="lesson-topbar-inner">
          <button
            type="button"
            className="btn btn-sm btn-ghost shrink-0"
            onClick={onPrevDay}
          >
            ← День {Math.max(1, route.day - 1)}
          </button>

          <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <DayPickerButton
              currentDay={route.day}
              label={`День ${route.day} / 46 · ${badgeLabel}`}
              onSelectDay={onSelectDay}
            />
            <div className="lesson-segments w-full" aria-label={`Прогресс Дня ${route.day}`}>
              <div
                className="lesson-seg"
                data-state={completed ? 'done' : 'current'}
                title={badgeLabel}
              />
            </div>
          </div>

          <button type="button" className="btn btn-sm shrink-0" onClick={() => setToolsOpen(true)}>
            Инструменты
          </button>
        </div>
      </header>

      <main className="lesson-stage space-y-6">
        {completed && (
          <div className="card-subtle flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="lab-muted">
              <strong style={{ color: 'var(--ct)' }}>День {route.day} пройден</strong> · можешь вернуться к материалам дня или переходить дальше
            </span>
            <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={handleReset}>
              Сбросить отметку
            </button>
          </div>
        )}

        <section className="card-tint-ac space-y-1.5">
          <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
            День {route.day} · {route.phaseTitle}
          </div>
          <div className="text-lg font-bold">{route.title}</div>
          <p className="m-0 text-sm lab-muted">{route.subtitle}</p>
          {route.kind === 'skeleton' && route.topicId && onOpenTopic && (
            <div className="pt-2">
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onOpenTopic(route.topicId!)}
              >
                Освежить тему дня ({route.topicId}) →
              </button>
            </div>
          )}
        </section>

        {(route.kind === 'control' || route.kind === 'mock' || route.kind === 'skeleton') && (
          <ExamView
            mode={examMode}
            onModeChange={setExamMode}
            initialControlDay={route.kind === 'control' ? route.controlDay : 7}
          />
        )}

        {route.kind === 'bugcard' && (
          <TrainerView mode={trainerMode} onModeChange={setTrainerMode} />
        )}

        {route.kind === 'taper' && (
          <ReferenceView
            nav={{
              go: (target) => {
                if (target === 'print') onOpenPrint?.();
              },
              startSession: (tid) => onOpenTopic?.(tid),
            }}
          />
        )}

        <footer className="card flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="btn btn-ghost" onClick={onPrevDay}>
            ← День {Math.max(1, route.day - 1)}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!completed ? (
              <button type="button" className="btn btn-mint" onClick={handleComplete}>
                Завершить День {route.day} ✓
              </button>
            ) : (
              <span className="text-xs font-semibold px-2" style={{ color: 'var(--ct)' }}>
                День {route.day} зачтён ✓
              </span>
            )}
            {route.day < 46 && (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  if (!completed) handleComplete();
                  onNextDay();
                }}
              >
                Перейти к Дню {route.day + 1} →
              </button>
            )}
          </div>
        </footer>
      </main>

      <ToolsDrawer open={toolsOpen} onClose={() => setToolsOpen(false)} />
    </div>
  );
}
