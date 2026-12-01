/** Электрохимия: ЭДС, Нернст, мембранный потенциал (Дни 8–9). */
import { useMemo, useState } from 'react';
import { galvanicCellEMF, nernstPotential, membranePotential, gibbsFromEMF } from '../chem/electrochem';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';

export function ElectrochemLab() {
  const [ec, setEc] = useState('0.34');
  const [ea, setEa] = useState('-0.76');
  const [n, setN] = useState('2');
  const [E0, setE0] = useState('0.34');
  const [Q, setQ] = useState('10');
  const [cin, setCin] = useState('0.14');
  const [cout, setCout] = useState('0.005');

  const emf = galvanicCellEMF(Number(ec), Number(ea));
  const eN = useMemo(() => {
    const nn = Number(n);
    const q = Number(Q);
    if (!(nn > 0) || !(q > 0)) return null;
    return nernstPotential(Number(E0), nn, 298, q, 'pimu');
  }, [n, E0, Q]);
  const mem = useMemo(() => {
    const a = Number(cin);
    const b = Number(cout);
    if (!(a > 0) || !(b > 0)) return null;
    return membranePotential(a, b, 1, 310, 'pimu');
  }, [cin, cout]);

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>E(катод)</span>
          <Capsule value={ec} onChange={setEc} editable tone="S" unit="В" />
          <span className="muted" style={{ fontSize: 12.5 }}>E(анод)</span>
          <Capsule value={ea} onChange={setEa} editable tone="S" unit="В" />
        </div>
        <div style={{ marginTop: 8 }}>
          <Pair a={['ЭДС элемента', `${emf.toFixed(3)} В`]} b={['ΔG°', `${(gibbsFromEMF(2, emf, 'pimu') / 1000).toFixed(1)} кДж/моль`]} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>E°</span>
          <Capsule value={E0} onChange={setE0} editable tone="M" unit="В" />
          <span className="muted" style={{ fontSize: 12.5 }}>n</span>
          <Capsule value={n} onChange={setN} editable tone="M" />
          <span className="muted" style={{ fontSize: 12.5 }}>Q</span>
          <Capsule value={Q} onChange={setQ} editable tone="M" />
        </div>
        {eN !== null ? (
          <div style={{ marginTop: 8 }}>
            <Pair a={['E по Нернсту', `${eN.toFixed(4)} В`]} b={['E°', `${Number(E0).toFixed(3)} В`]} />
          </div>
        ) : null}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>C(внутри)</span>
          <Capsule value={cin} onChange={setCin} editable tone="r" unit="М" />
          <span className="muted" style={{ fontSize: 12.5 }}>C(снаружи)</span>
          <Capsule value={cout} onChange={setCout} editable tone="r" unit="М" />
        </div>
        {mem !== null ? (
          <div style={{ marginTop: 8 }}>
            <Pair a={['мембранный потенциал', `${(mem * 1000).toFixed(1)} мВ`]} b={['пропорция', 'RT/zF·ln(C_out/C_in)']} />
          </div>
        ) : null}
      </div>

      {eN !== null ? (
        <div className="card" style={{ marginTop: 12 }}>
          <Trace
            trace={[
              {
                meaning: 'Уравнение Нернста',
                symbolic: [{ type: 'tex', content: 'E = E^\\circ - \\frac{RT}{nF}\\ln Q' }],
                substitution: [{ type: 'text', content: `E° = ${E0} В, n = ${n}, Q = ${Q}` }],
                result: [{ type: 'text', content: `E = ${eN.toFixed(4)} В` }],
              },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
