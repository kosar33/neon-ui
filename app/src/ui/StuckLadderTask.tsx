/** Боевая задача с:
 *  1) Умной промежуточной диагностикой (1250 / 500 / 4,08 / 5102 и любые заданные ловушки);
 *  2) 3-шаговой лесенкой при застревании + изоморфной задачей-близнецом для честного закрытия;
 *  3) Условие задачи и искомая величина ВСЕГДА остаются видимы при нажатии «Застрял» (и на ПК, и в мобильном доке!);
 *  4) Персистентным сохранением ответов в tunnelHistoryStore — при возврате в пройденный день
 *     видно все введённые числа и пройденные шаги! */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { parseChemNumber } from '../core/inputParser';
import { tunnelHistoryActions, tunnelHistoryStore, type SavedTaskState } from '../state/tunnelHistory';
import { ChemFormula } from './ChemFormula';

export interface LadderMicroStep {
  prompt: string;
  formulaHintTex?: string;
  expected: number;
  tolerance: number;
  unit: string;
  placeholder: string;
  successNote: string;
}

export interface IntermediateDiagnostic {
  /** Значение промежуточного шага или частой ошибки (например 1250, 500, 4.08, 5102). */
  value: number;
  tolerance: number;
  /** Доброжелательная направляющая подсказка (не раскрывает финальный ответ!). */
  hint: string;
}

export interface StuckLadderSpec {
  id: string;
  title: string;
  condition: string;
  askLabel: string;
  unit: string;
  expected: number;
  tolerance: number;
  placeholder: string;
  intermediateChecks?: IntermediateDiagnostic[];
  ladder: [LadderMicroStep, LadderMicroStep, LadderMicroStep];
  twin: {
    title: string;
    condition: string;
    askLabel: string;
    unit: string;
    expected: number;
    tolerance: number;
    placeholder: string;
  };
}

export interface CheckResult {
  ok: boolean;
  valid: boolean;
  value?: number;
  hint?: string;
  isIntermediate?: boolean;
}

/** Чистая функция проверки ответа с умной промежуточной диагностикой (юнит-тестируема). */
export function diagnoseTaskAnswer(
  raw: string,
  expected: number,
  tolerance: number,
  intermediateChecks?: IntermediateDiagnostic[],
): CheckResult {
  const parsed = parseChemNumber(raw);
  if (!parsed.ok || parsed.value === undefined) {
    return { ok: false, valid: false, hint: parsed.hint ?? 'Введи число (можно через запятую).' };
  }
  const val = parsed.value;
  if (Math.abs(val - expected) <= tolerance) {
    return { ok: true, valid: true, value: val };
  }
  if (intermediateChecks) {
    for (const ic of intermediateChecks) {
      if (Math.abs(val - ic.value) <= ic.tolerance) {
        return { ok: false, valid: true, value: val, hint: ic.hint, isIntermediate: true };
      }
    }
  }
  return {
    ok: false,
    valid: true,
    value: val,
    hint: 'Пока не совпало. Проверь единицы или нажми «Застрял — подскажи первый шаг».',
  };
}

type MobileDockTarget =
  | { kind: 'main' }
  | { kind: 'ladder'; idx: number }
  | { kind: 'twin' };

function readInitialTask(taskId: string): SavedTaskState {
  const saved = tunnelHistoryStore.get().tasks[taskId];
  if (saved) return saved;
  return {
    mainInput: '',
    mainStatus: 'idle',
    mainError: '',
    ladderOpen: false,
    ladderStepIdx: 0,
    ladderInputs: ['', '', ''],
    ladderDone: [false, false, false],
    ladderFeedback: '',
    twinInput: '',
    twinStatus: 'idle',
    twinError: '',
  };
}

export function StuckLadderTask({
  spec,
  onMastered,
}: {
  spec: StuckLadderSpec;
  onMastered: (viaTwin: boolean) => void;
}) {
  const initial = readInitialTask(spec.id);
  const [mainInput, setMainInput] = useState(initial.mainInput);
  const [mainStatus, setMainStatus] = useState<'idle' | 'wrong' | 'intermediate' | 'solved'>(initial.mainStatus);
  const [mainError, setMainError] = useState(initial.mainError);

  // 3-шаговая лесенка
  const [ladderOpen, setLadderOpen] = useState(initial.ladderOpen);
  const [ladderStepIdx, setLadderStepIdx] = useState(initial.ladderStepIdx);
  const [ladderInputs, setLadderInputs] = useState<[string, string, string]>(initial.ladderInputs);
  const [ladderDone, setLadderDone] = useState<[boolean, boolean, boolean]>(initial.ladderDone);
  const [ladderFeedback, setLadderFeedback] = useState<string>(initial.ladderFeedback);

  // Изоморфная задача-близнец после прохождения лесенки
  const [twinInput, setTwinInput] = useState(initial.twinInput);
  const [twinStatus, setTwinStatus] = useState<'idle' | 'wrong' | 'solved'>(initial.twinStatus);
  const [twinError, setTwinError] = useState(initial.twinError);

  // Мобильный оверлей поверх visualViewport (< 960px)
  const [dockTarget, setDockTarget] = useState<MobileDockTarget | null>(null);
  const dockInputRef = useRef<HTMLInputElement | null>(null);

  // Сохраняем каждое изменение задачи, чтобы при возврате в день можно было полистать свои решения
  useEffect(() => {
    tunnelHistoryActions.saveTask(spec.id, {
      mainInput,
      mainStatus,
      mainError,
      ladderOpen,
      ladderStepIdx,
      ladderInputs,
      ladderDone,
      ladderFeedback,
      twinInput,
      twinStatus,
      twinError,
    });
  }, [
    spec.id,
    mainInput,
    mainStatus,
    mainError,
    ladderOpen,
    ladderStepIdx,
    ladderInputs,
    ladderDone,
    ladderFeedback,
    twinInput,
    twinStatus,
    twinError,
  ]);

  useEffect(() => {
    if (dockTarget) {
      document.body.classList.add('focus-active');
      requestAnimationFrame(() => dockInputRef.current?.focus());
    } else {
      document.body.classList.remove('focus-active');
    }
    return () => {
      document.body.classList.remove('focus-active');
    };
  }, [dockTarget]);

  const maybeOpenMobileDock = (target: MobileDockTarget) => {
    if (typeof window !== 'undefined' && window.innerWidth < 960) {
      setDockTarget(target);
    }
  };

  const handleMainCheck = () => {
    const res = diagnoseTaskAnswer(mainInput, spec.expected, spec.tolerance, spec.intermediateChecks);
    if (!res.valid) {
      setMainStatus('wrong');
      setMainError(res.hint ?? 'Введи число.');
      return;
    }
    if (res.ok) {
      setMainStatus('solved');
      setMainError('');
      setDockTarget(null);
      onMastered(false);
    } else if (res.isIntermediate) {
      setMainStatus('intermediate');
      setMainError(res.hint ?? '');
    } else {
      setMainStatus('wrong');
      setMainError(res.hint ?? 'Пока не совпало.');
    }
  };

  const handleLadderCheck = (idx: number) => {
    const step = spec.ladder[idx];
    const res = diagnoseTaskAnswer(ladderInputs[idx], step.expected, step.tolerance);
    if (!res.valid) {
      setLadderFeedback(res.hint ?? 'Введи число.');
      return;
    }
    if (res.ok) {
      const nextDone: [boolean, boolean, boolean] = [...ladderDone] as [boolean, boolean, boolean];
      nextDone[idx] = true;
      setLadderDone(nextDone);
      setLadderFeedback('');
      if (idx < 2) {
        setLadderStepIdx(idx + 1);
        if (dockTarget?.kind === 'ladder') {
          setDockTarget({ kind: 'ladder', idx: idx + 1 });
        }
      } else {
        setDockTarget(null);
      }
    } else {
      setLadderFeedback('Проверь арифметику именно этого шага — подсказка в формуле выше.');
    }
  };

  const allLadderDone = ladderDone[0] && ladderDone[1] && ladderDone[2];

  const handleTwinCheck = () => {
    const res = diagnoseTaskAnswer(twinInput, spec.twin.expected, spec.twin.tolerance);
    if (!res.valid) {
      setTwinStatus('wrong');
      setTwinError(res.hint ?? 'Введи число.');
      return;
    }
    if (res.ok) {
      setTwinStatus('solved');
      setTwinError('');
      setDockTarget(null);
      onMastered(true);
    } else {
      setTwinStatus('wrong');
      setTwinError('Чуть мимо — проделай те же 3 шага с новыми числами.');
    }
  };

  // Контекст для мобильного клавиатурного дока
  const renderMobileDock = () => {
    if (!dockTarget) return null;

    let title = spec.title;
    let prompt = spec.condition;
    let unit = spec.unit;
    let formulaTex: string | undefined;
    let value = mainInput;
    let placeholder = spec.placeholder;
    let feedback = mainError;
    let feedbackTone: 'bad' | 'co' = mainStatus === 'intermediate' ? 'co' : 'bad';
    let onChange = (v: string) => setMainInput(v);
    let onCheck = handleMainCheck;

    if (dockTarget.kind === 'ladder') {
      const st = spec.ladder[dockTarget.idx];
      title = `Шаг ${dockTarget.idx + 1} из 3`;
      prompt = st.prompt;
      unit = st.unit;
      formulaTex = st.formulaHintTex;
      value = ladderInputs[dockTarget.idx];
      placeholder = st.placeholder;
      feedback = ladderFeedback;
      feedbackTone = 'co';
      onChange = (v) => {
        const next: [string, string, string] = [...ladderInputs] as [string, string, string];
        next[dockTarget.idx] = v;
        setLadderInputs(next);
      };
      onCheck = () => handleLadderCheck(dockTarget.idx);
    } else if (dockTarget.kind === 'twin') {
      title = spec.twin.title;
      prompt = spec.twin.condition;
      unit = spec.twin.unit;
      value = twinInput;
      placeholder = spec.twin.placeholder;
      feedback = twinError;
      feedbackTone = 'bad';
      onChange = (v) => setTwinInput(v);
      onCheck = handleTwinCheck;
    }

    const dockEl = (
      <div className="task-kbd-dock" role="dialog" aria-modal="true" aria-label={`Ввод ответа: ${title}`}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              {title}
            </span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setDockTarget(null)}>
              Свернуть ✕
            </button>
          </div>

          {/* Условие задачи ВСЕГДА остаётся перед глазами в лесенке, чтобы все числа были под рукой! */}
          {dockTarget.kind === 'ladder' && (
            <div className="card-subtle py-2.5 px-3 space-y-1 text-xs leading-relaxed" data-dock-condition="true">
              <div className="font-semibold lab-muted">
                Условие · {spec.askLabel} ({spec.unit})
              </div>
              <p className="m-0">{spec.condition}</p>
            </div>
          )}

          <p className="m-0 text-sm leading-relaxed font-medium">{prompt}</p>

          {formulaTex && (
            <div className="card-subtle py-2 px-3 katex-display-wrap text-sm">
              <ChemFormula tex={formulaTex} />
            </div>
          )}

          {feedback && (
            <div
              className={feedbackTone === 'co' ? 'card-tint-co text-sm font-medium' : 'card-tint-bad text-sm'}
              role="alert"
            >
              {feedback}
            </div>
          )}
        </div>

        {/* Прямо над экранной клавиатурой: поле + кнопка «Проверить» */}
        <div className="pt-3 border-t border-[var(--bd)] space-y-2">
          <div className="flex items-center gap-2">
            <input
              ref={dockInputRef}
              type="text"
              inputMode="decimal"
              className="chem-input flex-1 text-base"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onCheck();
              }}
              placeholder={placeholder}
            />
            <span className="text-xs font-semibold lab-muted shrink-0">{unit}</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-primary flex-1" onClick={onCheck}>
              Проверить
            </button>
            {dockTarget.kind === 'main' && !ladderOpen && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setLadderOpen(true);
                  setDockTarget({ kind: 'ladder', idx: 0 });
                }}
              >
                Застрял (1-й шаг)
              </button>
            )}
          </div>
        </div>
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(dockEl, document.body) : dockEl;
  };

  return (
    <div className="space-y-4">
      {/* Основная задача — условие и искомая величина НИКОГДА не исчезают при открытии лесенки! */}
      <div className="card space-y-4" data-task-id={spec.id}>
        <div className="space-y-2">
          <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
            {spec.title}
          </div>
          <p className="m-0 text-[15.5px] sm:text-base leading-relaxed" data-task-condition="true">
            {spec.condition}
          </p>
          <div className="text-xs font-medium lab-muted">
            Найти: <strong style={{ color: 'var(--tx)' }}>{spec.askLabel} ({spec.unit})</strong>
          </div>
        </div>

        {/* Основное поле ответа (остаётся доступным, пока задача не решена) */}
        <div className="space-y-2">
          <label className="sr-only" htmlFor={`ladder-main-${spec.id}`}>
            {spec.askLabel} ({spec.unit})
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={`ladder-main-${spec.id}`}
              type="text"
              inputMode="decimal"
              className="chem-input flex-1"
              value={mainInput}
              onFocus={() => maybeOpenMobileDock({ kind: 'main' })}
              onChange={(e) => setMainInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleMainCheck();
              }}
              placeholder={spec.placeholder}
              disabled={mainStatus === 'solved'}
            />
            <button
              type="button"
              className="btn btn-primary shrink-0"
              onClick={handleMainCheck}
              disabled={mainStatus === 'solved'}
            >
              Проверить
            </button>
          </div>
        </div>

        {mainStatus === 'solved' && (
          <div className="card-tint-ct text-sm font-medium" role="status">
            Точно! Ответ сходится с экзаменационным эталоном ({spec.expected.toString().replace('.', ',')} {spec.unit}).
          </div>
        )}

        {mainStatus === 'intermediate' && mainError && (
          <div className="card-tint-co text-sm font-medium" role="status">
            {mainError}
          </div>
        )}

        {mainStatus === 'wrong' && mainError && (
          <div className="card-tint-bad text-sm" role="alert">
            {mainError}
          </div>
        )}

        {mainStatus !== 'solved' && !ladderOpen && (
          <div className="pt-1">
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setLadderOpen(true)}
            >
              Застрял — подскажи первый шаг
            </button>
          </div>
        )}

        {/* 3-шаговая лесенка прямо внутри той же карточки под условием задачи! */}
        {ladderOpen && mainStatus !== 'solved' && (
          <div className="pt-4 border-t border-[var(--bd)] space-y-3.5 kinetic-beat" data-ladder-panel="true">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold">Разбор по шагам (условие — прямо выше)</div>
              <span className="text-xs lab-muted num">
                Шаг {Math.min(3, ladderDone.filter(Boolean).length + 1)} из 3
              </span>
            </div>

            <div className="space-y-3">
              {spec.ladder.map((step, idx) => {
                const unlocked = idx === 0 || ladderDone[idx - 1];
                if (!unlocked) return null;
                const isDone = ladderDone[idx];
                const isCurrent = idx === ladderStepIdx && !isDone;
                return (
                  <div
                    key={idx}
                    className={isDone ? 'card-tint-ct space-y-1.5' : 'card-subtle space-y-2.5'}
                  >
                    <div className="text-sm font-medium">
                      <span className="num font-bold mr-1.5" style={{ color: isDone ? 'var(--ct)' : 'var(--ac)' }}>
                        {idx + 1}.
                      </span>
                      {step.prompt}
                    </div>
                    {step.formulaHintTex && (
                      <div className="katex-display-wrap text-sm sm:text-base">
                        <ChemFormula tex={step.formulaHintTex} />
                      </div>
                    )}
                    {isDone ? (
                      <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                        ✓ {step.successNote}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          inputMode="decimal"
                          className="chem-input flex-1"
                          value={ladderInputs[idx]}
                          onFocus={() => maybeOpenMobileDock({ kind: 'ladder', idx })}
                          onChange={(e) => {
                            const next: [string, string, string] = [...ladderInputs] as [string, string, string];
                            next[idx] = e.target.value;
                            setLadderInputs(next);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleLadderCheck(idx);
                          }}
                          placeholder={step.placeholder}
                        />
                        <button
                          type="button"
                          className="btn btn-primary shrink-0"
                          onClick={() => handleLadderCheck(idx)}
                        >
                          Проверить шаг {idx + 1}
                        </button>
                      </div>
                    )}
                    {isCurrent && ladderFeedback && (
                      <div className="text-xs" style={{ color: 'var(--bad)' }}>
                        {ladderFeedback}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Изоморфная задача-близнец для честного самостоятельного закрытия */}
      {allLadderDone && mainStatus !== 'solved' && (
        <div className="card space-y-3.5 kinetic-beat" style={{ borderColor: 'var(--ct)' }}>
          <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
            Лесенка пройдена! Закрепи честно на задаче-близнеце
          </div>
          <div className="text-sm font-semibold">{spec.twin.title}</div>
          <p className="m-0 text-[15px] leading-relaxed">{spec.twin.condition}</p>

          <div className="space-y-2">
            <label className="block text-xs font-medium lab-muted" htmlFor={`ladder-twin-${spec.id}`}>
              {spec.twin.askLabel} ({spec.twin.unit})
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={`ladder-twin-${spec.id}`}
                type="text"
                inputMode="decimal"
                className="chem-input flex-1"
                value={twinInput}
                onFocus={() => maybeOpenMobileDock({ kind: 'twin' })}
                onChange={(e) => setTwinInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTwinCheck();
                }}
                placeholder={spec.twin.placeholder}
                disabled={twinStatus === 'solved'}
              />
              <button
                type="button"
                className="btn btn-mint shrink-0"
                onClick={handleTwinCheck}
                disabled={twinStatus === 'solved'}
              >
                Закрыть задачу
              </button>
            </div>
          </div>

          {twinStatus === 'solved' && (
            <div className="card-tint-ct text-sm font-semibold" role="status">
              Близнец решён самостоятельно — навык честно засчитан!
            </div>
          )}
          {twinStatus === 'wrong' && twinError && (
            <div className="card-tint-bad text-sm" role="alert">
              {twinError}
            </div>
          )}
        </div>
      )}

      {renderMobileDock()}
    </div>
  );
}
