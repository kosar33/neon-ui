/** Экран «Экзамен»:
 *  - Слепые контроли Д7 / Д14 / Д21 / Д28 (CONTROL_SETS) с блокировкой справочника;
 *  - Пробный билет (buildTicket + строго toBlindItemDTO(item, false) до сдачи) с 3-мин таймером на скелет ответа;
 *  - Чек-лист всех 32 / 45 экзаменационных вопросов ПИМУ. */
import { useEffect, useMemo, useState } from 'react';
import { buildTicket, toBlindItemDTO, type Ticket } from '../core/ticketGenerator';
import { EXAM_QUESTIONS_45, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { CONTROL_SETS, getTaskSpec } from '../state/problemSpecs';
import { progressActions, progressStore } from '../state/progress';
import { buildTicketPool } from '../state/session';
import { settingsActions, settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { Bar } from '../ui/Bar';
import { Pair } from '../ui/Pair';
import { ProblemCard } from '../ui/ProblemCard';

export type ExamMode = 'control' | 'mock' | 'checklist';

function findConditionForTask(taskId: string): { title: string; condition: string } {
  if (taskId.startsWith('PT-')) {
    const num = Number(taskId.slice(3));
    const pt = PHOTO_TASKS_33.find((x) => x.id === num);
    if (pt) return { title: `Задача №${pt.id}`, condition: pt.prompt };
  }
  for (const wd of WEEK1_PROBLEMS) {
    for (const p of wd.problems) {
      if (`W1-D${wd.day}-${p.id}` === taskId) {
        return { title: `День ${wd.day} · ${p.id}`, condition: p.condition };
      }
    }
  }
  return { title: taskId, condition: taskId };
}

export function ExamView({
  mode,
  onModeChange,
  initialControlDay = 7,
}: {
  mode: ExamMode;
  onModeChange: (m: ExamMode) => void;
  initialControlDay?: number;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);

  // Слепой контроль
  const controlDays = [7, 14, 21, 28];
  const [controlDay, setControlDay] = useState<number>(
    controlDays.includes(initialControlDay) ? initialControlDay : 7,
  );
  const [controlActive, setControlActive] = useState(false);
  const [controlResults, setControlResults] = useState<Record<string, boolean>>({});

  // Пробный билет
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [ticketRevealed, setTicketRevealed] = useState(false);
  const [ticketNotes, setTicketNotes] = useState<Record<string, string>>({});
  const [selfScores, setSelfScores] = useState<Record<string, boolean>>({});
  const [timerSec, setTimerSec] = useState<number>(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Синхронизация блокировки справочника на время активного слепого режима
  const isBlindActive = controlActive || (ticket !== null && !ticketRevealed);
  useEffect(() => {
    settingsActions.setBlindLock(isBlindActive);
    return () => settingsActions.setBlindLock(false);
  }, [isBlindActive]);

  // 3-минутный таймер на скелет устного ответа
  useEffect(() => {
    if (!timerRunning || timerSec <= 0) return;
    const id = window.setInterval(() => {
      setTimerSec((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSec]);

  const startMockTicket = () => {
    const pool = buildTicketPool(settings.scope);
    const ticketNum = progress.mockHistory.length + 1;
    const next = buildTicket(pool, settings.scope, Math.random, `БИЛЕТ-${ticketNum}`);
    setTicket(next);
    setTicketRevealed(false);
    setTicketNotes({});
    setSelfScores({});
    setTimerSec(180);
    setTimerRunning(true);
    setSavedBanner(null);
  };

  const revealMockTicket = () => {
    setTicketRevealed(true);
    setTimerRunning(false);
  };

  const saveMockResult = () => {
    if (!ticket) return;
    const qItems = ticket.items.filter((i) => i.kind === 'question');
    const pItem = ticket.items.find((i) => i.kind === 'problem');
    const theoryDone = qItems.filter((q) => selfScores[q.id]).length;
    const problemCorrect = pItem ? Boolean(selfScores[pItem.id]) : false;
    progressActions.recordMock({
      ticketId: ticket.id,
      scope: settings.scope,
      day: progress.day,
      theoryDone,
      problemCorrect,
    });
    progressActions.addXP(20);
    setSavedBanner(`Билет ${ticket.id} сохранён: теория ${theoryDone}/${qItems.length}, задача — ${problemCorrect ? 'верно' : 'на доработку'}.`);
  };

  // Проекция элементов билета СТРОГО через toBlindItemDTO
  const ticketDtos = useMemo(() => {
    if (!ticket) return [];
    return ticket.items.map((item) => toBlindItemDTO(item, ticketRevealed));
  }, [ticket, ticketRevealed]);

  const activeControl = CONTROL_SETS[controlDay] ?? CONTROL_SETS[7];
  const controlSolvedCount = Object.values(controlResults).filter(Boolean).length;

  const maxQ = settings.scope === 'extended45' ? 45 : 32;
  const scopedQuestions = useMemo(
    () => EXAM_QUESTIONS_45.filter((q) => q.id <= maxQ),
    [maxQ],
  );
  const closedCount = scopedQuestions.filter((q) => progress.closed.includes(q.id)).length;

  const mm = String(Math.floor(timerSec / 60)).padStart(2, '0');
  const ss = String(timerSec % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      <header className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="lab-h1">Экзамен и слепой контроль</h1>
            <p className="m-0 text-sm lab-muted">
              Проверка реальной памяти без ярлыка темы, подсказок и справочника.
            </p>
          </div>
          <div className="seg-group flex-wrap">
            <button
              type="button"
              className="seg-btn"
              data-active={mode === 'mock'}
              onClick={() => onModeChange('mock')}
            >
              Пробный билет
            </button>
            <button
              type="button"
              className="seg-btn"
              data-active={mode === 'control'}
              onClick={() => onModeChange('control')}
            >
              Контроли Д7–Д28
            </button>
            <button
              type="button"
              className="seg-btn"
              data-active={mode === 'checklist'}
              onClick={() => onModeChange('checklist')}
            >
              Билетные вопросы ({closedCount}/{maxQ})
            </button>
          </div>
        </div>

        {isBlindActive && (
          <div className="card-tint-co text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Слепой режим активен:</strong> справочник и подсказки временно заблокированы до завершения попытки.
            </span>
          </div>
        )}
      </header>

      {/* ── Режим 1: Пробный билет (toBlindItemDTO) ───────────────────────── */}
      {mode === 'mock' && (
        <div className="space-y-4">
          {!ticket ? (
            <section className="card space-y-4">
              <div className="space-y-1">
                <h2 className="lab-h2">Сгенерировать экзаменационный билет</h2>
                <p className="m-0 text-sm lab-muted">
                  Формат ПИМУ: 2 теоретических вопроса из разных разделов + 1 расчётная или ОВР-задача.
                  До нажатия «Сдать билет» скрыты темы, названия законов, подсказки и ответы.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn btn-primary" onClick={startMockTicket}>
                  Вытянуть слепой билет →
                </button>
                <span className="text-xs lab-muted">
                  Пройдено пробных билетов: <strong className="num">{progress.mockHistory.length}</strong> / 6
                </span>
              </div>
            </section>
          ) : (
            <section className="space-y-4">
              <div className="card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs lab-muted uppercase tracking-wide">
                    {ticket.id} · {ticketRevealed ? 'Разбор и самопроверка' : 'Слепая попытка'}
                  </div>
                  <h2 className="lab-h2">
                    {ticketRevealed ? 'Сверь свой черновик с эталоном' : 'Запиши 4 опоры по вопросам и реши задачу'}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="px-3 py-1.5 rounded-lg border border-[var(--bd-strong)] bg-[var(--solid-2)] num font-semibold text-sm">
                    Таймер скелета: {mm}:{ss}
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setTimerRunning((r) => !r)}
                  >
                    {timerRunning ? 'Пауза' : 'Старт'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => { setTimerSec(180); setTimerRunning(true); }}
                  >
                    Сброс 3:00
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {ticketDtos.map((dto, idx) => {
                  const id = String(dto.id);
                  const kind = dto.kind === 'problem' ? 'Задача' : `Вопрос ${idx + 1}`;
                  const prompt = String(dto.prompt ?? '');
                  const revealedAnswer = typeof dto.answer === 'string' ? dto.answer : null;
                  const revealedTopic = typeof dto.topicLabel === 'string' ? dto.topicLabel : null;
                  const revealedHints = Array.isArray(dto.hints) ? (dto.hints as string[]) : [];

                  return (
                    <article key={id} className="card space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ac)' }}>
                          {kind}
                        </span>
                        {ticketRevealed && revealedTopic && (
                          <span className="text-xs lab-muted">{revealedTopic}</span>
                        )}
                      </div>

                      <div className="text-base font-medium leading-snug">{prompt}</div>

                      <textarea
                        className="chem-input chem-input-sans min-h-[84px]"
                        placeholder={
                          dto.kind === 'problem'
                            ? 'Твой ход решения и итоговое число с единицами...'
                            : '4 опоры по памяти: суть, формулы, клиника, типичная ловушка...'
                        }
                        value={ticketNotes[id] ?? ''}
                        onChange={(e) => setTicketNotes((prev) => ({ ...prev, [id]: e.target.value }))}
                      />

                      {ticketRevealed && revealedAnswer && (
                        <div className="card-tint-ct space-y-2 text-sm">
                          <div className="font-semibold" style={{ color: 'var(--ct)' }}>
                            Эталон для сверки
                          </div>
                          <div>{revealedAnswer}</div>
                          {revealedHints.length > 0 && (
                            <div className="text-xs lab-muted">
                              Опоры: {revealedHints.join(' · ')}
                            </div>
                          )}
                          <div className="pt-2 border-t border-[var(--bd)] flex flex-wrap items-center gap-2">
                            <span className="text-xs lab-muted">Самооценка:</span>
                            <button
                              type="button"
                              className="btn btn-sm"
                              data-active={selfScores[id] === true}
                              onClick={() => setSelfScores((s) => ({ ...s, [id]: true }))}
                            >
                              ✓ Зачтено
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              data-active={selfScores[id] === false}
                              onClick={() => setSelfScores((s) => ({ ...s, [id]: false }))}
                            >
                              ✕ Нужно повторить
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!ticketRevealed ? (
                  <button type="button" className="btn btn-mint" onClick={revealMockTicket}>
                    Сдать билет и открыть эталон →
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" className="btn btn-primary" onClick={saveMockResult}>
                      Сохранить результат билета
                    </button>
                    <button type="button" className="btn" onClick={startMockTicket}>
                      Вытянуть новый билет
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setTicket(null); setTicketRevealed(false); setTimerRunning(false); }}
                >
                  Завершить сессию
                </button>
              </div>

              {savedBanner && <div className="card-tint-ct text-sm">{savedBanner}</div>}
            </section>
          )}

          {progress.mockHistory.length > 0 && (
            <section className="card space-y-2.5">
              <h3 className="lab-h3">История пробных билетов</h3>
              <div className="space-y-1.5 text-sm">
                {progress.mockHistory.slice(0, 6).map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-[var(--bd)] last:border-0">
                    <span>
                      <strong>{m.ticketId}</strong> · День {m.day}
                    </span>
                    <span className="num lab-muted">
                      Теория: {m.theoryDone}/2 · Задача: {m.problemCorrect ? 'верно' : 'на доработку'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ── Режим 2: Слепые контроли Д7 / Д14 / Д21 / Д28 ─────────────────── */}
      {mode === 'control' && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {controlDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  className="btn btn-sm"
                  data-active={controlDay === d}
                  onClick={() => {
                    setControlDay(d);
                    setControlActive(false);
                    setControlResults({});
                  }}
                >
                  Контроль Д{d}
                </button>
              ))}
            </div>
            {!controlActive ? (
              <button type="button" className="btn btn-mint btn-sm" onClick={() => setControlActive(true)}>
                Начать слепой контроль Д{controlDay}
              </button>
            ) : (
              <button type="button" className="btn btn-sm" onClick={() => setControlActive(false)}>
                Завершить и разблокировать справочник
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Pair label="Набор" value={activeControl.title} />
            <Pair
              label="Зачтено задач в контроле"
              value={`${controlSolvedCount} / ${activeControl.taskIds.length}`}
              tone={controlSolvedCount === activeControl.taskIds.length ? 'ct' : 'ac'}
            />
          </div>

          {!controlActive ? (
            <div className="card-subtle text-sm lab-muted">
              Нажми «Начать слепой контроль Д{controlDay}», чтобы открыть 4 задачи без ярлыка темы, подсказок и справочника.
            </div>
          ) : (
            <div className="space-y-3">
              {activeControl.taskIds.map((tid, idx) => {
                const spec = getTaskSpec(tid);
                if (!spec) return null;
                const info = findConditionForTask(tid);
                return (
                  <ProblemCard
                    key={`${controlDay}-${tid}`}
                    spec={spec}
                    title={`Контроль Д${controlDay} · Задача ${idx + 1}`}
                    condition={info.condition}
                    blindMode
                    onSolved={(ok) => setControlResults((prev) => ({ ...prev, [tid]: ok }))}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Режим 3: Чек-лист вопросов программы ──────────────────────────── */}
      {mode === 'checklist' && (
        <section className="card space-y-4">
          <Bar label="Готовность по экзаменационным вопросам" value={closedCount} max={maxQ} tone="ct" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {scopedQuestions.map((q) => {
              const done = progress.closed.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => progressActions.toggleClosed(q.id)}
                  className="text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer"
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
        </section>
      )}
    </div>
  );
}
