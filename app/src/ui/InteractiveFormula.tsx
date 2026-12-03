/** Интерактивная формула с поддержкой режима «Дырявый конспект» (Cloze Active Recall):
 *  - В обычном режиме клик по любой букве/множителю раскрывает смысл и источник переменной.
 *  - В режиме Cloze ключевые переменные размыты (блюр) до нажатия, тренируя активное припоминание (anti-Google effect). */
import { useState } from 'react';
import { ChemFormula } from './ChemFormula';

export interface FormulaToken {
  id: string;
  tex: string;
  label: string;
  explanation: string;
  sourceLabel?: string;
  onJump?: () => void;
}

export type FormulaPart =
  | { kind: 'token'; token: FormulaToken }
  | { kind: 'op'; text: string }
  | { kind: 'frac'; num: FormulaPart[]; den: FormulaPart[] };

function collectTokens(parts: FormulaPart[], out: FormulaToken[] = []): FormulaToken[] {
  for (const part of parts) {
    if (part.kind === 'token') {
      out.push(part.token);
    } else if (part.kind === 'frac') {
      collectTokens(part.num, out);
      collectTokens(part.den, out);
    }
  }
  return out;
}

export function InteractiveFormula({
  parts,
  caption = 'Нажми на любой объект прямо в формуле — покажу смысл и откуда он взялся',
  clozeMode = false,
}: {
  parts: FormulaPart[];
  caption?: string;
  /** Режим «Дырявый конспект»: ключевые токены размыты до нажатия (активное припоминание). */
  clozeMode?: boolean;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const allTokens = collectTokens(parts);
  const activeToken = allTokens.find((t) => t.id === activeId) ?? null;

  // В Cloze-режиме скрываем правую часть (или все токены кроме первого — левой величины формулы)
  const clozeTargetIds = new Set(
    allTokens.length > 1 ? allTokens.slice(1).map((t) => t.id) : allTokens.map((t) => t.id),
  );
  const revealedCount = [...clozeTargetIds].filter((id) => revealedIds[id]).length;
  const allRevealed = clozeTargetIds.size > 0 && revealedCount >= clozeTargetIds.size;

  const toggleAllCloze = () => {
    if (allRevealed) {
      setRevealedIds({});
      setActiveId(null);
    } else {
      const next: Record<string, boolean> = {};
      for (const id of clozeTargetIds) next[id] = true;
      setRevealedIds(next);
    }
  };

  const renderParts = (items: FormulaPart[], keyPrefix: string) =>
    items.map((part, idx) => {
      const key = `${keyPrefix}-${idx}`;
      if (part.kind === 'op') {
        return (
          <span key={key} className="if-op" aria-hidden="true">
            {part.text}
          </span>
        );
      }
      if (part.kind === 'frac') {
        return (
          <span key={key} className="if-frac">
            <span className="if-num">{renderParts(part.num, `${key}-n`)}</span>
            <span className="if-den">{renderParts(part.den, `${key}-d`)}</span>
          </span>
        );
      }
      const { token } = part;
      const isSelected = activeId === token.id;
      const isClozeHidden = clozeMode && clozeTargetIds.has(token.id) && !revealedIds[token.id];

      return (
        <button
          key={key}
          type="button"
          className="if-token"
          data-active={isSelected ? 'true' : 'false'}
          data-has-jump={token.onJump ? 'true' : 'false'}
          data-cloze={isClozeHidden ? 'hidden' : clozeMode && clozeTargetIds.has(token.id) ? 'revealed' : undefined}
          aria-pressed={isSelected}
          aria-label={isClozeHidden ? `Скрытый элемент формулы (${token.label}) — нажми после припоминания` : token.label}
          title={isClozeHidden ? 'Вспомни символ и нажми, чтобы проверить' : `${token.label} — нажми, чтобы раскрыть`}
          onClick={() => {
            if (isClozeHidden) {
              setRevealedIds((prev) => ({ ...prev, [token.id]: true }));
              setActiveId(token.id);
              return;
            }
            setActiveId((prev) => (prev === token.id ? null : token.id));
          }}
        >
          <span className={isClozeHidden ? 'cloze-blur' : undefined}>
            <ChemFormula tex={token.tex} />
          </span>
        </button>
      );
    });

  return (
    <div className="if-wrap space-y-2.5">
      <div className="if-formula" role="group" aria-label="Интерактивная формула">
        {renderParts(parts, 'root')}
      </div>

      {clozeMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs lab-muted px-1">
          <span>
            Вспомни скрытые величины в уме (3–10 сек), затем нажми на размытый блок · открыто{' '}
            <strong className="num" style={{ color: 'var(--ct)' }}>
              {revealedCount}/{clozeTargetIds.size}
            </strong>
          </span>
          <button type="button" className="btn btn-sm btn-ghost" onClick={toggleAllCloze}>
            {allRevealed ? 'Скрыть снова' : 'Открыть всю формулу'}
          </button>
        </div>
      )}

      {activeToken ? (
        <div
          className="if-detail kinetic-beat"
          role="region"
          aria-live="polite"
          data-token-id={activeToken.id}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span className="if-detail-sym">
                  <ChemFormula tex={activeToken.tex} />
                </span>
                <span>{activeToken.label}</span>
              </div>
              <p className="m-0 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                {activeToken.explanation}
              </p>
              {activeToken.sourceLabel && (
                <div className="text-[11px] lab-muted pt-0.5">
                  Откуда: <strong>{activeToken.sourceLabel}</strong>
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-ghost shrink-0"
              onClick={() => setActiveId(null)}
              aria-label="Закрыть подсказку"
            >
              ✕
            </button>
          </div>

          {activeToken.onJump && activeToken.sourceLabel && (
            <div className="pt-2.5 mt-2 border-t border-[var(--bd)] flex justify-end">
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  const jump = activeToken.onJump;
                  setActiveId(null);
                  jump?.();
                }}
              >
                ↩ Перейти к шагу: {activeToken.sourceLabel}
              </button>
            </div>
          )}
        </div>
      ) : (
        !clozeMode && <div className="text-[11px] text-center lab-muted">{caption}</div>
      )}
    </div>
  );
}
