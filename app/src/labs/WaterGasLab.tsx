/** Лаборатория Т7А: фазовая диаграмма воды P–T, законы Генри / Генри–Дальтона,
 *  Бунзен / Оствальд (α → λ) и высаливание газов по Сеченову. */
import { useMemo, useState } from 'react';
import {
  henryConcentration,
  henryDaltonPartialPressure,
  ostwaldAbsorption,
  bunsenAbsorption,
  sechenovSolubility,
  mmHgToKPa,
  type SechenovBase,
} from '../chem/colligative';
import { CONSTANTS } from '../core/units';
import { useStore } from '../state/store';
import { settingsStore } from '../state/settings';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { fmt as fmtNum } from '../lib/format';

type SubMode = 'phase' | 'henry' | 'sechenov';

export function WaterGasLab() {
  const settings = useStore(settingsStore);
  const [sub, setSub] = useState<SubMode>('phase');

  // Фазовая точка воды
  const [tWaterStr, setTWaterStr] = useState('37');
  const [pWaterStr, setPWaterStr] = useState('101.3');

  // Генри–Дальтон + Бунзен / Оствальд
  const [pTotalStr, setPTotalStr] = useState('760');
  const [pVaporStr, setPVaporStr] = useState('47');
  const [xGasStr, setXGasStr] = useState('0.21');
  const [kHStr, setKHStr] = useState('0.0013');
  const [vGasStr, setVGasStr] = useState('2.4');
  const [vLiqStr, setVLiqStr] = useState('100');
  const [tGasStr, setTGasStr] = useState('37');

  // Сеченов
  const [s0Str, setS0Str] = useState('0.024');
  const [kSecStr, setKSecStr] = useState('0.14');
  const [cSaltStr, setCSaltStr] = useState('0.15');
  const [secBase, setSecBase] = useState<SechenovBase>('log10');

  const phase = useMemo(() => {
    const tC = parseLabNumber(tWaterStr, 37).value;
    const pKPa = Math.max(0.01, parseLabNumber(pWaterStr, 101.3).value);
    // Приближённая линия плавления с отрицательным наклоном dp/dT < 0 (аномалия льда)
    const tMelt = 0.01 - 0.0074 * Math.max(0, (pKPa - 0.61) / 100);
    // Кривая кипения (упрощённая Антуана до 374 °C)
    const pBoil = tC < 0.01 ? 0.61 : Math.min(22100, 0.6106 * Math.exp((17.27 * tC) / (tC + 237.3)));
    let state = 'Жидкая вода';
    if (tC >= 374.15 && pKPa >= 22100) state = 'Сверхкритический флюид';
    else if (pKPa < 0.6106 && tC < 0.01) state = pKPa > 0.6106 * Math.exp(0.08 * (tC - 0.01)) ? 'Лёд (твёрдая фаза)' : 'Водяной пар (сублимация)';
    else if (tC < tMelt) state = 'Лёд (твёрдая фаза)';
    else if (pKPa < pBoil) state = 'Водяной пар';

    // Схематические координаты на нелинейной SVG-диаграмме P–T
    const mapX = (tc: number) => {
      if (tc <= 0.01) return 155 + Math.max(-115, tc * 2.2);
      if (tc <= 100) return 155 + (tc / 100) * 145;
      return Math.min(460, 300 + ((tc - 100) / 274.15) * 140);
    };
    const mapY = (pk: number) => {
      const lg = Math.log10(Math.max(0.05, Math.min(50000, pk)));
      const minLg = Math.log10(0.05);
      const maxLg = Math.log10(50000);
      return 212 - ((lg - minLg) / (maxLg - minLg)) * 184;
    };
    return { tC, pKPa, state, dotX: mapX(tC), dotY: mapY(pKPa), mapX, mapY };
  }, [tWaterStr, pWaterStr]);

  const henry = useMemo(() => {
    const pTot = Math.max(50, parseLabNumber(pTotalStr, 760).value);
    const pVap = Math.max(0, Math.min(pTot - 1, parseLabNumber(pVaporStr, 47).value));
    const xGas = Math.max(0.001, Math.min(1, parseLabNumber(xGasStr, 0.21).value));
    const kH = Math.max(1e-6, parseLabNumber(kHStr, 0.0013).value);
    const pDry = pTot - pVap;
    const pPartialMmHg = henryDaltonPartialPressure(xGas, pDry);
    const pPartialAtm = pPartialMmHg / 760;
    const pPartialKPa = mmHgToKPa(pPartialMmHg);
    const cMolL = henryConcentration(kH, pPartialAtm);

    const vG = Math.max(0.01, parseLabNumber(vGasStr, 2.4).value);
    const vL = Math.max(1, parseLabNumber(vLiqStr, 100).value);
    const tC = parseLabNumber(tGasStr, 37).value;
    const alphaBunsen = bunsenAbsorption(vG, vL);
    const lambdaOstwald = ostwaldAbsorption(vG, vL, tC, settings.preset);
    const zeroK = CONSTANTS[settings.preset].zeroC_K;
    return { pDry, pPartialMmHg, pPartialAtm, pPartialKPa, cMolL, alphaBunsen, lambdaOstwald, zeroK, tC };
  }, [pTotalStr, pVaporStr, xGasStr, kHStr, vGasStr, vLiqStr, tGasStr, settings.preset]);

  const sec = useMemo(() => {
    const s0 = Math.max(1e-5, parseLabNumber(s0Str, 0.024).value);
    const k = Math.max(0, parseLabNumber(kSecStr, 0.14).value);
    const c = Math.max(0, parseLabNumber(cSaltStr, 0.15).value);
    const s = sechenovSolubility(s0, k, c, secBase);
    const dropPct = s0 > 0 ? ((s0 - s) / s0) * 100 : 0;
    return { s0, k, c, s, dropPct };
  }, [s0Str, kSecStr, cSaltStr, secBase]);

  const txTriple = phase.mapX(0.01);
  const tyTriple = phase.mapY(0.6106);
  const txCrit = phase.mapX(374.15);
  const tyCrit = phase.mapY(22100);
  const txBoil100 = phase.mapX(100);
  const tyBoil100 = phase.mapY(101.3);

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т7А · Вода (P–T) и растворимость газов</h2>
          <p className="m-0 text-sm lab-muted">
            Аномалия льда, парциальное давление в альвеолах (поправка 47 мм рт. ст.), Бунзен/Оствальд и Сеченов.
          </p>
        </div>
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={sub === 'phase'} onClick={() => setSub('phase')}>
            Диаграмма P–T воды
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'henry'} onClick={() => setSub('henry')}>
            Генри · Бунзен/Оствальд
          </button>
          <button type="button" className="seg-btn" data-active={sub === 'sechenov'} onClick={() => setSub('sechenov')}>
            Высаливание (Сеченов)
          </button>
        </div>
      </div>

      {sub === 'phase' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="t" value={tWaterStr} onChange={setTWaterStr} unit="°C" role="t" min={-50} max={420} step={1} />
            <Capsule label="P" value={pWaterStr} onChange={setPWaterStr} unit="кПа" role="a" min={0.1} max={30000} step={5} />
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className="btn btn-sm" onClick={() => { setTWaterStr('0.01'); setPWaterStr('0.61'); }}>
                Тройная точка
              </button>
              <button type="button" className="btn btn-sm" onClick={() => { setTWaterStr('37'); setPWaterStr('101.3'); }}>
                Кровь 37 °C
              </button>
              <button type="button" className="btn btn-sm" onClick={() => { setTWaterStr('100'); setPWaterStr('101.3'); }}>
                Кипение 1 атм
              </button>
              <button type="button" className="btn btn-sm" onClick={() => { setTWaterStr('374.15'); setPWaterStr('22100'); }}>
                Критическая точка
              </button>
            </div>
          </div>

          <div className="svg-frame p-3">
            <svg viewBox="0 0 500 245" className="w-full h-auto block" role="img" aria-label="Фазовая диаграмма воды P-T">
              <line x1="48" y1="215" x2="475" y2="215" stroke="var(--line-strong)" />
              <line x1="48" y1="18" x2="48" y2="215" stroke="var(--line-strong)" />
              {/* Сублимация */}
              <path
                d={`M 55 ${phase.mapY(0.06).toFixed(1)} Q 110 ${phase.mapY(0.22).toFixed(1)} ${txTriple.toFixed(1)} ${tyTriple.toFixed(1)}`}
                fill="none" stroke="var(--v-t)" strokeWidth="2.2"
              />
              {/* Плавление с отрицательным наклоном dp/dT < 0 */}
              <line
                x1={txTriple} y1={tyTriple} x2={txTriple - 18} y2={24}
                stroke="var(--accent)" strokeWidth="2.4"
              />
              {/* Кипение до критической точки */}
              <path
                d={`M ${txTriple.toFixed(1)} ${tyTriple.toFixed(1)} Q 245 ${phase.mapY(20).toFixed(1)} ${txBoil100.toFixed(1)} ${tyBoil100.toFixed(1)} T ${txCrit.toFixed(1)} ${tyCrit.toFixed(1)}`}
                fill="none" stroke="var(--v-a)" strokeWidth="2.4"
              />
              {/* 101.3 кПа горизонталь */}
              <line x1="48" y1={tyBoil100} x2="470" y2={tyBoil100} stroke="var(--line)" strokeDasharray="4 4" />
              <text x="54" y={tyBoil100 - 4} fontSize="10" fill="var(--ink-muted)">101,3 кПа (1 атм)</text>

              {/* Тройная и критическая точки */}
              <circle cx={txTriple} cy={tyTriple} r="4.5" fill="var(--warn)" />
              <text x={txTriple + 8} y={tyTriple + 14} fontSize="10.5" fill="var(--warn)">O (+0,01 °C; 610,6 Па)</text>
              <circle cx={txCrit} cy={tyCrit} r="4.5" fill="var(--err)" />
              <text x={txCrit - 125} y={tyCrit - 8} fontSize="10.5" fill="var(--err)">K (374,15 °C; 22,1 МПа)</text>

              {/* Подписи областей */}
              <text x="72" y="95" fontSize="13" fontWeight="600" fill="var(--accent)">ЛЁД (тв.)</text>
              <text x="210" y="90" fontSize="13" fontWeight="600" fill="var(--v-a)">ЖИДКАЯ ВОДА</text>
              <text x="320" y="185" fontSize="13" fontWeight="600" fill="var(--ink-muted)">ВОДЯНОЙ ПАР</text>
              <text x="90" y="42" fontSize="10" fill="var(--accent)">dp/dT &lt; 0 (лёд легче воды)</text>

              {/* Текущая точка */}
              <circle cx={phase.dotX} cy={phase.dotY} r="6" fill="var(--ok)" stroke="var(--bg)" strokeWidth="2" />
              <text x="470" y="234" fontSize="11" fill="var(--ink-muted)" textAnchor="end">t, °C (нелинейная шкала)</text>
              <text x="12" y="26" fontSize="11" fill="var(--ink-muted)">lg P</text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Pair label="Агрегатное состояние" value={phase.state} tone="ok" />
            <Pair label="Тройная точка воды (C = 0)" value="+0,01 °C · 610,6 Па" sub="3 фазы в равновесии (К = 1)" />
            <Pair label="Почему dp/dT < 0" value="ρ(льда) < ρ(воды)" sub="Водородные связи дают рыхлую решётку" />
          </div>
        </div>
      )}

      {sub === 'henry' && (
        <div className="space-y-4">
          <div className="text-sm lab-muted">
            <ChemFormula tex="p_i = x_i(P_{\text{общ}} - P_{\text{H}_2\text{O}}),\quad C = k_H\,p_i,\quad \lambda = \alpha\left(1 + \frac{t}{T_0}\right)" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="Pобщ" value={pTotalStr} onChange={setPTotalStr} unit="мм рт. ст." role="a" min={100} max={2500} step={10} />
            <Capsule label="P(H₂O)" value={pVaporStr} onChange={setPVaporStr} unit="мм рт. ст." role="t" min={0} max={100} step={1} />
            <Capsule label="x(газа)" value={xGasStr} onChange={setXGasStr} role="b" min={0.01} max={1} step={0.01} />
            <Capsule label="kH" value={kHStr} onChange={setKHStr} unit="моль/(л·атм)" role="c" min={0.0001} max={0.1} step={0.0002} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Pair label="Давление сухой смеси" value={`${fmtNum(henry.pDry, 1)} мм рт. ст.`} sub="При 37 °C вычитают 47 мм рт. ст." />
            <Pair label="Парциальное p_i" value={`${fmtNum(henry.pPartialMmHg, 1)} мм рт. ст.`} sub={`${fmtNum(henry.pPartialKPa, 2)} кПа · ${fmtNum(henry.pPartialAtm, 3)} атм`} tone="ok" />
            <Pair label="Растворимость C (Генри)" value={`${fmtNum(henry.cMolL * 1000, 3)} ммоль/л`} sub="При кессонной болезни p(N₂)↑ → C(N₂)↑" />
          </div>

          <div className="border-t border-[var(--line)] pt-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
              Коэффициенты Бунзена (α) и Оствальда (λ) · пресет {settings.preset.toUpperCase()} (T₀ = {henry.zeroK} К)
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Capsule label="V(газа, н.у.)" value={vGasStr} onChange={setVGasStr} unit="мл" role="a" min={0.1} max={50} step={0.1} />
              <Capsule label="V(жидкости)" value={vLiqStr} onChange={setVLiqStr} unit="мл" role="b" min={10} max={1000} step={10} />
              <Capsule label="t" value={tGasStr} onChange={setTGasStr} unit="°C" role="t" min={0} max={60} step={1} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Pair label="Бунзен α = V₀ / Vж" value={fmtNum(henry.alphaBunsen, 4)} sub="Приведено к 0 °C (н.у.)" />
              <Pair label="Оствальд λ = α·(1 + t/T₀)" value={fmtNum(henry.lambdaOstwald, 4)} sub={`При ${henry.tC} °C (объём при Т опыта)`} tone="ok" />
            </div>
          </div>
        </div>
      )}

      {sub === 'sechenov' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm lab-muted">
              <ChemFormula tex={secBase === 'log10' ? '\\lg\\frac{S_0}{S} = k\\,C_{\\text{эл}}' : '\\ln\\frac{S_0}{S} = k\\,C_{\\text{эл}}'} />
            </div>
            <div className="seg-group">
              <button type="button" className="seg-btn" data-active={secBase === 'log10'} onClick={() => setSecBase('log10')}>
                lg (десятичный)
              </button>
              <button type="button" className="seg-btn" data-active={secBase === 'ln'} onClick={() => setSecBase('ln')}>
                ln (натуральный)
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Capsule label="S₀ (в воде)" value={s0Str} onChange={setS0Str} unit="мл/мл" role="a" min={0.001} max={1} step={0.002} />
            <Capsule label="k (Сеченова)" value={kSecStr} onChange={setKSecStr} unit="л/моль" role="c" min={0.01} max={1} step={0.01} />
            <Capsule label="C(электролита)" value={cSaltStr} onChange={setCSaltStr} unit="моль/л" role="b" min={0} max={3} step={0.05} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Pair label="Растворимость S в растворе соли" value={`${fmtNum(sec.s, 5)} мл/мл`} tone="ok" />
            <Pair label="Высаливание (снижение S)" value={`−${fmtNum(sec.dropPct, 1)} %`} sub="Электролит «забирает» молекулы воды в гидратные оболочки" />
          </div>
        </div>
      )}
    </section>
  );
}
