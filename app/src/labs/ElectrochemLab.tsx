/** Лаборатория Т10: электрохимия — гальванический элемент, Нернст / Петерс,
 *  ΔG° и ln K, мембранный потенциал (37 °C) и разведённые эталоны Ag/AgCl. */
import { useMemo, useState } from 'react';
import {
  galvanicCellEMF,
  redoxDirection,
  nernstPotential,
  petersPotential,
  membranePotential,
  gibbsFromEMF,
  lnKFromEMF,
  silverChloridePotential,
  conductivity,
  degreeOfDissociation,
} from '../chem/electrochem';
import { POTENTIALS_TABLE, PHYSIOLOGICAL_37C, SILVER_CHLORIDE_ELECTRODE } from '../chem/referenceData';
import { CONSTANTS } from '../core/units';
import { useStore } from '../state/store';
import { settingsStore } from '../state/settings';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { fmt as fmtNum, sciText as fmtSci } from '../lib/format';

type SubMode = 'cell' | 'membrane' | 'cond';

export function ElectrochemLab() {
  const settings = useStore(settingsStore);
  const [sub, setSub] = useState<SubMode>('cell');

  // Гальванический элемент + Нернст
  const [cathodeIdx, setCathodeIdx] = useState(1); // Cu2+/Cu
  const [anodeIdx, setAnodeIdx] = useState(2); // Zn2+/Zn
  const [nStr, setNStr] = useState('2');
  const [qStr, setQStr] = useState('0.1');
  const [tCStr, setTCStr] = useState('25');
  const [explicit1M, setExplicit1M] = useState(false);

  // Мембранный потенциал
  const [ionPreset, setIonPreset] = useState<'K' | 'Na' | 'Ca'>('K');
  const [cInStr, setCInStr] = useState('0.14');
  const [cOutStr, setCOutStr] = useState('0.005');
  const [zIonStr, setZIonStr] = useState('1');

  // Проводимость
  const [kappaStr, setKappaStr] = useState('0.015');
  const [cCondStr, setCCondStr] = useState('0.01');
  const [lam0Str, setLam0Str] = useState('0.039');

  const cell = useMemo(() => {
    const cat = POTENTIALS_TABLE[cathodeIdx] ?? POTENTIALS_TABLE[1];
    const an = POTENTIALS_TABLE[anodeIdx] ?? POTENTIALS_TABLE[2];
    const eCat = settings.preset === 'iupac' && cat.E0_iupac !== undefined ? cat.E0_iupac : cat.E0_pimu;
    const eAn = settings.preset === 'iupac' && an.E0_iupac !== undefined ? an.E0_iupac : an.E0_pimu;
    const n = Math.max(1, Math.round(parseLabNumber(nStr, 2).value));
    const Q = Math.max(1e-12, parseLabNumber(qStr, 0.1).value);
    const tC = parseLabNumber(tCStr, 25).value;
    const T_K = tC + CONSTANTS[settings.preset].zeroC_K;

    const dir = redoxDirection(eCat, eAn);
    const emf0 = galvanicCellEMF(eCat, eAn);
    const eNernst = nernstPotential(dir, n, T_K, Q, settings.preset);
    const ePeters = petersPotential(dir, n, T_K, Q, settings.preset);
    const dG_kJ = gibbsFromEMF(n, dir, settings.preset) / 1000;
    const lnK = lnKFromEMF(n, dir, T_K, settings.preset);
    const agclV = silverChloridePotential(settings.preset, { explicitKCl1M: explicit1M });
    return { cat, an, eCat, eAn, n, Q, T_K, dir, emf0, eNernst, ePeters, dG_kJ, lnK, agclV };
  }, [cathodeIdx, anodeIdx, nStr, qStr, tCStr, explicit1M, settings.preset]);

  const mem = useMemo(() => {
    const cIn = Math.max(1e-8, parseLabNumber(cInStr, 0.14).value);
    const cOut = Math.max(1e-8, parseLabNumber(cOutStr, 0.005).value);
    const z = Math.max(1, Math.min(3, Math.round(parseLabNumber(zIonStr, 1).value)));
    const phiV = membranePotential(cIn, cOut, z, PHYSIOLOGICAL_37C.T_K, settings.preset);
    return { cIn, cOut, z, phiMv: phiV * 1000 };
  }, [cInStr, cOutStr, zIonStr, settings.preset]);

  const cond = useMemo(() => {
    const k = Math.max(1e-6, parseLabNumber(kappaStr, 0.015).value);
    const c = Math.max(1e-5, parseLabNumber(cCondStr, 0.01).value);
    const l0 = Math.max(1e-5, parseLabNumber(lam0Str, 0.039).value);
    const lam = conductivity(k, c, 'S/m', 'molar', 1);
    const alpha = Math.min(1, degreeOfDissociation(lam, l0));
    return { lam, alpha };
  }, [kappaStr, cCondStr, lam0Str]);

  const selectIon = (preset: 'K' | 'Na' | 'Ca') => {
    setIonPreset(preset);
    if (preset === 'K') { setCInStr('0.14'); setCOutStr('0.005'); setZIonStr('1'); }
    else if (preset === 'Na') { setCInStr('0.012'); setCOutStr('0.145'); setZIonStr('1'); }
    else { setCInStr('0.000002'); setCOutStr('0.0005'); setZIonStr('2'); }
  };

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т10 · Электрохимия, Нернст–Петерс и биопотенциалы</h2>
          <p className="m-0 text-sm lab-muted">
            Гальванический элемент из Табл. 8, мембранный потенциал клетки (37 °C) и разведённые эталоны Ag/AgCl.
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={sub === 'cell'} onClick={() => setSub('cell')}>
            ЭДС и Нернст
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'membrane'} onClick={() => setSub('membrane')}>
            Мембранный потенциал
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'cond'} onClick={() => setSub('cond')}>
            Проводимость Λ
          </button>
        </div>
      </div>

      {sub === 'cell' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-sm space-y-1">
              <span className="lab-muted block">Катод / окислитель (Табл. 8):</span>
              <select className="select-input w-full" value={cathodeIdx} onChange={(e) => setCathodeIdx(Number(e.target.value))}>
                {POTENTIALS_TABLE.map((p, i) => (
                  <option key={p.id} value={i}>
                    {p.halfReaction} ({p.E0_pimu >= 0 ? '+' : ''}{p.E0_pimu} В)
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm space-y-1">
              <span className="lab-muted block">Анод / восстановитель (Табл. 8):</span>
              <select className="select-input w-full" value={anodeIdx} onChange={(e) => setAnodeIdx(Number(e.target.value))}>
                {POTENTIALS_TABLE.map((p, i) => (
                  <option key={p.id} value={i}>
                    {p.halfReaction} ({p.E0_pimu >= 0 ? '+' : ''}{p.E0_pimu} В)
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="n (e⁻)" value={nStr} onChange={setNStr} role="n" min={1} max={10} step={1} />
            <Capsule label="Q (ред/окс)" value={qStr} onChange={setQStr} role="a" min={1e-6} max={1e6} step={0.1} />
            <Capsule label="t" value={tCStr} onChange={setTCStr} unit="°C" role="t" min={0} max={80} step={1} />
          </div>

          <div className="text-xs lab-muted">
            <ChemFormula tex="E = E^{\circ} - \frac{RT}{nF}\ln Q = E^{\circ} - \frac{2.303\,RT}{nF}\lg Q,\qquad \Delta G^{\circ} = -nFE^{\circ}" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Pair
              label="ΔE° (направление ОВР)"
              value={`${cell.dir >= 0 ? '+' : ''}${fmtNum(cell.dir, 3)} В`}
              tone={cell.dir > 0 ? 'ok' : 'err'}
              sub={cell.dir > 0 ? `Самопроизвольно (ЭДС = ${fmtNum(cell.emf0, 3)} В)` : 'В прямом направлении не идёт'}
            />
            <Pair
              label="Потенциал Нернста E"
              value={`${cell.eNernst >= 0 ? '+' : ''}${fmtNum(cell.eNernst, 4)} В`}
              sub={`Петерс (lg): ${fmtNum(cell.ePeters, 4)} В`}
              tone="ok"
            />
            <Pair
              label="ΔG° = −nFΔE°"
              value={`${fmtNum(cell.dG_kJ, 2)} кДж/моль`}
              sub={`F = ${CONSTANTS[settings.preset].F} Кл/моль`}
            />
            <Pair
              label="ln K равновесия"
              value={fmtNum(cell.lnK, 2)}
              sub={`lg K = ${fmtNum(cell.lnK / Math.LN10, 2)}`}
            />
          </div>

          <div className="border-t border-[var(--line)] pt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <span className="lab-muted">Хлорсеребряный электрод сравнения (Ag, AgCl | KCl): </span>
              <strong className="tabular-nums">+{fmtNum(cell.agclV, 3)} В</strong>
              <span className="text-xs lab-muted ml-2">
                (насыщ. KCl: ПИМУ +{SILVER_CHLORIDE_ELECTRODE.satKClReferenceV.pimu} В / ИЮПАК +{SILVER_CHLORIDE_ELECTRODE.satKClReferenceV.iupac} В; при a(Cl⁻)=1: +{SILVER_CHLORIDE_ELECTRODE.E0_AgCl_Ag} В)
              </span>
            </div>
            <label className="text-xs flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={explicit1M}
                onChange={(e) => setExplicit1M(e.target.checked)}
              />
              <span>В условии задачи задан 1 М KCl (+0,222 В)</span>
            </label>
          </div>
        </div>
      )}

      {sub === 'membrane' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="btn btn-sm" data-active={ionPreset === 'K'} onClick={() => selectIon('K')}>
              Покой K⁺ (≈ −89 мВ)
            </button>
            <button type="button" className="btn btn-sm" data-active={ionPreset === 'Na'} onClick={() => selectIon('Na')}>
              Пик действия Na⁺ (≈ +66 мВ)
            </button>
            <button type="button" className="btn btn-sm" data-active={ionPreset === 'Ca'} onClick={() => selectIon('Ca')}>
              Кальциевый канал Ca²⁺ (≈ +74 мВ)
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="C(внутри)" value={cInStr} onChange={setCInStr} unit="М" role="a" min={1e-7} max={0.5} step={0.005} />
            <Capsule label="C(снаружи)" value={cOutStr} onChange={setCOutStr} unit="М" role="b" min={1e-7} max={0.5} step={0.005} />
            <Capsule label="Заряд z" value={zIonStr} onChange={setZIonStr} role="n" min={1} max={3} step={1} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Pair
              label="Мембранный потенциал φвнутр − φснар (37 °C)"
              value={`${mem.phiMv >= 0 ? '+' : ''}${fmtNum(mem.phiMv, 1)} мВ`}
              tone={mem.phiMv < 0 ? 'ok' : 'warn'}
              sub="φ = (RT / zF)·ln(Cснар / Cвнутр)"
            />
            <Pair
              label="Отношение градиента Cснар / Cвнутр"
              value={fmtNum(mem.cOut / mem.cIn, 3)}
              sub="Для катиона выход наружу заряжает клетку отрицательно"
            />
          </div>
        </div>
      )}

      {sub === 'cond' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="κ (удельная)" value={kappaStr} onChange={setKappaStr} unit="См/м" role="a" min={0.0001} max={5} step={0.005} />
            <Capsule label="C" value={cCondStr} onChange={setCCondStr} unit="моль/л" role="b" min={0.0001} max={2} step={0.005} />
            <Capsule label="Λ∞ (предельная)" value={lam0Str} onChange={setLam0Str} unit="См·м²/моль" role="c" min={0.005} max={0.1} step={0.005} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Pair label="Молярная проводимость Λ = κ / (1000·C)" value={`${fmtSci(cond.lam, 3)} См·м²/моль`} tone="ok" />
            <Pair label="Степень диссоциации α = Λ / Λ∞" value={`${fmtNum(cond.alpha * 100, 1)} %`} sub="Закон Кольрауша для слабых электролитов" />
          </div>
        </div>
      )}
    </section>
  );
}
