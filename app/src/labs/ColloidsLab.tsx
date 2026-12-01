/** Лаборатория Т11–Т12: адсорбция (Ленгмюр, Траубе), коагуляция (Шульце–Гарди z⁻⁶),
 *  электрофорез ζ (Смолуховский / Хюккель), седиментация Стокса и конструктор мицеллы AgI. */
import { useMemo, useState } from 'react';
import {
  langmuir,
  traubeSurfaceTension,
  schulzeHardyCoagulation,
  coagulatingPower,
  electrophoreticMobility,
  stokesRadius,
  stokesVelocity,
  dispersity,
  micelleSpec,
  type MobilityFlag,
  type MicelleExcess,
} from '../chem/colloids';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { fmt as fmtNum, sciText as fmtSci } from '../lib/format';

type SubMode = 'adsorption' | 'micelle' | 'coag' | 'zeta';

export function ColloidsLab({ defaultTab = 'adsorption' }: { defaultTab?: SubMode }) {
  const [sub, setSub] = useState<SubMode>(defaultTab);

  // Ленгмюр + Траубе
  const [cAdsStr, setCAdsStr] = useState('0.2');
  const [kLangStr, setKLangStr] = useState('8');
  const [gInfStr, setGInfStr] = useState('4.5');
  const [sigma0Str, setSigma0Str] = useState('72.8');

  // Мицелла AgI
  const [excess, setExcess] = useState<MicelleExcess>('KI');
  const [nMicStr, setNMicStr] = useState('12');
  const [xMicStr, setXMicStr] = useState('4');

  // Коагуляция Шульце–Гарди
  const [cRefStr, setCRefStr] = useState('50');

  // ζ-потенциал и Стокс
  const [zetaMvStr, setZetaMvStr] = useState('35');
  const [etaMPaStr, setEtaMPaStr] = useState('1.0');
  const [mobFlag, setMobFlag] = useState<MobilityFlag>('smoluchowski');
  const [rNmStr, setRNmStr] = useState('50');

  const ads = useMemo(() => {
    const C = Math.max(0, parseLabNumber(cAdsStr, 0.2).value);
    const K = Math.max(0.01, parseLabNumber(kLangStr, 8).value);
    const gInf = Math.max(0.1, parseLabNumber(gInfStr, 4.5).value);
    const s0 = Math.max(20, parseLabNumber(sigma0Str, 72.8).value);
    const G = langmuir(C, K, gInf);
    const theta = gInf > 0 ? G / gInf : 0;
    const sigma = traubeSurfaceTension(C, 12, 18, s0);

    const cMax = Math.max(1, C * 2.5);
    const pts = Array.from({ length: 51 }, (_, i) => {
      const c = (i / 50) * cMax;
      return { c, g: langmuir(c, K, gInf) };
    });
    return { C, K, gInf, G, theta, sigma, cMax, pts };
  }, [cAdsStr, kLangStr, gInfStr, sigma0Str]);

  const mic = useMemo(() => {
    const n = Math.max(2, Math.min(30, Math.round(parseLabNumber(nMicStr, 12).value)));
    const x = Math.max(1, Math.min(n - 1, Math.round(parseLabNumber(xMicStr, 4).value)));
    const spec = micelleSpec(excess, n, x);
    return { n, x, spec };
  }, [excess, nMicStr, xMicStr]);

  const coag = useMemo(() => {
    const c1 = Math.max(0.1, parseLabNumber(cRefStr, 50).value);
    return [1, 2, 3].map((z) => ({
      z,
      ion: z === 1 ? 'Na⁺ / Cl⁻' : z === 2 ? 'Ca²⁺ / SO₄²⁻' : 'Al³⁺ / PO₄³⁻',
      ck: schulzeHardyCoagulation(z, c1),
      power: coagulatingPower(z),
    }));
  }, [cRefStr]);

  const zeta = useMemo(() => {
    const zMv = parseLabNumber(zetaMvStr, 35).value;
    const etaMPa = Math.max(0.1, parseLabNumber(etaMPaStr, 1.0).value);
    const u = electrophoreticMobility(zMv / 1000, 78.5, etaMPa * 1e-3, mobFlag);
    const rNm = Math.max(1, parseLabNumber(rNmStr, 50).value);
    const rM = rNm * 1e-9;
    const D = dispersity(2 * rM);
    const vSed = stokesVelocity(rM, etaMPa * 1e-3, 2500, 1000);
    const rCheck = stokesRadius(vSed, etaMPa * 1e-3, 2500, 1000) * 1e9;
    return { zMv, etaMPa, u, rNm, D, vSed, rCheck };
  }, [zetaMvStr, etaMPaStr, mobFlag, rNmStr]);

  // SVG Ленгмюр
  const W = 500;
  const H = 180;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const xL = (c: number) => padL + (c / Math.max(0.01, ads.cMax)) * (W - padL - padR);
  const yL = (g: number) => padT + ((ads.gInf * 1.1 - g) / (ads.gInf * 1.1)) * (H - padT - padB);
  const langPath = ads.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xL(p.c).toFixed(1)} ${yL(p.g).toFixed(1)}`).join(' ');

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т11–Т12 · Адсорбция, мицеллы и коллоиды</h2>
          <p className="m-0 text-sm lab-muted">
            Изотерма Ленгмюра, мицелла AgI по Фаянсу–Панету, правило Шульце–Гарди (z⁻⁶) и ζ-потенциал.
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={sub === 'adsorption'} onClick={() => setSub('adsorption')}>
            Ленгмюр и ПАВ
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'micelle'} onClick={() => setSub('micelle')}>
            Мицелла AgI
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'coag'} onClick={() => setSub('coag')}>
            Шульце–Гарди
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'zeta'} onClick={() => setSub('zeta')}>
            ζ и Стокс
          </button>
        </div>
      </div>

      {sub === 'adsorption' && (
        <div className="space-y-4">
          <div className="text-xs lab-muted">
            <ChemFormula tex="\Gamma = \Gamma_\infty \frac{K\,C}{1 + K\,C},\qquad \sigma = \sigma_0 - A\ln(1 + B\,C)" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="C" value={cAdsStr} onChange={setCAdsStr} unit="моль/л" role="a" min={0} max={2} step={0.05} />
            <Capsule label="K (Ленгмюра)" value={kLangStr} onChange={setKLangStr} unit="л/моль" role="c" min={0.1} max={100} step={0.5} />
            <Capsule label="Γ∞" value={gInfStr} onChange={setGInfStr} unit="мкмоль/м²" role="b" min={0.5} max={20} step={0.5} />
            <Capsule label="σ₀ (вода)" value={sigma0Str} onChange={setSigma0Str} unit="мН/м" role="t" min={20} max={80} step={0.5} />
          </div>

          <div className="svg-frame p-3">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Изотерма адсорбции Ленгмюра">
              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--line-strong)" />
              <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--line-strong)" />
              <line x1={padL} y1={yL(ads.gInf)} x2={W - padR} y2={yL(ads.gInf)} stroke="var(--accent)" strokeDasharray="4 4" />
              <text x={W - padR - 4} y={yL(ads.gInf) - 4} textAnchor="end" fontSize="10.5" fill="var(--accent)">Γ∞ (предельный монослой)</text>
              <path d={langPath} fill="none" stroke="var(--v-a)" strokeWidth="2.4" />
              <circle cx={xL(ads.C)} cy={yL(ads.G)} r="5.5" fill="var(--ok)" stroke="var(--bg)" strokeWidth="2" />
              <text x={W - padR} y={H - 6} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">C, моль/л</text>
              <text x="8" y={padT + 10} fontSize="10.5" fill="var(--ink-muted)">Γ</text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Pair label="Адсорбция Γ" value={`${fmtNum(ads.G, 3)} мкмоль/м²`} tone="ok" sub={`Заполнение монослоя θ = ${fmtNum(ads.theta * 100, 1)}%`} />
            <Pair label="Поверхностное натяжение σ" value={`${fmtNum(ads.sigma, 1)} мН/м`} sub="Уравнение Шишковского (ПАВ снижает σ)" />
            <Pair label="Правило Траубе" value="×3,2 на каждый −CH₂−" sub="Рост поверхностной активности в гомологическом ряду" />
          </div>
        </div>
      )}

      {sub === 'micelle' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={excess === 'KI'} onClick={() => setExcess('KI')}>
                Избыток KI (отриц. гранула)
              </button>
              <button type="button" className="seg-btn" data-active={excess === 'AgNO3'} onClick={() => setExcess('AgNO3')}>
                Избыток AgNO₃ (полож. гранула)
              </button>
            </div>
            <Capsule label="n (ПОИ)" value={nMicStr} onChange={setNMicStr} role="n" min={2} max={30} step={1} />
            <Capsule label="x (диффуз.)" value={xMicStr} onChange={setXMicStr} role="b" min={1} max={29} step={1} />
          </div>

          <div className="svg-frame p-4 grid grid-cols-1 md:grid-cols-[230px_1fr] gap-4 items-center">
            <svg viewBox="0 0 220 180" className="w-full max-w-[220px] mx-auto h-auto block" role="img" aria-label="Схема мицеллы AgI">
              {/* Диффузный слой */}
              <circle cx="110" cy="90" r="76" fill="none" stroke="var(--v-b)" strokeWidth="1.5" strokeDasharray="5 4" />
              {/* Граница скольжения (гранула) */}
              <circle cx="110" cy="90" r="54" fill="rgba(139,133,255,0.10)" stroke="var(--accent)" strokeWidth="2.2" />
              {/* Агрегат */}
              <circle cx="110" cy="90" r="28" fill="var(--bg-soft)" stroke="var(--line-strong)" strokeWidth="1.5" />
              <text x="110" y="94" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink)">m(AgI)</text>
              <text x="110" y="50" textAnchor="middle" fontSize="10.5" fill="var(--accent)">
                ПОИ: {mic.n}{excess === 'KI' ? 'I⁻' : 'Ag⁺'}
              </text>
              <text x="110" y="136" textAnchor="middle" fontSize="10" fill="var(--ink-muted)">
                Адсорбц.: {mic.n - mic.x} {mic.spec.counterIon}
              </text>
              <text x="110" y="170" textAnchor="middle" fontSize="10.5" fill="var(--v-b)">
                Диффузн. (ζ): {mic.x} {mic.spec.counterIon}
              </text>
            </svg>
            <div className="space-y-3">
              <div className="text-xs uppercase tracking-wide lab-muted">Строение мицеллы</div>
              <div className="text-base font-mono font-semibold break-all text-[var(--ink)]">{mic.spec.formula}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Pair
                  label="Заряд гранулы"
                  value={mic.spec.charge > 0 ? `+${mic.spec.charge}` : String(mic.spec.charge)}
                  tone={mic.spec.charge > 0 ? 'warn' : 'ok'}
                  sub={mic.spec.charge > 0 ? 'Движется к катоду (−)' : 'Движется к аноду (+)'}
                />
                <Pair
                  label="Коагулирующий ион"
                  value={excess === 'KI' ? 'Катион (+)' : 'Анион (−)'}
                  sub="Противоион по отношению к заряду гранулы"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {sub === 'coag' && (
        <div className="space-y-4">
          <div className="text-xs lab-muted">
            <ChemFormula tex="C_{\text{к}} \propto z^{-6},\qquad P = \frac{1}{C_{\text{к}}} \propto z^{6} \implies 1 : 64 : 729" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="Cк (z = 1)" value={cRefStr} onChange={setCRefStr} unit="ммоль/л" role="a" min={1} max={500} step={5} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {coag.map((row) => (
              <Pair
                key={row.z}
                label={`Заряд z = ${row.z} (${row.ion})`}
                value={`${fmtNum(row.ck, 3)} ммоль/л`}
                tone={row.z === 3 ? 'ok' : undefined}
                sub={`Коагулирующая способность ×${row.power}`}
              />
            ))}
          </div>
        </div>
      )}

      {sub === 'zeta' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="ζ-потенциал" value={zetaMvStr} onChange={setZetaMvStr} unit="мВ" role="a" min={-120} max={120} step={5} />
            <Capsule label="η (вязкость)" value={etaMPaStr} onChange={setEtaMPaStr} unit="мПа·с" role="b" min={0.3} max={10} step={0.1} />
            <Capsule label="r частицы" value={rNmStr} onChange={setRNmStr} unit="нм" role="c" min={1} max={5000} step={5} />
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={mobFlag === 'smoluchowski'} onClick={() => setMobFlag('smoluchowski')}>
                Смолуховский (κr ≫ 1)
              </button>
              <button type="button" className="seg-btn" data-active={mobFlag === 'huckel'} onClick={() => setMobFlag('huckel')}>
                Хюккель (κr ≪ 1)
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Pair label="Подвижность u (электрофорез)" value={`${fmtSci(zeta.u, 3)} м²/(В·с)`} tone="ok" sub="ζ < φ₀ (часть потенциала падает в плотном слое)" />
            <Pair label="Дисперсность D = 1 / (2r)" value={`${fmtSci(zeta.D, 2)} м⁻¹`} sub={zeta.rNm <= 100 ? 'Коллоидный диапазон (1–100 нм)' : 'Микрогетерогенная система (>100 нм)'} />
            <Pair label="Скорость Стокса v" value={`${fmtSci(zeta.vSed, 2)} м/с`} sub={`Обратная проверка r = ${fmtNum(zeta.rCheck, 1)} нм`} />
          </div>
        </div>
      )}
    </section>
  );
}
