/** Цветная капсула переменной (.v): 16.5px, min-height 42px, клик по единице фокусирует input,
 *  валидация через parseChemNumber (запятая, научная нотация) + интеграция с мобильным FocusOverlay. */
import { useEffect, useRef } from 'react';
import { parseChemNumber } from '../core/inputParser';
import { useFocusOverlay } from './FocusOverlay';

export interface CapsuleProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  unit?: string;
  tone?: 't' | 'o' | 'p' | 'a';
  role?: 'a' | 'b' | 'c' | 't' | 'n';
  step?: number;
  min?: number;
  max?: number;
  liveReadout?: string;
  width?: number;
  ariaLabel?: string;
}

function resolveTone(tone?: 't' | 'o' | 'p' | 'a', role?: 'a' | 'b' | 'c' | 't' | 'n'): 't' | 'o' | 'p' | 'a' {
  if (tone) return tone;
  if (role === 'a') return 't';
  if (role === 'b') return 'p';
  if (role === 'c' || role === 't') return 'o';
  return 'a';
}

export function Capsule({
  label,
  value,
  onChange,
  unit,
  tone,
  role,
  step = 1,
  min,
  max,
  liveReadout,
  width,
  ariaLabel,
}: CapsuleProps) {
  const effectiveTone = resolveTone(tone, role);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focusOverlay = useFocusOverlay();
  const parsed = parseChemNumber(value);
  const isInvalid = value.trim() !== '' && !parsed.ok;

  useEffect(() => {
    if (focusOverlay.active && focusOverlay.active.label === label) {
      focusOverlay.updateReadout(value, liveReadout);
    }
  }, [value, liveReadout, label]);

  const handleContainerClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 960 && liveReadout) {
      focusOverlay.open({
        label,
        unit,
        tone: effectiveTone,
        value,
        step,
        min,
        max,
        liveReadout,
        onChange,
      });
      return;
    }
    inputRef.current?.focus();
  };

  return (
    <label
      className={`v ${isInvalid ? 'bad' : effectiveTone}`}
      onClick={handleContainerClick}
      title={isInvalid ? parsed.hint : `${label}${unit ? ` (${unit})` : ''}`}
    >
      <span className="v-lbl">{label}</span>
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={width ? { width: `${width}px` } : undefined}
        aria-label={ariaLabel ?? `${label}${unit ? `, ${unit}` : ''}`}
        aria-invalid={isInvalid}
      />
      {unit && <span className="v-unit">{unit}</span>}
    </label>
  );
}
