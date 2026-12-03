/** Экран «Экзамен»:
 *  - Слепые контроли Д7 / Д14 / Д21 / Д28 (CONTROL_SETS) со строгими 7 правилами антиспойлера
 *    (монохромный режим, нейтральная нумерация «Задача 1 из 4», скрытый заголовок набора, блокировка справочника);
 *  - Слепой аудит каждые 120 XP (3 задачи из изученных тем без ярлыка темы и подсказок);
 *  - Пробный билет (buildTicket + строго toBlindItemDTO(item, false) до сдачи) с 3-мин таймером на скелет ответа;
 *  - Чек-лист всех 45 / 32 экзаменационных вопросов ПИМУ. */
import { useEffect, useMemo, useState } from 'react';
import { buildTicket, toBlindItemDTO, type Ticket } from '../core/ticketGenerator';
import { getTicketSkeleton } from '../data/pedagogyPack';
import { EXAM_QUESTIONS_45, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { CONTROL_SETS, getTaskSpec } from '../state/problemSpecs';
import { isBlindAuditDue, progressActions, progressStore } from '../state/progress';
import { buildTicketPool } from '../state/session';
import { settingsActions, settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { Bar } from '../ui/Bar';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { ProblemCard } from '../ui/ProblemCard';

export type ExamMode = 'control' | 'mock' | 'checklist' | 'audit';

function findConditionForTask(taskId: string): { title: string; condition: string; topicId: string } {
  if (taskId.startsWith('PT-')) {
    const num = Number(taskId.slice(3));
    const pt = PHOTO_TASKS_33.find((x) => x.id === num);
    if (pt) return { title: `Задача №${pt.id}`, condition: pt.prompt, topicId: pt.topicId };
  }
  for (const wd of WEEK1_PROBLEMS) {
    for (const p of wd.problems) {
      if (`W1-D${wd.day}-${p.id}` === taskId) {
        return { title: `День ${wd.day} · ${p.id}`, condition: p.condition, topicId: wd.topicId };
      }
    }
  }
  return { title: taskId, condition: taskId, topicId: 'T1' };
}

/** Выбор 3 задач из разных (по возможности уже изученных) тем для слепого аудита 120 XP. */
function pickBlindAuditTasks(
  reviewedTopicIds: string[],
  scope: 'core32' | 'extended45',
  seed: number,
): string[] {
  const candidates: { id: string; topicId: string }[] = [];
  for (const wd of WEEK1_PROBLEMS) {
    for (const p of wd.problems) {
      const id = `W1-D${wd.day}-${p.id}`;
      if (getTaskSpec(id)) candidates.push({ id, topicId: wd.topicId });
    }
  }
  for (const pt of PHOTO_TASKS_33) {
    if (scope === 'core32' && pt.scope === 'extended45') continue;
    const id = `PT-${pt.id}`;
    if (getTaskSpec(id)) candidates.push({ id, topicId: pt.topicId });
  }

  const reviewedSet = new Set(reviewedTopicIds);
  const preferred = candidates.filter((c) => reviewedSet.has(c.topicId));
  const pool = preferred.length >= 3 ? preferred : candidates;

  // Детерминированное перемешивание по seed, чтобы аудит не менялся при перерендере
  const shuffled = [...pool].sort((a, b) => {
    const ha = (a.id.split('').reduce((s, ch) => s * 31 + ch.charCodeAt(0), seed) >>> 0) % 997;
    const hb = (b.id.split('').reduce((s, ch) => s * 31 + ch.charCodeAt(0), seed) >>> 0) % 997;
    return ha - hb;
  });

  const picked: string[] = [];
  const usedTopics = new Set<string>();
  for (const item of shuffled) {
    if (picked.length >= 3) break;
    if (!usedTopics.has(item.topicId)) {
      usedTopics.add(item.topicId);
      picked.push(item.id);
    }
  }
  for (const item of shuffled) {
    if (picked.length >= 3) break;
    if (!picked.includes(item.id)) picked.push(item.id);
  }
  return picked;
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
  const [controlFinished, setControlFinished] = useState(false);
  const [controlResults, setControlResults] = useState<Record<string, boolean>>({});

  // Слепой аудит каждые 120 XP
  const [auditSeed, setAuditSeed] = useState<number>(() => Math.max(1, progress.totalXP + progress.day));
  const [auditActive, setAuditActive] = useState(false);
  const [auditFinished, setAuditFinished] = useState(false);
  const [auditResults, setAuditResults] = useState<Record<string, boolean>>({});

  // Пробный билет
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [ticketRevealed, setTicketRevealed] = useState(false);
  const [ticketNotes, setTicketNotes] = useState<Record<string, string>>({});
  const [selfScores, setSelfScores] = useState<Record<string, boolean>>({});
  const [timerSec, setTimerSec] = useState<number>(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // 3-минутный тренажёр скелетов «Святая Троица билета» (для Дней 39–42 и вкладки «Вопросы»)
  const [activeSkeletonId, setActiveSkeletonId] = useState<number | null>(null);
  const [skeletonDraft, setSkeletonDraft] = useState('');
  const [skeletonRevealed, setSkeletonRevealed] = useState(false);
  const [skelTimerSec, setSkelTimerSec] = useState(180);
  const [skelTimerRunning, setSkelTimerRunning] = useState(false);
  const [checklistFilter, setChecklistFilter] = useState<'all' | 'open' | 'done' | 'ext'>('all');
  const [checklistQuery, setChecklistQuery] = useState('');

  useEffect(() => {
    if (!skelTimerRunning || skelTimerSec <= 0) return;
    const id = window.setInterval(() => {
      setSkelTimerSec((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [skelTimerRunning, skelTimerSec]);

  // Синхронизация блокировки справочника на время любого активного слепого режима
  const isBlindActive = controlActive || auditActive || (ticket !== null && !ticketRevealed);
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

  const auditTaskIds = useMemo(
    () => pickBlindAuditTasks(Object.keys(progress.fsrs), settings.scope, auditSeed),
    [auditSeed, progress.fsrs, settings.scope],
  );
  const auditSolvedCount = Object.values(auditResults).filter(Boolean).length;
  const auditDue = isBlindAuditDue(progress);
  const xpSinceAudit = Math.max(0, progress.totalXP - progress.lastBlindAuditXP);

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
              Проверка реальной памяти без ярлыка темы, подсказок, цветовых маркеров и справочника.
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
              data-active={mode === 'audit'}
              onClick={() => onModeChange('audit')}
            >
              Слепой аудит{auditDue ? ' (готов)' : ''}
            </button>
            <button
              type="button"
              className="seg-btn"
              data-active={mode === 'checklist'}
              onClick={() => onModeChange('checklist')}
            >
              Вопросы ({closedCount}/{maxQ})
            </button>
          </div>
        </div>

        {isBlindActive && (
          <div className="card-subtle text-sm flex flex-wrap items-center justify-between gap-2 border border-[var(--bd-strong)]">
            <span>
              <strong>Слепой режим активен:</strong> темы, цветовые подсказки и справочник скрыты до завершения попытки.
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
                  Формат ПИМУ ({maxQ} вопросов): 2 теоретических вопроса из разных разделов + 1 расчётная или ОВР-задача.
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
            <section className="space-y-4" data-blind-monochrome={!ticketRevealed ? 'true' : undefined}>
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
                        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: ticketRevealed ? 'var(--ac)' : 'var(--mu)' }}>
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

      {/* ── Режим 2: Слепые контроли Д7 / Д14 / Д21 / Д28 (7 правил антиспойлера) ── */}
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
                    setControlFinished(false);
                    setControlResults({});
                  }}
                >
                  Контроль Д{d}
                </button>
              ))}
            </div>
            {!controlActive ? (
              <button
                type="button"
                className="btn btn-mint btn-sm"
                onClick={() => {
                  setControlActive(true);
                  setControlFinished(false);
                  setControlResults({});
                }}
              >
                Начать слепой контроль Д{controlDay}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setControlActive(false);
                  setControlFinished(true);
                }}
              >
                Завершить и раскрыть темы
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Антиспойлер: пока контроль активен, скрываем название набора с темами! */}
            <Pair
              label="Набор"
              value={controlActive ? `Слепой набор Д${controlDay} (темы скрыты)` : activeControl.title}
            />
            <Pair
              label="Зачтено задач в контроле"
              value={`${controlSolvedCount} / ${activeControl.taskIds.length}`}
              tone={controlActive ? 'ac' : controlSolvedCount === activeControl.taskIds.length ? 'ct' : 'ac'}
            />
          </div>

          {!controlActive ? (
            controlFinished ? (
              <section className="card space-y-3">
                <div className="font-semibold" style={{ color: 'var(--ct)' }}>
                  Итог слепого контроля Д{controlDay}: {controlSolvedCount} из {activeControl.taskIds.length}
                </div>
                <div className="space-y-1.5 text-sm">
                  {activeControl.taskIds.map((tid, idx) => {
                    const info = findConditionForTask(tid);
                    const ok = controlResults[tid] === true;
                    return (
                      <div key={tid} className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-[var(--bd)] last:border-0">
                        <span>
                          <strong>Задача {idx + 1}</strong> · Тема {info.topicId} ({info.title})
                        </span>
                        <span className="font-semibold" style={{ color: ok ? 'var(--ct)' : 'var(--co)' }}>
                          {ok ? '✓ Верно' : 'Повторить'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : (
              <div className="card-subtle text-sm lab-muted">
                Нажми «Начать слепой контроль Д{controlDay}», чтобы открыть {activeControl.taskIds.length} задачи в строгом монохромном режиме без ярлыка темы, подсказок и справочника.
              </div>
            )
          ) : (
            <div className="space-y-3" data-blind-monochrome="true">
              {activeControl.taskIds.map((tid, idx) => {
                const spec = getTaskSpec(tid);
                if (!spec) return null;
                const info = findConditionForTask(tid);
                return (
                  <ProblemCard
                    key={`${controlDay}-${tid}`}
                    spec={spec}
                    title={`Задача ${idx + 1} из ${activeControl.taskIds.length}`}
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

      {/* ── Режим 3: Слепой аудит каждые 120 XP (3 задачи без ярлыка) ───────── */}
      {mode === 'audit' && (
        <div className="space-y-4">
          <section className="card flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="lab-h2">Слепой аудит памяти (каждые 120 XP)</h2>
              <p className="m-0 text-sm lab-muted">
                Накоплено с прошлого аудита: <strong className="num">{xpSinceAudit} / 120 XP</strong>.
                {' '}3 задачи из разных тем — нейтральная нумерация, единый формат ввода, монохром и заблокированный справочник.
              </p>
            </div>
            {!auditActive ? (
              <button
                type="button"
                className="btn btn-primary btn-sm shrink-0"
                onClick={() => {
                  setAuditSeed((s) => s + 7);
                  setAuditResults({});
                  setAuditFinished(false);
                  setAuditActive(true);
                }}
              >
                Начать слепой аудит (3 задачи) →
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-mint btn-sm shrink-0"
                onClick={() => {
                  setAuditActive(false);
                  setAuditFinished(true);
                  progressActions.markBlindAuditCompleted();
                }}
              >
                Завершить аудит и раскрыть темы
              </button>
            )}
          </section>

          {auditActive && (
            <div className="space-y-3" data-blind-monochrome="true">
              {auditTaskIds.map((tid, idx) => {
                const spec = getTaskSpec(tid);
                if (!spec) return null;
                const info = findConditionForTask(tid);
                return (
                  <ProblemCard
                    key={`audit-${auditSeed}-${tid}`}
                    spec={spec}
                    title={`Задача ${idx + 1} из ${auditTaskIds.length}`}
                    condition={info.condition}
                    blindMode
                    onSolved={(ok) => setAuditResults((prev) => ({ ...prev, [tid]: ok }))}
                  />
                );
              })}
            </div>
          )}

          {!auditActive && auditFinished && (
            <section className="card space-y-3">
              <div className="font-semibold" style={{ color: 'var(--ct)' }}>
                Слепой аудит завершён: {auditSolvedCount} из {auditTaskIds.length} · счётчик 120 XP обнулён
              </div>
              <div className="space-y-1.5 text-sm">
                {auditTaskIds.map((tid, idx) => {
                  const info = findConditionForTask(tid);
                  const ok = auditResults[tid] === true;
                  return (
                    <div key={tid} className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-[var(--bd)] last:border-0">
                      <span>
                        <strong>Задача {idx + 1}</strong> · Тема {info.topicId} ({info.title})
                      </span>
                      <span className="font-semibold" style={{ color: ok ? 'var(--ct)' : 'var(--co)' }}>
                        {ok ? '✓ Верно' : 'Взять на повтор'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ── Режим 4: Чек-лист вопросов программы (45 / 32) + 3-мин скелеты ответа ── */}
      {mode === 'checklist' && (() => {
        const qNorm = checklistQuery.trim().toLowerCase();
        const openQuestions = scopedQuestions.filter((q) => !progress.closed.includes(q.id));
        const filteredQuestions = scopedQuestions.filter((q) => {
          const isDone = progress.closed.includes(q.id);
          if (checklistFilter === 'open' && isDone) return false;
          if (checklistFilter === 'done' && !isDone) return false;
          if (checklistFilter === 'ext' && q.id <= 32) return false;
          if (qNorm && !q.title.toLowerCase().includes(qNorm) && !String(q.id).includes(qNorm)) {
            return false;
          }
          return true;
        });

        const launchSkeleton = (qid: number) => {
          setActiveSkeletonId(qid);
          setSkeletonDraft('');
          setSkeletonRevealed(false);
          setSkelTimerSec(180);
          setSkelTimerRunning(true);
        };

        const launchRandomOpen = () => {
          const pool = openQuestions.length > 0 ? openQuestions : scopedQuestions;
          if (pool.length === 0) return;
          const others = pool.filter((q) => q.id !== activeSkeletonId);
          const src = others.length > 0 ? others : pool;
          const pick = src[Math.floor(Math.random() * src.length)];
          launchSkeleton(pick.id);
        };

        return (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Bar label="Готовность по экзаменационным вопросам" value={closedCount} max={maxQ} tone="ct" />
            <button
              type="button"
              className="btn btn-primary btn-sm shrink-0"
              onClick={launchRandomOpen}
            >
              Случайный незакрытый скелет (3 мин) →
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="seg-group flex-wrap">
              <button type="button" className="seg-btn" data-active={checklistFilter === 'all'} onClick={() => setChecklistFilter('all')}>
                Все ({scopedQuestions.length})
              </button>
              <button type="button" className="seg-btn" data-active={checklistFilter === 'open'} onClick={() => setChecklistFilter('open')}>
                Не закрыты ({openQuestions.length})
              </button>
              <button type="button" className="seg-btn" data-active={checklistFilter === 'done'} onClick={() => setChecklistFilter('done')}>
                Закрыты ({closedCount})
              </button>
              {maxQ === 45 && (
                <button type="button" className="seg-btn" data-active={checklistFilter === 'ext'} onClick={() => setChecklistFilter('ext')}>
                  №33–45 (компл./ионы)
                </button>
              )}
            </div>
            <input
              type="search"
              className="chem-input chem-input-sans text-xs sm:text-sm min-w-[180px] flex-1 max-w-xs"
              placeholder="Поиск вопроса (номер или слово)..."
              value={checklistQuery}
              onChange={(e) => setChecklistQuery(e.target.value)}
            />
          </div>

          {activeSkeletonId !== null && (() => {
            const q = scopedQuestions.find((x) => x.id === activeSkeletonId);
            if (!q) return null;
            const sk = getTicketSkeleton(q.id);
            const done = progress.closed.includes(q.id);
            const smm = String(Math.floor(skelTimerSec / 60)).padStart(2, '0');
            const sss = String(skelTimerSec % 60).padStart(2, '0');
            return (
              <div className="card-subtle p-4 space-y-3 border border-[var(--ac)]" data-skeleton-drill={q.id}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                      3-минутный скелет · Вопрос №{q.id}
                    </div>
                    <h3 className="lab-h3 text-base">{q.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg border border-[var(--bd-strong)] bg-[var(--solid)] num text-xs font-semibold">
                      {smm}:{sss}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setSkelTimerRunning((r) => !r)}
                    >
                      {skelTimerRunning ? 'Пауза' : 'Старт'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => {
                        setActiveSkeletonId(null);
                        setSkelTimerRunning(false);
                      }}
                    >
                      Закрыть ✕
                    </button>
                  </div>
                </div>

                <textarea
                  className="chem-input chem-input-sans min-h-[84px]"
                  placeholder="Напиши по памяти за 3 минуты: 1) суть, 2) главные формулы, 3) клиническая связка, 4) типичная ловушка..."
                  value={skeletonDraft}
                  onChange={(e) => setSkeletonDraft(e.target.value)}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {!skeletonRevealed ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setSkeletonRevealed(true);
                        setSkelTimerRunning(false);
                      }}
                    >
                      Сверить со скелетом (4 опоры) →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={done ? 'btn btn-sm' : 'btn btn-mint btn-sm'}
                      onClick={() => progressActions.toggleClosed(q.id)}
                    >
                      {done ? '✓ Вопрос закрыт (снять отметку)' : '✓ Зачесть вопрос №' + q.id}
                    </button>
                  )}
                </div>

                {skeletonRevealed && (
                  <div className="card-tint-ct space-y-2.5 text-sm">
                    <div>
                      <div className="text-xs font-semibold lab-muted">1. Суть</div>
                      <p className="m-0">{sk.essence}</p>
                    </div>
                    {sk.formulasLatex.length > 0 && (
                      <div>
                        <div className="text-xs font-semibold lab-muted mb-1">2. Ключевые формулы</div>
                        <div className="flex flex-wrap gap-2">
                          {sk.formulasLatex.map((tex, idx) => (
                            <span key={idx} className="px-2.5 py-1 rounded-lg bg-[var(--solid)] border border-[var(--bd)] katex-display-wrap">
                              <ChemFormula tex={tex} />
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {sk.clinicalAnchors.length > 0 && (
                      <div className="text-xs">
                        <strong>3. Клиника:</strong> {sk.clinicalAnchors.join(' · ')}
                      </div>
                    )}
                    {sk.traps.length > 0 && (
                      <div className="text-xs" style={{ color: 'var(--co)' }}>
                        <strong>4. Ловушка:</strong> {sk.traps.join(' · ')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {filteredQuestions.map((q) => {
              const done = progress.closed.includes(q.id);
              return (
                <div
                  key={q.id}
                  className="p-3 rounded-xl border transition-colors flex items-start justify-between gap-2.5"
                  style={{
                    background: done ? 'var(--ct-soft)' : 'var(--bg-elev)',
                    borderColor: done ? 'var(--ct)' : 'var(--bd)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => progressActions.toggleClosed(q.id)}
                    className="text-left flex items-start gap-2.5 cursor-pointer flex-1 min-w-0 bg-transparent border-0 p-0 text-inherit"
                  >
                    <span className="num font-bold text-sm shrink-0 whitespace-nowrap" style={{ color: done ? 'var(--ct)' : 'var(--mu)' }}>
                      {done ? '✓' : '○'} №{q.id}
                    </span>
                    <span className="text-sm">{q.title}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost shrink-0"
                    onClick={() => launchSkeleton(q.id)}
                  >
                    3-мин скелет
                  </button>
                </div>
              );
            })}
          </div>
          {filteredQuestions.length === 0 && (
            <div className="card-subtle text-sm lab-muted">
              По текущему фильтру вопросов не найдено.
            </div>
          )}
        </section>
        );
      })()}
    </div>
  );
}
