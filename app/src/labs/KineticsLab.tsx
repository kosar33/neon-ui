/** Кинетика: распределение Максвелла–Больцмана с log-лупой (День 5–6). */
import { useMemo, useState } from 'react';
import { mbShapeLog10, zoomRightBound, halfLife, decayTime } from '../lib/kinetics';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';

export function KineticsLab() {
  const [EJ, setEJ] = useState('50');
  const [TK, setTK] = useState('310');
  const [tHalf, setTHalf] = useState('8');
  const [frac, setFrac] = useState('0.9');

  const shape = useMemo(() => {
    const e = Number(EJ);
    const t = Number(TK);
    if (!(e > 0) || !(t > 0)) return null;
    return { logY: mbShapeLog10(e, t, 0), right: zoomRightBound(e, t) };
  }, [EJ, TK]);

  const decay = useMemo(() => {
    const h = Number(tHalf);
    const f = Number(frac);
    if (!(h > 0) || !(f > 0) || f >= 1) return null;
    return { t: decayTime(h, f, 'iupac'), tPimu: decayTime(h, f, 'pimu'), hl: halfLife(1, 1, 1, 'iupac') };
  }, [tHalf, frac]);

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>E, кДж/моль</span>
          <Capsule value={EJ} onChange={setEJ} editable tone="S" unit="кДж/моль" />
          <span className="muted" style={{ fontSize: 12.5 }}>T, K</span>
          <Capsule value={TK} onChange={setTK} editable tone="M" unit="K" />
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Log-лупа хвоста</strong>
        {shape ? (
          <>
            <svg viewBox="0 0 200 90" style={{ width: '100%', height: 90 }} role="img" aria-label="Хвост распределения">
              <line x1="10" y1="80" x2="190" y2="80" stroke="var(--grid)" strokeWidth="1" />
              <rect x="10" y={80 + shape.logY * 6} width="180" height={-shape.logY * 6} fill="var(--ac)" opacity="0.25" />
              <line x1="10" y1="10" x2="190" y2="10" stroke="var(--coral)" strokeWidth="1" strokeDasharray="3 3" />
            </svg>
            <div style={{ marginTop: 8 }}>
              <Pair a={['lg(доля хвоста)', shape.logY.toFixed(2)]} b={['правая граница', `${shape.right.toFixed(1)} кДж/моль`]} />
            </div>
          </>
        ) : (
          <p className="muted" style={{ fontSize: 13.5 }}>Задайте E и T.</p>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>t½, сут</span>
          <Capsule value={tHalf} onChange={setTHalf} editable tone="r" unit="сут" />
          <span className="muted" style={{ fontSize: 12.5 }}>доля распада</span>
          <Capsule value={frac} onChange={setFrac} editable tone="r" />
        </div>
        {decay ? (
          <div style={{ marginTop: 8 }}>
            <Pair a={['t (iupac, ln2)', `${decay.t.toFixed(3)} сут`]} b={['t (pimu, 0.69)', `${decay.tPimu.toFixed(3)} сут`]} />
          </div>
        ) : (
          <p className="muted" style={{ fontSize: 13.5 }}>Задайте t½ и долю (0..1).</p>
        )}
      </div>
    </div>
  );
}
