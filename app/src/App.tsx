/** Шелл платформы «Химия без зубрёжки · ПИМУ (46 дней)» — Obsidian Lab.
 *  2-col desktop sidebar + mobile compact topbar / 5-tab bottom bar,
 *  FocusOverlayProvider, hash-навигация и горячие клавиши 1–6. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { safeReplaceHash } from './lib/storage';
import { progressStore } from './state/progress';
import { applyTheme, settingsStore } from './state/settings';
import { useStore } from './state/store';
import { FocusOverlayProvider } from './ui/FocusOverlay';
import { ThemeToggle } from './ui/ThemeToggle';
import { ArchiveView } from './views/Archive';
import { ExamView, type ExamMode } from './views/Exam';
import { Onboarding } from './views/Onboarding';
import { ReferenceView } from './views/Reference';
import { TodayView } from './views/Today';
import { TopicView } from './views/Topic';
import { TrainerView, type TrainerMode } from './views/Trainer';

export type TabId = 'today' | 'topic' | 'trainer' | 'exam' | 'reference' | 'archive';

export interface NavOpts {
  topicId?: string;
  trainerMode?: TrainerMode;
  examMode?: ExamMode;
  controlDay?: number;
}

export interface NavApi {
  go: (tab: TabId, opts?: NavOpts) => void;
}

const NAV_ITEMS: { id: TabId; label: string; short: string; keyHint: string }[] = [
  { id: 'today', label: 'Сегодня', short: 'Сегодня', keyHint: '1' },
  { id: 'topic', label: 'Темы и лабы', short: 'Темы', keyHint: '2' },
  { id: 'trainer', label: 'Тренажёр', short: 'Тренажёр', keyHint: '3' },
  { id: 'exam', label: 'Экзамен', short: 'Экзамен', keyHint: '4' },
  { id: 'reference', label: 'Справочник', short: 'Справка', keyHint: '5' },
  { id: 'archive', label: 'Архив и настройки', short: 'Архив', keyHint: '6' },
];

function parseInitialTab(): { tab: TabId; topicId?: string } {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '');
    if (!raw) return { tab: 'today' };
    const [head, param] = raw.split('/');
    const valid: TabId[] = ['today', 'topic', 'trainer', 'exam', 'reference', 'archive'];
    if (valid.includes(head as TabId)) {
      return { tab: head as TabId, topicId: param };
    }
  } catch {
    /* ignore */
  }
  return { tab: 'today' };
}

export default function App() {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);

  const initial = useMemo(() => parseInitialTab(), []);
  const [tab, setTab] = useState<TabId>(initial.tab);
  const [activeTopicId, setActiveTopicId] = useState<string>(initial.topicId ?? 'T1');
  const [trainerMode, setTrainerMode] = useState<TrainerMode>('redox');
  const [examMode, setExamMode] = useState<ExamMode>('mock');
  const [controlDay, setControlDay] = useState<number>(7);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  const go = useCallback((nextTab: TabId, opts?: NavOpts) => {
    setTab(nextTab);
    if (opts?.topicId) setActiveTopicId(opts.topicId);
    if (opts?.trainerMode) setTrainerMode(opts.trainerMode);
    if (opts?.examMode) setExamMode(opts.examMode);
    if (opts?.controlDay) setControlDay(opts.controlDay);
    const hash = nextTab === 'topic' && (opts?.topicId ?? activeTopicId)
      ? `#topic/${opts?.topicId ?? activeTopicId}`
      : `#${nextTab}`;
    safeReplaceHash(hash);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTopicId]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseInitialTab();
      setTab(parsed.tab);
      if (parsed.topicId) setActiveTopicId(parsed.topicId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const nav: NavApi = useMemo(() => ({ go }), [go]);

  // Горячие клавиши 1–6 (не перехватываем при вводе в input/textarea/select)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
  }, [go]);

  if (!settings.onboarded) {
    return (
      <FocusOverlayProvider>
        <Onboarding />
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
            <div className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: 'var(--ac)' }}>
              ПИМУ · 46 дней
            </div>
            <div className="text-base font-bold tracking-tight">Химия без зубрёжки</div>
            <div className="text-xs lab-muted num">
              День {progress.day}/46 · Вопросы {closedQ}/{totalQ}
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
            <div className="flex items-center justify-between text-xs lab-muted">
              <span>{settings.scope === 'extended45' ? '45 вопросов' : '32 вопроса'}</span>
              <span>{settings.preset.toUpperCase()}</span>
            </div>
            <ThemeToggle compact />
          </div>
        </aside>

        {/* Main Column */}
        <div className="min-w-0 flex flex-col">
          {/* Mobile Compact Topbar */}
          <header className="mobile-topbar no-print">
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">Химия · День {progress.day}/46</div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                data-active={tab === 'archive'}
                onClick={() => go('archive')}
              >
                Архив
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
                  safeReplaceHash(`#topic/${tid}`);
                }}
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
