/** Живой конвертер концентраций (День 1): массовая доля ↔ молярность ↔ моляльность ↔ титр. */
import { useMemo, useState } from 'react';
import { omegaFromMasses, molarityFromOmega, molalityFromMolarity, titer, massFromVolumeDensity } from '../chem/solutions';
import { Grams, GPerMl, GPerMol, Fraction01, Liters, MolPerL } from '../core/units';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';

export function ConcentrationConverter() {
  const [mSol, setMSol] = useState('10');
  const [mSolvent, setMSolvent] = useState('90');
  const [rho, setRho] = useState('1.07');
  const [M, setM] = useState('98');

  const out = useMemo(() => {
    const ms = Number(mSol);
    const mv = Number(mSolvent);
    const r = Number(rho);
    const mm = Number(M);
    if (!(ms > 0) || !(mv > 0) || !(r > 0) || !(mm > 0)) return null;
    const w = omegaFromMasses(Grams(ms), Grams(ms + mv));
    const C = molarityFromOmega(Fraction01(w.result), GPerMl(r), GPerMol(mm));
    const cm = molalityFromMolarity(MolPerL(C.result), GPerMl(r), GPerMol(mm));
    const V = massFromVolumeDensity(Liters(1), GPerMl(r));
    const t = titer(Grams(ms), Liters(1));
    return { w, C, cm, V, t };
  }, [mSol, mSolvent, rho, M]);

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>
            масса вещества, г
          </span>
          <Capsule value={mSol} onChange={setMSol} editable tone="S" unit="г" />
          <span className="muted" style={{ fontSize: 12.5 }}>
            масса растворителя, г
          </span>
          <Capsule value={mSolvent} onChange={setMSolvent} editable tone="S" unit="г" />
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>
            плотность, г/мл
          </span>
          <Capsule value={rho} onChange={setRho} editable tone="M" unit="г/мл" />
          <span className="muted" style={{ fontSize: 12.5 }}>
            M, г/моль
          </span>
          <Capsule value={M} onChange={setM} editable tone="M" unit="г/моль" />
        </div>
      </div>

      {out ? (
        <>
          <div style={{ marginTop: 12 }}>
            <Pair a={['массовая доля ω', `${(out.w.result * 100).toFixed(2)} %`]} b={['молярность C', `${out.C.result.toFixed(3)} моль/л`]} />
          </div>
          <div style={{ marginTop: 8 }}>
            <Pair a={['моляльность Cₘ', `${out.cm.result.toFixed(3)} моль/кг`]} b={['титр T', `${out.t.result.toExponential(3)} г/мл`]} />
          </div>
          <div className="card" style={{ marginTop: 12 }}>
            <Trace trace={[...out.w.trace, ...out.C.trace, ...out.cm.trace]} />
          </div>
        </>
      ) : (
        <p className="muted" style={{ fontSize: 13.5 }}>
          Заполните все четыре значения — расчёт появится здесь.
        </p>
      )}
    </div>
  );
}
