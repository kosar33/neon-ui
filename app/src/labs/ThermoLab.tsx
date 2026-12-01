/** Лаборатория Т4: Термодинамика — 4 квадранта Гиббса ΔG(T), закон Гесса и энергоценность пищи. */
import { useMemo, useState } from 'react';
import {
  classifyGibbsQuadrant,
  energyValue,
  equilibriumTemperature,
  gibbsDeltaG,
  hessByFormation,
  kcalToKJ,
} from '../chem/thermodynamics';
import { fmt } from '../lib/format';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';

const PRESET_REACTIONS = [
  {
    id: 'caco3',
    label: 'CaCO₃ → CaO + CO₂ (обжиг)',
    products: [{ id: 'CaO_s', nu: 1 }, { id: 'CO2_g', nu: 1 }],
    reactants: [{ id: 'CaCO3_s', nu: 1 }],
  },
  {
    id: 'glucose',
    label: 'Окисление глюкозы (+6 O₂ → 6 CO₂ + 6 H₂O)',
    products: [{ id: 'CO2_g', nu: 6 }, { id: 'H2O_l', nu: 6 }],
    reactants: [{ id: 'glucose_s', nu: 1 }, { id: 'O2_g', nu: 6 }],
  },
  {
    id: 'nh3',
    label: 'N₂ + 3 H₂ → 2 NH₃ (синтез аммиака)',
    products: [{ id: 'NH3_g', nu: 2 }],
    reactants: [{ id: 'N2_g', nu: 1 }, { id: 'H2_g', nu: 3 }],
  },
];

const QUADRANT_LABELS: Record<string, string> = {
  always_spontaneous: 'Всегда самопроизвольна (ΔH < 0, ΔS > 0)',
  never_spontaneous: 'Несамопроизвольна при любых T (ΔH > 0, ΔS < 0)',
  spontaneous_high_T: 'Самопроизвольна при высоких T > T_равн (ΔH > 0, ΔS > 0)',
  spontaneous_low_T: 'Самопроизвольна при низких T < T_равн (ΔH < 0, ΔS < 0)',
  at_equilibrium_any_T: 'Равновесие при любой температуре',
};

export function ThermoLab() {
  const [tab, setTab] = useState<'gibbs' | 'nutrition'>('gibbs');
  const [dHStr, setDHStr] = useState('178,3');
  const [dSStr, setDSStr] = useState('160,6');
  const [tCStr, setTCStr] = useState('25');

  const [fatStr, setFatStr] = useState('10');
  const [carbStr, setCarbStr] = useState('50');
  const [protStr, setProtStr] = useState('20');
  const [nutrMode, setNutrMode] = useState<'kcal' | 'kJ_per_g'>('kcal');

  const gibbs = useMemo(() => {
    const dH_kJ = parseLabNumber(dHStr, 178.3).value;
    const dS_JK = parseLabNumber(dSStr, 160.6).value;
    const tC = Math.max(-200, Math.min(2000, parseLabNumber(tCStr, 25).value));
    const T_K = tC + 273.15;
    const gRes = gibbsDeltaG(dH_kJ * 1000, dS_JK, T_K);
    const eqT = equilibriumTemperature(dH_kJ * 1000, dS_JK);
    const quad = classifyGibbsQuadrant(dH_kJ * 1000, dS_JK);
    return { dH_kJ, dS_JK, tC, T_K, gRes, eqT, quad };
  }, [dHStr, dSStr, tCStr]);

  const nutr = useMemo(() => {
    const portion = {
      fat_g: Math.max(0, parseLabNumber(fatStr, 10).value),
      carb_g: Math.max(0, parseLabNumber(carbStr, 50).value),
      protein_g: Math.max(0, parseLabNumber(protStr, 20).value),
    };
    return energyValue(portion, nutrMode);
  }, [fatStr, carbStr, protStr, nutrMode]);

  const loadReaction = (preset: (typeof PRESET_REACTIONS)[number]) => {
    const res = hessByFormation(preset.products, preset.reactants);
    setDHStr(fmt(res.dH_J / 1000, 1));
    setDSStr(fmt(res.dS_J_per_K, 1));
  };

  // График ΔG(T) от 200 до 1400 К
  const W = 520;
  const H = 200;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const tMin = 200;
  const tMax = 1400;
  const g0 = gibbs.dH_kJ - (tMin * gibbs.dS_JK) / 1000;
  const g1 = gibbs.dH_kJ - (tMax * gibbs.dS_JK) / 1000;
  const maxAbs = Math.max(50, Math.abs(g0), Math.abs(g1), Math.abs(gibbs.gRes.dG_J / 1000)) * 1.15;
  const xT = (T: number) => padL + ((T - tMin) / (tMax - tMin)) * (W - padL - padR);
  const yG = (g_kJ: number) => padT + ((maxAbs - g_kJ) / (2 * maxAbs)) * (H - padT - padB);

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т4 · Термодинамика и биоэнергетика</h2>
          <p className="m-0 text-sm lab-muted">
            Закон Гесса из справочника ПИМУ, 4 квадранта Гиббса и расчёт энергоценности (ккал vs кДж/г).
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={tab === 'gibbs'} onClick={() => setTab('gibbs')}>
            Гесс и ΔG(T)
          </button>
          <button type="button" className="seg-btn" data-active={tab === 'nutrition'} onClick={() => setTab('nutrition')}>
            Энергоценность пищи
          </button>
        </div>
      </div>

      {tab === 'gibbs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESET_REACTIONS.map((p) => (
              <button key={p.id} type="button" className="btn btn-sm" onClick={() => loadReaction(p)}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Capsule label="ΔH" value={dHStr} onChange={setDHStr} unit="кДж" tone="o" step={20} liveReadout={`ΔG = ${fmt(gibbs.gRes.dG_J / 1000, 1)} кДж`} />
            <Capsule label="ΔS" value={dSStr} onChange={setDSStr} unit="Дж/К" tone="p" step={20} liveReadout={`ΔG = ${fmt(gibbs.gRes.dG_J / 1000, 1)} кДж`} />
            <Capsule label="t" value={tCStr} onChange={setTCStr} unit="°C" tone="t" step={25} min={-100} max={1200} liveReadout={`T = ${fmt(gibbs.T_K, 1)} К · ΔG = ${fmt(gibbs.gRes.dG_J / 1000, 1)} кДж`} />
          </div>

          <div className="card-subtle overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[300px] max-h-[220px]" role="img" aria-label="Зависимость ΔG от температуры T">
              {/* Зона самопроизвольности ΔG < 0 */}
              <rect x={padL} y={yG(0)} width={W - padL - padR} height={H - padB - yG(0)} fill="var(--ct)" opacity={0.08} />
              <line x1={padL} y1={yG(0)} x2={W - padR} y2={yG(0)} stroke="var(--bd-strong)" strokeDasharray="4 4" />
              <text x={padL + 6} y={H - padB - 6} fontSize="10" fill="var(--ct)">ΔG &lt; 0 (самопроизвольна)</text>
              <text x={padL - 6} y={yG(0) + 4} textAnchor="end" fontSize="10.5" fill="var(--mu)">0</text>
              <line x1={xT(tMin)} y1={yG(g0)} x2={xT(tMax)} y2={yG(g1)} stroke="var(--ac)" strokeWidth={2.6} />

              {gibbs.eqT.T_K !== null && gibbs.eqT.T_K >= tMin && gibbs.eqT.T_K <= tMax && (
                <g>
                  <circle cx={xT(gibbs.eqT.T_K)} cy={yG(0)} r={4.5} fill="var(--co)" />
                  <text x={xT(gibbs.eqT.T_K)} y={yG(0) - 8} textAnchor="middle" fontSize="10" fill="var(--co)">
                    T_равн = {fmt(gibbs.eqT.T_K, 0)} К
                  </text>
                </g>
              )}

              {gibbs.T_K >= tMin && gibbs.T_K <= tMax && (
                <circle cx={xT(gibbs.T_K)} cy={yG(gibbs.gRes.dG_J / 1000)} r={5.5} fill={gibbs.gRes.spontaneous ? 'var(--ct)' : 'var(--bad)'} stroke="var(--bg)" strokeWidth={2} />
              )}

              <text x={padL + (W - padL - padR) / 2} y={H - 6} textAnchor="middle" fontSize="10.5" fill="var(--mu)">
                Температура T (200–1400 К)
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <Pair
              label="ΔG при заданной T"
              value={`${fmt(gibbs.gRes.dG_J / 1000, 2)} кДж`}
              tone={gibbs.gRes.spontaneous ? 'ct' : 'bad'}
              hint={gibbs.gRes.spontaneous ? 'Идёт самопроизвольно' : 'Не идёт без сопряжения'}
            />
            <Pair
              label="Порог T_равн = ΔH/ΔS"
              value={gibbs.eqT.T_K !== null && gibbs.eqT.T_K > 0 ? `${fmt(gibbs.eqT.T_K, 0)} К` : 'Не достигается'}
              tone="co"
            />
            <Pair
              label="Квадрант"
              value={<span className="text-sm font-semibold">{QUADRANT_LABELS[gibbs.quad.quadrant]}</span>}
              tone="ac"
            />
          </div>
          <Trace steps={gibbs.gRes.trace} />
        </div>
      )}

      {tab === 'nutrition' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2.5">
              <Capsule label="Жиры" value={fatStr} onChange={setFatStr} unit="г" tone="o" step={5} min={0} liveReadout={`${fmt(nutr.digestible, 1)} ${nutr.unit}`} />
              <Capsule label="Углеводы" value={carbStr} onChange={setCarbStr} unit="г" tone="t" step={10} min={0} liveReadout={`${fmt(nutr.digestible, 1)} ${nutr.unit}`} />
              <Capsule label="Белки" value={protStr} onChange={setProtStr} unit="г" tone="p" step={5} min={0} liveReadout={`${fmt(nutr.digestible, 1)} ${nutr.unit}`} />
            </div>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={nutrMode === 'kcal'} onClick={() => setNutrMode('kcal')}>
                ккал (9,0 / 3,75 / 4,0)
              </button>
              <button type="button" className="seg-btn" data-active={nutrMode === 'kJ_per_g'} onClick={() => setNutrMode('kJ_per_g')}>
                кДж/г (39,8 / 17,2 / 17,2)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <Pair label="Теоретическая" value={`${fmt(nutr.theoretical, 1)} ${nutr.unit === 'kcal' ? 'ккал' : 'кДж'}`} tone="ac" />
            <Pair label="Усвояемая (с η)" value={`${fmt(nutr.digestible, 1)} ${nutr.unit === 'kcal' ? 'ккал' : 'кДж'}`} tone="ct" />
            <Pair
              label="Перевод (1 ккал = 4,184 кДж)"
              value={nutr.unit === 'kcal' ? `${fmt(kcalToKJ(nutr.digestible), 1)} кДж` : `${fmt(nutr.digestible / 4.184, 1)} ккал`}
              tone="co"
            />
          </div>
          <ChemFormula tex={String.raw`Q_{\text{усв}} = m_{\text{ж}}\,q_{\text{ж}}\,\eta_{\text{ж}} + m_{\text{у}}\,q_{\text{у}}\,\eta_{\text{у}} + m_{\text{б}}\,q_{\text{б}}\,\eta_{\text{б}}`} display />
        </div>
      )}
    </section>
  );
}
