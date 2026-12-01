/** Лаборатория Т8: ионная сила и коэффициенты активности (Дебай–Хюккель / Дэвис / Килланд),
 *  трёхзонный контракт слабых электролитов (<5%, 5–15%, >15%) и растворимость по Ks с общим ионом. */
import { useMemo, useState } from 'react';
import {
  ionicStrength,
  activityCoefficient,
  weakElectrolyteAlpha,
  solubilityFromKs,
  type ActivityMode,
} from '../chem/electrolytes';
import { KA_TABLE, KS_TABLE, PHYSIOLOGICAL_37C } from '../chem/referenceData';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula, ionStringToTex } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';
import { fmt as fmtNum, sciText as fmtSci } from '../lib/format';

type SubMode = 'activity' | 'weak' | 'ks';

export function ElectrolytesLab() {
  const [sub, setSub] = useState<SubMode>('activity');

  // Активности
  const [c1Str, setC1Str] = useState('0.01');
  const [z1Str, setZ1Str] = useState('1');
  const [c2Str, setC2Str] = useState('0.005');
  const [z2Str, setZ2Str] = useState('2');
  const [targetZStr, setTargetZStr] = useState('2');
  const [actMode, setActMode] = useState<ActivityMode>('davies');

  // Слабый электролит
  const [acidIdx, setAcidIdx] = useState(0);
  const [cWeakStr, setCWeakStr] = useState('0.002');

  // Растворимость Ks
  const [ksIdx, setKsIdx] = useState(0);
  const [catExStr, setCatExStr] = useState('0');
  const [anExStr, setAnExStr] = useState('0.01');

  const act = useMemo(() => {
    const c1 = Math.max(0, parseLabNumber(c1Str, 0.01).value);
    const z1 = Math.max(1, Math.min(3, Math.round(parseLabNumber(z1Str, 1).value)));
    const c2 = Math.max(0, parseLabNumber(c2Str, 0.005).value);
    const z2 = Math.max(1, Math.min(3, Math.round(parseLabNumber(z2Str, 2).value)));
    const tz = Math.max(1, Math.min(3, Math.round(parseLabNumber(targetZStr, 2).value)));
    // Для 1:1 и 1:2 солей задаём оба противоиона явно, чтобы I была физичной
    const I = ionicStrength([
      { C: c1, z: z1 },
      { C: c1, z: -z1 },
      { C: c2, z: z2 },
      { C: c2 * z2, z: -1 },
    ]);
    const res = activityCoefficient(I, tz, actMode);
    const dh = activityCoefficient(I, tz, 'debye_huckel');
    const dav = activityCoefficient(I, tz, 'davies');
    const kiel = activityCoefficient(I, tz, 'kielland_table');
    return { I, tz, res, dh, dav, kiel };
  }, [c1Str, z1Str, c2Str, z2Str, targetZStr, actMode]);

  const weak = useMemo(() => {
    const acid = KA_TABLE[acidIdx] ?? KA_TABLE[0];
    const C = Math.max(1e-8, parseLabNumber(cWeakStr, 0.002).value);
    const Ka = acid.Kas[0];
    const res = weakElectrolyteAlpha(C, Ka, 14);
    return { acid, C, Ka, res };
  }, [acidIdx, cWeakStr]);

  const sol = useMemo(() => {
    const salt = KS_TABLE[ksIdx] ?? KS_TABLE[0];
    const catEx = Math.max(0, parseLabNumber(catExStr, 0).value);
    const anEx = Math.max(0, parseLabNumber(anExStr, 0.01).value);
    const pure = solubilityFromKs(salt.Ks, salt.cation.count, salt.anion.count, 0, 0);
    const shifted = solubilityFromKs(salt.Ks, salt.cation.count, salt.anion.count, catEx, anEx);
    const factor = shifted.S > 0 ? pure.S / shifted.S : Infinity;
    return { salt, pure, shifted, factor };
  }, [ksIdx, catExStr, anExStr]);

  const zoneText =
    weak.res.zone === 'dilute_limit'
      ? 'Зона < 5% (приближение Оствальда)'
      : weak.res.zone === 'mid_5_15'
        ? 'Пограничная зона 5–15% (пара чисел)'
        : 'Зона > 15% или C ≤ 10⁻⁶ (протолитический решатель)';

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т8 · Активности, слабые электролиты и осадки (Ks)</h2>
          <p className="m-0 text-sm lab-muted">
            Ионная сила плазмы I ≈ {PHYSIOLOGICAL_37C.plasmaIonicStrength} моль/л; трёхзонный решатель α и log-бисекция по Ks.
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={sub === 'activity'} onClick={() => setSub('activity')}>
            Ионная сила и f
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'weak'} onClick={() => setSub('weak')}>
            Слабый электролит
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'ks'} onClick={() => setSub('ks')}>
            Растворимость Ks
          </button>
        </div>
      </div>

      {sub === 'activity' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="C₁ (соль 1:1)" value={c1Str} onChange={setC1Str} unit="М" role="a" min={0} max={0.5} step={0.005} />
            <Capsule label="|z₁|" value={z1Str} onChange={setZ1Str} role="n" min={1} max={3} step={1} />
            <Capsule label="C₂ (MCl_z)" value={c2Str} onChange={setC2Str} unit="М" role="b" min={0} max={0.2} step={0.005} />
            <Capsule label="|z₂|" value={z2Str} onChange={setZ2Str} role="n" min={1} max={3} step={1} />
            <Capsule label="Целевой |z|" value={targetZStr} onChange={setTargetZStr} role="c" min={1} max={3} step={1} />
          </div>

          <div className="seg-group">
            <button type="button" className="seg-btn" data-active={actMode === 'debye_huckel'} onClick={() => setActMode('debye_huckel')}>
              Дебай–Хюккель (1-е)
            </button>
            <button type="button" className="seg-btn" data-active={actMode === 'davies'} onClick={() => setActMode('davies')}>
              Дэвис
            </button>
            <button type="button" className="seg-btn" data-active={actMode === 'kielland_table'} onClick={() => setActMode('kielland_table')}>
              Табл. Килланда
            </button>
          </div>

          {act.res.warning && (
            <div className="note-box note-warn text-sm">{act.res.warning}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Pair label="Ионная сила I" value={`${fmtNum(act.I, 4)} моль/л`} sub="I = ½ Σ Cᵢ·zᵢ²" />
            <Pair label={`f (выбранная модель)`} value={fmtNum(act.res.f, 4)} tone="ok" sub={`для |z| = ${act.tz}`} />
            <Pair label="Дебай–Хюккель / Дэвис" value={`${fmtNum(act.dh.f, 3)} / ${fmtNum(act.dav.f, 3)}`} sub="Сравнение моделей" />
            <Pair label="Таблица Килланда" value={fmtNum(act.kiel.f, 3)} sub="Интерполяция Табл. 2" />
          </div>
          <Trace steps={act.res.trace} />
        </div>
      )}

      {sub === 'weak' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm flex items-center gap-2">
              <span className="lab-muted">Кислота (Табл. 6):</span>
              <select
                className="select-input"
                value={acidIdx}
                onChange={(e) => setAcidIdx(Number(e.target.value))}
              >
                {KA_TABLE.map((a, i) => (
                  <option key={a.id} value={i}>
                    {a.name} ({a.formula}, pKa₁ = {a.pKas[0]})
                  </option>
                ))}
              </select>
            </label>
            <Capsule label="C" value={cWeakStr} onChange={setCWeakStr} unit="моль/л" role="a" min={1e-7} max={2} step={0.001} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Pair label="Режим расчёта" value={zoneText} tone={weak.res.zone === 'dilute_limit' ? 'ok' : 'warn'} />
            <Pair
              label="Степень диссоциации α"
              value={`${fmtNum(weak.res.alpha * 100, 2)} %`}
              sub={weak.res.pair ? `Оствальд ${fmtNum(weak.res.pair[0] * 100, 2)}% · Точное ${fmtNum(weak.res.pair[1] * 100, 2)}%` : `Ka₁ = ${fmtSci(weak.Ka, 2)}`}
            />
            <Pair label="pH раствора" value={fmtNum(weak.res.pH, 3)} tone="ok" sub={`[H⁺] = ${fmtSci(Math.pow(10, -weak.res.pH), 2)} М`} />
          </div>
          <Trace steps={weak.res.trace} />
        </div>
      )}

      {sub === 'ks' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm flex items-center gap-2">
              <span className="lab-muted">Осадок (Табл. 7):</span>
              <select
                className="select-input"
                value={ksIdx}
                onChange={(e) => setKsIdx(Number(e.target.value))}
              >
                {KS_TABLE.map((s, i) => (
                  <option key={s.id} value={i}>
                    {s.formula} — {s.name} (Ks = {s.Ks.toExponential(1)})
                  </option>
                ))}
              </select>
            </label>
            <Capsule label="Изб. катиона" value={catExStr} onChange={setCatExStr} unit="М" role="a" min={0} max={1} step={0.005} />
            <Capsule label="Изб. аниона" value={anExStr} onChange={setAnExStr} unit="М" role="b" min={0} max={1} step={0.005} />
          </div>

          <div className="text-sm lab-muted">
            <ChemFormula
              tex={`${ionStringToTex(sol.salt.formula)}\\downarrow \\rightleftharpoons ${sol.salt.cation.count > 1 ? sol.salt.cation.count : ''}${ionStringToTex(sol.salt.cation.formula)} + ${sol.salt.anion.count > 1 ? sol.salt.anion.count : ''}${ionStringToTex(sol.salt.anion.formula)}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Pair label="В чистой воде S₀" value={`${fmtSci(sol.pure.S, 3)} моль/л`} sub={`Ks = ${fmtSci(sol.salt.Ks, 2)}`} />
            <Pair label="С общим ионом S" value={`${fmtSci(sol.shifted.S, 3)} моль/л`} tone="ok" sub="Сдвиг влево (Ле Шателье)" />
            <Pair label="Подавление S₀ / S" value={sol.factor > 1e6 ? fmtSci(sol.factor, 2) + '×' : `${fmtNum(sol.factor, 1)}×`} sub={`Невязка: ${fmtSci(sol.shifted.residual, 1)}`} />
          </div>
          <Trace steps={sol.shifted.trace} />
        </div>
      )}
    </section>
  );
}
