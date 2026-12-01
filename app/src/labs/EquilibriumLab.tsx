/** Лаборатория Т6: Химическое равновесие — log-delta ICE-решатель (K от 1e-50 до 1e+50),
 *  компас Q vs K, Ле Шателье и изобара/изотерма Вант-Гоффа. */
import { useMemo, useState } from 'react';
import {
  equilibriumConstantFromGibbs,
  equilibriumDirection,
  reactionQuotient,
  solveEquilibriumICE,
  vanTHoffIsobar,
  type IceSpecies,
} from '../chem/equilibrium';
import { fmt, sciText } from '../lib/format';
import { parseLabNumber } from '../state/session';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';

export function EquilibriumLab() {
  const settings = useStore(settingsStore);
  // Реакция A + B <-> 2C
  const [cAStr, setCAStr] = useState('1,0');
  const [cBStr, setCBStr] = useState('1,0');
  const [cCStr, setCCStr] = useState('0,1');
  const [kStr, setKStr] = useState('4,0');

  // Изотерма и изобара
  const [dGkJStr, setDGkJStr] = useState('14');
  const [tCStr, setTCStr] = useState('37');
  const [dHkJStr, setDHkJStr] = useState('-45');
  const [t2CStr, setT2CStr] = useState('100');

  const ice = useMemo(() => {
    const cA = Math.max(0.001, parseLabNumber(cAStr, 1).value);
    const cB = Math.max(0.001, parseLabNumber(cBStr, 1).value);
    const cC = Math.max(0, parseLabNumber(cCStr, 0.1).value);
    const K = Math.max(1e-50, Math.min(1e50, parseLabNumber(kStr, 4).value));
    const species: IceSpecies[] = [
      { id: 'A', C0: cA, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'B', C0: cB, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'C', C0: cC, nu: 2, side: 'product', phase: 'g' },
    ];
    const Q0 = reactionQuotient(species, { A: cA, B: cB, C: cC });
    const dir = equilibriumDirection(Q0, K);
    const solved = solveEquilibriumICE(species, K);
    return { cA, cB, cC, K, Q0, dir, solved };
  }, [cAStr, cBStr, cCStr, kStr]);

  const iso = useMemo(() => {
    const zero = settings.preset === 'iupac' ? 273.15 : 273;
    const dG = parseLabNumber(dGkJStr, 14).value * 1000;
    const T1 = parseLabNumber(tCStr, 37).value + zero;
    const dH = parseLabNumber(dHkJStr, -45).value * 1000;
    const T2 = parseLabNumber(t2CStr, 100).value + zero;
    const K1 = equilibriumConstantFromGibbs(dG, T1, settings.preset);
    const K2 = vanTHoffIsobar(dH, T1, T2, K1, settings.preset);
    return { K1, K2, T1, T2 };
  }, [dGkJStr, tCStr, dHkJStr, t2CStr, settings.preset]);

  return (
    <section className="card space-y-4">
      <div>
        <h2 className="lab-h2">Лаборатория Т6 · Химическое равновесие (log-delta ICE)</h2>
        <p className="m-0 text-sm lab-muted">
          Решает <ChemFormula tex={String.raw`\mathrm{A} + \mathrm{B} \rightleftharpoons 2\mathrm{C}`} /> для любых <ChemFormula tex="K_c \in [10^{-50}, 10^{50}]" /> без потери точности.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: 'K = 4 (умеренное)', k: '4' },
          { label: 'K = 1e-20 (крайне малое)', k: '1e-20' },
          { label: 'K = 1e+18 (почти до конца)', k: '1e18' },
        ].map((p) => (
          <button key={p.label} type="button" className="btn btn-sm" onClick={() => setKStr(p.k)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Capsule label="[A]₀" value={cAStr} onChange={setCAStr} unit="М" tone="t" step={0.2} min={0.01} liveReadout={`[A]равн = ${sciText(ice.solved.concentrations.A, 3)}`} />
        <Capsule label="[B]₀" value={cBStr} onChange={setCBStr} unit="М" tone="o" step={0.2} min={0.01} liveReadout={`[B]равн = ${sciText(ice.solved.concentrations.B, 3)}`} />
        <Capsule label="[C]₀" value={cCStr} onChange={setCCStr} unit="М" tone="p" step={0.2} min={0} liveReadout={`[C]равн = ${sciText(ice.solved.concentrations.C, 3)}`} />
        <Capsule label="Kc" value={kStr} onChange={setKStr} tone="a" width={92} liveReadout={`Q₀ = ${sciText(ice.Q0, 2)} → ${ice.dir}`} />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Pair
          label="Направление (Q₀ vs K)"
          value={ice.dir === 'forward' ? '→ к продуктам' : ice.dir === 'reverse' ? '← к реагентам' : 'Равновесие'}
          hint={`Q₀ = ${sciText(ice.Q0, 2)}`}
          tone={ice.dir === 'forward' ? 'ct' : ice.dir === 'reverse' ? 'co' : 'ac'}
        />
        <Pair label="[A] равновесная" value={`${sciText(ice.solved.concentrations.A, 3)} М`} />
        <Pair label="[B] равновесная" value={`${sciText(ice.solved.concentrations.B, 3)} М`} />
        <Pair label="[C] равновесная" value={`${sciText(ice.solved.concentrations.C, 3)} М`} tone="ct" />
      </div>

      {/* Изотерма и изобара */}
      <div className="card-subtle space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider lab-muted">
          Изотерма и изобара Вант-Гоффа ({settings.preset.toUpperCase()})
        </div>
        <div className="flex flex-wrap gap-2">
          <Capsule label="ΔG°" value={dGkJStr} onChange={setDGkJStr} unit="кДж/моль" tone="o" step={2} liveReadout={`K(T₁) = ${sciText(iso.K1, 2)}`} />
          <Capsule label="t₁" value={tCStr} onChange={setTCStr} unit="°C" tone="t" step={5} liveReadout={`K(T₁) = ${sciText(iso.K1, 2)}`} />
          <Capsule label="ΔH°" value={dHkJStr} onChange={setDHkJStr} unit="кДж/моль" tone="p" step={10} liveReadout={`K(T₂) = ${sciText(iso.K2, 2)}`} />
          <Capsule label="t₂" value={t2CStr} onChange={setT2CStr} unit="°C" tone="a" step={10} liveReadout={`K(T₂) = ${sciText(iso.K2, 2)}`} />
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Pair label={`K при ${fmt(iso.T1, 1)} К`} value={sciText(iso.K1, 3)} tone="ac" hint="K = exp(−ΔG° / RT)" />
          <Pair label={`K при ${fmt(iso.T2, 1)} К (изобара)`} value={sciText(iso.K2, 3)} tone="ct" hint="сдвиг по Ле Шателье" />
        </div>
      </div>

      <Trace steps={ice.solved.trace} title="Трасса log-delta решателя" />
    </section>
  );
}
