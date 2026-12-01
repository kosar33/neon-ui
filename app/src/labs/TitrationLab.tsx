/** Живая S-кривая титрования: капли, скачок, смена цвета индикатора (Дни 3–4). */
import { useMemo, useState } from 'react';
import { generateTitrationCurve, phAtVolume, titrationJumpPH } from '../chem/protolyticSolver';
import { INDICATORS } from '../chem/titrimetry';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';

const IND_NAMES = Object.keys(INDICATORS);

function indicatorColor(pH: number, pT: number): string {
  if (pH < pT - 1) return 'var(--co)';
  if (pH > pT + 1) return 'var(--ct)';
  return 'var(--coral)';
}

export function TitrationLab() {
  const [C, setC] = useState('0.1');
  const [V, setV] = useState('0.025');
  const [pKa, setPKa] = useState('4.76');
  const [Ct, setCt] = useState('0.1');
  const [ind, setInd] = useState('фенолфталеин');

  const curve = useMemo(() => {
    const c = Number(C);
    const v = Number(V);
    const p = Number(pKa);
    const ct = Number(Ct);
    if (!(c > 0) || !(v > 0) || !(ct > 0)) return null;
    return generateTitrationCurve(c, v, p, ct, v * 2, 60);
  }, [C, V, pKa, Ct]);

  const jump = useMemo(() => {
    const c = Number(C);
    const v = Number(V);
    const p = Number(pKa);
    const ct = Number(Ct);
    if (!(c > 0) || !(v > 0) || !(ct > 0)) return null;
    try {
      return titrationJumpPH(c, v, p, ct);
    } catch {
      return null;
    }
  }, [C, V, pKa, Ct]);

  const pT = INDICATORS[ind]?.pT ?? 7;
  const last = curve && curve.length ? curve[curve.length - 1] : null;
  const color = last ? indicatorColor(last.pH, pT) : 'var(--fld)';

  const W = 320;
  const H = 140;
  const maxV = curve && curve.length ? curve[curve.length - 1].V : 1;
  const pts = (curve ?? [])
    .map((p) => `${(p.V / maxV) * W},${H - (p.pH / 14) * H}`)
    .join(' ');

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>C(кисл)</span>
          <Capsule value={C} onChange={setC} editable tone="S" unit="М" />
          <span className="muted" style={{ fontSize: 12.5 }}>V(кисл)</span>
          <Capsule value={V} onChange={setV} editable tone="S" unit="л" />
          <span className="muted" style={{ fontSize: 12.5 }}>pKa</span>
          <Capsule value={pKa} onChange={setPKa} editable tone="M" />
          <span className="muted" style={{ fontSize: 12.5 }}>C(титр)</span>
          <Capsule value={Ct} onChange={setCt} editable tone="M" unit="М" />
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>индикатор:</span>
          {IND_NAMES.map((n) => (
            <button key={n} className={`btn${ind === n ? ' btn-primary' : ''}`} onClick={() => setInd(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="spread" style={{ marginBottom: 6 }}>
          <strong>Кривая титрования</strong>
          <span className="muted" style={{ fontSize: 12.5, color }}>
            {INDICATORS[ind]?.color} · pT {pT}
          </span>
        </div>
        {pts ? (
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 150 }} role="img" aria-label="S-кривая">
            <line x1="0" y1={H} x2={W} y2={H} stroke="var(--grid)" strokeWidth="1" />
            <line x1="0" y1="0" x2="0" y2={H} stroke="var(--grid)" strokeWidth="1" />
            <polyline points={pts} fill="none" stroke="var(--ac)" strokeWidth="2.5" />
            {jump ? (
              <line
                x1={(jump.V_eq / maxV) * W}
                y1="0"
                x2={(jump.V_eq / maxV) * W}
                y2={H}
                stroke="var(--coral)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            ) : null}
          </svg>
        ) : (
          <p className="muted" style={{ fontSize: 13.5 }}>Заполните параметры — построим кривую.</p>
        )}
        {last ? (
          <div style={{ marginTop: 8 }}>
            <Pair
              a={['pH в конце', last.pH.toFixed(2)]}
              b={['V(эквив.)', jump ? `${(jump.V_eq * 1000).toFixed(2)} мл` : '—']}
            />
          </div>
        ) : null}
        {last ? (
          <div className="row" style={{ marginTop: 8 }}>
            <span className="muted" style={{ fontSize: 12.5 }}>
              капля:
            </span>
            <span
              aria-label="цвет раствора"
              style={{
                display: 'inline-block',
                width: 18,
                height: 18,
                borderRadius: '50% 50% 50% 0',
                background: color,
                transform: 'rotate(-45deg)',
              }}
            />
            <span className="muted" style={{ fontSize: 12.5 }}>
              pH = {phAtVolume(Number(C), Number(V), Number(pKa), Number(Ct), maxV).toFixed(2)}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
