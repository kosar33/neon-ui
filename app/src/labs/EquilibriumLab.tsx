/** Равновесие ICE: сдвиг x и концентрации (День 7). */
import { useMemo, useState } from 'react';
import { solveEquilibriumICE, type IceSpecies } from '../chem/equilibrium';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';

export function EquilibriumLab() {
  const [A, setA] = useState('1');
  const [B, setB] = useState('1');
  const [K, setK] = useState('4');

  const res = useMemo(() => {
    const a = Number(A);
    const b = Number(B);
    const k = Number(K);
    if (!(a > 0) || !(b > 0) || !(k > 0)) return null;
    const species: IceSpecies[] = [
      { id: 'A', C0: a, nu: 1, side: 'reactant' },
      { id: 'B', C0: b, nu: 1, side: 'reactant' },
      { id: 'C', C0: 0, nu: 1, side: 'product' },
      { id: 'D', C0: 0, nu: 1, side: 'product' },
    ];
    try {
      return solveEquilibriumICE(species, k);
    } catch {
      return null;
    }
  }, [A, B, K]);

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>[A]₀</span>
          <Capsule value={A} onChange={setA} editable tone="S" unit="М" />
          <span className="muted" style={{ fontSize: 12.5 }}>[B]₀</span>
          <Capsule value={B} onChange={setB} editable tone="S" unit="М" />
          <span className="muted" style={{ fontSize: 12.5 }}>K</span>
          <Capsule value={K} onChange={setK} editable tone="M" />
        </div>
      </div>
      {res ? (
        <>
          <div className="card" style={{ marginTop: 12 }}>
            <div className="spread">
              <strong>ICE-таблица</strong>
              <span className="muted" style={{ fontSize: 12.5 }}>
                x = {res.x.toExponential(3)} М
              </span>
            </div>
            <div className="rs-pair" style={{ marginTop: 8 }}>
              {Object.entries(res.concentrations).map(([id, v]) => (
                <div key={id} className="rs-card">
                  <div className="muted" style={{ fontSize: 12 }}>
                    [{id}]
                  </div>
                  <div className="rs-card-val">{v.toExponential(3)} М</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <Pair a={['Q', res.Q.toExponential(3)]} b={['невязка |Q−K|/K', res.relativeError.toExponential(2)]} />
          </div>
        </>
      ) : (
        <p className="muted" style={{ fontSize: 13.5 }}>Задайте [A]₀, [B]₀ и K.</p>
      )}
    </div>
  );
}
