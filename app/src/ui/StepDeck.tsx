/** Сворачиваемые шаги вывода (глубина ≤ 2) с живым однострочным числовым резюме при сворачивании
 *  (против Transient Information Effect). Ручное открытие не закрывает соседние шаги. */
import { useState, type ReactNode } from 'react';

export interface DeckStep {
  id: string;
  badge?: string;
  title: string;
  /** Живое однострочное резюме, видимое в свёрнутом состоянии. */
  summary: ReactNode;
  body: ReactNode;
  defaultOpen?: boolean;
}

export function StepDeck({ steps }: { steps: DeckStep[] }) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const s of steps) init[s.id] = Boolean(s.defaultOpen);
    return init;
  });

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-2.5">
      {steps.map((step, idx) => {
        const isOpen = Boolean(openIds[step.id]);
        return (
          <div key={step.id} className="card-subtle p-0 overflow-hidden">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              style={{ background: 'transparent', border: 0, color: 'var(--tx)', cursor: 'pointer' }}
              onClick={() => toggle(step.id)}
              aria-expanded={isOpen}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="num text-xs font-bold" style={{ color: 'var(--ac)' }}>
                    {step.badge ?? `0${idx + 1}`}
                  </span>
                  <span className="truncate">{step.title}</span>
                </div>
                {!isOpen && (
                  <div className="num truncate text-xs lab-muted">{step.summary}</div>
                )}
              </div>
              <span className="text-xs lab-muted shrink-0" aria-hidden="true">
                {isOpen ? 'Свернуть ▲' : 'Раскрыть ▼'}
              </span>
            </button>
            {isOpen && (
              <div className="border-t px-4 py-3.5" style={{ borderColor: 'var(--bd)' }}>
                {step.body}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
