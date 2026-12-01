/** Живой мобильный Focus Overlay (< 960px), синхронизированный с window.visualViewport
 *  (--fvt, --fvh), с .rs-pair (40svh) и нижней панелью .f-bar (− / + и «Готово»). */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { parseChemNumber } from '../core/inputParser';

export interface FocusSession {
  label: string;
  unit?: string;
  tone?: 't' | 'o' | 'p' | 'a';
  value: string;
  step?: number;
  min?: number;
  max?: number;
  liveReadout?: string;
  onChange: (next: string) => void;
}

interface FocusContextValue {
  active: FocusSession | null;
  open: (session: FocusSession) => void;
  updateReadout: (value: string, liveReadout?: string) => void;
  close: () => void;
}

const FocusContext = createContext<FocusContextValue>({
  active: null,
  open: () => {},
  updateReadout: () => {},
  close: () => {},
});

export function useFocusOverlay(): FocusContextValue {
  return useContext(FocusContext);
}

export function FocusOverlayProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<FocusSession | null>(null);

  // Синхронизация --fvt, --fvh и body.kbd-open с window.visualViewport
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const vv = window.visualViewport;
    const sync = () => {
      const top = vv ? vv.offsetTop : 0;
      const height = vv ? vv.height : window.innerHeight;
      document.documentElement.style.setProperty('--fvt', `${top}px`);
      document.documentElement.style.setProperty('--fvh', `${height}px`);
      const kbdOpen = window.innerWidth < 960 && height < window.innerHeight * 0.78;
      document.body.classList.toggle('kbd-open', kbdOpen);
    };
    sync();
    vv?.addEventListener('resize', sync);
    vv?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    return () => {
      vv?.removeEventListener('resize', sync);
      vv?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      document.body.classList.remove('kbd-open');
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('focus-active', Boolean(active));
    return () => {
      document.body.classList.remove('focus-active');
    };
  }, [active]);

  const ctx: FocusContextValue = {
    active,
    open: (session) => setActive(session),
    updateReadout: (value, liveReadout) =>
      setActive((prev) => (prev ? { ...prev, value, liveReadout: liveReadout ?? prev.liveReadout } : prev)),
    close: () => setActive(null),
  };

  const nudge = (dir: -1 | 1) => {
    if (!active) return;
    const step = active.step ?? 1;
    const parsed = parseChemNumber(active.value);
    const cur = parsed.ok && parsed.value !== undefined ? parsed.value : 0;
    let next = Number((cur + dir * step).toFixed(6));
    if (active.min !== undefined) next = Math.max(active.min, next);
    if (active.max !== undefined) next = Math.min(active.max, next);
    const formatted = String(next).replace('.', ',');
    active.onChange(formatted);
    setActive((prev) => (prev ? { ...prev, value: formatted } : prev));
  };

  return (
    <FocusContext.Provider value={ctx}>
      {children}
      {active && (
        <div className="focus-overlay" role="dialog" aria-modal="true" aria-label={`Ввод значения ${active.label}`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold">{active.label}</div>
              <button type="button" className="btn btn-sm" onClick={() => setActive(null)}>
                Закрыть
              </button>
            </div>

            <div className={`v ${active.tone ?? 'a'} w-full justify-between`}>
              <span className="v-lbl">{active.label}</span>
              <input
                type="text"
                inputMode="decimal"
                autoFocus
                value={active.value}
                onChange={(e) => {
                  const v = e.target.value;
                  active.onChange(v);
                  setActive((prev) => (prev ? { ...prev, value: v } : prev));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setActive(null);
                }}
                style={{ width: '100%', textAlign: 'right' }}
                aria-label={active.label}
              />
              {active.unit && <span className="v-unit">{active.unit}</span>}
            </div>

            {active.liveReadout && (
              <div className="rs-pair space-y-1">
                <div className="text-xs lab-muted">Живой пересчёт модели</div>
                <div className="num text-base font-semibold" style={{ color: 'var(--ct)' }}>
                  {active.liveReadout}
                </div>
              </div>
            )}
          </div>

          <div className="f-bar">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn"
                onClick={() => nudge(-1)}
                aria-label="Уменьшить"
              >
                −{active.step ?? 1}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => nudge(1)}
                aria-label="Увеличить"
              >
                +{active.step ?? 1}
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setActive(null)}>
              Готово
            </button>
          </div>
        </div>
      )}
    </FocusContext.Provider>
  );
}
