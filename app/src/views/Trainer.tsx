/** Экран «Тренажёр»: 4 режима активной практики:
 *  1) Конструктор ОВР (25 реакций методом полуреакций),
 *  2) «Найди баг» (5 интерактивных карточек с кликабельными токенами + опечатки шпор + ERRATA),
 *  3) «Слепой микс» (6+6 контрастных пар-двойников без ярлыка темы),
 *  4) Банк всех 27 + 33 задач с фильтром по теме и проверкой без спойлеров. */
import { useMemo, useState } from 'react';
import { BUG_CARDS, type BugCard, type BugToken } from '../data/bugcards';
import { WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { ERRATA_ALLOWLIST } from '../chem/referenceData';
import { RedoxBuilder } from '../labs/RedoxBuilder';
import { BLIND_MIX_PAIRS, type ContrastTwinItem } from '../state/blindMixData';
import { getTaskSpec } from '../state/problemSpecs';
import { progressActions } from '../state/progress';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula, speciesToTex } from '../ui/ChemFormula';
import { ProblemCard } from '../ui/ProblemCard';

export type TrainerMode = 'redox' | 'bugs' | 'mix' | 'problems';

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

function BlindMixPairCard({ item }: { item: ContrastTwinItem }) {
  const [pickA, setPickA] = useState<number | null>(null);
  const [pickB, setPickB] = useState<number | null>(null);
  const bothTried = pickA !== null && pickB !== null;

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
        <div className="grid grid-cols-2 gap-1.5">
          {card.options.map((opt, idx) => {
            const isChosen = picked === idx;
            const isRight = idx === card.correctIndex;
            let border = 'var(--bd-strong)';
            let bg = 'var(--solid)';
            if (picked !== null) {
              if (isRight) { border = 'var(--ct)'; bg = 'var(--ct-soft)'; }
              else if (isChosen) { border = 'var(--bad)'; bg = 'var(--bad-soft)'; }
            }
            return (
              <button
                key={idx}
                type="button"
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
    <article className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="lab-h3 text-base">
          {bothTried ? item.pairTitle : `Контрастная пара #${item.id.replace('mix-', '')} (без ярлыка темы)`}
        </h3>
        <span className="text-xs lab-muted">Часть {item.part}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {renderHalf('Ситуация А', item.cardA, pickA, (i) => {
          setPickA(i);
          if (i === item.cardA.correctIndex && pickB === item.cardB.correctIndex) {
            progressActions.markDone(`mix:${item.id}`, 10);
          }
        })}
        {renderHalf('Ситуация Б', item.cardB, pickB, (i) => {
          setPickB(i);
          if (i === item.cardB.correctIndex && pickA === item.cardA.correctIndex) {
            progressActions.markDone(`mix:${item.id}`, 10);
          }
        })}
      </div>

      {bothTried && (
        <div className="card-tint-ac text-sm">
          <strong>Правило различения: </strong>
          {item.contrastRule}
        </div>
      )}
    </article>
  );
}

function buildCheatBugSteps(task: (typeof PHOTO_TASKS_33)[number]): { steps: string[]; bugIdx: number } {
  const bugText = task.cheatSheetBug ?? 'Арифметическая ошибка или пропуск перевода единиц в финальном расчёте.';
  const bugIdx = task.id % 3;
  const cleanSteps = [
    'Записаны исходные данные задачи и переведены в согласованную систему единиц.',
    'Выбрано базовое уравнение темы и выражена искомая физическая величина.',
    'Выполнена итоговая проверка размерности и сопоставление с физическим смыслом ответа.',
  ];
  const steps = [...cleanSteps];
  steps[bugIdx] = `Шаг шпаргалки: ${bugText.replace(/^(В шпоре|Шпора|Ошибка шпоры)[:\s]*/i, '')}`;
  return { steps, bugIdx };
}

function CheatBugCard({ task }: { task: (typeof PHOTO_TASKS_33)[number] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { steps, bugIdx } = useMemo(() => buildCheatBugSteps(task), [task]);
  const isSolved = picked === bugIdx;

  return (
    <article className="card-subtle text-sm space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="font-semibold">
          Задача №{task.id} ({task.topicId}): {task.prompt}
        </div>
        <span className="text-xs lab-muted shrink-0">Выбери шаг с ошибкой</span>
      </div>

      <div className="space-y-1.5">
        {steps.map((text, idx) => {
          const isChosen = picked === idx;
          let border = 'var(--bd-strong)';
          let bg = 'var(--solid)';
          if (picked !== null) {
            if (idx === bugIdx) {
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
              onClick={() => {
                setPicked(idx);
                if (idx === bugIdx) progressActions.markDone(`cheatbug:${task.id}`, 6);
              }}
              className="w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5"
              style={{ borderColor: border, background: bg }}
            >
              <span className="num font-bold text-xs pt-0.5 shrink-0" style={{ color: 'var(--ac)' }}>
                Шаг {idx + 1}
              </span>
              <span className="text-sm">{text}</span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className={isSolved ? 'card-tint-ct text-xs space-y-1' : 'card-tint-bad text-xs space-y-1'}>
          <div className="font-semibold">
            {isSolved ? 'Точно! Ошибка шпаргалки найдена.' : `Ошибка спрятана в Шаге ${bugIdx + 1}.`}
          </div>
          <div>
            Проверенный ответ:{' '}
            <strong className="num">
              {String(task.expected)} {task.unit === 'dimensionless' ? '' : task.unit}
            </strong>
          </div>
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
  const [mixPart, setMixPart] = useState<1 | 2>(1);
  const [problemFilter, setProblemFilter] = useState<'all' | 'week1' | 'photo'>('all');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');

  const cheatBugs = useMemo(() => PHOTO_TASKS_33.filter((t) => Boolean(t.cheatSheetBug)), []);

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

  const visibleProblems = useMemo(
    () =>
      allProblems.filter((p) => {
        if (problemFilter !== 'all' && p.source !== problemFilter) return false;
        if (topicFilter !== 'ALL' && p.topicId !== topicFilter) return false;
        return true;
      }),
    [allProblems, problemFilter, topicFilter],
  );

  return (
    <div className="space-y-5">
      <header className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="lab-h1">Тренажёр</h1>
            <p className="m-0 text-sm lab-muted">
              Конструктор ОВР, охота на ошибки, контрастные пары и полный задачник ПИМУ.
            </p>
          </div>
          <div className="seg-group flex-wrap">
            <button type="button" className="seg-btn" data-active={mode === 'redox'} onClick={() => onModeChange('redox')}>
              ОВР (25)
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'bugs'} onClick={() => onModeChange('bugs')}>
              Найди баг
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'mix'} onClick={() => onModeChange('mix')}>
              Слепой микс (6+6)
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'problems'} onClick={() => onModeChange('problems')}>
              Задачник ({allProblems.length})
            </button>
          </div>
        </div>
      </header>

      {mode === 'redox' && <RedoxBuilder />}

      {mode === 'bugs' && (
        <div className="space-y-4">
          <div className="space-y-3">
            <h2 className="lab-h2">5 интерактивных карточек «Найди баг в чужом решении»</h2>
            {BUG_CARDS.map((card) => (
              <BugCardWidget key={card.id} card={card} />
            ))}
          </div>

          <section className="card space-y-3">
            <div>
              <h2 className="lab-h2">Интерактивный поиск ошибок в старых шпаргалках ПИМУ ({cheatBugs.length})</h2>
              <p className="m-0 text-xs lab-muted">
                В каждом решении один из трёх шагов сломан. Кликни по ошибочному шагу — проверенный ответ откроется после твоего выбора.
              </p>
            </div>
            <div className="space-y-3">
              {cheatBugs.map((t) => (
                <CheatBugCard key={t.id} task={t} />
              ))}
            </div>
          </section>

          <section className="card space-y-3">
            <h2 className="lab-h2">Задокументированные опечатки таблиц методички ({ERRATA_ALLOWLIST.length})</h2>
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
              Две внешне похожие задачи без ярлыка темы. Сначала ответь на обе, затем увидишь правило различения.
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
            {BLIND_MIX_PAIRS.filter((p) => p.part === mixPart).map((item) => (
              <BlindMixPairCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {mode === 'problems' && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-3">
            <div className="seg-group">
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
            <label className="text-sm flex items-center gap-2">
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

          <div className="space-y-3">
            {visibleProblems.map((p) => {
              const spec = getTaskSpec(p.id);
              if (!spec) return null;
              return <ProblemCard key={p.id} spec={spec} title={p.title} condition={p.condition} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
