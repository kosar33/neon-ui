/** Универсальная карточка задачи:
 *  - Anti-Spoiler: ответ и разбор скрыты до первой попытки;
 *  - BKT Example Fading (Renkl): P(L)<0.5 полный разбор-пример, 0.5–0.8 последний шаг скрыт, >0.8 в кнопке безопасности;
 *  - Реальная проверка через gradeAnswer (core/diagnose.ts) + parseChemNumber;
 *  - Бесплатная пересдача при unit_conversion_retry;
 *  - Автологирование misconceptionCode в Архив ловушек;
 *  - Чек-лист «Как оформить на бумаге». */
import { useRef, useState } from 'react';
import { gradeAnswer, type GradeResult } from '../core/diagnose';
import { normalizeChemFormula } from '../core/inputParser';
import { exampleFadingLevel } from '../state/session';
import { progressActions, progressStore } from '../state/progress';
import { useStore } from '../state/store';
import type { TaskGradeSpec } from '../state/problemSpecs';
import { ChemFormula } from './ChemFormula';
import { SocraticSlot } from './SocraticSlot';

export interface ProblemCardProps {
  spec: TaskGradeSpec;
  title: string;
  condition: string;
  /** Слепой режим (контроль / экзамен): скрывает подсказки, примеры и SocraticSlot до отправки. */
  blindMode?: boolean;
  onSolved?: (correct: boolean) => void;
}

export function ProblemCard({
  spec,
  title,
  condition,
  blindMode = false,
  onSolved,
}: ProblemCardProps) {
  const progress = useStore(progressStore);
  const alreadyDone = progress.done.includes(spec.id);
  const bkt = progress.bkt[spec.topicId];
  const fading = exampleFadingLevel(bkt);

  const [rawInput, setRawInput] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [attempted, setAttempted] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [revealedSteps, setRevealedSteps] = useState(0);
  const [showPaper, setShowPaper] = useState(false);
  const startRef = useRef<number>(Date.now());

  const handleCheck = () => {
    const elapsedSec = Math.max(2, (Date.now() - startRef.current) / 1000);
    const tSolveRatio = elapsedSec / 60;

    if (spec.textChoices) {
      if (!selectedChoice) return;
      const normEntered = normalizeChemFormula(selectedChoice.trim());
      const ok = spec.textChoices.acceptNormalized.some(
        (acc) => normalizeChemFormula(acc) === normEntered || acc === selectedChoice,
      );
      const res: GradeResult = ok
        ? { status: 'correct', hint: 'Верный выбор!' }
        : { status: 'incorrect', hint: 'Неверный вариант. Сравни константы и знаки ΔG.' };
      setAttempted(true);
      setResult(res);
      progressActions.recordTelemetry({ tSolveRatio, attempted: true });
      if (ok) {
        progressActions.markDone(spec.id, 8);
      }
      onSolved?.(ok);
      return;
    }

    if (!spec.gradeSpec) return;
    const res = gradeAnswer(rawInput, spec.gradeSpec);
    setResult(res);

    // Бесплатная пересдача при ошибке перевода единиц — не штрафуем и не логируем ловушку
    if (res.status === 'unit_conversion_retry') {
      return;
    }

    setAttempted(true);
    progressActions.recordTelemetry({ tSolveRatio, attempted: true });

    if (res.status === 'correct') {
      progressActions.markDone(spec.id, 10);
      onSolved?.(true);
    } else {
      if (res.status === 'misconception_detected' && res.misconceptionCode) {
        progressActions.logTrap({
          code: res.misconceptionCode,
          taskId: spec.id,
          taskPrompt: condition,
          entered: rawInput.trim(),
          hint: res.hint ?? 'Проверь формулу и размерность.',
          topicId: spec.topicId,
        });
      }
      onSolved?.(false);
    }
  };

  const maxPreAttemptSteps =
    fading === 'partial' && spec.workedSteps.length > 1
      ? spec.workedSteps.length - 1
      : spec.workedSteps.length;
  const maxStepsNow = attempted ? spec.workedSteps.length : maxPreAttemptSteps;

  const handleNextHintStep = () => {
    if (revealedSteps === 0 && !attempted) {
      progressActions.recordTelemetry({ peeked: true });
    }
    setRevealedSteps((prev) => (prev >= maxStepsNow ? 0 : prev + 1));
  };

  const visibleSteps = spec.workedSteps.slice(0, Math.min(revealedSteps, maxStepsNow));

  return (
    <article className="card space-y-3.5" data-task-id={spec.id}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-sm font-semibold" style={{ color: 'var(--ac)' }}>
          {title}
        </div>
        {alreadyDone && (
          <span className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
            Решено ✓
          </span>
        )}
      </div>

      <p className="m-0 text-[15.5px] leading-relaxed">{condition}</p>

      {/* Поле ответа */}
      <div className="space-y-2">
        <label className="block text-xs font-medium lab-muted" htmlFor={`in-${spec.id}`}>
          {spec.askLabel}
        </label>
        {spec.textChoices ? (
          <div className="flex flex-wrap gap-2">
            {spec.textChoices.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`btn ${selectedChoice === opt ? 'btn-primary' : ''}`}
                onClick={() => setSelectedChoice(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={`in-${spec.id}`}
              type="text"
              inputMode="decimal"
              className="chem-input flex-1"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheck();
              }}
              placeholder={spec.placeholder}
            />
            <button type="button" className="btn btn-primary shrink-0" onClick={handleCheck}>
              Проверить
            </button>
          </div>
        )}
        {spec.textChoices && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selectedChoice}
            onClick={handleCheck}
          >
            Проверить выбор
          </button>
        )}
      </div>

      {/* Диагностика результата */}
      {result && (
        <div
          className={
            result.status === 'correct'
              ? 'card-tint-ct space-y-1'
              : result.status === 'unit_conversion_retry'
                ? 'card-tint-co space-y-1'
                : 'card-tint-bad space-y-1'
          }
          role="status"
          aria-live="polite"
        >
          <div className="text-sm font-semibold">
            {result.status === 'correct' && 'Верно! Ответ попал в допуск.'}
            {result.status === 'unit_conversion_retry' && 'Число верное — переведи единицы (бесплатная попытка)'}
            {result.status === 'misconception_detected' && 'Поймана типичная ловушка (записано в Архив)'}
            {result.status === 'incorrect' && 'Пока не совпало с эталоном'}
          </div>
          {result.hint && <div className="text-sm">{result.hint}</div>}
          {attempted && (
            <div className="pt-1 text-sm font-medium" style={{ color: 'var(--tx)' }}>
              Эталон: <span className="num font-semibold">{spec.fullAnswer}</span>
            </div>
          )}
        </div>
      )}

      {/* Пошаговая лесенка подсказок (1 шаг за клик, без слива всего решения) */}
      {(!blindMode || attempted) && spec.workedSteps.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button type="button" className="btn btn-sm" onClick={handleNextHintStep}>
            {revealedSteps === 0
              ? 'Застрял — подскажи первый шаг'
              : revealedSteps < maxStepsNow
                ? `Показать шаг ${revealedSteps + 1} из ${maxStepsNow}`
                : 'Скрыть подсказки'}
          </button>
          {attempted && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowPaper((v) => !v)}>
              {showPaper ? 'Скрыть чек-лист бумаги' : 'Как оформить на бумаге'}
            </button>
          )}
        </div>
      )}

      {visibleSteps.length > 0 && (!blindMode || attempted) && (
        <div className="space-y-2 pt-1">
          {visibleSteps.map((st, idx) => (
            <div key={idx} className="card-subtle space-y-1">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Шаг {idx + 1}. {st.label}
              </div>
              {st.formulaTex && <ChemFormula tex={st.formulaTex} display />}
              <div className="text-sm lab-muted">{st.detail}</div>
            </div>
          ))}
          {!attempted && revealedSteps >= maxStepsNow && fading === 'partial' && spec.workedSteps.length > 1 && (
            <div className="text-xs lab-muted">
              Финальный шаг скрыт — доведи расчёт до числа самостоятельно.
            </div>
          )}
        </div>
      )}

      {showPaper && attempted && (
        <div className="card-subtle space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider lab-muted">
            Чек-лист оформления на бумаге (экзамен ПИМУ)
          </div>
          <ul className="m-0 list-disc space-y-1 pl-5 text-sm">
            {spec.paperChecklist.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <SocraticSlot visible={attempted} blindMode={blindMode} topicId={spec.topicId} />
    </article>
  );
}
