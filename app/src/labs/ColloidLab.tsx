/** Коллоиды: мицелла, коагуляция, ζ-потенциал (Дни 10–11). */
import { useMemo, useState } from 'react';
import { micelleSpec, schulzeHardyCoagulation, coagulatingPower, electrophoreticMobility } from '../chem/colloids';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';

export function ColloidLab() {
  const [excess, setExcess] = useState<'KI' | 'AgNO3'>('KI');
  const [n, setN] = useState('4');
  const [x, setX] = useState('2');
  const [z, setZ] = useState('2');
  const [zeta, setZeta] = useState('50');

  const mic = useMemo(() => {
    const nn = Number(n);
    const xx = Number(x);
    if (!(nn > 0) || xx < 0 || xx > nn) return null;
    return micelleSpec(excess, nn, xx);
  }, [excess, n, x]);

  const cc = useMemo(() => {
    const zz = Number(z);
    if (!(zz >= 1)) return null;
    return { c: schulzeHardyCoagulation(zz), p: coagulatingPower(zz) };
  }, [z]);

  const mob = useMemo(() => {
    const zz = Number(zeta);
    if (!Number.isFinite(zz)) return null;
    return electrophoreticMobility(zz / 1000, 78.5, 1e-3, 'smoluchowski');
  }, [zeta]);

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>мицелла:</span>
          <button className={`btn${excess === 'KI' ? ' btn-primary' : ''}`} onClick={() => setExcess('KI')}>
            избыток KI
          </button>
          <button className={`btn${excess === 'AgNO3' ? ' btn-primary' : ''}`} onClick={() => setExcess('AgNO3')}>
            избыток AgNO₃
          </button>
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>n</span>
          <Capsule value={n} onChange={setN} editable tone="M" />
          <span className="muted" style={{ fontSize: 12.5 }}>x</span>
          <Capsule value={x} onChange={setX} editable tone="M" />
        </div>
        {mic ? (
          <div style={{ marginTop: 8 }}>
            <Pair a={['формула', mic.formula]} b={['заряд', String(mic.charge)]} />
          </div>
        ) : (
          <p className="muted" style={{ fontSize: 13.5 }}>n ≥ 1, 0 ≤ x ≤ n.</p>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>заряд z</span>
          <Capsule value={z} onChange={setZ} editable tone="r" />
          <span className="muted" style={{ fontSize: 12.5 }}>ζ, мВ</span>
          <Capsule value={zeta} onChange={setZeta} editable tone="r" unit="мВ" />
        </div>
        {cc ? (
          <div style={{ marginTop: 8 }}>
            <Pair a={['C_к (отн.)', cc.c.toExponential(3)]} b={['P = 1/C_к', cc.p.toExponential(3)]} />
          </div>
        ) : null}
        {mob !== null ? (
          <div style={{ marginTop: 8 }}>
            <Pair a={['подвижность, м²/(В·с)', mob.toExponential(3)]} b={['правило', 'Шульце–Гарди ∝ z⁻⁶']} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
