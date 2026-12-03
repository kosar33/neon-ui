/** Контекстный экран входа в Туннель для Дней 5..46:
 *  - OpenAI / Claude Duet хореография на тёмном #0b0b0f;
 *  - Анти-двойное приветствие (< 4 часов или бесшовный переход дня) — короткий мостик;
 *  - Точная маршрутизация через resolveTunnelDayRoute (темы, контроли Д7/14/21/28, скелеты, билеты, тейпер). */
import { useEffect, useMemo, useState } from 'react';
import { useExamCountdown } from '../state/examCountdown';
import { progressActions, progressStore } from '../state/progress';
import { buildContextualBrief } from '../state/session';
import {
  getDayBridgeCopy,
  readLastGreetedAtMs,
  recordGreetingShown,
  shouldShowFullGreeting,
} from '../state/sessionGreeting';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { resolveTunnelDayRoute, type TunnelDayRoute } from '../state/tunnelHistory';
import { DayPickerButton } from '../ui/DayPickerButton';
import { DuetEntryStage } from '../ui/DuetEntryStage';
import { ToolsDrawer } from '../ui/ToolsDrawer';

export function TunnelEntryView({
  onStartRoute,
  onPrevDay,
  seamlessTransition = false,
  onSelectDay,
}: {
  onStartRoute: (route: TunnelDayRoute) => void;
  onPrevDay?: () => void;
  seamlessTransition?: boolean;
  onSelectDay?: (targetDay: number) => void;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const [toolsOpen, setToolsOpen] = useState(false);

  const countdown = useExamCountdown(settings.examDate);

  const brief = useMemo(
    () => buildContextualBrief(progress, settings.scope, new Date().getHours(), settings.examDate),
    [progress, settings.scope, settings.examDate, countdown.daysLeft],
  );

  const route = useMemo(
    () => resolveTunnelDayRoute(progress.day, settings.scope, settings.budgetXP, progress),
    [settings.scope, progress.day, settings.budgetXP, progress],
  );

  const showFullGreeting = useMemo(
    () => shouldShowFullGreeting(readLastGreetedAtMs(), Date.now(), seamlessTransition),
    [progress.day, seamlessTransition],
  );
  const bridgeCopy = useMemo(
    () => getDayBridgeCopy(progress.day, route.title),
    [progress.day, route.title],
  );

  useEffect(() => {
    if (!showFullGreeting) return;
    const t = window.setTimeout(() => recordGreetingShown(), 1200);
    return () => window.clearTimeout(t);
  }, [showFullGreeting, progress.day]);

  const entryHeadline = showFullGreeting ? brief.headline : bridgeCopy.lead;
  const entryFocus = showFullGreeting
    ? `${brief.detail} В фокусе: ${route.title}.`
    : `${bridgeCopy.focus} ${route.subtitle}`;

  const ctaLabel =
    route.kind === 'control'
      ? `Открыть слепой контроль Д${route.controlDay} →`
      : route.kind === 'mock'
        ? `Открыть пробный билет (День ${progress.day}) →`
        : route.kind === 'skeleton'
          ? `Перейти к скелетам ответов →`
          : route.kind === 'taper'
            ? `Открыть карту формул Дня 46 →`
            : `Начать День ${progress.day} →`;

  const dayMeta =
    route.kind === 'script'
      ? `День ${progress.day}`
      : `День ${progress.day} · ${route.phaseTitle}`;

  return (
    <DuetEntryStage
      headline={entryHeadline}
      dayMeta={dayMeta}
      focusText={entryFocus}
      ctaLabel={ctaLabel}
      isBridge={!showFullGreeting}
      onStart={() => {
        recordGreetingShown();
        onStartRoute(route);
      }}
      header={
        <header className="flex items-center justify-between px-5 py-4 max-w-4xl w-full mx-auto">
          <div className="flex items-center gap-3">
            {progress.day > 1 && (
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                style={{ color: 'rgba(240, 239, 233, 0.78)' }}
                onClick={() => (onPrevDay ? onPrevDay() : progressActions.setDay(progress.day - 1))}
              >
                ← День {progress.day - 1}
              </button>
            )}
            <div
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wide num"
              style={{ color: 'rgba(240, 239, 233, 0.72)' }}
            >
              <DayPickerButton
                currentDay={progress.day}
                onSelectDay={(d) => (onSelectDay ? onSelectDay(d) : progressActions.setDay(d))}
                heroVariant
              />
              <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
              <span style={{ color: '#2de0c3' }}>{countdown.compactBadge}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm"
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
