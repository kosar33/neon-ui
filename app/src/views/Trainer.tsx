/** Экран «Тренажёр»: 4 режима активной практики:
 *  1) Конструктор ОВР (25 реакций методом полуреакций),
 *  2) «Найди баг» (5 интерактивных ОВР-карточек + ВСЕ 14 задокументированных багов методички/шпор в KaTeX + ERRATA),
 *  3) «Слепой микс» (6+6 неразрывных контрастных пар-двойников с очередью пересдачи Б→А через ≥ 2 шага),
 *  4) Банк всех 27 + 33 задач с фильтром по теме и проверкой без спойлеров. */
import { useMemo, useState } from 'react';
import { ERRATA_ALLOWLIST } from '../chem/referenceData';
import { BUG_CARDS, type BugCard, type BugToken } from '../data/bugcards';
import { AUDITED_BUGS_14, type AuditedBug14 } from '../data/pedagogyPack';
import { WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { RedoxBuilder } from '../labs/RedoxBuilder';
import { BLIND_MIX_PAIRS, type ContrastTwinItem } from '../state/blindMixData';
import {
  createInitialTwinQueue,
  scheduleTwinRetry,
  type TwinQueueEntry,
} from '../state/blindMixQueue';
import { getTaskSpec } from '../state/problemSpecs';
import { progressActions, progressStore } from '../state/progress';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula, speciesToTex } from '../ui/ChemFormula';
import { IonReactionsQuiz } from '../ui/IonReactionsQuiz';
import { ProblemCard } from '../ui/ProblemCard';

export type TrainerMode = 'redox' | 'bugs' | 'mix' | 'ions' | 'problems';

function bugTokenToTex(tok: BugToken): string {
  if (tok.e !== undefined) {
    const sign = tok.e > 0 ? '+' : '-';
    const abs = Math.abs(tok.e);
    return `${sign}\\,${abs > 1 ? abs : ''}e^-`;
  }
  if (!tok.sp) return '';
  const coef = tok.coef && tok.coef > 1 ? String(tok.coef) : '';
  return `${coef}${speciesToTex(tok.sp)}`;
}

function BugCardWidget({ card }: { card: BugCard }) {
  const [picked, setPicked] = useState<{ side: 'l' | 'r'; i: number } | null>(null);
  const solved = picked?.side === card.broken.side && picked?.i === card.broken.i;

  const renderSide = (side: 'l' | 'r', tokens: BugToken[]) => (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {tokens.map((tok, idx) => {
        const isTarget = card.broken.side === side && card.broken.i === idx;
        const isPicked = picked?.side === side && picked?.i === idx;
        let border = 'var(--bd-strong)';
        let bg = 'var(--solid-2)';
        if (solved && isTarget) {
          border = 'var(--ct)';
          bg = 'var(--ct-soft)';
        } else if (isPicked && !isTarget) {
          border = 'var(--bad)';
          bg = 'var(--bad-soft)';
        }
        return (
          <span key={idx} className="inline-flex items-center gap-1.5">
            {idx > 0 && tok.e === undefined && <span className="lab-muted">+</span>}
            <button
              type="button"
              onClick={() => {
                setPicked({ side, i: idx });
                if (isTarget) progressActions.markDone(`bug:${card.id}`, 8);
              }}
              className="px-2.5 py-1.5 rounded-lg border cursor-pointer transition-colors"
              style={{ borderColor: border, background: bg }}
            >
              <ChemFormula tex={bugTokenToTex(tok)} />
            </button>
          </span>
        );
      })}
    </span>
  );

  return (
    <article className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="lab-h3 text-base">{card.title}</h3>
        <span className="text-xs lab-muted">Нажми на ошибочный элемент записи</span>
      </div>
      <p className="m-0 text-sm lab-muted">{card.story}</p>

      <div className="p-3 rounded-xl bg-[var(--bg-elev)] border border-[var(--bd)] flex flex-wrap items-center gap-2">
        {renderSide('l', card.wrong.left)}
        <span className="font-bold px-1">→</span>
        {renderSide('r', card.wrong.right)}
      </div>

      {picked && !solved && (
        <div className="card-tint-bad text-sm">
          Этот фрагмент записан верно. Проверь баланс атомов, зарядов, среды и НОД коэффициентов.
        </div>
      )}

      {solved && (
        <div className="card-tint-ct space-y-2 text-sm">
          <div className="font-semibold" style={{ color: 'var(--ct)' }}>
            Баг найден!
          </div>
          <p className="m-0">{card.explain}</p>
          <div className="pt-2 border-t border-[var(--bd)] flex flex-wrap items-center gap-2">
            <span className="text-xs lab-muted">Исправлено:</span>
            <ChemFormula
              tex={`${card.fixed.left.map(bugTokenToTex).join(' + ').replace(/\+ -/g, '- ')} \\rightarrow ${card.fixed.right.map(bugTokenToTex).join(' + ').replace(/\+ -/g, '- ')}`}
            />
          </div>
        </div>
      )}
    </article>
  );
}

/** Интерактивная карточка одного из 14 задокументированных багов методички/шпор ПИМУ (3 реальных шага в KaTeX). */
function AuditedBugCard({ bug }: { bug: AuditedBug14 }) {
  const [picked, setPicked] = useState<number | null>(null);
  const isSolved = picked === bug.bugStepIdx;

  return (
    <article className="card-subtle text-sm space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
            {bug.sourceLabel} · Тема {bug.topicId}
          </div>
          <div className="font-semibold text-sm sm:text-base">{bug.title}</div>
        </div>
        <span className="text-xs lab-muted shrink-0">Выбери сломанный шаг</span>
      </div>

      <p className="m-0 text-xs sm:text-sm lab-muted">{bug.condition}</p>

      <div className="space-y-2">
        {bug.steps.map((step, idx) => {
          const isChosen = picked === idx;
          let border = 'var(--bd-strong)';
          let bg = 'var(--solid)';
          if (picked !== null) {
            if (idx === bug.bugStepIdx) {
              border = 'var(--ct)';
              bg = 'var(--ct-soft)';
            } else if (isChosen) {
              border = 'var(--bad)';
              bg = 'var(--bad-soft)';
            }
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null && !isChosen && idx !== bug.bugStepIdx}
              onClick={() => {
                if (picked !== null) return;
                setPicked(idx);
                if (idx === bug.bugStepIdx) {
                  progressActions.markDone(`auditbug:${bug.id}`, 6);
                }
              }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer space-y-1.5"
              style={{ borderColor: border, background: bg }}
            >
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="num font-bold text-xs shrink-0" style={{ color: 'var(--ac)' }}>
                  Шаг {idx + 1} · {step.label}
                </span>
                <span className="text-sm">{step.detail}</span>
              </div>
              {step.tex && (
                <div className="katex-display-wrap pl-1">
                  <ChemFormula tex={step.tex} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className={isSolved ? 'card-tint-ct text-xs sm:text-sm space-y-2' : 'card-tint-bad text-xs sm:text-sm space-y-2'}>
          <div className="font-semibold">
            {isSolved
              ? 'Точно! Ошибка найдена.'
              : `Ошибка спрятана в Шаге ${bug.bugStepIdx + 1}: «${bug.wrongClaim}».`}
          </div>
          <p className="m-0">{bug.whyWrong}</p>
          <div className="pt-2 border-t border-[var(--bd)] space-y-1">
            <div className="text-xs lab-muted">Верный расчёт / табличное значение:</div>
            <div className="katex-display-wrap">
              <ChemFormula tex={bug.correctedTex} display />
            </div>
            <div className="text-xs">
              Проверенный ответ: <strong className="num">{bug.correctedAnswer}</strong>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

function BlindMixPairCard({
  item,
  entry,
  positionLabel,
  onPairFinished,
}: {
  item: ContrastTwinItem;
  entry: TwinQueueEntry;
  positionLabel: string;
  onPairFinished: (allCorrect: boolean) => void;
}) {
  const [pickLeft, setPickLeft] = useState<number | null>(null);
  const [pickRight, setPickRight] = useState<number | null>(null);
  const [reported, setReported] = useState(false);

  // При пересдаче (inverted: true) меняем местами Б → А, чтобы ученик различал смысл, а не позицию!
  const leftCard = entry.inverted ? item.cardB : item.cardA;
  const rightCard = entry.inverted ? item.cardA : item.cardB;

  const bothTried = pickLeft !== null && pickRight !== null;
  const bothRight =
    bothTried &&
    pickLeft === leftCard.correctIndex &&
    pickRight === rightCard.correctIndex;

  const commitPick = (side: 'left' | 'right', idx: number) => {
    const nextLeft = side === 'left' ? (pickLeft ?? idx) : pickLeft;
    const nextRight = side === 'right' ? (pickRight ?? idx) : pickRight;
    if (side === 'left' && pickLeft === null) setPickLeft(idx);
    if (side === 'right' && pickRight === null) setPickRight(idx);

    if (nextLeft !== null && nextRight !== null && !reported) {
      setReported(true);
      const ok =
        nextLeft === leftCard.correctIndex && nextRight === rightCard.correctIndex;
      if (ok) {
        progressActions.markDone(`mix:${item.id}`, 10);
      }
      onPairFinished(ok);
    }
  };

  const renderHalf = (
    label: string,
    card: ContrastTwinItem['cardA'],
    picked: number | null,
    onPick: (idx: number) => void,
  ) => (
    <div className="card-subtle space-y-2.5 flex flex-col justify-between">
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide lab-muted">{label}</div>
        <p className="m-0 text-sm">{card.prompt}</p>
        <div className="text-sm font-semibold">{card.question}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {card.options.map((opt, idx) => {
            const isChosen = picked === idx;
            const isRight = idx === card.correctIndex;
            let border = 'var(--bd-strong)';
            let bg = 'var(--solid)';
            if (picked !== null) {
              if (isRight) {
                border = 'var(--ct)';
                bg = 'var(--ct-soft)';
              } else if (isChosen) {
                border = 'var(--bad)';
                bg = 'var(--bad-soft)';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={picked !== null && !isChosen && !isRight}
                className="btn btn-sm justify-start text-left"
                style={{ borderColor: border, background: bg }}
                onClick={() => onPick(idx)}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {picked !== null && (
        <div className="pt-2 border-t border-[var(--bd)] space-y-1.5 text-xs">
          <div style={{ color: picked === card.correctIndex ? 'var(--ct)' : 'var(--bad)' }}>
            {picked === card.correctIndex ? 'Верно.' : `Верный ответ: ${card.options[card.correctIndex]}.`}
          </div>
          <div className="lab-muted">{card.explanation}</div>
          <div className="katex-display-wrap">
            <ChemFormula tex={card.formulaTex} />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <article className="card space-y-3" data-twin-inverted={entry.inverted ? 'true' : 'false'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="lab-h3 text-base">
          {bothTried
            ? item.pairTitle
            : `${positionLabel} · Без ярлыка темы${entry.retryNumber > 0 ? ' (повтор в обратном порядке Б → А)' : ''}`}
        </h3>
        <span className="text-xs lab-muted">Часть {item.part}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {renderHalf('Ситуация А', leftCard, pickLeft, (i) => commitPick('left', i))}
        {renderHalf('Ситуация Б', rightCard, pickRight, (i) => commitPick('right', i))}
      </div>

      {bothTried && (
        <div className="space-y-2">
          <div className="card-tint-ac text-sm">
            <strong>Правило различения: </strong>
            {item.contrastRule}
          </div>
          {!bothRight && entry.retryNumber < 2 && (
            <div className="card-tint-co text-xs">
              Пара поставлена в очередь на повтор через 2 карточки в обратном порядке (Б → А), чтобы закрепить выбор закона, а не позицию кнопки.
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function TrainerView({
  mode,
  onModeChange,
}: {
  mode: TrainerMode;
  onModeChange: (m: TrainerMode) => void;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const [mixPart, setMixPart] = useState<1 | 2>(1);
  const [bugFilter, setBugFilter] = useState<'all' | 'photo' | 'tables'>('all');
  const [problemFilter, setProblemFilter] = useState<'all' | 'week1' | 'photo'>('all');
  const [problemStatus, setProblemStatus] = useState<'all' | 'todo' | 'done'>('all');
  const [problemQuery, setProblemQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');

  const part1Pairs = useMemo(() => BLIND_MIX_PAIRS.filter((p) => p.part === 1), []);
  const part2Pairs = useMemo(() => BLIND_MIX_PAIRS.filter((p) => p.part === 2), []);

  const [queue1, setQueue1] = useState<TwinQueueEntry[]>(() => createInitialTwinQueue(part1Pairs));
  const [queue2, setQueue2] = useState<TwinQueueEntry[]>(() => createInitialTwinQueue(part2Pairs));

  const pairById = useMemo(
    () => new Map(BLIND_MIX_PAIRS.map((p) => [p.id, p])),
    [],
  );

  const visibleAuditedBugs = useMemo(() => {
    if (bugFilter === 'photo') return AUDITED_BUGS_14.filter((b) => b.id.startsWith('audit-pt'));
    if (bugFilter === 'tables') return AUDITED_BUGS_14.filter((b) => b.id.startsWith('audit-tbl'));
    return AUDITED_BUGS_14;
  }, [bugFilter]);

  const allProblems = useMemo(() => {
    const out: { id: string; topicId: string; source: 'week1' | 'photo'; title: string; condition: string }[] = [];
    for (const wd of WEEK1_PROBLEMS) {
      for (const p of wd.problems) {
        out.push({
          id: `W1-D${wd.day}-${p.id}`,
          topicId: wd.topicId,
          source: 'week1',
          title: `Неделя 1 · День ${wd.day} · ${p.id}`,
          condition: p.condition,
        });
      }
    }
    for (const pt of PHOTO_TASKS_33) {
      if (settings.scope === 'core32' && pt.scope === 'extended45') continue;
      out.push({
        id: `PT-${pt.id}`,
        topicId: pt.topicId,
        source: 'photo',
        title: `Фото-банк · Задача №${pt.id}`,
        condition: pt.prompt,
      });
    }
    return out;
  }, [settings.scope]);

  const topicIds = useMemo(
    () => Array.from(new Set(allProblems.map((p) => p.topicId))),
    [allProblems],
  );

  const solvedProblemCount = useMemo(
    () => allProblems.filter((p) => progress.done.includes(p.id)).length,
    [allProblems, progress.done],
  );

  const visibleProblems = useMemo(() => {
    const q = problemQuery.trim().toLowerCase();
    return allProblems.filter((p) => {
      if (problemFilter !== 'all' && p.source !== problemFilter) return false;
      if (topicFilter !== 'ALL' && p.topicId !== topicFilter) return false;
      const isDone = progress.done.includes(p.id);
      if (problemStatus === 'done' && !isDone) return false;
      if (problemStatus === 'todo' && isDone) return false;
      if (q && !p.condition.toLowerCase().includes(q) && !p.title.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allProblems, problemFilter, topicFilter, problemStatus, problemQuery, progress.done]);

  const activeQueue = mixPart === 1 ? queue1 : queue2;
  const setActiveQueue = mixPart === 1 ? setQueue1 : setQueue2;

  return (
    <div className="space-y-5">
      <header className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="lab-h1">Тренажёр</h1>
            <p className="m-0 text-sm lab-muted">
              Конструктор ОВР, охота на ошибки (5 + 14), неразрывные контрастные пары и полный задачник ПИМУ.
            </p>
          </div>
          <div className="seg-group flex-wrap">
            <button type="button" className="seg-btn" data-active={mode === 'redox'} onClick={() => onModeChange('redox')}>
              ОВР (25)
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'bugs'} onClick={() => onModeChange('bugs')}>
              Найди баг (5+14)
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'mix'} onClick={() => onModeChange('mix')}>
              Слепой микс (6+6)
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'ions'} onClick={() => onModeChange('ions')}>
              Ионы (22)
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'problems'} onClick={() => onModeChange('problems')}>
              Задачник ({solvedProblemCount}/{allProblems.length})
            </button>
          </div>
        </div>
      </header>

      {mode === 'redox' && <RedoxBuilder />}

      {mode === 'bugs' && (
        <div className="space-y-5">
          <div className="space-y-3">
            <h2 className="lab-h2">5 интерактивных карточек «Найди баг в уравнении ОВР»</h2>
            {BUG_CARDS.map((card) => (
              <BugCardWidget key={card.id} card={card} />
            ))}
          </div>

          <section className="card space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="lab-h2">Все 14 проверенных багов шпор и таблиц методички ПИМУ</h2>
                <p className="m-0 text-xs sm:text-sm lab-muted">
                  Реальные ошибки 8 фото-задач (#10, #12, #15–#18, #24, #32) и 6 опечаток Приложений (Таблицы 3 и 8). Кликни по сломанному шагу — формула исправления откроется после выбора.
                </p>
              </div>
              <div className="seg-group flex-wrap">
                <button type="button" className="seg-btn" data-active={bugFilter === 'all'} onClick={() => setBugFilter('all')}>
                  Все (14)
                </button>
                <button type="button" className="seg-btn" data-active={bugFilter === 'photo'} onClick={() => setBugFilter('photo')}>
                  Фото-задачи (8)
                </button>
                <button type="button" className="seg-btn" data-active={bugFilter === 'tables'} onClick={() => setBugFilter('tables')}>
                  Таблицы 3 и 8 (6)
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {visibleAuditedBugs.map((bug) => (
                <AuditedBugCard key={bug.id} bug={bug} />
              ))}
            </div>
          </section>

          <section className="card space-y-3">
            <h2 className="lab-h2">Сводная таблица опечаток методички ({ERRATA_ALLOWLIST.length})</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Таблица</th>
                    <th>Вещество</th>
                    <th>Поле</th>
                    <th>В скане</th>
                    <th>Исправлено в платформе</th>
                  </tr>
                </thead>
                <tbody>
                  {ERRATA_ALLOWLIST.map((e, i) => (
                    <tr key={i}>
                      <td>{e.table}</td>
                      <td>{e.subject}</td>
                      <td>{e.field}</td>
                      <td style={{ color: 'var(--bad)' }}>{e.scanValue}</td>
                      <td style={{ color: 'var(--ct)' }}>{e.correctedValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {mode === 'mix' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="m-0 text-sm lab-muted">
              Неразрывные пары-двойники без ярлыка темы. Ошибся хотя бы в одной половине — пара вернётся через 2 карточки в обратном порядке (Б → А).
            </p>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={mixPart === 1} onClick={() => setMixPart(1)}>
                Часть 1 (Т1–Т6)
              </button>
              <button type="button" className="seg-btn" data-active={mixPart === 2} onClick={() => setMixPart(2)}>
                Часть 2 (Т7–EXT)
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {activeQueue.map((entry, idx) => {
              const item = pairById.get(entry.pairId);
              if (!item) return null;
              return (
                <BlindMixPairCard
                  key={entry.uid}
                  item={item}
                  entry={entry}
                  positionLabel={`Пара ${idx + 1} из ${activeQueue.length}`}
                  onPairFinished={(allCorrect) => {
                    if (!allCorrect) {
                      setActiveQueue((prev) => scheduleTwinRetry(prev, idx, entry, 2));
                    }
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {mode === 'ions' && <IonReactionsQuiz />}

      {mode === 'problems' && (
        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="seg-group flex-wrap">
                <button type="button" className="seg-btn" data-active={problemFilter === 'all'} onClick={() => setProblemFilter('all')}>
                  Все ({allProblems.length})
                </button>
                <button type="button" className="seg-btn" data-active={problemFilter === 'week1'} onClick={() => setProblemFilter('week1')}>
                  Неделя 1 (27)
                </button>
                <button type="button" className="seg-btn" data-active={problemFilter === 'photo'} onClick={() => setProblemFilter('photo')}>
                  Фото-банк
                </button>
              </div>
              <div className="seg-group">
                <button type="button" className="seg-btn" data-active={problemStatus === 'all'} onClick={() => setProblemStatus('all')}>
                  Все
                </button>
                <button type="button" className="seg-btn" data-active={problemStatus === 'todo'} onClick={() => setProblemStatus('todo')}>
                  Нерешённые ({allProblems.length - solvedProblemCount})
                </button>
                <button type="button" className="seg-btn" data-active={problemStatus === 'done'} onClick={() => setProblemStatus('done')}>
                  Решённые ({solvedProblemCount})
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                className="chem-input chem-input-sans text-sm flex-1 min-w-[200px]"
                placeholder="Поиск по условию (pH, осмос, буфер, BaCl₂, АТФ...)"
                value={problemQuery}
                onChange={(e) => setProblemQuery(e.target.value)}
              />
              <label className="text-sm flex items-center gap-2 shrink-0">
                <span className="lab-muted">Тема:</span>
                <select className="select-input" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
                  <option value="ALL">Все темы</option>
                  {topicIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-3">
            {visibleProblems.length === 0 ? (
              <div className="card text-sm lab-muted">
                По текущему фильтру задач не найдено — сбрось фильтр или строку поиска.
              </div>
            ) : (
              visibleProblems.map((p) => {
                const spec = getTaskSpec(p.id);
                if (!spec) return null;
                return <ProblemCard key={p.id} spec={spec} title={p.title} condition={p.condition} />;
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
