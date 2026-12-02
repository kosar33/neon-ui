/** Шелл платформы «Химия без зубрёжки · ПИМУ (46 дней)».
 *  - Два режима: спокойный рабочий шелл (2-col desktop + mobile bottom bar) и
 *    сфокусированная пошаговая учебная сессия (StudySessionView, 0 лишней навигации);
 *  - Тёмная обсидиановая палитра #0b0b0f по умолчанию + переключатель в тёплую светлую тему #dfdbd0;
 *  - Синхронизация hash-маршрутов и горячие клавиши 1–6. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { safeReplaceHash } from './lib/storage';
import { useExamCountdown } from './state/examCountdown';
import { progressActions, progressStore } from './state/progress';
import { applyTheme, settingsActions, settingsStore } from './state/settings';
import { useStore } from './state/store';
import { FocusOverlayProvider } from './ui/FocusOverlay';
import { ThemeToggle } from './ui/ThemeToggle';
import { ArchiveView } from './views/Archive';
import { Day1TunnelScript } from './views/Day1TunnelScript';
import { Day2TunnelScript } from './views/Day2TunnelScript';
import { Day34TunnelScript } from './views/Day34TunnelScript';
import { ExamView, type ExamMode } from './views/Exam';
import { PrintTicketsView } from './views/PrintTickets';
import { Onboarding } from './views/Onboarding';
import { ReferenceView } from './views/Reference';
import { StudySessionView } from './views/StudySession';
import { TodayView } from './views/Today';
import { TopicView } from './views/Topic';
import { TrainerView, type TrainerMode } from './views/Trainer';
import { TunnelEntryView } from './views/TunnelEntry';

export type TabId = 'today' | 'topic' | 'trainer' | 'exam' | 'reference' | 'archive' | 'print';

export interface NavOpts {
  topicId?: string | null;
  trainerMode?: TrainerMode;
  examMode?: ExamMode;
  controlDay?: number;
}

export interface NavApi {
  go: (tab: TabId, opts?: NavOpts) => void;
  startSession: (topicId: string) => void;
}

const NAV_ITEMS: { id: TabId; label: string; short: string; keyHint: string }[] = [
  { id: 'today', label: 'Сегодня', short: 'Сегодня', keyHint: '1' },
  { id: 'topic', label: 'Курс и лабы', short: 'Курс', keyHint: '2' },
  { id: 'trainer', label: 'Тренажёр', short: 'Тренажёр', keyHint: '3' },
  { id: 'exam', label: 'Экзамен', short: 'Экзамен', keyHint: '4' },
  { id: 'reference', label: 'Справочник', short: 'Справка', keyHint: '5' },
  { id: 'archive', label: 'Архив и настройки', short: 'Архив', keyHint: '6' },
];

function parseHash(): { tab: TabId; topicId?: string; sessionTopicId?: string } {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '');
    if (!raw) return { tab: 'today' };
    if (raw === 'print') return { tab: 'print' as TabId };
    const [head, param] = raw.split('/');
    if (head === 'session' && param) {
      return { tab: 'today', sessionTopicId: param };
    }
    const valid: TabId[] = ['today', 'topic', 'trainer', 'exam', 'reference', 'archive'];
    if (valid.includes(head as TabId)) {
      return { tab: head as TabId, topicId: param || undefined };
    }
  } catch {
    /* ignore */
  }
  return { tab: 'today' };
}

export default function App() {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const countdown = useExamCountdown(settings.examDate);

  const initial = useMemo(() => parseHash(), []);
  const [tab, setTab] = useState<TabId>(initial.tab);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(initial.topicId ?? null);
  const [sessionTopicId, setSessionTopicId] = useState<string | null>(initial.sessionTopicId ?? null);
  const [trainerMode, setTrainerMode] = useState<TrainerMode>('redox');
  const [examMode, setExamMode] = useState<ExamMode>('mock');
  const [controlDay, setControlDay] = useState<number>(7);
  const [seamlessTransition, setSeamlessTransition] = useState(false);
  const [requestedStep, setRequestedStep] = useState<{ day: number; screenIdx: number; nonce: number } | null>(null);
  const [returnContext, setReturnContext] = useState<{ day: number; screenIdx: number; label: string } | null>(null);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  const go = useCallback((nextTab: TabId, opts?: NavOpts) => {
    setSessionTopicId(null);
    setTab(nextTab);
    if (opts && 'topicId' in opts) {
      setActiveTopicId(opts.topicId ?? null);
    } else if (nextTab === 'topic') {
      // Клик по «Курс и лабы» открывает карту курса, если не передана конкретная тема
      setActiveTopicId(null);
    }
    if (opts?.trainerMode) setTrainerMode(opts.trainerMode);
    if (opts?.examMode) setExamMode(opts.examMode);
    if (opts?.controlDay) setControlDay(opts.controlDay);

    const hash =
      nextTab === 'topic' && opts?.topicId
        ? `#topic/${opts.topicId}`
        : `#${nextTab}`;
    safeReplaceHash(hash);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const startSession = useCallback((topicId: string) => {
    setSessionTopicId(topicId);
    safeReplaceHash(`#session/${topicId}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      if (parsed.sessionTopicId) {
        setSessionTopicId(parsed.sessionTopicId);
        return;
      }
      setSessionTopicId(null);
      setTab(parsed.tab);
      setActiveTopicId(parsed.topicId ?? null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const nav: NavApi = useMemo(() => ({ go, startSession }), [go, startSession]);

  // Горячие клавиши 1–6 (активны только в режиме Открытого доступа)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (sessionTopicId || settings.tunnelMode) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < NAV_ITEMS.length) {
        go(NAV_ITEMS[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [go, sessionTopicId, settings.tunnelMode]);

  if (!settings.onboarded) {
    return (
      <FocusOverlayProvider>
        <Onboarding />
      </FocusOverlayProvider>
    );
  }

  // Сфокусированный режим пошагового урока (0 лишней навигации)
  if (sessionTopicId) {
    return (
      <FocusOverlayProvider>
        <StudySessionView
          topicId={sessionTopicId}
          onExit={() => {
            setSessionTopicId(null);
            safeReplaceHash(settings.tunnelMode ? '#today' : `#${tab}`);
          }}
          onNextDay={() => {
            setSeamlessTransition(true);
            progressActions.setDay(Math.min(46, progress.day + 1));
            setSessionTopicId(null);
            safeReplaceHash('#today');
          }}
        />
      </FocusOverlayProvider>
    );
  }

  // Печатная версия открывается всегда (в т.ч. в туннельном режиме), без навигации.
  if (tab === 'print') {
    return <PrintTicketsView />;
  }

  // По умолчанию: Интеллектуальный «Туннель возможностей» (спрятан 6-вкладочный комбайн)
  if (settings.tunnelMode) {
    const goDay = (targetDay: number) => {
      setSeamlessTransition(true);
      setRequestedStep(null);
      setReturnContext(null);
      progressActions.setDay(Math.max(1, Math.min(46, targetDay)));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    const jumpToDayStep = (
      targetDay: number,
      targetScreenIdx: number,
      from?: { day: number; screenIdx: number; label: string },
    ) => {
      setSeamlessTransition(true);
      setRequestedStep({ day: targetDay, screenIdx: targetScreenIdx, nonce: Date.now() });
      setReturnContext(from ?? null);
      progressActions.setDay(Math.max(1, Math.min(46, targetDay)));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    const handleReturnBack = () => {
      if (!returnContext) return;
      const dest = returnContext;
      setSeamlessTransition(true);
      setRequestedStep({ day: dest.day, screenIdx: dest.screenIdx, nonce: Date.now() });
      setReturnContext(null);
      progressActions.setDay(dest.day);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    const stepForCurrentDay =
      requestedStep && requestedStep.day === progress.day ? requestedStep.screenIdx : undefined;
    const stepNonce =
      requestedStep && requestedStep.day === progress.day ? requestedStep.nonce : 0;

    return (
      <FocusOverlayProvider>
        {progress.day === 1 ? (
          <Day1TunnelScript
            key={`d1-${stepNonce}`}
            seamlessTransition={seamlessTransition}
            initialScreenIdx={stepForCurrentDay}
            onSelectDay={goDay}
            onOpenDay2={() => goDay(2)}
            returnContext={returnContext}
            onReturnBack={handleReturnBack}
          />
        ) : progress.day === 2 ? (
          <Day2TunnelScript
            key={`d2-${stepNonce}`}
            seamlessTransition={seamlessTransition}
            initialScreenIdx={stepForCurrentDay}
            onSelectDay={goDay}
            onJumpToDayStep={jumpToDayStep}
            onPrevDay={() => goDay(1)}
            onOpenDay3={() => goDay(3)}
            returnContext={returnContext}
            onReturnBack={handleReturnBack}
          />
        ) : progress.day === 3 || progress.day === 4 ? (
          <Day34TunnelScript
            key={`d${progress.day}-${stepNonce}`}
            day={progress.day}
            seamlessTransition={seamlessTransition}
            initialScreenIdx={stepForCurrentDay}
            onSelectDay={goDay}
            onJumpToDayStep={jumpToDayStep}
            onPrevDay={() => goDay(progress.day - 1)}
            onNextDay={() => goDay(progress.day + 1)}
            returnContext={returnContext}
            onReturnBack={handleReturnBack}
          />
        ) : (
          <TunnelEntryView
            seamlessTransition={seamlessTransition}
            onSelectDay={goDay}
            onPrevDay={() => goDay(progress.day - 1)}
            onStartTopic={startSession}
          />
        )}
      </FocusOverlayProvider>
    );
  }

  const totalQ = settings.scope === 'extended45' ? 45 : 32;
  const closedQ = progress.closed.filter((id) => id <= totalQ).length;

  return (
    <FocusOverlayProvider>
      <div className="app-shell">
        {/* Desktop Sidebar */}
        <aside className="app-sidebar no-print" aria-label="Основная навигация">
          <div className="px-2 pb-4 border-b border-[var(--bd)] space-y-1">
            <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              ПИМУ · 46 дней
            </div>
            <div className="text-base font-bold tracking-tight">Химия без зубрёжки</div>
            <div className="text-xs lab-muted num">
              День {progress.day} из 46 · Вопросы {closedQ}/{totalQ}
            </div>
            <div className="text-xs font-semibold num" style={{ color: 'var(--ct)' }}>
              {countdown.compactBadge}
            </div>
          </div>

          <nav className="flex-1 py-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const locked = item.id === 'reference' && settings.blindLockActive;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="nav-item"
                  data-active={tab === item.id}
                  onClick={() => go(item.id)}
                >
                  <span className="truncate">
                    {item.label}
                    {locked ? ' (закр.)' : ''}
                  </span>
                  <span className="text-[11px] lab-mono lab-muted">{item.keyHint}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[var(--bd)] space-y-2.5 px-1">
            <button
              type="button"
              className="btn btn-sm btn-mint w-full justify-center"
              onClick={() => {
                settingsActions.setTunnelMode(true);
                setSessionTopicId(null);
                safeReplaceHash('#today');
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              }}
            >
              ← В туннель (День {progress.day})
            </button>
            <div className="flex items-center justify-between text-xs lab-muted">
              <span>{settings.scope === 'extended45' ? '45 вопросов' : '32 вопроса'}</span>
              <span>{settings.preset === 'pimu' ? 'ПИМУ' : 'ИЮПАК'}</span>
            </div>
            <ThemeToggle />
          </div>
        </aside>

        {/* Main Column */}
        <div className="min-w-0 flex flex-col">
          {/* Mobile Compact Topbar */}
          <header className="mobile-topbar no-print">
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">День {progress.day}/46</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                className="btn btn-sm btn-mint whitespace-nowrap shrink-0"
                onClick={() => {
                  settingsActions.setTunnelMode(true);
                  setSessionTopicId(null);
                  safeReplaceHash('#today');
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
              >
                ← Туннель
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost whitespace-nowrap shrink-0"
                data-active={tab === 'archive'}
                onClick={() => go('archive')}
              >
                Настройки
              </button>
              <ThemeToggle compact />
            </div>
          </header>

          <main className="app-main">
            {tab === 'today' && <TodayView nav={nav} />}
            {tab === 'topic' && (
              <TopicView
                activeTopicId={activeTopicId}
                onSelectTopic={(tid) => {
                  setActiveTopicId(tid);
                  safeReplaceHash(tid ? `#topic/${tid}` : '#topic');
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                nav={nav}
              />
            )}
            {tab === 'trainer' && <TrainerView mode={trainerMode} onModeChange={setTrainerMode} />}
            {tab === 'exam' && (
              <ExamView mode={examMode} onModeChange={setExamMode} initialControlDay={controlDay} />
            )}
            {tab === 'reference' && <ReferenceView nav={nav} />}
            {tab === 'archive' && <ArchiveView nav={nav} />}
          </main>

          {/* Mobile 5-Tab Bottom Bar */}
          <nav className="mobile-tabs no-print" aria-label="Мобильная навигация">
            {NAV_ITEMS.slice(0, 5).map((item) => {
              const locked = item.id === 'reference' && settings.blindLockActive;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="mobile-tab"
                  data-active={tab === item.id}
                  onClick={() => go(item.id)}
                >
                  <span>{item.short}{locked ? ' ·' : ''}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </FocusOverlayProvider>
  );
}
