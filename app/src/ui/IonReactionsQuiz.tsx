/** Интерактивный тренажёр 22 качественных реакций ионов (экзаменационные вопросы №36–45).
 *  Работает автономно в TrainerView (все 22 иона) и внутри TopicView для блоков EXT_BIO_S / D / P. */
import { useMemo, useState } from 'react';
import {
  buildIonQuizQuestion,
  getIonQuizItems,
  type IonGroupId,
  type IonQuizMode,
} from '../state/ionQuiz';
import { progressActions, progressStore } from '../state/progress';
import { useStore } from '../state/store';
import { Bar } from './Bar';
import { ChemFormula } from './ChemFormula';

const GROUP_LABELS: { id: IonGroupId; label: string }[] = [
  { id: 'ALL', label: 'Все (22)' },
  { id: 'EXT_BIO_S', label: 's-элементы (5)' },
  { id: 'EXT_BIO_D', label: 'd-элементы (6)' },
  { id: 'EXT_BIO_P', label: 'p-элементы (11)' },
];

export function IonReactionsQuiz({
  lockedGroup,
}: {
  /** Если передано (из TopicView), тренажёр сразу фильтрует ионы конкретной темы. */
  lockedGroup?: Exclude<IonGroupId, 'ALL'>;
}) {
  const progress = useStore(progressStore);
  const [group, setGroup] = useState<IonGroupId>(lockedGroup ?? 'ALL');
  const [mode, setMode] = useState<IonQuizMode>('guessIon');
  const [index, setIndex] = useState(0);
  const [seed, setSeed] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const activeGroup = lockedGroup ?? group;
  const items = useMemo(() => getIonQuizItems(activeGroup), [activeGroup]);
  const safeIndex = items.length > 0 ? index % items.length : 0;
  const currentItem = items[safeIndex];

  const question = useMemo(
    () => (currentItem ? buildIonQuizQuestion(currentItem, mode, seed) : null),
    [currentItem, mode, seed],
  );

  const masteredCount = useMemo(
    () => items.filter((it) => progress.done.includes(it.id)).length,
    [items, progress.done],
  );

  if (!question || !currentItem) return null;

  const isCorrect = picked === question.correctIndex;

  const goIndex = (nextIdx: number) => {
    setIndex((nextIdx + items.length) % items.length);
    setPicked(null);
  };

  const goNextUnmastered = () => {
    const start = (safeIndex + 1) % items.length;
    for (let offset = 0; offset < items.length; offset++) {
      const idx = (start + offset) % items.length;
      if (!progress.done.includes(items[idx].id)) {
        goIndex(idx);
        return;
      }
    }
    setSeed((s) => s + 1);
    goIndex(safeIndex + 1);
  };

  return (
    <div className="space-y-4" data-ion-quiz={activeGroup}>
      <section className="card space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="lab-h2">Тренажёр качественных реакций ионов (№36–45)</h2>
            <p className="m-0 text-xs sm:text-sm lab-muted">
              Активное воспроизведение реагентов, осадков, окраски пламени и мешающих ионов по канону медвузов.
            </p>
          </div>
          <div className="seg-group" role="group" aria-label="Режим тренажёра ионов">
            <button
              type="button"
              className="seg-btn"
              data-active={mode === 'guessIon'}
              onClick={() => {
                setMode('guessIon');
                setPicked(null);
              }}
            >
              Угадай ион
            </button>
            <button
              type="button"
              className="seg-btn"
              data-active={mode === 'guessEffect'}
              onClick={() => {
                setMode('guessEffect');
                setPicked(null);
              }}
            >
              Угадай эффект
            </button>
          </div>
        </div>

        {!lockedGroup && (
          <div className="seg-group flex-wrap">
            {GROUP_LABELS.map((g) => (
              <button
                key={g.id}
                type="button"
                className="seg-btn"
                data-active={group === g.id}
                onClick={() => {
                  setGroup(g.id);
                  setIndex(0);
                  setPicked(null);
                }}
              >
                {g.label}
              </button>
            ))}
          </div>
        )}

        <Bar label="Освоено ионов в наборе" value={masteredCount} max={items.length} tone="ct" />
      </section>

      <article className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ac)' }}>
            {question.promptLabel}
          </span>
          <span className="num lab-muted">
            Карточка {safeIndex + 1} из {items.length}
          </span>
        </div>

        <div className="card-subtle p-4 space-y-2">
          {mode === 'guessEffect' && (
            <div className="flex items-center gap-2 text-base font-bold">
              <span className="text-xs lab-muted font-normal">Определяемый ион:</span>
              <span className="px-2.5 py-1 rounded-lg bg-[var(--solid)] border border-[var(--bd-strong)]">
                <ChemFormula tex={currentItem.ionTex} />
              </span>
            </div>
          )}
          <div className="text-sm sm:text-base font-semibold leading-snug">{question.promptMain}</div>
          {question.promptMeta && <div className="text-xs lab-muted">{question.promptMeta}</div>}
        </div>

        <div className={mode === 'guessIon' ? 'grid grid-cols-2 sm:grid-cols-4 gap-2' : 'grid grid-cols-1 gap-2'}>
          {question.options.map((opt, idx) => {
            const isChosen = picked === idx;
            const isRight = idx === question.correctIndex;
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
                key={opt.id}
                type="button"
                disabled={picked !== null && !isChosen && !isRight}
                onClick={() => {
                  if (picked !== null) return;
                  setPicked(idx);
                  if (idx === question.correctIndex) {
                    progressActions.markDone(currentItem.id, 6);
                  }
                }}
                className={
                  mode === 'guessIon'
                    ? 'px-3 py-3 rounded-xl border text-center font-semibold cursor-pointer transition-colors'
                    : 'px-3.5 py-2.5 rounded-xl border text-left text-sm cursor-pointer transition-colors'
                }
                style={{ borderColor: border, background: bg }}
              >
                {opt.tex ? <ChemFormula tex={opt.tex} /> : opt.label}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={isCorrect ? 'card-tint-ct space-y-2 text-sm' : 'card-tint-bad space-y-2 text-sm'}>
            <div className="font-semibold flex flex-wrap items-center gap-2">
              <span>{isCorrect ? 'Верно!' : 'Проверь отличительный признак:'}</span>
              <span className="px-2 py-0.5 rounded bg-[var(--solid)] border border-[var(--bd)]">
                <ChemFormula tex={currentItem.ionTex} />
              </span>
            </div>
            <div>
              <strong>Реакция:</strong> {currentItem.reagent} → {currentItem.product}
            </div>
            {currentItem.note && <div className="text-xs lab-muted">{currentItem.note}</div>}
            {currentItem.flame && (
              <div className="text-xs">
                <strong>Окраска пламени:</strong> {currentItem.flame}
              </div>
            )}
            {currentItem.differential && (
              <div className="text-xs">
                <strong>Как отличить от двойника:</strong> {currentItem.differential}
              </div>
            )}
            {currentItem.interferes && (
              <div className="text-xs" style={{ color: 'var(--co)' }}>
                <strong>Мешают / ловушка экзамена:</strong> {currentItem.interferes}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--bd)]">
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => goIndex(safeIndex - 1)}>
            ← Предыдущий
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-sm" onClick={() => goIndex(safeIndex + 1)}>
              Следующий →
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={goNextUnmastered}>
              К неосвоенному →
            </button>
          </div>
        </div>
      </article>

      {/* Быстрая навигация по всем ионам выбранного набора (свёрнута по умолчанию, чтобы не спойлерить в режиме «Угадай ион») */}
      <details className="card">
        <summary className="cursor-pointer text-xs font-semibold lab-muted flex items-center justify-between gap-2">
          <span>Выбор иона вручную ({masteredCount}/{items.length} зачтено)</span>
          <span>раскрыть</span>
        </summary>
        <div className="flex flex-wrap gap-1.5 pt-3">
          {items.map((it, idx) => {
            const done = progress.done.includes(it.id);
            const showActive = idx === safeIndex && (mode === 'guessEffect' || picked !== null);
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => goIndex(idx)}
                className="px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors"
                style={{
                  borderColor: showActive ? 'var(--ac)' : done ? 'var(--ct)' : 'var(--bd-strong)',
                  background: done ? 'var(--ct-soft)' : showActive ? 'var(--ac-soft)' : 'var(--solid)',
                }}
              >
                <ChemFormula tex={it.ionTex} />
              </button>
            );
          })}
        </div>
      </details>
    </div>
  );
}
