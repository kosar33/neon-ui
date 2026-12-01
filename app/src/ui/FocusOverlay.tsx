/** Фокус-оверлей формулы: .f-box.focus-active на visualViewport + .f-bar с −/+. */
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

export function useViewportVars(active: boolean): CSSProperties {
  const [vp, setVp] = useState<{ top: number; height: number }>({ top: 0, height: 0 });
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const vv = window.visualViewport;
    const apply = () => {
      if (!vv) return;
      setVp({ top: vv.offsetTop, height: vv.height });
    };
    apply();
    vv?.addEventListener('resize', apply);
    vv?.addEventListener('scroll', apply);
    return () => {
      vv?.removeEventListener('resize', apply);
      vv?.removeEventListener('scroll', apply);
    };
  }, [active]);
  if (!active) return {};
  return {
    ['--fvt' as string]: `${vp.top}px`,
    ['--fvh' as string]: `${vp.height || 0}px`,
  } as CSSProperties;
}

export interface FocusBoxProps {
  active: boolean;
  title: string;
  onClose: () => void;
  onMinus: () => void;
  onPlus: () => void;
  meta?: ReactNode;
  children: ReactNode;
}

export function FocusBox({ active, title, onClose, onMinus, onPlus, meta, children }: FocusBoxProps) {
  const style = useViewportVars(active);
  return (
    <div className={`f-box${active ? ' focus-active' : ''}`} style={style}>
      <div className="f-head">
        <strong>{title}</strong>
        <button className="btn" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>
      </div>
      <div className="mf">{children}</div>
      {meta ? <div className="f-meta">{meta}</div> : null}
      <div className="f-bar">
        <button onClick={onMinus} aria-label="Меньше">
          −
        </button>
        <span className="muted" style={{ fontSize: 12 }}>
          масштаб
        </span>
        <button onClick={onPlus} aria-label="Больше">
          +
        </button>
      </div>
    </div>
  );
}
