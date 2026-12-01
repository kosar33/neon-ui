/** Пара карточек .rs-pair. */
export function Pair({ a, b }: { a: [string, string]; b: [string, string] }) {
  return (
    <div className="rs-pair">
      <div className="rs-card">
        <div className="muted" style={{ fontSize: 12 }}>{a[0]}</div>
        <div className="rs-card-val">{a[1]}</div>
      </div>
      <div className="rs-card">
        <div className="muted" style={{ fontSize: 12 }}>{b[0]}</div>
        <div className="rs-card-val">{b[1]}</div>
      </div>
    </div>
  );
}
