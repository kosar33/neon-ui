/** Экран «Архив и настройки»:
 *  - Личный журнал пойманных ловушек с обратимым Undo (R2 SDT ↔ Undo, Купер §4.1);
 *  - Карта стабильности FSRS-6 + отстающие темы (Stragglers);
 *  - Настройки платформы, кнопка установки PWA офлайн, переход к печатному пакету (#print);
 *  - Единый атомарный JSON-бэкап v3 (progress + tunnelHistory + settings) с загрузкой файла и обратимым Undo. */
import { useMemo, useRef, useState } from 'react';
import { buildCurriculum, nodesForScope } from '../core/curriculum';
import { predictInterval } from '../core/fsrs6';
import {
  captureFullSnapshot,
  exportFullBackupJSON,
  importFullBackupJSON,
  resetAllAppState,
  restoreFullSnapshot,
} from '../state/backup';
import { getDefaultExamDate, useExamCountdown } from '../state/examCountdown';
import { progressActions, progressStore } from '../state/progress';
import { findStragglers } from '../state/session';
import { settingsActions, settingsStore, type BudgetXP } from '../state/settings';
import { useStore } from '../state/store';
import { PWAInstallButton } from '../ui/PWAControls';
import { ThemeToggle } from '../ui/ThemeToggle';
import type { NavApi } from '../App';

interface UndoState {
  message: string;
  undo: () => void;
}

export function ArchiveView({ nav }: { nav: NavApi }) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const countdown = useExamCountdown(settings.examDate);
  const [trapFilter, setTrapFilter] = useState<'open' | 'all'>('open');
  const [importText, setImportText] = useState('');
  const [ioMsg, setIoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [undoBar, setUndoBar] = useState<UndoState | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const topics = useMemo(() => {
    const curr = buildCurriculum(settings.scope);
    return nodesForScope(curr, settings.scope).filter((n) => n.kind === 'topic');
  }, [settings.scope]);

  const stragglers = useMemo(
    () => findStragglers(settings.scope, progress),
    [settings.scope, progress],
  );

  const visibleTraps = useMemo(
    () => (trapFilter === 'open' ? progress.traps.filter((t) => !t.resolved) : progress.traps),
    [progress.traps, trapFilter],
  );

  const handleResolveTrap = (trapId: string) => {
    progressActions.resolveTrap(trapId);
    setUndoBar({
      message: 'Ловушка отмечена как разобранная.',
      undo: () => {
        progressActions.unresolveTrap(trapId);
        setUndoBar(null);
      },
    });
  };

  const handleResetWithUndo = () => {
    const prevSnapshot = captureFullSnapshot();
    resetAllAppState();
    setUndoBar({
      message: 'Прогресс и история шагов сброшены к Дню 1.',
      undo: () => {
        restoreFullSnapshot(prevSnapshot);
        setUndoBar(null);
      },
    });
  };

  const handleDownloadJson = () => {
    const json = exportFullBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `himiya-pimu-full-day${progress.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setIoMsg({
      ok: true,
      text: 'Полный бэкап v3 (прогресс FSRS-6/FIRe + шаги Туннеля + настройки) сохранён в JSON-файл.',
    });
  };

  const applyImportRaw = (raw: string) => {
    if (!raw.trim()) return;
    const prevSnapshot = captureFullSnapshot();
    const res = importFullBackupJSON(raw);
    if (res.ok) {
      setImportText('');
      setIoMsg(null);
      const restored = res.restoredSections?.join(', ') ?? 'прогресс';
      setUndoBar({
        message: `Восстановлено из JSON: ${restored}.`,
        undo: () => {
          restoreFullSnapshot(prevSnapshot);
          setUndoBar(null);
        },
      });
    } else {
      setIoMsg({ ok: false, text: res.error ?? 'Ошибка импорта JSON.' });
    }
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      applyImportRaw(content);
    };
    reader.onerror = () => {
      setIoMsg({ ok: false, text: 'Не удалось прочитать выбранный JSON-файл.' });
    };
    reader.readAsText(file, 'utf-8');
  };

  const reviewedCount = topics.filter((t) => Boolean(progress.fsrs[t.id])).length;
  const openTrapCount = progress.traps.filter((t) => !t.resolved).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="lab-h1">Архив ловушек и настройки</h1>
          <p className="m-0 text-sm lab-muted">
            Изучено тем: <strong className="num" style={{ color: 'var(--tx)' }}>{reviewedCount}/{topics.length}</strong>
            {' · '}Открытых ловушек: <strong className="num" style={{ color: openTrapCount > 0 ? 'var(--co)' : 'var(--tx)' }}>{openTrapCount}</strong>
            {' · '}Отстающих тем: <strong className="num" style={{ color: stragglers.length > 0 ? 'var(--bad)' : 'var(--ct)' }}>{stragglers.length}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-sm shrink-0"
            onClick={() => nav.go('print')}
          >
            Печатный пакет билетов
          </button>
          {!settings.tunnelMode && (
            <button
              type="button"
              className="btn btn-mint btn-sm shrink-0"
              onClick={() => settingsActions.setTunnelMode(true)}
            >
              ← Вернуться в Туннель
            </button>
          )}
        </div>
      </header>

      {undoBar && (
        <div className="undo-bar" role="status" aria-live="polite">
          <span>{undoBar.message}</span>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-sm btn-primary" onClick={undoBar.undo}>
              Отменить
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setUndoBar(null)}>
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Личный журнал ловушек */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="lab-h2">Личный архив ловушек</h2>
          <div className="seg-group">
            <button type="button" className="seg-btn" data-active={trapFilter === 'open'} onClick={() => setTrapFilter('open')}>
              Открытые ({openTrapCount})
            </button>
            <button type="button" className="seg-btn" data-active={trapFilter === 'all'} onClick={() => setTrapFilter('all')}>
              Все ({progress.traps.length})
            </button>
          </div>
        </div>

        {visibleTraps.length === 0 ? (
          <div className="card-subtle text-sm lab-muted">
            {trapFilter === 'open'
              ? 'Открытых ловушек нет — все пойманные ошибки разобраны или ещё не встречались.'
              : 'Архив пока пуст: ошибки из проверенных задач автоматически попадают сюда.'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleTraps.map((t) => (
              <article key={t.id} className="card-subtle space-y-1.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold" style={{ color: t.resolved ? 'var(--ct)' : 'var(--co)' }}>
                    {t.taskPrompt}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => nav.startSession(t.topicId)}
                    >
                      Повторить тему
                    </button>
                    {!t.resolved && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleResolveTrap(t.id)}
                      >
                        ✓ Разобрал
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-xs lab-muted">Введённый ответ: «{t.entered}»</div>
                <div>{t.hint}</div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Карта тем и интервалов повторения */}
      <section className="card space-y-3">
        <h2 className="lab-h2">Стабильность тем по FSRS-6</h2>
        {stragglers.length > 0 && (
          <div className="card-tint-bad text-sm space-y-2">
            <div>
              <strong>Темы для усиленного повторения: </strong>
              прорешай по 2 задачи на бумаге с нуля.
            </div>
            <div className="flex flex-wrap gap-1.5">
              {stragglers.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => nav.startSession(s.id)}
                >
                  Повторить {s.block} →
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Блок</th>
                <th>Тема</th>
                <th>Дни</th>
                <th>Следующий повтор</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t) => {
                const fs = progress.fsrs[t.id];
                const interval = fs ? Math.max(1, Math.round(predictInterval(fs.S))) : null;
                return (
                  <tr key={t.id}>
                    <td className="num font-semibold">{t.id === 'T7A' ? 'Т7А' : t.id === 'T7B' ? 'Т7Б' : t.block}</td>
                    <td>{t.title}</td>
                    <td className="num lab-muted">Д{t.dayStart}–{t.dayEnd}</td>
                    <td className="num">
                      {interval !== null ? `через ${interval} дн.` : <span className="lab-muted">не начата</span>}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => nav.go('topic', { topicId: t.id })}
                      >
                        Открыть →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Настройки платформы и офлайн-режим PWA */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="lab-h2">Настройки и офлайн-режим</h2>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton />
            <ThemeToggle />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 md:col-span-2">
            <div className="text-xs font-semibold lab-muted">Режим интерфейса</div>
            <div className="seg-group flex-wrap">
              <button
                type="button"
                className="seg-btn"
                data-active={settings.tunnelMode}
                onClick={() => settingsActions.setTunnelMode(true)}
              >
                Туннель (для учёбы)
              </button>
              <button
                type="button"
                className="seg-btn"
                data-active={!settings.tunnelMode}
                onClick={() => settingsActions.setTunnelMode(false)}
              >
                Открытый доступ (весь курс)
              </button>
            </div>
            <p className="m-0 text-xs lab-muted">
              В режиме «Туннель» на экране только один текущий шаг и уже открытые инструменты. «Открытый доступ» показывает все 6 разделов курса сразу.
            </p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="settings-exam-date" className="font-semibold lab-muted">
                Дата экзамена (реальный счётчик)
              </label>
              <span className="font-semibold num" style={{ color: 'var(--ct)' }}>
                {countdown.headline} · {countdown.compactBadge}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="settings-exam-date"
                type="date"
                className="chem-input text-sm"
                value={settings.examDate}
                onChange={(e) => settingsActions.setExamDate(e.target.value)}
              />
              {settings.examDate !== getDefaultExamDate() && (
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => settingsActions.setExamDate(getDefaultExamDate())}
                >
                  Сбросить на 16 января
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold lab-muted">Объём программы</div>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={settings.scope === 'extended45'} onClick={() => settingsActions.setScope('extended45')}>
                45 вопросов
              </button>
              <button type="button" className="seg-btn" data-active={settings.scope === 'core32'} onClick={() => settingsActions.setScope('core32')}>
                32 вопроса
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold lab-muted">Дневной бюджет</div>
            <div className="seg-group">
              {([30, 45, 60] as BudgetXP[]).map((xp) => (
                <button key={xp} type="button" className="seg-btn" data-active={settings.budgetXP === xp} onClick={() => settingsActions.setBudget(xp)}>
                  {xp} мин
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold lab-muted">Константы</div>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={settings.preset === 'pimu'} onClick={() => settingsActions.setPreset('pimu')}>
                ПИМУ
              </button>
              <button type="button" className="seg-btn" data-active={settings.preset === 'iupac'} onClick={() => settingsActions.setPreset('iupac')}>
                ИЮПАК
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Единый атомарный Экспорт / Импорт JSON v3 и обратимый сброс */}
      <section className="card space-y-3">
        <div className="space-y-1">
          <h2 className="lab-h2">Единая резервная копия (JSON v3)</h2>
          <p className="m-0 text-xs lab-muted">
            В одном файле сохраняются прогресс FSRS-6/FIRe, пройденные шаги Дней 1–46, ловушки и настройки. Поддерживается восстановление старых бэкапов v2.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadJson}>
            Скачать JSON-бэкап
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const json = exportFullBackupJSON();
              navigator.clipboard?.writeText(json).then(
                () => setIoMsg({ ok: true, text: 'Полный JSON v3 скопирован в буфер обмена.' }),
                () => setImportText(json),
              );
            }}
          >
            Скопировать JSON
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Загрузить JSON-файл
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              handleFileChange(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </div>

        <div className="space-y-2">
          <textarea
            className="chem-input chem-input-sans min-h-[84px]"
            placeholder="Или вставьте текст JSON резервной копии сюда..."
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="btn btn-sm" onClick={() => applyImportRaw(importText)} disabled={!importText.trim()}>
              Восстановить из текста
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={handleResetWithUndo}>
              Сбросить весь прогресс
            </button>
          </div>
        </div>

        {ioMsg && (
          <div className={ioMsg.ok ? 'card-tint-ct text-sm' : 'card-tint-bad text-sm'}>
            {ioMsg.text}
          </div>
        )}
      </section>
    </div>
  );
}
