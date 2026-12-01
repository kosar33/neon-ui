/** Весы эквивалентов и ОВР: наклон коромысла = знак ΔE (День 2–3). */
import { useMemo, useState } from 'react';
import { equivalenceLaw } from '../chem/titrimetry';
import { galvanicCellEMF, redoxDirection } from '../chem/electrochem';
import { Liters, MolPerL } from '../core/units';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';

export function EquivalentScale() {
  const [c1, setC1] = useState('0.1');
  const [v1, setV1] = useState('0.01');
  const [c2, setC2] = useState('0.05');
  const [eOx, setEOx] = useState('0.77');
  const [eRed, setERed] = useState('0.34');

  const eq = useMemo(() => {
    const a = Number(c1);
    const b = Number(v1);
    const c = Number(c2);
    if (!(a > 0) || !(b > 0) || !(c > 0)) return null;
    return equivalenceLaw(MolPerL(a), Liters(b), MolPerL(c));
  }, [c1, v1, c2]);

  const dE = Number(eOx) - Number(eRed);
  const tilt = Math.max(-1, Math.min(1, dE / 1.5));
  const angle = tilt * 18;

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>C₁</span>
          <Capsule value={c1} onChange={setC1} editable tone="S" unit="моль/л" />
          <span className="muted" style={{ fontSize: 12.5 }}>V₁</span>
          <Capsule value={v1} onChange={setV1} editable tone="S" unit="л" />
          <span className="muted" style={{ fontSize: 12.5 }}>C₂</span>
          <Capsule value={c2} onChange={setC2} editable tone="M" unit="моль/л" />
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <svg viewBox="0 0 200 90" style={{ width: '100%', height: 90 }} role="img" aria-label="Коромысло весов">
          <line x1="100" y1="10" x2="100" y2="70" stroke="var(--mu)" strokeWidth="2" />
          <g transform={`rotate(${angle} 100 14)`}>
            <line x1="30" y1="14" x2="170" y2="14" stroke="var(--ac)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="30" cy="14" r="7" fill="var(--co)" />
            <circle cx="170" cy="14" r="7" fill="var(--ct)" />
          </g>
          <circle cx="100" cy="70" r="4" fill="var(--mu)" />
        </svg>
        <div className="spread" style={{ marginTop: 4 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>наклон = ΔE = {dE.toFixed(2)} В</span>
          <span className="muted" style={{ fontSize: 12.5 }}>{redoxDirection(Number(eOx), Number(eRed)) > 0 ? '→ прямая' : '← обратная'}</span>
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>E(окисл)</span>
          <Capsule value={eOx} onChange={setEOx} editable tone="r" unit="В" />
          <span className="muted" style={{ fontSize: 12.5 }}>E(восст)</span>
          <Capsule value={eRed} onChange={setERed} editable tone="g" unit="В" />
        </div>
      </div>

      {eq ? (
        <>
          <div style={{ marginTop: 12 }}>
            <Pair a={['V₂ по закону эквивалентов', `${(eq.V2 * 1000).toFixed(2)} мл`]} b={['ЭДС элемента', `${galvanicCellEMF(Number(eOx), Number(eRed)).toFixed(3)} В`]} />
          </div>
          <div className="card" style={{ marginTop: 12 }}>
            <Trace trace={eq.trace} />
          </div>
        </>
      ) : (
        <p className="muted" style={{ fontSize: 13.5 }}>Заполните C₁, V₁, C₂ — покажем объём V₂.</p>
      )}
    </div>
  );
}
