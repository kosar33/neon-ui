/** Капсула .v: значение + единица. */
export interface CapsuleProps {
  value: number | string;
  unit?: string;
  tone?: 'S' | 'M' | 'r' | 'g' | 'T' | 'coral';
  editable?: boolean;
  onChange?: (v: string) => void;
  placeholder?: string;
}

export function Capsule({ value, unit, tone = 'g', editable, onChange, placeholder }: CapsuleProps) {
  return (
    <span className={`v v-${tone}`}>
      {editable ? (
        <input
          value={String(value)}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          inputMode="decimal"
        />
      ) : (
        <span>{String(value)}</span>
      )}
      {unit ? <u>{unit}</u> : null}
    </span>
  );
}
