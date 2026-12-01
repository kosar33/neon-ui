/** Лаборатория Т5: Кинетика и катализ — Максвелл–Больцман (Linear/Log10), Аррениус/Вант-Гофф и порядки 0/1/2. */
import { useMemo, useState } from 'react';
import {
  EX5,
  EX6,
  arrheniusEa,
  catalystFactor,
  concAtTime,
  decayTime,
  gammaAtT,
  halfLife,
  mbPeak,
  mbShape,
  mbShapeLog10,
  tailFraction,
  vantHoffFactor,
  zoomRightBound,
  type ReactionOrder,
} from '../lib/kinetics';
import { fmt, numTex, sciText } from '../lib/format';
import { parseLabNumber } from '../state/session';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';

export function KineticsLab() {
  const settings = useStore(settingsStore);
  const [sub, setSub] = useState<'mb' | 'orders'>('mb');
  const [logScale, setLogScale] = useState(false);

  // МБ и Аррениус
  const [t1Str, setT1Str] = useState(String(EX5.t1));
  const [t2Str, setT2Str] = useState(String(EX5.t2));
  const [ea1Str, setEa1Str] = useState('107');
  const [ea2Str, setEa2Str] = useState('40');
  const [gammaStr, setGammaStr] = useState(String(EX5.gamma));

  // Порядки реакций 0/1/2
  const [order, setOrder] = useState<ReactionOrder>(1);
  const [c0Str, setC0Str] = useState('1,0');
  const [kStr, setKStr] = useState('0,0866');
  const [tHalfStr, setTHalfStr] = useState('8');

  const mb = useMemo(() => {
    const t1C = Math.max(-50, Math.min(200, parseLabNumber(t1Str, 30).value));
    const t2C = Math.max(t1C + 1, Math.min(300, parseLabNumber(t2Str, 70).value));
    const ea1 = Math.max(5, Math.min(200, parseLabNumber(ea1Str, 107).value));
    const ea2 = Math.max(2, Math.min(ea1, parseLabNumber(ea2Str, 40).value));
    const gamma = Math.max(1.05, Math.min(6, parseLabNumber(gammaStr, 2).value));

    const zero = settings.preset === 'iupac' ? 273.15 : 273;
    const T1 = t1C + zero;
    const T2 = t2C + zero;

    const eaFromGamma = arrheniusEa(gamma, T1, T2) / 1000;
    const vh = vantHoffFactor(gamma, t2C - t1C);
    const catBoost = catalystFactor((ea1 - ea2) * 1000, 37 + zero);
    const tail1 = tailFraction(ea1 * 1000, T1);
    const tail2 = tailFraction(ea1 * 1000, T2);
    const tailCat = tailFraction(ea2 * 1000, 37 + zero);
    const gAt37 = gammaAtT(ea1 * 1000, 37 + zero);

    const eMax = zoomRightBound(ea1, T2);
    const peak = Math.max(mbPeak(T1), mbPeak(T2));
    const yMaxLog = Math.log10(Math.max(1e-12, peak));

    const N = 90;
    const pts1: Array<{ e: number; y: number }> = [];
    const pts2: Array<{ e: number; y: number }> = [];
    for (let i = 0; i <= N; i++) {
      const e = (i / N) * eMax;
      const eJ = e * 1000;
      pts1.push({ e, y: logScale ? mbShapeLog10(eJ, T1, yMaxLog) : mbShape(eJ, T1) });
      pts2.push({ e, y: logScale ? mbShapeLog10(eJ, T2, yMaxLog) : mbShape(eJ, T2) });
    }

    return {
      t1C, t2C, T1, T2, ea1, ea2, gamma,
      eaFromGamma, vh, catBoost, tail1, tail2, tailCat, gAt37,
      eMax, peak, yMaxLog, pts1, pts2,
    };
  }, [t1Str, t2Str, ea1Str, ea2Str, gammaStr, logScale, settings.preset]);

  const ord = useMemo(() => {
    const c0 = Math.max(0.05, parseLabNumber(c0Str, 1).value);
    const k = Math.max(0.001, parseLabNumber(kStr, 0.0866).value);
    const th = Math.max(0.1, parseLabNumber(tHalfStr, 8).value);
    const tau = halfLife(c0, k, order, settings.preset);
    const t90 = decayTime(th, 0.9, settings.preset);
    const tMax = Math.max(1, tau * 4);
    const pts = Array.from({ length: 51 }, (_, i) => {
      const t = (i / 50) * tMax;
      return { t, c: concAtTime(c0, k, t, order) };
    });
    return { c0, k, th, tau, t90, tMax, pts };
  }, [c0Str, kStr, tHalfStr, order, settings.preset]);

  // SVG МБ
  const W = 560;
  const H = 240;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const xE = (e: number) => padL + (e / Math.max(1, mb.eMax)) * (W - padL - padR);
  const yMB = (val: number) => {
    if (logScale) {
      return padT + ((mb.yMaxLog - val) / 4.5) * (H - padT - padB);
    }
    return padT + ((mb.peak * 1.08 - val) / (mb.peak * 1.08)) * (H - padT - padB);
  };
  const pathOf = (pts: Array<{ e: number; y: number }>) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xE(p.e).toFixed(1)} ${yMB(p.y).toFixed(1)}`).join(' ');

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т5 · Кинетика, Максвелл–Больцман и порядки реакций</h2>
          <p className="m-0 text-sm lab-muted">
            Нормированное распределение энергий (Linear / Log₁₀), ферментативный катализ и τ₀,₅.
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={sub === 'mb'} onClick={() => setSub('mb')}>
            Максвелл–Больцман + Ea
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'orders'} onClick={() => setSub('orders')}>
            Порядки 0 / 1 / 2
          </button>
        </div>
      </div>

      {sub === 'mb' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <Capsule label="t₁" value={t1Str} onChange={setT1Str} unit="°C" tone="t" step={10} liveReadout={`Ea(γ) = ${fmt(mb.eaFromGamma, 1)} кДж/моль`} />
              <Capsule label="t₂" value={t2Str} onChange={setT2Str} unit="°C" tone="o" step={10} liveReadout={`Вант-Гофф: ×${fmt(mb.vh, 1)}`} />
              <Capsule label="γ" value={gammaStr} onChange={setGammaStr} tone="a" step={0.2} width={58} liveReadout={`Ea = ${fmt(mb.eaFromGamma, 1)} кДж/моль`} />
              <Capsule label="Ea₁" value={ea1Str} onChange={setEa1Str} unit="кДж" tone="p" step={5} liveReadout={`Катализ: ×${sciText(mb.catBoost, 2)}`} />
              <Capsule label="Ea₂(ферм)" value={ea2Str} onChange={setEa2Str} unit="кДж" tone="t" step={5} liveReadout={`Катализ: ×${sciText(mb.catBoost, 2)}`} />
            </div>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={!logScale} onClick={() => setLogScale(false)}>
                Линейная
              </button>
              <button type="button" className="seg-btn" data-active={logScale} onClick={() => setLogScale(true)}>
                Log₁₀ (хвост!)
              </button>
            </div>
          </div>

          <div className="card-subtle overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[320px] max-h-[260px]" role="img" aria-label="Распределение Максвелла-Больцмана при двух температурах">
              {/* Барьеры Ea1 и Ea2 */}
              <line x1={xE(mb.ea2)} y1={padT} x2={xE(mb.ea2)} y2={H - padB} stroke="var(--ct)" strokeDasharray="4 3" strokeWidth={1.8} />
              <text x={xE(mb.ea2) + 4} y={padT + 12} fontSize="10.5" fill="var(--ct)">
                Ea₂ = {fmt(mb.ea2, 0)} кДж
              </text>

              <line x1={xE(mb.ea1)} y1={padT} x2={xE(mb.ea1)} y2={H - padB} stroke="var(--bad)" strokeDasharray="4 3" strokeWidth={1.8} />
              <text x={Math.min(W - padR - 4, xE(mb.ea1) - 4)} y={padT + 26} textAnchor="end" fontSize="10.5" fill="var(--bad)">
                Ea₁ = {fmt(mb.ea1, 0)} кДж
              </text>

              {/* Кривые T1 и T2 */}
              <path d={pathOf(mb.pts1)} fill="none" stroke="var(--ct)" strokeWidth={2.4} />
              <path d={pathOf(mb.pts2)} fill="none" stroke="var(--co)" strokeWidth={2.4} />

              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--bd-strong)" />
              <text x={padL + (W - padL - padR) / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--mu)">
                Энергия E (кДж/моль) · зелёная {fmt(mb.t1C, 0)} °C, янтарная {fmt(mb.t2C, 0)} °C {logScale ? '(шкала log₁₀)' : ''}
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Pair label="Ea (Пример 5)" value={`${fmt(mb.eaFromGamma, 1)} кДж/моль`} tone="ac" hint={`Вант-Гофф ×${fmt(mb.vh, 1)}`} />
            <Pair label="Ускорение катализом (37 °C)" value={`×${sciText(mb.catBoost, 2)}`} tone="ct" hint={`ΔEa = ${fmt(mb.ea1 - mb.ea2, 0)} кДж/моль`} />
            <Pair label="Активный хвост (T₁ → T₂)" value={`${sciText(mb.tail1, 1)} → ${sciText(mb.tail2, 1)}`} tone="co" />
            <Pair label="γ(37 °C) при Ea₁" value={fmt(mb.gAt37, 2)} hint={`Пример 6: ${EX6.Ea1 / 1000}→${EX6.Ea2 / 1000}`} />
          </div>

          <ChemFormula
            tex={String.raw`\frac{k_2}{k_1} = e^{\frac{\Delta E_a}{RT}} = ${numTex(mb.catBoost, 2)}`}
            display
          />
        </div>
      )}

      {sub === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="seg-group">
              {([0, 1, 2] as const).map((o) => (
                <button key={o} type="button" className="seg-btn" data-active={order === o} onClick={() => setOrder(o)}>
                  {o}-й порядок
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Capsule label="C₀" value={c0Str} onChange={setC0Str} unit="М" tone="t" step={0.5} min={0.1} liveReadout={`τ₀,₅ = ${fmt(ord.tau, 2)}`} />
              <Capsule label="k" value={kStr} onChange={setKStr} tone="o" step={0.02} min={0.005} liveReadout={`τ₀,₅ = ${fmt(ord.tau, 2)}`} />
              <Capsule label="t½ (изотоп)" value={tHalfStr} onChange={setTHalfStr} unit="сут" tone="p" step={1} min={1} liveReadout={`90% распад: ${fmt(ord.t90, 1)} сут`} />
            </div>
          </div>

          <div className="card-subtle overflow-x-auto">
            <svg viewBox="0 0 520 185" className="w-full min-w-[300px] max-h-[200px]" role="img" aria-label="Кинетическая кривая C(t)">
              {(() => {
                const pL = 44; const pR = 16; const pT = 14; const pB = 28;
                const x = (t: number) => pL + (t / ord.tMax) * (520 - pL - pR);
                const y = (c: number) => pT + ((ord.c0 - c) / Math.max(1e-6, ord.c0)) * (185 - pT - pB);
                const d = ord.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(p.t).toFixed(1)} ${y(p.c).toFixed(1)}`).join(' ');
                return (
                  <g>
                    <line x1={pL} y1={y(ord.c0 / 2)} x2={520 - pR} y2={y(ord.c0 / 2)} stroke="var(--bd)" strokeDasharray="4 4" />
                    <line x1={x(ord.tau)} y1={pT} x2={x(ord.tau)} y2={185 - pB} stroke="var(--ct)" strokeDasharray="3 3" />
                    <path d={d} fill="none" stroke="var(--ac)" strokeWidth={2.6} />
                    <circle cx={x(ord.tau)} cy={y(ord.c0 / 2)} r={5} fill="var(--ct)" />
                    <text x={x(ord.tau) + 6} y={y(ord.c0 / 2) - 6} fontSize="10.5" fill="var(--ct)">τ₀,₅ = {fmt(ord.tau, 2)}</text>
                    <text x={pL + (520 - pL - pR) / 2} y={178} textAnchor="middle" fontSize="10.5" fill="var(--mu)">Время t</text>
                  </g>
                );
              })()}
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <Pair label={`τ₀,₅ (${order}-й порядок, ${settings.preset.toUpperCase()})`} value={fmt(ord.tau, 2)} tone="ct" hint={order === 1 ? 'Не зависит от C₀' : order === 0 ? 'Пропорц. C₀' : 'Обратно пропорц. C₀'} />
            <Pair label="Время распада 90% (¹³¹I)" value={`${fmt(ord.t90, 1)} сут`} tone="co" hint={`при t½ = ${fmt(ord.th, 1)} сут`} />
            <Pair
              label="Формула τ₀,₅"
              value={
                <ChemFormula
                  tex={order === 0 ? String.raw`\tau_{0.5} = \frac{C_0}{2k}` : order === 1 ? String.raw`\tau_{0.5} = \frac{\ln 2}{k}` : String.raw`\tau_{0.5} = \frac{1}{k C_0}`}
                />
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}
