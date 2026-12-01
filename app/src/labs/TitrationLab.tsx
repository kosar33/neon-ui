/** Лаборатория Т2: Кривая титрования (решатель Бьеррума), скачок pH и автоподбор индикатора. */
import { useMemo, useState } from 'react';
import { phAtVolume, titrationJumpPH } from '../chem/protolyticSolver';
import { INDICATORS, equivalenceLaw, selectIndicator } from '../chem/titrimetry';
import { INDICATORS_TABLE } from '../chem/referenceData';
import { Liters, MolPerL } from '../core/units';
import { fmt } from '../lib/format';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { StepDeck } from '../ui/StepDeck';

type AnalyteKind = 'strong_acid' | 'weak_acid' | 'weak_base';

export function TitrationLab() {
  const [kind, setKind] = useState<AnalyteKind>('weak_acid');
  const [cAnalStr, setCAnalStr] = useState('0,1');
  const [vAnalStr, setVAnalStr] = useState('20');
  const [cTitrStr, setCTitrStr] = useState('0,1');
  const [pKaStr, setPKaStr] = useState('4,76');

  const model = useMemo(() => {
    const cA = Math.max(0.005, Math.min(2, parseLabNumber(cAnalStr, 0.1).value));
    const vA_ml = Math.max(2, Math.min(100, parseLabNumber(vAnalStr, 20).value));
    const cT = Math.max(0.005, Math.min(2, parseLabNumber(cTitrStr, 0.1).value));
    const pKa = Math.max(1, Math.min(12, parseLabNumber(pKaStr, kind === 'weak_base' ? 9.25 : 4.76).value));

    const vA_L = vA_ml / 1000;
    const eqLaw = equivalenceLaw(MolPerL(cA), Liters(vA_L), MolPerL(cT));
    const vEq_ml = eqLaw.V2 * 1000;
    const vMax_L = eqLaw.V2 * 1.8;

    const jump = titrationJumpPH(cA, vA_L, pKa, cT, 0.001, kind);
    const pH_eq = phAtVolume(cA, vA_L, pKa, cT, jump.V_eq, kind);
    const lo = Math.min(jump.jumpLo, jump.jumpHi);
    const hi = Math.max(jump.jumpLo, jump.jumpHi);
    const chosen = selectIndicator(lo, hi, pH_eq);

    // Точки кривой (плотная сетка вокруг V_eq для резкого скачка)
    const vs: number[] = [];
    for (let i = 0; i <= 40; i++) vs.push((i / 40) * vMax_L);
    for (const frac of [0.95, 0.98, 0.995, 0.999, 1.0, 1.001, 1.005, 1.02, 1.05]) {
      vs.push(jump.V_eq * frac);
    }
    const sortedVs = [...new Set(vs.filter((v) => v >= 0 && v <= vMax_L))].sort((a, b) => a - b);
    const points = sortedVs.map((V) => ({
      vMl: V * 1000,
      pH: phAtVolume(cA, vA_L, pKa, cT, V, kind),
    }));

    return { cA, vA_ml, cT, pKa, vEq_ml, vMax_ml: vMax_L * 1000, lo, hi, pH_eq, chosen, points };
  }, [kind, cAnalStr, vAnalStr, cTitrStr, pKaStr]);

  // SVG координаты
  const W = 560;
  const H = 260;
  const padL = 46;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (vMl: number) => padL + (vMl / Math.max(1e-6, model.vMax_ml)) * plotW;
  const yOf = (pH: number) => padT + ((14 - Math.max(0, Math.min(14, pH))) / 14) * plotH;

  const pathD = model.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xOf(pt.vMl).toFixed(1)} ${yOf(pt.pH).toFixed(1)}`)
    .join(' ');

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т2 · Кривая титрования и скачок pH</h2>
          <p className="m-0 text-sm lab-muted">
            Точный полипротонный решатель Бьеррума в точке ±0,1% V_экв. Сравни сильную и слабую кислоту.
          </p>
        </div>
        <div className="seg-group" role="tablist" aria-label="Тип аналита">
          <button
            type="button"
            className="seg-btn"
            data-active={kind === 'strong_acid'}
            onClick={() => setKind('strong_acid')}
          >
            HCl + NaOH
          </button>
          <button
            type="button"
            className="seg-btn"
            data-active={kind === 'weak_acid'}
            onClick={() => {
              setKind('weak_acid');
              setPKaStr('4,76');
            }}
          >
            CH₃COOH + NaOH
          </button>
          <button
            type="button"
            className="seg-btn"
            data-active={kind === 'weak_base'}
            onClick={() => {
              setKind('weak_base');
              setPKaStr('9,25');
            }}
          >
            NH₃ + HCl
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Capsule label="C_ан" value={cAnalStr} onChange={setCAnalStr} unit="моль/л" tone="t" step={0.05} min={0.01} liveReadout={`V_экв = ${fmt(model.vEq_ml, 1)} мл · pH_экв = ${fmt(model.pH_eq, 2)}`} />
        <Capsule label="V_ан" value={vAnalStr} onChange={setVAnalStr} unit="мл" tone="o" step={5} min={5} liveReadout={`V_экв = ${fmt(model.vEq_ml, 1)} мл`} />
        <Capsule label="C_титр" value={cTitrStr} onChange={setCTitrStr} unit="моль/л" tone="a" step={0.05} min={0.01} liveReadout={`V_экв = ${fmt(model.vEq_ml, 1)} мл`} />
        {kind !== 'strong_acid' && (
          <Capsule
            label={kind === 'weak_base' ? 'pKa(BH⁺)' : 'pKa'}
            value={pKaStr}
            onChange={setPKaStr}
            tone="p"
            step={0.25}
            min={2}
            max={11}
            liveReadout={`Скачок [${fmt(model.lo, 2)}; ${fmt(model.hi, 2)}] · ${model.chosen.indicator || 'нет'}`}
          />
        )}
      </div>

      {/* Интерактивный SVG график кривой титрования */}
      <div className="card-subtle overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[320px] max-h-[300px]" role="img" aria-label="Кривая титрования pH от объёма титранта">
          {/* Полосы переходов ключевых индикаторов */}
          <rect x={padL} y={yOf(10.0)} width={plotW} height={yOf(8.2) - yOf(10.0)} fill="var(--cp)" opacity={0.14} />
          <text x={W - padR - 4} y={yOf(9.1) + 3} textAnchor="end" fontSize="10" fill="var(--cp)">
            фенолфталеин (8,2–10,0)
          </text>

          <rect x={padL} y={yOf(4.4)} width={plotW} height={yOf(3.1) - yOf(4.4)} fill="var(--co)" opacity={0.14} />
          <text x={W - padR - 4} y={yOf(3.75) + 3} textAnchor="end" fontSize="10" fill="var(--co)">
            метилоранж (3,1–4,4)
          </text>

          {/* Сетка по pH */}
          {[0, 2, 4, 7, 10, 12, 14].map((ph) => (
            <g key={ph}>
              <line x1={padL} y1={yOf(ph)} x2={W - padR} y2={yOf(ph)} stroke="var(--bd)" strokeDasharray={ph === 7 ? '4 4' : undefined} />
              <text x={padL - 8} y={yOf(ph) + 4} textAnchor="end" fontSize="10.5" fill="var(--mu)">
                {ph}
              </text>
            </g>
          ))}

          {/* Выделение скачка титрования на V_eq */}
          <line x1={xOf(model.vEq_ml)} y1={padT} x2={xOf(model.vEq_ml)} y2={H - padB} stroke="var(--ac)" strokeDasharray="3 3" opacity={0.6} />
          <line x1={xOf(model.vEq_ml)} y1={yOf(model.lo)} x2={xOf(model.vEq_ml)} y2={yOf(model.hi)} stroke="var(--ct)" strokeWidth={5} strokeLinecap="round" opacity={0.65} />

          {/* Кривая титрования */}
          <path d={pathD} fill="none" stroke="var(--ac)" strokeWidth={2.8} strokeLinejoin="round" />

          {/* Точка эквивалентности */}
          <circle cx={xOf(model.vEq_ml)} cy={yOf(model.pH_eq)} r={5} fill="var(--ct)" stroke="var(--bg)" strokeWidth={2} />

          {/* Ось X */}
          <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--mu)">
            Объём титранта V (мл) · V_экв = {fmt(model.vEq_ml, 1)} мл
          </text>
          <text x={14} y={padT + plotH / 2} textAnchor="middle" fontSize="11" fill="var(--mu)" transform={`rotate(-90 14 ${padT + plotH / 2})`}>
            pH
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Pair label="V эквивалентности" value={`${fmt(model.vEq_ml, 2)} мл`} tone="ac" />
        <Pair label="pH в точке экв." value={fmt(model.pH_eq, 2)} tone="ct" />
        <Pair label="Скачок (±0,1%)" value={`[${fmt(model.lo, 2)}; ${fmt(model.hi, 2)}]`} tone="co" />
        <Pair
          label="Оптим. индикатор"
          value={model.chosen.indicator || 'Нет подходящего'}
          hint={model.chosen.indicator ? `pT = ${model.chosen.pT} (${INDICATORS[model.chosen.indicator]?.color ?? ''})` : 'Скачок слишком узок'}
          tone={model.chosen.indicator ? 'ct' : 'bad'}
        />
      </div>

      <StepDeck
        steps={[
          {
            id: 'ind-table',
            title: 'Проверка всех 5 индикаторов ПИМУ на попадание в скачок',
            summary: `Подходящий: ${model.chosen.indicator || 'нет'} · pH_экв = ${fmt(model.pH_eq, 2)}`,
            body: (
              <div className="space-y-2">
                <ChemFormula tex={String.raw`C_1 V_1 = C_2 V_2,\qquad \mathrm{p}T \in [\mathrm{pH}_{\text{lo}},\, \mathrm{pH}_{\text{hi}}]`} display />
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Индикатор</th>
                        <th>pT</th>
                        <th>Интервал</th>
                        <th>Окраска</th>
                        <th>Статус</th>
                      </tr>
                    </thead>
                    <tbody>
                      {INDICATORS_TABLE.map((ind) => {
                        const fits = ind.pT >= model.lo && ind.pT <= model.hi;
                        return (
                          <tr key={ind.id}>
                            <td className="font-medium">{ind.name}</td>
                            <td className="num">{fmt(ind.pT, 1)}</td>
                            <td className="num">{fmt(ind.pHmin, 1)}–{fmt(ind.pHmax, 1)}</td>
                            <td className="lab-muted">{ind.colorAcid} → {ind.colorBase}</td>
                            <td style={{ color: fits ? 'var(--ct)' : 'var(--mu)', fontWeight: fits ? 650 : 400 }}>
                              {fits ? 'Подходит ✓' : 'Вне скачка'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ),
          },
        ]}
      />
    </section>
  );
}
