/** Полоса .bar: доля (0..1) + подпись. */
export function Bar({ frac, label }: { frac: number; label?: string }) {
  const p = Math.max(0, Math.min(1, Number.isFinite(frac) ? frac : 0));
  return (
    <div>
      {label ? (
        <div className="spread" style={{ fontSize: 12.5, marginBottom: 3 }}>
          <span className="muted">{label}</span>
          <span className="muted">{Math.round(p * 100)}%</span>
        </div>
      ) : null}
      <div className="bar">
        <span style={{ width: `${p * 100}%` }} />
      </div>
    </div>
  );
}
