/** Лаборатория Т7Б: криоскопия, эбулиоскопия и осмос крови (норма ПИМУ 285–295 мОсмоль/л,
 *  740–780 кПа / 7,4–7,7 атм) с SVG-визуализатором эритроцита. */
import { useMemo, useState } from 'react';
import {
  vantHoffI,
  freezingPoint,
  boilingPoint,
  osmoticPressure_kPa,
  osmoticPressure_atm,
  tonicityReport,
  molarMassFromCryoscopy,
} from '../chem/colligative';
import { PHYSIOLOGICAL_37C } from '../chem/referenceData';
import { CONSTANTS } from '../core/units';
import { useStore } from '../state/store';
import { settingsStore } from '../state/settings';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';
import { fmt as fmtNum } from '../lib/format';

type SubMode = 'osmosis' | 'cryo';

const OSM_PRESETS = [
  { label: '0,9% NaCl (физраствор)', c: '0.154', n: '2', alpha: '0.88' },
  { label: '5% глюкоза (изотон.)', c: '0.29', n: '1', alpha: '0' },
  { label: '0,4% NaCl (гемолиз)', c: '0.068', n: '2', alpha: '0.95' },
  { label: '10% NaCl (плазмолиз)', c: '1.71', n: '2', alpha: '0.82' },
];

export function ColligativeLab() {
  const settings = useStore(settingsStore);
  const [sub, setSub] = useState<SubMode>('osmosis');

  // Осмос
  const [cStr, setCStr] = useState('0.154');
  const [nStr, setNStr] = useState('2');
  const [alphaStr, setAlphaStr] = useState('0.88');
  const [tCStr, setTCStr] = useState('37');

  // Криоскопия / эбулиоскопия
  const [cmStr, setCmStr] = useState('0.3');
  const [iCryoStr, setICryoStr] = useState('1');
  const [mSolStr, setMSolStr] = useState('9');
  const [mSolvStr, setMSolvStr] = useState('0.2');
  const [dTStr, setDTStr] = useState('0.465');

  const osm = useMemo(() => {
    const C = Math.max(0.001, parseLabNumber(cStr, 0.154).value);
    const n = Math.max(1, Math.round(parseLabNumber(nStr, 2).value));
    const alpha = Math.max(0, Math.min(1, parseLabNumber(alphaStr, 0.88).value));
    const tC = parseLabNumber(tCStr, 37).value;
    const T_K = tC + CONSTANTS[settings.preset].zeroC_K;
    const i = n === 1 ? 1 : vantHoffI(n, alpha);
    const osm_mOsm = i * C * 1000;
    const piKPa = osmoticPressure_kPa(C, T_K, i, settings.preset);
    const piAtm = osmoticPressure_atm(C, T_K, i, settings.preset);
    const report = tonicityReport(osm_mOsm, settings.preset);
    return { C, n, alpha, tC, T_K, i, osm_mOsm, piKPa, piAtm, report };
  }, [cStr, nStr, alphaStr, tCStr, settings.preset]);

  const cryo = useMemo(() => {
    const Cm = Math.max(0, parseLabNumber(cmStr, 0.3).value);
    const i = Math.max(1, parseLabNumber(iCryoStr, 1).value);
    const fr = freezingPoint(0, 1.86, Cm, i);
    const bl = boilingPoint(100, 0.52, Cm, i);
    const mSol = Math.max(0.01, parseLabNumber(mSolStr, 9).value);
    const mSolv = Math.max(0.01, parseLabNumber(mSolvStr, 0.2).value);
    const dT = Math.max(0.001, parseLabNumber(dTStr, 0.465).value);
    const M = molarMassFromCryoscopy(1.86, mSol, mSolv, dT, 1);
    return { fr, bl, M };
  }, [cmStr, iCryoStr, mSolStr, mSolvStr, dTStr]);

  const tonicityLabel =
    osm.report.osmolarity === 'isotonic'
      ? 'Изотонический (норма плазмы)'
      : osm.report.osmolarity === 'hypotonic_hemolysis'
        ? 'Гипотонический — риск гемолиза'
        : 'Гипертонический — плазмолиз (сморщивание)';

  const tonicityTone = osm.report.osmolarity === 'isotonic' ? 'ok' : osm.report.osmolarity === 'hypotonic_hemolysis' ? 'err' : 'warn';

  // Нормализованное положение на линейке осмолярности [0..600 мОсмоль/л]
  const barPct = Math.min(100, Math.max(0, (osm.osm_mOsm / 600) * 100));

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т7Б · Осмос, тоничность крови и криоскопия</h2>
          <p className="m-0 text-sm lab-muted">
            Норма плазмы (ПИМУ, 37 °C): {PHYSIOLOGICAL_37C.osmolarityRange_mOsm_per_L[0]}–{PHYSIOLOGICAL_37C.osmolarityRange_mOsm_per_L[1]} мОсмоль/л ({PHYSIOLOGICAL_37C.pressureRange_kPa[0]}–{PHYSIOLOGICAL_37C.pressureRange_kPa[1]} кПа · {PHYSIOLOGICAL_37C.pressureRange_atm[0]}–{PHYSIOLOGICAL_37C.pressureRange_atm[1]} атм).
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={sub === 'osmosis'} onClick={() => setSub('osmosis')}>
            Осмос и эритроцит
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'cryo'} onClick={() => setSub('cryo')}>
            Крио- и эбулиоскопия
          </button>
        </div>
      </div>

      {sub === 'osmosis' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {OSM_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="btn btn-sm"
                onClick={() => { setCStr(p.c); setNStr(p.n); setAlphaStr(p.alpha); setTCStr('37'); }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="C" value={cStr} onChange={setCStr} unit="моль/л" role="a" min={0.01} max={3} step={0.01} />
            <Capsule label="n ионов" value={nStr} onChange={setNStr} role="n" min={1} max={4} step={1} />
            <Capsule label="α" value={alphaStr} onChange={setAlphaStr} role="b" min={0} max={1} step={0.02} />
            <Capsule label="t" value={tCStr} onChange={setTCStr} unit="°C" role="t" min={0} max={60} step={1} />
          </div>

          {/* SVG-визуализатор эритроцита */}
          <div className="svg-frame p-4 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 items-center">
            <svg viewBox="0 0 200 130" className="w-full max-w-[200px] mx-auto h-auto block" role="img" aria-label="Состояние эритроцита">
              {osm.report.osmolarity === 'isotonic' && (
                <g>
                  <ellipse cx="100" cy="65" rx="56" ry="42" fill="rgba(248,113,113,0.22)" stroke="var(--ok)" strokeWidth="2.5" />
                  <ellipse cx="100" cy="65" rx="24" ry="15" fill="rgba(248,113,113,0.12)" stroke="var(--ok)" strokeWidth="1.5" strokeDasharray="3 3" />
                  <text x="100" y="122" textAnchor="middle" fontSize="11" fill="var(--ok)">Двояковогнутый диск (норма)</text>
                </g>
              )}
              {osm.report.osmolarity === 'hypotonic_hemolysis' && (
                <g>
                  <circle cx="100" cy="62" r="48" fill="rgba(248,113,113,0.26)" stroke="var(--err)" strokeWidth="2.5" strokeDasharray="8 4" />
                  {/* Стрелки воды внутрь */}
                  <line x1="20" y1="62" x2="46" y2="62" stroke="var(--v-a)" strokeWidth="2" />
                  <line x1="180" y1="62" x2="154" y2="62" stroke="var(--v-a)" strokeWidth="2" />
                  <text x="100" y="66" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--err)">H₂O → внутрь</text>
                  <text x="100" y="122" textAnchor="middle" fontSize="11" fill="var(--err)">Набухание → гемолиз</text>
                </g>
              )}
              {osm.report.osmolarity === 'hypertonic_plasmolysis' && (
                <g>
                  <path
                    d="M 100 28 L 112 42 L 132 36 L 128 56 L 146 65 L 128 74 L 132 94 L 112 88 L 100 102 L 88 88 L 68 94 L 72 74 L 54 65 L 72 56 L 68 36 L 88 42 Z"
                    fill="rgba(251,191,36,0.22)" stroke="var(--warn)" strokeWidth="2.2"
                  />
                  <line x1="46" y1="65" x2="20" y2="65" stroke="var(--v-a)" strokeWidth="2" />
                  <line x1="154" y1="65" x2="180" y2="65" stroke="var(--v-a)" strokeWidth="2" />
                  <text x="100" y="122" textAnchor="middle" fontSize="11" fill="var(--warn)">Выход H₂O → плазмолиз</text>
                </g>
              )}
            </svg>

            <div className="space-y-3">
              <div className="text-sm">
                <span className="lab-muted">Вердикт: </span>
                <strong style={{ color: `var(--${tonicityTone})` }}>{tonicityLabel}</strong>
              </div>
              {/* Линейка осмолярности с подсвеченной зоной 285–295 */}
              <div className="space-y-1">
                <div className="relative h-3 rounded-full bg-[var(--bg-soft)] border border-[var(--line)] overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 bg-[var(--ok)]/35"
                    style={{ left: `${(285 / 600) * 100}%`, width: `${((295 - 285) / 600) * 100}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1.5 rounded-full"
                    style={{ left: `calc(${barPct}% - 3px)`, background: `var(--${tonicityTone})` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] lab-muted tabular-nums">
                  <span>0</span>
                  <span>норма 285–295 мОсмоль/л</span>
                  <span>600+</span>
                </div>
              </div>
              <div className="text-xs lab-muted">
                <ChemFormula tex="i = 1 + \alpha(n-1),\quad \pi = i\,C\,R\,T" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Pair label="Изотонический i" value={fmtNum(osm.i, 3)} sub={`n = ${osm.n}, α = ${fmtNum(osm.alpha, 2)}`} />
            <Pair label="Осмолярность" value={`${fmtNum(osm.osm_mOsm, 1)} мОсмоль/л`} tone={tonicityTone} sub="Норма 285–295" />
            <Pair label="Давление π (кПа)" value={`${fmtNum(osm.piKPa, 1)} кПа`} sub="Норма 740–780 кПа" />
            <Pair label="Давление π (атм)" value={`${fmtNum(osm.piAtm, 2)} атм`} sub="Норма 7,4–7,7 атм" />
          </div>
          <Trace steps={osm.report.trace} />
        </div>
      )}

      {sub === 'cryo' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="Cm" value={cmStr} onChange={setCmStr} unit="моль/кг" role="a" min={0.01} max={5} step={0.05} />
            <Capsule label="i" value={iCryoStr} onChange={setICryoStr} role="n" min={1} max={4} step={0.1} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Pair
              label="Температура замерзания воды (K = 1,86)"
              value={`${fmtNum(cryo.fr.T_C, 3)} °C`}
              sub={`ΔTзам = ${fmtNum(cryo.fr.deltaT, 3)} К (норма плазмы −0,56 °C)`}
              tone="ok"
            />
            <Pair
              label="Температура кипения воды (E = 0,52)"
              value={`${fmtNum(cryo.bl.T_C, 3)} °C`}
              sub={`ΔTкип = +${fmtNum(cryo.bl.deltaT, 3)} К`}
            />
          </div>

          <div className="border-t border-[var(--line)] pt-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
              Обратная задача: молярная масса неэлектролита по криоскопии
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Capsule label="m(вещества)" value={mSolStr} onChange={setMSolStr} unit="г" role="a" min={0.1} max={200} step={0.5} />
              <Capsule label="m(воды)" value={mSolvStr} onChange={setMSolvStr} unit="кг" role="b" min={0.05} max={5} step={0.05} />
              <Capsule label="ΔTзам" value={dTStr} onChange={setDTStr} unit="К" role="t" min={0.01} max={10} step={0.05} />
            </div>
            <Pair label="Молярная масса M" value={`${fmtNum(cryo.M, 2)} г/моль`} sub="M = K·m(в-ва) / (ΔT·m(воды))" tone="ok" />
          </div>
          <Trace steps={cryo.fr.trace} />
        </div>
      )}
    </section>
  );
}
