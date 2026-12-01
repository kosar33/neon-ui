/** Осмос: живой эритроцит (День 7B) — плазмолиз / гемолиз. */
import { useMemo, useState } from 'react';
import { osmoticPressure_kPa, classifyTonicityByPressure_kPa } from '../chem/colligative';
import { Capsule } from '../ui/Capsule';
import { Pair } from '../ui/Pair';

const TONE_COLOR: Record<string, string> = {
  isotonic: 'var(--ct)',
  hypotonic_hemolysis: 'var(--coral)',
  hypertonic_plasmolysis: 'var(--co)',
};

export function OsmosisLab() {
  const [C, setC] = useState('0.15');
  const [i, setI] = useState('1');
  const [T, setT] = useState('310');

  const p = useMemo(() => {
    const c = Number(C);
    const ii = Number(i);
    const t = Number(T);
    if (!(c >= 0) || !(ii >= 0) || !(t > 0)) return null;
    return osmoticPressure_kPa(c, t, ii, 'pimu');
  }, [C, i, T]);

  const tone = p === null ? null : classifyTonicityByPressure_kPa(p);
  const r = tone === 'hypotonic_hemolysis' ? 1.25 : tone === 'hypertonic_plasmolysis' ? 0.8 : 1;

  return (
    <div>
      <div className="card">
        <div className="row">
          <span className="muted" style={{ fontSize: 12.5 }}>C, моль/л</span>
          <Capsule value={C} onChange={setC} editable tone="S" unit="М" />
          <span className="muted" style={{ fontSize: 12.5 }}>i</span>
          <Capsule value={i} onChange={setI} editable tone="M" />
          <span className="muted" style={{ fontSize: 12.5 }}>T, K</span>
          <Capsule value={T} onChange={setT} editable tone="M" unit="K" />
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <svg viewBox="0 0 200 120" style={{ width: '100%', height: 120 }} role="img" aria-label="Эритроцит">
          <ellipse
            cx="100"
            cy="60"
            rx={40 * r}
            ry={30 * r}
            fill={tone ? TONE_COLOR[tone] : 'var(--fld)'}
            opacity="0.85"
          />
          <ellipse cx="100" cy="60" rx={26 * r} ry={18 * r} fill="var(--bg)" opacity="0.35" />
        </svg>
        <div className="spread" style={{ marginTop: 6 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>
            {tone === 'isotonic' ? 'изотонический' : tone === 'hypotonic_hemolysis' ? 'гипотонический → гемолиз' : 'гипертонический → плазмолиз'}
          </span>
          <span className="muted" style={{ fontSize: 12.5 }}>
            π = {p === null ? '—' : `${p.toFixed(1)} кПа`}
          </span>
        </div>
      </div>

      {p !== null ? (
        <div style={{ marginTop: 12 }}>
          <Pair a={['π, кПа', p.toFixed(1)]} b={['π, атм', (p / 101.325).toFixed(3)]} />
        </div>
      ) : (
        <p className="muted" style={{ fontSize: 13.5 }}>Задайте C, i и T.</p>
      )}
    </div>
  );
}
