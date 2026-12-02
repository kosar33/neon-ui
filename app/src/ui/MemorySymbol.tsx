/** Анти-Google-эффект: клик по уже изученному символу (m, M, ρ, ω, n, C, C_m)
 *  НЕ вываливает готовое определение в попапе — вместо этого активирует пространственный след памяти
 *  и предлагает вернуться к опыту, где символ был введён. */
import { useState } from 'react';
import { ChemFormula } from './ChemFormula';

export interface MemorySymbolProps {
  tex: string;
  introducedInLabel: string;
  onJumpBack: () => void;
}

export function MemorySymbol({ tex, introducedInLabel, onJumpBack }: MemorySymbolProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="memory-sym"
        aria-expanded={open}
        title="Напомнить, в каком опыте мы это вводили"
      >
        <ChemFormula tex={tex} />
      </button>

      {open && (
        <span
          role="dialog"
          className="memory-popover"
        >
          <span className="block text-xs leading-snug">
            Мы вводили это в опыте «<strong>{introducedInLabel}</strong>»
          </span>
          <span className="mt-2 flex items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                setOpen(false);
                onJumpBack();
              }}
            >
              ↩ Вернуться к тому шагу
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setOpen(false)}
              aria-label="Закрыть"
            >
              ✕
            </button>
          </span>
        </span>
      )}
    </span>
  );
}
