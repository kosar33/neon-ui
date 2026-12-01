/** Экран «Архив и настройки»:
 *  - Личный журнал пойманных ловушек (misconceptionCode) с отметкой «разобрано»;
 *  - Прогресс тем по FSRS-6 + отстающие узлы (stragglers) без сырых отладочных логов;
 *  - Настройки программы (32/45, 30/45/60 XP, ПИМУ/ИЮПАК, тема) и экспорт/импорт JSON. */
import { useMemo, useState } from 'react';
import { buildCurriculum, nodesForScope } from '../core/curriculum';
import { predictInterval } from '../core/fsrs6';
import { progressActions, progressStore } from '../state/progress';
import { findStragglers } from '../state/session';
import { settingsActions, settingsStore, type BudgetXP } from '../state/settings';
import { useStore } from '../state/store';
import { Pair } from '../ui/Pair';
import { ThemeToggle } from '../ui/ThemeToggle';
import type { NavApi } from '../App';

export function ArchiveView({ nav }: { nav: NavApi }) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const [trapFilter, setTrapFilter] = useState<'open' | 'all'>('open');
  const [importText, setImportText] = useState('');
  const [ioMsg, setIoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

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

  const handleDownloadJson = () => {
    const json = progressActions.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `himiya-pimu-day${progress.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setIoMsg({ ok: true, text: 'Резервная копия прогресса сохранена в JSON-файл.' });
  };

  const handleImportJson = () => {
    if (!importText.trim()) return;
    const res = progressActions.importJSON(importText);
    if (res.ok) {
      setImportText('');
      setIoMsg({ ok: true, text: 'Прогресс успешно восстановлен из JSON.' });
    } else {
      setIoMsg({ ok: false, text: res.error ?? 'Ошибка импорта JSON.' });
    }
  };

  const reviewedCount = topics.filter((t) => Boolean(progress.fsrs[t.id])).length;

  return (
    <div className="space-y-5">
      <header className="card space-y-2">
        <h1 className="lab-h1">Архив ловушек и настройки</h1>
        <p className="m-0 text-sm lab-muted">
          Все лично пойманные ошибки, график интервалов повторения и перенос прогресса между устройствами.
        </p>
      </header>

      {/* Сводка */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Pair label="Изучено тем в FSRS-6" value={`${reviewedCount} / ${topics.length}`} tone="ac" />
        <Pair label="Поймано ловушек" value={String(progress.traps.length)} hint={`Открытых: ${progress.traps.filter((t) => !t.resolved).length}`} tone="co" />
        <Pair label="Отстающих тем (Stragglers)" value={String(stragglers.length)} tone={stragglers.length > 0 ? 'bad' : 'ct'} />
      </div>

      {/* Личный журнал ловушек */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="lab-h2">Личный архив ловушек</h2>
          <div className="seg-group">
            <button type="button" className="seg-btn" data-active={trapFilter === 'open'} onClick={() => setTrapFilter('open')}>
              Открытые ({progress.traps.filter((t) => !t.resolved).length})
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
                      onClick={() => nav.go('topic', { topicId: t.topicId })}
                    >
                      К теме {t.topicId}
                    </button>
                    {!t.resolved && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => progressActions.resolveTrap(t.id)}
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
          <div className="card-tint-bad text-sm">
            <strong>Темы для усиленного повторения: </strong>
            {stragglers.map((s) => s.block).join(', ')} — прорешай по 2 задачи на бумаге с нуля.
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
                    <td className="num font-semibold">{t.block}</td>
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

      {/* Настройки платформы */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="lab-h2">Настройки</h2>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="card-subtle space-y-2">
            <div className="text-xs font-semibold lab-muted">Объём программы</div>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={settings.scope === 'core32'} onClick={() => settingsActions.setScope('core32')}>
                32 вопроса
              </button>
              <button type="button" className="seg-btn" data-active={settings.scope === 'extended45'} onClick={() => settingsActions.setScope('extended45')}>
                45 вопросов
              </button>
            </div>
          </div>

          <div className="card-subtle space-y-2">
            <div className="text-xs font-semibold lab-muted">Дневной бюджет</div>
            <div className="seg-group">
              {([30, 45, 60] as BudgetXP[]).map((xp) => (
                <button key={xp} type="button" className="seg-btn" data-active={settings.budgetXP === xp} onClick={() => settingsActions.setBudget(xp)}>
                  {xp} мин
                </button>
              ))}
            </div>
          </div>

          <div className="card-subtle space-y-2">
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

      {/* Экспорт / Импорт JSON и сброс */}
      <section className="card space-y-3">
        <h2 className="lab-h2">Резервная копия прогресса (JSON)</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadJson}>
            Скачать JSON-бэкап
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const json = progressActions.exportJSON();
              navigator.clipboard?.writeText(json).then(
                () => setIoMsg({ ok: true, text: 'JSON скопирован в буфер обмена.' }),
                () => setImportText(json),
              );
            }}
          >
            Скопировать JSON
          </button>
        </div>

        <div className="space-y-2">
          <textarea
            className="chem-input min-h-[84px] text-xs"
            placeholder="Вставьте JSON резервной копии для восстановления прогресса..."
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="btn btn-sm" onClick={handleImportJson} disabled={!importText.trim()}>
              Восстановить из JSON
            </button>
            {!confirmReset ? (
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmReset(true)}>
                Сбросить весь прогресс…
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs" style={{ color: 'var(--bad)' }}>Точно обнулить прогресс?</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ borderColor: 'var(--bad)', color: 'var(--bad)' }}
                  onClick={() => {
                    progressActions.resetAll();
                    setConfirmReset(false);
                    setIoMsg({ ok: true, text: 'Прогресс сброшен к Дню 1.' });
                  }}
                >
                  Да, сбросить
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmReset(false)}>
                  Отмена
                </button>
              </div>
            )}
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
