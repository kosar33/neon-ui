/** Лаборатория Т9: буферные системы крови и лаборатории, Гендерсон–Хассельбах,
 *  SVG-колокол буферной ёмкости β(pH), истощение сильной кислотой и гидролиз солей. */
import { useMemo, useState } from 'react';
import {
  bufferPH,
  bufferCapacity,
  bufferAfterStrongAcid,
  saltHydrolysisPH,
  volumeForBufferShift,
} from '../chem/electrolytes';
import { PHYSIOLOGICAL_37C } from '../chem/referenceData';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { fmt as fmtNum } from '../lib/format';

const BUFFER_PRESETS = [
  { id: 'blood_hco3', label: 'Гидрокарбонатный крови (37 °C)', pKa: PHYSIOLOGICAL_37C.pK1_HCO3, cAcid: 0.0012, cBase: 0.024, pKw: PHYSIOLOGICAL_37C.pKw },
  { id: 'blood_po4', label: 'Фосфатный крови (37 °C)', pKa: PHYSIOLOGICAL_37C.pK2_HPO4, cAcid: 0.00025, cBase: 0.001, pKw: PHYSIOLOGICAL_37C.pKw },
  { id: 'acetate', label: 'Ацетатный (25 °C)', pKa: 4.76, cAcid: 0.1, cBase: 0.1, pKw: 14 },
  { id: 'ammonia', label: 'Аммиачный (pKa NH₄⁺, 25 °C)', pKa: 9.25, cAcid: 0.1, cBase: 0.1, pKw: 14 },
];

export function BufferLab() {
  const [pKaStr, setPKaStr] = useState('4.76');
  const [cAcidStr, setCAcidStr] = useState('0.1');
  const [cBaseStr, setCBaseStr] = useState('0.1');
  const [addAcidStr, setAddAcidStr] = useState('0.02');
  const [pKw, setPKw] = useState(14);

  // Расчёт объёма для сдвига ΔpH + гидролиз
  const [vBufStr, setVBufStr] = useState('0.1');
  const [dPHStr, setDPHStr] = useState('0.5');
  const [cAddStr, setCAddStr] = useState('0.1');
  const [cSaltStr, setCSaltStr] = useState('0.1');

  const calc = useMemo(() => {
    const pKa = Math.max(1, Math.min(13, parseLabNumber(pKaStr, 4.76).value));
    const cAcid = Math.max(1e-5, parseLabNumber(cAcidStr, 0.1).value);
    const cBase = Math.max(1e-5, parseLabNumber(cBaseStr, 0.1).value);
    const addH = Math.max(0, parseLabNumber(addAcidStr, 0.02).value);

    const ph0 = bufferPH(pKa, cAcid, cBase);
    const beta0 = bufferCapacity(pKa, cAcid, cBase, pKw);
    const after = bufferAfterStrongAcid(pKa, cAcid, cBase, addH);

    // Кривая β(pH) в окрестности [pKa - 2.5, pKa + 2.5] при фиксированной суммарной C = cAcid + cBase
    const Ctot = cAcid + cBase;
    const pMin = Math.max(1, pKa - 2.5);
    const pMax = Math.min(13, pKa + 2.5);
    const pts: Array<{ ph: number; b: number }> = [];
    let bMax = 1e-6;
    for (let i = 0; i <= 60; i++) {
      const ph = pMin + (i / 60) * (pMax - pMin);
      const ratio = Math.pow(10, ph - pKa);
      const ca = Ctot / (1 + ratio);
      const cb = Ctot - ca;
      const b = bufferCapacity(pKa, ca, cb, pKw);
      if (b > bMax) bMax = b;
      pts.push({ ph, b });
    }

    const vBuf = Math.max(0.001, parseLabNumber(vBufStr, 0.1).value);
    const dPH = Math.max(0.01, parseLabNumber(dPHStr, 0.5).value);
    const cAdd = Math.max(0.001, parseLabNumber(cAddStr, 0.1).value);
    const vNeededMl = volumeForBufferShift(beta0, vBuf, dPH, cAdd) * 1000;

    const cSalt = Math.max(1e-4, parseLabNumber(cSaltStr, 0.1).value);
    const pHhydr = saltHydrolysisPH(cSalt, Math.pow(10, -pKa), pKw);

    return { pKa, cAcid, cBase, addH, ph0, beta0, after, pMin, pMax, pts, bMax, vNeededMl, pHhydr };
  }, [pKaStr, cAcidStr, cBaseStr, addAcidStr, pKw, vBufStr, dPHStr, cAddStr, cSaltStr]);

  // SVG колокол β(pH)
  const W = 520;
  const H = 190;
  const padL = 46;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const xOf = (ph: number) => padL + ((ph - calc.pMin) / Math.max(0.1, calc.pMax - calc.pMin)) * (W - padL - padR);
  const yOf = (b: number) => padT + ((calc.bMax * 1.12 - b) / (calc.bMax * 1.12)) * (H - padT - padB);
  const curveD = calc.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.ph).toFixed(1)} ${yOf(p.b).toFixed(1)}`).join(' ');
  const curX = Math.max(padL, Math.min(W - padR, xOf(calc.ph0)));
  const curY = yOf(calc.beta0);

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т9 · Буферные системы, β(pH) и гидролиз</h2>
          <p className="m-0 text-sm lab-muted">
            Максимум буферной ёмкости при pH = pKa (Cкисл = Cсоли); рабочая зона pKa ± 1.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {BUFFER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPKaStr(String(p.pKa));
                setCAcidStr(String(p.cAcid));
                setCBaseStr(String(p.cBase));
                setAddAcidStr(String(Number((p.cBase * 0.2).toPrecision(2))));
                setPKw(p.pKw);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="text-sm lab-muted">
        <ChemFormula tex="\mathrm{pH} = \mathrm{p}K_a + \lg\frac{C_{\text{осн}}}{C_{\text{кисл}}},\qquad \beta = 2.303\left([\mathrm{H}^+] + [\mathrm{OH}^-] + \frac{K_a C [\mathrm{H}^+]}{(K_a + [\mathrm{H}^+])^2}\right)" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Capsule label="pKa" value={pKaStr} onChange={setPKaStr} role="c" min={1.5} max={12} step={0.05} />
        <Capsule label="C(кисл)" value={cAcidStr} onChange={setCAcidStr} unit="М" role="a" min={0.0001} max={1} step={0.01} />
        <Capsule label="C(соли/осн)" value={cBaseStr} onChange={setCBaseStr} unit="М" role="b" min={0.0001} max={1} step={0.01} />
        <Capsule label="+HCl (сильн.)" value={addAcidStr} onChange={setAddAcidStr} unit="моль/л" role="t" min={0} max={0.5} step={0.005} />
      </div>

      <div className="svg-frame p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Колокол буферной ёмкости">
          {/* Рабочая зона pKa ± 1 */}
          <rect
            x={Math.max(padL, xOf(calc.pKa - 1))}
            y={padT}
            width={Math.max(0, Math.min(W - padR, xOf(calc.pKa + 1)) - Math.max(padL, xOf(calc.pKa - 1)))}
            height={H - padT - padB}
            fill="rgba(139,133,255,0.10)"
          />
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--line-strong)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--line-strong)" />
          <line x1={xOf(calc.pKa)} y1={padT} x2={xOf(calc.pKa)} y2={H - padB} stroke="var(--accent)" strokeDasharray="4 4" />
          <text x={xOf(calc.pKa) + 4} y={padT + 12} fontSize="10.5" fill="var(--accent)">pKa = {fmtNum(calc.pKa, 2)} (β max)</text>
          <path d={curveD} fill="none" stroke="var(--v-a)" strokeWidth="2.4" />
          <circle cx={curX} cy={curY} r="5.5" fill="var(--ok)" stroke="var(--bg)" strokeWidth="2" />
          <text x={padL} y={H - 8} fontSize="10.5" fill="var(--ink-muted)">pH {fmtNum(calc.pMin, 1)}</text>
          <text x={W - padR} y={H - 8} fontSize="10.5" fill="var(--ink-muted)" textAnchor="end">pH {fmtNum(calc.pMax, 1)}</text>
          <text x="8" y={padT + 10} fontSize="10.5" fill="var(--ink-muted)">β</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <Pair label="Исходный pH" value={fmtNum(calc.ph0, 2)} tone="ok" sub={`Соотношение ${fmtNum(calc.cBase / calc.cAcid, 2)} : 1`} />
        <Pair label="Буферная ёмкость β" value={`${fmtNum(calc.beta0, 4)} моль/(л·pH)`} sub="Вкл. вклад воды [H⁺]+[OH⁻]" />
        <Pair
          label="После добавки HCl"
          value={`pH = ${fmtNum(calc.after.pH, 2)}`}
          tone={calc.after.exhausted ? 'err' : 'ok'}
          sub={calc.after.exhausted ? 'Буфер ИСЧЕРПАН (соль = 0)!' : `ΔpH = ${fmtNum(calc.after.pH - calc.ph0, 2)}`}
        />
        <Pair
          label="Гидролиз соли (C = Cсоли)"
          value={`pH = ${fmtNum(calc.pHhydr, 2)}`}
          sub={`Анион слабой к-ты (pKa = ${fmtNum(calc.pKa, 2)})`}
        />
      </div>

      <div className="border-t border-[var(--line)] pt-4 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
          Объём титранта для сдвига на ΔpH · и соль в чистой воде
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Capsule label="V(буфера)" value={vBufStr} onChange={setVBufStr} unit="л" role="a" min={0.01} max={2} step={0.05} />
          <Capsule label="ΔpH" value={dPHStr} onChange={setDPHStr} role="t" min={0.05} max={2} step={0.05} />
          <Capsule label="Cн(добавки)" value={cAddStr} onChange={setCAddStr} unit="М" role="b" min={0.01} max={2} step={0.05} />
          <Capsule label="C(соли гидр.)" value={cSaltStr} onChange={setCSaltStr} unit="М" role="c" min={0.001} max={1} step={0.05} />
          <Pair label="Нужный объём добавки" value={`${fmtNum(calc.vNeededMl, 2)} мл`} sub="V = β·Vбуф·ΔpH / Cн" />
        </div>
      </div>
    </section>
  );
}
