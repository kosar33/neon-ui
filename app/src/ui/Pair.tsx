/** Карточка-пара «метрика + значение» с tabular-nums. */
import type { ReactNode } from 'react';

export function Pair({
  label,
  value,
  hint,
  sub,
  tone = 'default',
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  sub?: string;
  tone?: 'default' | 'ct' | 'co' | 'ac' | 'bad' | 'ok' | 'warn' | 'err';
}) {
  const color =
    tone === 'ct' || tone === 'ok'
      ? 'var(--ct)'
      : tone === 'co' || tone === 'warn'
        ? 'var(--co)'
        : tone === 'ac'
          ? 'var(--ac)'
          : tone === 'bad' || tone === 'err'
            ? 'var(--bad)'
            : 'var(--tx)';
  const note = hint ?? sub;
  return (
    <div className="card-subtle flex flex-col justify-between gap-1">
      <div className="text-xs lab-muted">{label}</div>
      <div className="num text-lg font-bold leading-snug" style={{ color }}>
        {value}
      </div>
      {note && <div className="text-xs lab-muted">{note}</div>}
    </div>
  );
}
