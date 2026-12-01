/** Комплексы: диссоциация по K_нест (Дни 12–13). */
import { useMemo, useState } from 'react';
import { solveComplexFormation } from '../chem/complexes';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';

export function ComplexLab() {
  const [Cc, setCc] = useState('0.1');
  const [CL, setCL] = useState('0');
  const [n, setN] = useState('2');
  const [K, setK] = useState('1e-21');

  const res = useMemo(() => {
    const a = Number(Cc);
    const b = Number(CL);
    const nn = Number(n);
    const k = Number(K);
    if (!(a > 0) || b < 0 || !(nn > 0) || !(k > 0)) return null;
    try {
      return solveComplexFormation(a, b, nn, k);
    } catch {
      return null;
    }
  }, [Cc, CL, n, K]);

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>C(комплекс)</span>
          <Capsule value={Cc} onChange={setCc} editable tone="S" unit="М" />
          <span className="muted" style={{ fontSize: 12.5 }}>C(лиганд)</span>
          <Capsule value={CL} onChange={setCL} editable tone="S" unit="М" />
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>n</span>
          <Capsule value={n} onChange={setN} editable tone="M" />
          <span className="muted" style={{ fontSize: 12.5 }}>K_нест</span>
          <Capsule value={K} onChange={setK} editable tone="M" />
        </div>
      </div>

      {res ? (
        <>
          <div className="card" style={{ marginTop: 12 }}>
            <div className="rs-pair">
              {Object.entries({ '[M]': res.x, '[MLₙ]': res.complexConc, '[L]': res.free_L }).map(([id, v]) => (
                <div key={id} className="rs-card">
                  <div className="muted" style={{ fontSize: 12 }}>
                    {id}
                  </div>
                  <div className="rs-card-val">{v.toExponential(3)} М</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <Pair a={['невязка', res.residual.toExponential(2)]} b={['итераций', String(res.iterations)]} />
          </div>
        </>
      ) : (
        <p className="muted" style={{ fontSize: 13.5 }}>Задайте C(комплекс), n и K_нест.</p>
      )}
    </div>
  );
}
