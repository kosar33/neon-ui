/** Тонкий прогресс-бар с семантическим акцентом (без pill-шума). */
export function Bar({
  value,
  max,
  tone = 'ac',
  label,
}: {
  value: number;
  max: number;
  tone?: 'ac' | 'ct' | 'co' | 'bad';
  label?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const color =
    tone === 'ct' ? 'var(--ct)' : tone === 'co' ? 'var(--co)' : tone === 'bad' ? 'var(--bad)' : 'var(--ac)';

  return (
    <div className="w-full space-y-1">
      {label && (
        <div className="flex items-center justify-between text-xs lab-muted">
          <span>{label}</span>
          <span className="num font-semibold" style={{ color: 'var(--tx)' }}>
            {Math.round(value)} / {max}
          </span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full"
        style={{ background: 'var(--fld)' }}
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
