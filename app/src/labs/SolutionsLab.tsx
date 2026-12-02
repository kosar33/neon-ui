/** Лаборатория Т1: Растворы — пересчёт концентраций, кристаллогидраты и разбавление. */
import { useMemo, useState } from 'react';
import {
  computeEquivalence,
  crystallohydratePrep,
  dilutionFromConcentrated,
  molalityFromMolarity,
  molarityFromOmega,
  titer,
} from '../chem/solutions';
import { Fraction01, GPerMl, GPerMol, Grams, Liters, MolPerL } from '../core/units';
import { fmt } from '../lib/format';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { StepDeck } from '../ui/StepDeck';
import { Trace } from '../ui/Trace';

type Mode = 'convert' | 'hydrate' | 'dilute';

const HYDRATE_PRESETS = [
  { name: 'CaCl₂·6H₂O (Пример 4)', mass: '500', omega: '10', M: '110,98', waters: '6' },
  { name: 'CuSO₄·5H₂O (Задача 4)', mass: '542,5', omega: '8', M: '159,61', waters: '5' },
  { name: 'MgSO₄·7H₂O (Задача 6)', mass: '257,5', omega: '5', M: '120,37', waters: '7' },
];

export function SolutionsLab() {
  const [mode, setMode] = useState<Mode>('convert');

  // Режим 1: пересчёт ω → C, C_m, C_н, T
  const [omegaPctStr, setOmegaPctStr] = useState('10');
  const [rhoStr, setRhoStr] = useState('1,08');
  const [molarMassStr, setMolarMassStr] = useState('98,08');
  const [zStr, setZStr] = useState('2');

  // Режим 2: кристаллогидрат
  const [solMassStr, setSolMassStr] = useState('500');
  const [hydOmegaStr, setHydOmegaStr] = useState('10');
  const [hydMStr, setHydMStr] = useState('110,98');
  const [watersStr, setWatersStr] = useState('6');

  // Режим 3: разбавление конц. раствора (Пример 5)
  const [concOmegaStr, setConcOmegaStr] = useState('50');
  const [concRhoStr, setConcRhoStr] = useState('1,40');
  const [targetCnStr, setTargetCnStr] = useState('0,1');
  const [targetVMlStr, setTargetVMlStr] = useState('200');
  const [mEqStr, setMEqStr] = useState('49,04');

  const conv = useMemo(() => {
    const wPct = Math.max(0.01, Math.min(99, parseLabNumber(omegaPctStr, 10).value));
    const rho = Math.max(0.5, Math.min(3, parseLabNumber(rhoStr, 1.08).value));
    const M = Math.max(2, Math.min(1000, parseLabNumber(molarMassStr, 98.08).value));
    const z = Math.max(1, Math.min(12, Math.round(parseLabNumber(zStr, 2).value)));

    const cRes = molarityFromOmega(Fraction01(wPct / 100), GPerMl(rho), GPerMol(M));
    const cmRes = molalityFromMolarity(cRes.result, GPerMl(rho), GPerMol(M));
    const eqRes = computeEquivalence(z, GPerMol(M), cRes.result);
    const tRes = titer(Grams(cRes.result * M), Liters(1));
    return { wPct, rho, M, z, cRes, cmRes, eqRes, tRes };
  }, [omegaPctStr, rhoStr, molarMassStr, zStr]);

  const hyd = useMemo(() => {
    const mSol = Math.max(1, parseLabNumber(solMassStr, 500).value);
    const wPct = Math.max(0.01, Math.min(70, parseLabNumber(hydOmegaStr, 10).value));
    const M = Math.max(10, parseLabNumber(hydMStr, 110.98).value);
    const waters = Math.max(1, Math.min(20, Math.round(parseLabNumber(watersStr, 6).value)));
    const res = crystallohydratePrep(Grams(mSol), Fraction01(wPct / 100), GPerMol(M), waters);
    const anhydMass = (wPct / 100) * mSol;
    const crystWater = Math.max(0, res.m_cryst - anhydMass);
    return { mSol, wPct, M, waters, res, anhydMass, crystWater };
  }, [solMassStr, hydOmegaStr, hydMStr, watersStr]);

  const dil = useMemo(() => {
    const wPct = Math.max(1, Math.min(99, parseLabNumber(concOmegaStr, 50).value));
    const rho = Math.max(0.5, Math.min(2.5, parseLabNumber(concRhoStr, 1.4).value));
    const cn = Math.max(0.001, parseLabNumber(targetCnStr, 0.1).value);
    const vMl = Math.max(1, parseLabNumber(targetVMlStr, 200).value);
    const mEq = Math.max(1, parseLabNumber(mEqStr, 49.04).value);
    const res = dilutionFromConcentrated(
      Fraction01(wPct / 100),
      GPerMl(rho),
      MolPerL(cn),
      Liters(vMl / 1000),
      GPerMol(mEq),
    );
    return { wPct, rho, cn, vMl, mEq, res };
  }, [concOmegaStr, concRhoStr, targetCnStr, targetVMlStr, mEqStr]);

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т1 · Растворы и концентрации</h2>
          <p className="m-0 text-sm lab-muted">
            Меняй любую цветную капсулу — все концентрации и трасса пересчитываются мгновенно.
          </p>
        </div>
        <div className="seg-group" role="tablist" aria-label="Режим лаборатории растворов">
          <button type="button" className="seg-btn" data-active={mode === 'convert'} onClick={() => setMode('convert')}>
            ω → C, Cₘ, Cₙ
          </button>
          <button type="button" className="seg-btn" data-active={mode === 'hydrate'} onClick={() => setMode('hydrate')}>
            Кристаллогидрат
          </button>
          <button type="button" className="seg-btn" data-active={mode === 'dilute'} onClick={() => setMode('dilute')}>
            Разбавление
          </button>
        </div>
      </div>

      {mode === 'convert' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            <Capsule label="ω" value={omegaPctStr} onChange={setOmegaPctStr} unit="%" tone="t" step={1} min={0.1} max={98} liveReadout={`C = ${fmt(conv.cRes.result, 3)} моль/л · Cₙ = ${fmt(conv.eqRes.context.C_normal, 3)} н`} />
            <Capsule label="ρ" value={rhoStr} onChange={setRhoStr} unit="г/мл" tone="o" step={0.02} min={0.6} max={2.5} liveReadout={`C = ${fmt(conv.cRes.result, 3)} моль/л`} />
            <Capsule label="M" value={molarMassStr} onChange={setMolarMassStr} unit="г/моль" tone="p" step={1} min={2} liveReadout={`M(экв) = ${fmt(conv.eqRes.context.M_equiv, 2)} г/моль`} />
            <Capsule label="z" value={zStr} onChange={setZStr} unit="экв" tone="a" step={1} min={1} max={12} width={58} liveReadout={`f(экв) = 1/${conv.z} = ${fmt(conv.eqRes.context.f_equiv, 3)}`} />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Pair label="Молярная C" value={`${fmt(conv.cRes.result, 3)} моль/л`} tone="ct" />
            <Pair label="Нормальная" value={`${fmt(conv.eqRes.context.C_normal, 3)} н`} hint={`фактор 1/${conv.z}`} tone="ac" />
            <Pair label="Моляльная" value={`${fmt(conv.cmRes.result, 3)} моль/кг`} tone="co" />
            <Pair label="Титр T" value={`${fmt(conv.tRes.result, 5)} г/мл`} hint={`экв. масса ${fmt(conv.eqRes.context.M_equiv, 2)} г/моль`} />
          </div>

          <StepDeck
            steps={[
              {
                id: 'conv-trace',
                title: 'Пошаговый вывод формул (StepTrace)',
                summary: `C = ${fmt(conv.cRes.result, 3)} М → Cₙ = ${fmt(conv.eqRes.context.C_normal, 3)} н → Cₘ = ${fmt(conv.cmRes.result, 3)} моль/кг`,
                body: <Trace steps={[...conv.cRes.trace, ...conv.cmRes.trace, ...conv.eqRes.trace]} />,
              },
            ]}
          />
        </div>
      )}

      {mode === 'hydrate' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {HYDRATE_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setSolMassStr(p.mass);
                  setHydOmegaStr(p.omega);
                  setHydMStr(p.M);
                  setWatersStr(p.waters);
                }}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Capsule label="m_р-ра" value={solMassStr} onChange={setSolMassStr} unit="г" tone="t" step={50} min={10} liveReadout={`Крист.: ${fmt(hyd.res.m_cryst, 2)} г · Вода: ${fmt(hyd.res.m_water, 2)} г`} />
            <Capsule label="ω" value={hydOmegaStr} onChange={setHydOmegaStr} unit="%" tone="o" step={1} min={0.5} max={50} liveReadout={`Безводн. соли: ${fmt(hyd.anhydMass, 2)} г`} />
            <Capsule label="M_безв" value={hydMStr} onChange={setHydMStr} unit="г/моль" tone="p" step={5} min={20} liveReadout={`M(гидр.) = ${fmt(hyd.M + hyd.waters * 18.015, 2)} г/моль`} />
            <Capsule label="n(H₂O)" value={watersStr} onChange={setWatersStr} unit="моль" tone="a" step={1} min={1} max={12} width={58} liveReadout={`Вода в кристаллах: ${fmt(hyd.crystWater, 2)} г`} />
          </div>

          {/* Наглядная диаграмма долей массы раствора */}
          <div className="card-subtle space-y-2">
            <div className="text-xs lab-muted">
              Разбиение общей массы раствора ({fmt(hyd.mSol, 1)} г) — вода кристаллов уже учтена!
            </div>
            <svg viewBox="0 0 600 44" className="w-full h-11" role="img" aria-label="Диаграмма масс компонентов кристаллогидрата">
              {(() => {
                const total = Math.max(1, hyd.mSol);
                const wAnhyd = Math.max(4, (hyd.anhydMass / total) * 580);
                const wCrystW = Math.max(4, (hyd.crystWater / total) * 580);
                const wAddW = Math.max(0, 580 - wAnhyd - wCrystW);
                return (
                  <g transform="translate(10, 6)">
                    <rect x={0} y={0} width={wAnhyd} height={28} rx={6} fill="var(--co)" />
                    <rect x={wAnhyd + 2} y={0} width={Math.max(2, wCrystW - 2)} height={28} rx={4} fill="var(--cp)" />
                    <rect x={wAnhyd + wCrystW + 4} y={0} width={Math.max(0, wAddW - 4)} height={28} rx={6} fill="var(--ct)" opacity={0.78} />
                  </g>
                );
              })()}
            </svg>
            <div className="flex flex-wrap gap-4 text-xs">
              <span style={{ color: 'var(--co)' }}>■ Безводная соль: <strong className="num">{fmt(hyd.anhydMass, 2)} г</strong></span>
              <span style={{ color: 'var(--cp)' }}>■ Вода внутри кристаллов: <strong className="num">{fmt(hyd.crystWater, 2)} г</strong></span>
              <span style={{ color: 'var(--ct)' }}>■ Доливаемая вода: <strong className="num">{fmt(hyd.res.m_water, 2)} мл</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Pair label="Взять кристаллогидрата" value={`${fmt(hyd.res.m_cryst, 2)} г`} tone="co" />
            <Pair label="Долить дистиллированной воды" value={`${fmt(hyd.res.m_water, 2)} мл`} tone="ct" />
          </div>

          <StepDeck
            steps={[
              {
                id: 'hyd-trace',
                title: 'Пошаговый расчёт кристаллогидрата',
                summary: `${fmt(hyd.res.m_cryst, 2)} г крист. + ${fmt(hyd.res.m_water, 2)} мл воды = ${fmt(hyd.mSol, 1)} г`,
                body: <Trace steps={hyd.res.trace} />,
              },
            ]}
          />
        </div>
      )}

      {mode === 'dilute' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            <Capsule label="ω_конц" value={concOmegaStr} onChange={setConcOmegaStr} unit="%" tone="o" step={5} min={1} max={98} liveReadout={`Объём конц.: ${fmt(dil.res.V_conc_ml, 2)} мл`} />
            <Capsule label="ρ_конц" value={concRhoStr} onChange={setConcRhoStr} unit="г/мл" tone="p" step={0.05} min={0.7} max={2.2} liveReadout={`Объём конц.: ${fmt(dil.res.V_conc_ml, 2)} мл`} />
            <Capsule label="C_н" value={targetCnStr} onChange={setTargetCnStr} unit="н" tone="t" step={0.05} min={0.01} liveReadout={`Объём конц.: ${fmt(dil.res.V_conc_ml, 2)} мл`} />
            <Capsule label="V_цел" value={targetVMlStr} onChange={setTargetVMlStr} unit="мл" tone="a" step={50} min={10} liveReadout={`Объём конц.: ${fmt(dil.res.V_conc_ml, 2)} мл`} />
            <Capsule label="M_экв" value={mEqStr} onChange={setMEqStr} unit="г/моль" tone="p" step={1} min={5} liveReadout={`Объём конц.: ${fmt(dil.res.V_conc_ml, 2)} мл`} />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Pair label="Отмерить конц. раствора" value={`${fmt(dil.res.V_conc_ml, 2)} мл`} tone="ct" hint="Пример 5 (H₂SO₄): 1,40 мл" />
            <Pair
              label="Формула расчёта"
              value={<ChemFormula tex={String.raw`V_{\text{конц}} = \frac{C_{\text{н}} \cdot M_{\text{экв}} \cdot V}{\omega \cdot \rho}`} />}
            />
          </div>

          <StepDeck
            steps={[
              {
                id: 'dil-trace',
                title: 'Пошаговый расчёт разбавления',
                summary: `Взять ${fmt(dil.res.V_conc_ml, 2)} мл конц. раствора для ${fmt(dil.vMl, 0)} мл ${fmt(dil.cn, 2)} н`,
                body: <Trace steps={dil.res.trace} />,
              },
            ]}
          />
        </div>
      )}
    </section>
  );
}
