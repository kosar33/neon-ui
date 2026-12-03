/** Универсальная карточка задачи:
 *  - Anti-Spoiler (7 правил): в blindMode — монохромный нейтральный вид до сдачи, без ярлыка темы/закона и подсказок;
 *  - Правило трения (1 попытка до подсказок): до первой попытки кнопка подсказки требует осознанного подтверждения;
 *  - Заблокированный выбор в тестовых задачах + персистентность в tunnelHistoryStore;
 *  - 4-шаговый «Дотошный аудитор» (метод, стресс-тест, ловушка, мини-проверка) после попытки;
 *  - Мобильный «Захват и парковка» (компактная липкая полоса условия при вводе на < 768px, скрывается при .kbd-open). */
import { useEffect, useRef, useState } from 'react';
import { gradeAnswer, type GradeResult } from '../core/diagnose';
import { normalizeChemFormula } from '../core/inputParser';
import { TOPIC_AUDITOR_CHECKS } from '../data/pedagogyPack';
import { exampleFadingLevel } from '../state/session';
import { progressActions, progressStore } from '../state/progress';
import { useStore } from '../state/store';
import type { TaskGradeSpec } from '../state/problemSpecs';
import { tunnelHistoryActions, tunnelHistoryStore } from '../state/tunnelHistory';
import { ChemFormula } from './ChemFormula';

export interface ProblemCardProps {
  spec: TaskGradeSpec;
  title: string;
  condition: string;
  /** Слепой режим (контроль / экзамен / 120-XP аудит): монохром до сдачи, без подсказок и без аудитора до попытки. */
  blindMode?: boolean;
  /** Сохранять ли введённый ответ и результат в историю прохождения (по умолчанию true вне слепого контроля). */
  persist?: boolean;
  onSolved?: (correct: boolean) => void;
}

export function ProblemCard({
  spec,
  title,
  condition,
  blindMode = false,
  persist = !blindMode,
  onSolved,
}: ProblemCardProps) {
  const progress = useStore(progressStore);
  const alreadyDone = progress.done.includes(spec.id);
  const bkt = progress.bkt[spec.topicId];
  const fading = exampleFadingLevel(bkt);

  const saved = persist ? tunnelHistoryStore.get().problemCards[spec.id] : undefined;

  const [rawInput, setRawInput] = useState(saved?.rawInput ?? '');
  const [selectedChoice, setSelectedChoice] = useState<string>(saved?.selectedChoice ?? '');
  const [attempted, setAttempted] = useState(saved?.attempted ?? false);
  const [result, setResult] = useState<GradeResult | null>(saved?.result ?? null);
  const [revealedSteps, setRevealedSteps] = useState(saved?.revealedSteps ?? 0);
  const [frictionGateAsked, setFrictionGateAsked] = useState(false);
  const [showPaper, setShowPaper] = useState(false);
  const [auditorOpen, setAuditorOpen] = useState(false);
  const [auditorRevealed, setAuditorRevealed] = useState<Record<number, boolean>>({});
  const startRef = useRef<number>(Date.now());

  const auditorChecks = TOPIC_AUDITOR_CHECKS[spec.topicId] ?? [];
  const isMonochromeBlind = blindMode && !attempted;

  useEffect(() => {
    if (!persist) return;
    if (!rawInput && !selectedChoice && !attempted && !result && revealedSteps === 0) return;
    tunnelHistoryActions.saveProblemCard(spec.id, {
      rawInput,
      selectedChoice,
      attempted,
      result,
      revealedSteps,
    });
  }, [persist, spec.id, rawInput, selectedChoice, attempted, result, revealedSteps]);

  const handleCheck = () => {
    const elapsedSec = Math.max(2, (Date.now() - startRef.current) / 1000);
    const tSolveRatio = elapsedSec / 60;

    if (spec.textChoices) {
      const candidate = blindMode ? rawInput.trim() : selectedChoice;
      if (!candidate || attempted) return;
      const normEntered = normalizeChemFormula(candidate);
      const ok = spec.textChoices.acceptNormalized.some(
        (acc) => normalizeChemFormula(acc) === normEntered || acc.toLowerCase() === candidate.toLowerCase(),
      );
      const res: GradeResult = ok
        ? { status: 'correct', hint: 'Верный ответ!' }
        : { status: 'incorrect', hint: 'Не совпало с эталоном. Проверь константы, знаки ΔG и условия реакции.' };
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
    // Правило трения: до первой попытки требуем осознанного подтверждения
    if (!attempted && revealedSteps === 0 && !frictionGateAsked) {
      setFrictionGateAsked(true);
      return;
    }
    if (revealedSteps === 0 && !attempted) {
      progressActions.recordTelemetry({ peeked: true });
    }
    setFrictionGateAsked(false);
    setRevealedSteps((prev) => (prev >= maxStepsNow ? 0 : prev + 1));
  };

  const visibleSteps = spec.workedSteps.slice(0, Math.min(revealedSteps, maxStepsNow));

  return (
    <article
      className="card space-y-3.5"
      data-task-id={spec.id}
      data-blind-monochrome={isMonochromeBlind ? 'true' : undefined}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div
          className="text-sm font-semibold"
          style={{ color: isMonochromeBlind ? 'var(--tx)' : 'var(--ac)' }}
        >
          {title}
        </div>
        {!isMonochromeBlind && (alreadyDone || result?.status === 'correct') && (
          <span className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
            Решено ✓
          </span>
        )}
      </div>

      {/* Условие всегда остаётся наверху + компактный Capture & Park на узком экране */}
      <div className="capture-park-condition">
        <p className="m-0 text-[15.5px] sm:text-base leading-relaxed">{condition}</p>
      </div>

      {/* Поле ответа: в слепом режиме всегда единый текстовый/числовой ввод без MCQ-спойлеров */}
      <div className="space-y-2">
        <label className="block text-xs font-medium lab-muted" htmlFor={`in-${spec.id}`}>
          {spec.askLabel}
        </label>
        {spec.textChoices && !blindMode ? (
          <div className="flex flex-wrap gap-2">
            {spec.textChoices.options.map((opt) => {
              const locked = attempted;
              const chosen = selectedChoice === opt;
              const normOpt = normalizeChemFormula(opt.trim());
              const isRight = spec.textChoices!.acceptNormalized.some(
                (acc) => normalizeChemFormula(acc) === normOpt || acc === opt,
              );
              let border: string | undefined;
              let bg: string | undefined;
              if (locked) {
                if (isRight) {
                  border = 'var(--ct)';
                  bg = 'var(--ct-soft)';
                } else if (chosen) {
                  border = 'var(--bad)';
                  bg = 'var(--bad-soft)';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={locked}
                  data-choice-locked={locked ? 'true' : 'false'}
                  data-chosen={chosen ? 'true' : 'false'}
                  className={`btn flex-col gap-0.5 py-2 h-auto ${!locked && chosen ? 'btn-primary' : ''}`}
                  style={{
                    borderColor: border,
                    background: bg,
                    opacity: locked && !chosen && !isRight ? 0.6 : 1,
                  }}
                  onClick={() => {
                    if (!locked) setSelectedChoice(opt);
                  }}
                >
                  <span>{opt}</span>
                  {locked && chosen && (
                    <span className="text-[11px] font-semibold" style={{ color: isRight ? 'var(--ct)' : 'var(--bad)' }}>
                      {isRight ? 'Твой выбор · верно ✓' : 'Твой выбор'}
                    </span>
                  )}
                  {locked && !chosen && isRight && (
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--ct)' }}>
                      Верный ответ
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={`in-${spec.id}`}
              type="text"
              inputMode={spec.textChoices ? 'text' : 'decimal'}
              className="chem-input flex-1"
              value={rawInput}
              disabled={blindMode && attempted}
              onChange={(e) => setRawInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheck();
              }}
              placeholder={spec.placeholder}
            />
            <button
              type="button"
              className={isMonochromeBlind ? 'btn shrink-0' : 'btn btn-primary shrink-0'}
              disabled={blindMode && attempted}
              onClick={handleCheck}
            >
              {blindMode ? 'Зафиксировать ответ' : 'Проверить'}
            </button>
          </div>
        )}
        {spec.textChoices && !blindMode && !attempted && (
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

      {/* Правило трения: мягкое предупреждение перед открытием первой подсказки до попытки */}
      {frictionGateAsked && !attempted && !blindMode && (
        <div className="card-tint-co space-y-2 text-sm" role="status" aria-live="polite">
          <div className="font-semibold" style={{ color: 'var(--co)' }}>
            Правило 3 минут трения
          </div>
          <p className="m-0">
            Сначала попробуй ввести даже черновой ответ сам — мозг запоминает разбор в 2–3 раза крепче после собственной попытки.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setFrictionGateAsked(false)}>
              Попробую сам(а)
            </button>
            <button type="button" className="btn btn-sm" onClick={handleNextHintStep}>
              Уже подумал(а), открыть Шаг 1
            </button>
          </div>
        </div>
      )}

      {/* Пошаговая лесенка подсказок (1 шаг за клик) + чек-лист бумаги + 4-шаговый Дотошный аудитор */}
      {(!blindMode || attempted) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {spec.workedSteps.length > 0 && (
            <button type="button" className="btn btn-sm" onClick={handleNextHintStep}>
              {revealedSteps === 0
                ? 'Застрял — подскажи первый шаг'
                : revealedSteps < maxStepsNow
                  ? `Показать шаг ${revealedSteps + 1} из ${maxStepsNow}`
                  : 'Скрыть подсказки'}
            </button>
          )}
          {attempted && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowPaper((v) => !v)}>
              {showPaper ? 'Скрыть чек-лист бумаги' : 'Как оформить на бумаге'}
            </button>
          )}
          {attempted && !blindMode && auditorChecks.length > 0 && (
            <button
              type="button"
              className="btn btn-sm"
              data-active={auditorOpen}
              onClick={() => setAuditorOpen((v) => !v)}
            >
              {auditorOpen ? 'Скрыть «Дотошного аудитора»' : 'Дотошный аудитор (4 проверки)'}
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
          <div className="text-xs font-semibold lab-muted">
            Чек-лист оформления на бумаге (экзамен ПИМУ)
          </div>
          <ul className="m-0 list-disc space-y-1 pl-5 text-sm">
            {spec.paperChecklist.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 4-шаговый «Дотошный аудитор» (метод · стресс-тест · ловушка · мини-проверка) */}
      {auditorOpen && attempted && !blindMode && auditorChecks.length > 0 && (
        <div className="card-tint-ac space-y-3" data-auditor="true">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Дотошный аудитор · 4 проверки глубины понимания
              </div>
              <div className="text-xs lab-muted">
                Ответь вслух на каждый пункт, затем нажми, чтобы свериться.
              </div>
            </div>
            <span className="text-xs num lab-muted">
              {Object.values(auditorRevealed).filter(Boolean).length}/{auditorChecks.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {auditorChecks.map((chk, idx) => {
              const isOpen = Boolean(auditorRevealed[idx]);
              return (
                <div key={chk.kind} className="card-subtle space-y-2 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                      {chk.label}
                    </div>
                    <div className="text-sm font-medium">{chk.prompt}</div>
                  </div>
                  {isOpen ? (
                    <div className="pt-2 border-t border-[var(--bd)] space-y-1.5 text-xs sm:text-sm">
                      <div>{chk.answer}</div>
                      {chk.formulaTex && (
                        <div className="katex-display-wrap">
                          <ChemFormula tex={chk.formulaTex} />
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm self-start"
                      onClick={() => setAuditorRevealed((prev) => ({ ...prev, [idx]: true }))}
                    >
                      Показать проверку →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}
