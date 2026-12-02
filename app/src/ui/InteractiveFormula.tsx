/** Интерактивная формула: каждый объект/переменная прямо ВНУТРИ формулы кликабелен!
 *  - При нажатии на любую букву или коэффициент (C, 1000, ρ, ω, M, n, m, C_н, T, V₁ и т.д.)
 *    под формулой плавно раскрывается карточка смысла (в потоке документа — НИКОГДА не обрезается overflow!)
 *  - Для переменных из прошлых шагов/дней есть рабочая кнопка прямого перехода к опыту, где буква была введена. */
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
}: {
  parts: FormulaPart[];
  caption?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const allTokens = collectTokens(parts);
  const activeToken = allTokens.find((t) => t.id === activeId) ?? null;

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
      return (
        <button
          key={key}
          type="button"
          className="if-token"
          data-active={isSelected ? 'true' : 'false'}
          data-has-jump={token.onJump ? 'true' : 'false'}
          aria-pressed={isSelected}
          title={`${token.label} — нажми, чтобы раскрыть`}
          onClick={() => setActiveId((prev) => (prev === token.id ? null : token.id))}
        >
          <ChemFormula tex={token.tex} />
        </button>
      );
    });

  return (
    <div className="if-wrap space-y-2.5">
      <div className="if-formula" role="group" aria-label="Интерактивная формула">
        {renderParts(parts, 'root')}
      </div>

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
        <div className="text-[11px] text-center lab-muted">{caption}</div>
      )}
    </div>
  );
}
