/** Экран «Справочник и лист формул»:
 *  - Уважает settings.blindLockActive (блокируется во время слепых контролей и билетов);
 *  - Таблицы 1–8 Приложений ПИМУ (с честной маркировкой REFERENCE_PROVENANCE и ERRATA_ALLOWLIST);
 *  - Печатный лист всех формул FORMULA_TEX (День 46 — Тейпер);
 *  - 22 канонические качественные реакции (ANALYTICAL_REACTIONS_22) с поиском. */
import { useMemo, useState } from 'react';
import {
  ERRATA_ALLOWLIST,
  INDICATORS_TABLE,
  KA_TABLE,
  KB_TABLE,
  KIELLAND_TABLE,
  KS_TABLE,
  PHYSIOLOGICAL_37C,
  POTENTIALS_TABLE,
  REACTION_ORDERS_TABLE,
  REFERENCE_PROVENANCE,
  SILVER_CHLORIDE_ELECTRODE,
  THERMO_TABLE,
} from '../chem/referenceData';
import { COMPARISON_TABLES, SYNTHESIS_BRIDGES } from '../data/pedagogyPack';
import { FORMULA_TEX } from '../data/pimuExamBank';
import { ANALYTICAL_REACTIONS_22 } from '../data/pimuExtraBank';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula, ionStringToTex } from '../ui/ChemFormula';
import { ComparisonTableCard } from '../ui/ComparisonTableCard';
import { Pair } from '../ui/Pair';
import type { NavApi } from '../App';

type RefSection = 'formulas' | 'comparisons' | 'tables' | 'analytical' | 'errata';

const FORMULA_LABELS: Record<keyof typeof FORMULA_TEX, string> = {
  hess: 'Закон Гесса (энтальпия реакции)',
  gibbs: 'Энергия Гиббса',
  gibbsEq: 'Температура равновесия',
  vantHoff: 'Правило Вант-Гоффа',
  arrhenius: 'Уравнение Аррениуса',
  firstOrder: 'Кинетика 1-го порядка и τ₀,₅',
  secondOrder: 'Кинетика 2-го порядка',
  equilibrium: 'Константа химического равновесия',
  isotherm: 'Изотерма химической реакции',
  henry: 'Закон Генри',
  henryDalton: 'Закон Генри–Дальтона',
  raoult: 'Закон Рауля',
  cryoscopy: 'Криоскопия (понижение tзам)',
  ebullioscopy: 'Эбулиоскопия (повышение tкип)',
  vantHoffFactor: 'Изотонический коэффициент i',
  osmotic: 'Осмотическое давление (Вант-Гофф)',
  debyeHuckel: '1-е приближение Дебая–Хюккеля',
  ionicStrength: 'Ионная сила раствора',
  ostwald: 'Закон разбавления Оствальда',
  waterAuto: 'Автопротолиз воды и pH',
  henderson: 'Уравнение Гендерсона–Хассельбаха',
  ksp: 'Произведение растворимости Ks',
  nernst: 'Уравнение Нернста',
  gibbsEmf: 'Связь ΔG и ЭДС',
  lnKEmf: 'Связь ln K и ΔE°',
  adsorption: 'Изотерма адсорбции Ленгмюра',
  schulzeHardy: 'Правило Шульце–Гарди',
};

export function ReferenceView({ nav }: { nav: NavApi }) {
  const settings = useStore(settingsStore);
  const [sec, setSec] = useState<RefSection>('formulas');
  const [thermoQuery, setThermoQuery] = useState('');
  const [ionQuery, setIonQuery] = useState('');

  const filteredThermo = useMemo(() => {
    const q = thermoQuery.trim().toLowerCase();
    if (!q) return THERMO_TABLE;
    return THERMO_TABLE.filter(
      (e) =>
        e.formula.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q),
    );
  }, [thermoQuery]);

  const filteredIons = useMemo(() => {
    const q = ionQuery.trim().toLowerCase();
    if (!q) return ANALYTICAL_REACTIONS_22;
    return ANALYTICAL_REACTIONS_22.filter(
      (r) =>
        r.ion.toLowerCase().includes(q) ||
        (r.flame && r.flame.toLowerCase().includes(q)) ||
        r.reactions.some(
          (rx) =>
            rx.reagent.toLowerCase().includes(q) ||
            rx.product.toLowerCase().includes(q),
        ),
    );
  }, [ionQuery]);

  if (settings.blindLockActive) {
    return (
      <section className="card space-y-4">
        <h1 className="lab-h1">Справочник временно заблокирован</h1>
        <p className="m-0 text-sm lab-muted">
          Сейчас идёт слепой контроль или пробный билет. Чтобы проверка памяти была честной, таблицы и формулы откроются сразу после сдачи попытки.
        </p>
        <div>
          <button type="button" className="btn btn-primary" onClick={() => nav.go('exam')}>
            Вернуться к экзамену →
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <header className="card space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="lab-h1">Справочник ПИМУ и лист формул</h1>
            <p className="m-0 text-sm lab-muted">
              Таблицы 1–8, физиологические константы 37 °C, 22 качественные реакции и печатный лист к Дню 46.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="seg-group flex-wrap">
              <button type="button" className="seg-btn" data-active={sec === 'formulas'} onClick={() => setSec('formulas')}>
                Лист формул (Д46)
              </button>
              <button type="button" className="seg-btn" data-active={sec === 'comparisons'} onClick={() => setSec('comparisons')}>
                Сравнения и мосты
              </button>
              <button type="button" className="seg-btn" data-active={sec === 'tables'} onClick={() => setSec('tables')}>
                Таблицы 1–8
              </button>
              <button type="button" className="seg-btn" data-active={sec === 'analytical'} onClick={() => setSec('analytical')}>
                22 реакции (№36–45)
              </button>
              <button type="button" className="seg-btn" data-active={sec === 'errata'} onClick={() => setSec('errata')}>
                Errata и источники
              </button>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => nav.go('print')}>
              Пакет билетов (45)
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => window.print()}>
              Печать
            </button>
          </div>
        </div>
      </header>

      {/* ── Сводные таблицы сравнения и межтемные мосты ───────────────────── */}
      {sec === 'comparisons' && (
        <div className="space-y-5">
          <div className="space-y-4">
            {COMPARISON_TABLES.map((table) => (
              <ComparisonTableCard key={table.id} table={table} />
            ))}
          </div>

          <section className="space-y-3">
            <h2 className="lab-h2">Межтемные мосты-суперузлы</h2>
            <div className="space-y-3">
              {SYNTHESIS_BRIDGES.map((bridge) => (
                <article key={bridge.id} className="card space-y-3">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ct)' }}>
                      Связка {bridge.requiredTopics.join(' ∩ ')}
                    </div>
                    <h3 className="lab-h3">{bridge.title}</h3>
                    <p className="m-0 text-sm lab-muted">{bridge.summary}</p>
                  </div>
                  <div className="katex-display-wrap py-1">
                    <ChemFormula tex={bridge.formulaTex} display />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    {bridge.links.map((lk, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-[var(--fld)] border border-[var(--bd)] space-y-0.5">
                        <div className="font-semibold" style={{ color: 'var(--ac)' }}>{lk.label}</div>
                        <div className="lab-muted">{lk.detail}</div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ── Лист формул (День 46) ─────────────────────────────────────────── */}
      {sec === 'formulas' && (
        <div className="space-y-4">
          <section className="card space-y-3">
            <h2 className="lab-h2">Физиологические константы крови (37 °C · 310 К)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Pair
                label="Осмолярность плазмы"
                value={
                  <span className="whitespace-nowrap">
                    {PHYSIOLOGICAL_37C.osmolarityRange_mOsm_per_L[0]}–{PHYSIOLOGICAL_37C.osmolarityRange_mOsm_per_L[1]} мОсмоль/л
                  </span>
                }
                hint="Изотония: 0,9% NaCl"
                tone="ct"
              />
              <Pair label="Осмотическое давление" value={`${PHYSIOLOGICAL_37C.pressureRange_kPa[0]}–${PHYSIOLOGICAL_37C.pressureRange_kPa[1]} кПа`} hint={`${PHYSIOLOGICAL_37C.pressureRange_atm[0]}–${PHYSIOLOGICAL_37C.pressureRange_atm[1]} атм`} />
              <Pair label="Буферы крови (37 °C)" value={`pK'₁ = ${PHYSIOLOGICAL_37C.pK1_HCO3} · pK'₂ = ${PHYSIOLOGICAL_37C.pK2_HPO4}`} hint={`pKw(37 °C) = ${PHYSIOLOGICAL_37C.pKw}`} />
              <Pair label="Ионная сила / AgCl" value={`I ≈ ${PHYSIOLOGICAL_37C.plasmaIonicStrength} М`} hint={`Ag/AgCl: +${SILVER_CHLORIDE_ELECTRODE.satKClReferenceV[settings.preset]} В (${settings.preset.toUpperCase()})`} />
            </div>
          </section>

          <section className="card space-y-3">
            <h2 className="lab-h2">Ключевые формулы курса (27 эталонов)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Object.keys(FORMULA_TEX) as Array<keyof typeof FORMULA_TEX>).map((key) => (
                <div key={key} className="card-subtle space-y-1.5">
                  <div className="text-xs font-medium lab-muted">{FORMULA_LABELS[key]}</div>
                  <div className="katex-display-wrap">
                    <ChemFormula tex={FORMULA_TEX[key]} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ── Таблицы 1–8 ───────────────────────────────────────────────────── */}
      {sec === 'tables' && (
        <div className="space-y-4">
          {/* Табл. 1 */}
          <section className="card space-y-2.5">
            <h2 className="lab-h2">Таблица 1. Кислотно-основные индикаторы</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Индикатор</th>
                    <th>pT</th>
                    <th>Интервал перехода pH</th>
                    <th>Кислая среда</th>
                    <th>Щелочная среда</th>
                  </tr>
                </thead>
                <tbody>
                  {INDICATORS_TABLE.map((row) => (
                    <tr key={row.id}>
                      <td>{row.name}</td>
                      <td className="num font-semibold">{row.pT.toFixed(1)}</td>
                      <td className="num">{row.pHmin.toFixed(1)}–{row.pHmax.toFixed(1)}</td>
                      <td>{row.colorAcid}</td>
                      <td>{row.colorBase}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Табл. 2 */}
          <section className="card space-y-2.5">
            <h2 className="lab-h2">Таблица 2. Коэффициенты активности ионов (Килланд)</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ионная сила I, моль/л</th>
                    <th>f (z = ±1)</th>
                    <th>f (z = ±2)</th>
                    <th>f (z = ±3)</th>
                  </tr>
                </thead>
                <tbody>
                  {KIELLAND_TABLE.map((row) => (
                    <tr key={row.I}>
                      <td className="num font-semibold">{row.I}</td>
                      <td className="num">{row.f1}</td>
                      <td className="num">{row.f2}</td>
                      <td className="num">{row.f3}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Табл. 3 */}
          <section className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="lab-h2">Таблица 3. Термодинамические величины ({filteredThermo.length})</h2>
              <input
                type="search"
                className="chem-input chem-input-sans max-w-xs min-h-[38px]"
                placeholder="Поиск вещества (CaCO3, глюкоза, NH3)..."
                value={thermoQuery}
                onChange={(e) => setThermoQuery(e.target.value)}
              />
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Формула</th>
                    <th>Вещество</th>
                    <th>ΔfH°, кДж/моль</th>
                    <th>ΔfG°, кДж/моль</th>
                    <th>S°, Дж/(моль·К)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredThermo.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <ChemFormula tex={ionStringToTex(e.formula)} />
                        <span className="text-xs lab-muted ml-1">({e.state})</span>
                      </td>
                      <td>
                        {e.name}
                        {e.errataNote && (
                          <div className="text-xs" style={{ color: 'var(--ct)' }}>
                            исправлено: {e.errataNote}
                          </div>
                        )}
                      </td>
                      <td className="num">{e.dHf_kJ}</td>
                      <td className="num">{e.dGf_kJ}</td>
                      <td className="num">{e.S_J_per_K}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Табл. 4 */}
          <section className="card space-y-2.5">
            <h2 className="lab-h2">Таблица 4. Порядки химических реакций</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Порядок</th>
                    <th>Закон скорости</th>
                    <th>Зависимость C(t)</th>
                    <th>Период полупревращения</th>
                    <th>Единицы k</th>
                  </tr>
                </thead>
                <tbody>
                  {REACTION_ORDERS_TABLE.map((row) => (
                    <tr key={row.order}>
                      <td className="num font-semibold">{row.order}</td>
                      <td className="lab-mono">{row.rateLaw}</td>
                      <td className="lab-mono">{row.concAtTime}</td>
                      <td className="lab-mono">{row.halfLife}</td>
                      <td>{row.rateUnits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Табл. 5 и 6 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="card space-y-2.5">
              <h2 className="lab-h2">Таблица 5. Константы основности Kb</h2>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Основание</th>
                      <th>Kb</th>
                      <th>pKb</th>
                    </tr>
                  </thead>
                  <tbody>
                    {KB_TABLE.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <ChemFormula tex={ionStringToTex(b.formula)} />{' '}
                          <span className="lab-muted text-xs">({b.name})</span>
                        </td>
                        <td className="num">{b.Kb.toExponential(2)}</td>
                        <td className="num font-semibold">{b.pKb}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card space-y-2.5">
              <h2 className="lab-h2">Таблица 6. Константы кислотности Ka</h2>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Кислота</th>
                      <th>Ka (по ступеням)</th>
                      <th>pKa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {KA_TABLE.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <ChemFormula tex={ionStringToTex(a.formula)} />{' '}
                          <span className="lab-muted text-xs">({a.name})</span>
                        </td>
                        <td className="num">{a.Kas.map((k) => k.toExponential(2)).join(' / ')}</td>
                        <td className="num font-semibold">{a.pKas.join(' / ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Табл. 7 */}
          <section className="card space-y-2.5">
            <h2 className="lab-h2">Таблица 7. Произведения растворимости Ks</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Осадок</th>
                    <th>Название</th>
                    <th>Ks</th>
                  </tr>
                </thead>
                <tbody>
                  {KS_TABLE.map((s) => (
                    <tr key={s.id}>
                      <td><ChemFormula tex={ionStringToTex(s.formula)} /></td>
                      <td>{s.name}</td>
                      <td className="num font-semibold">{s.Ks.toExponential(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Табл. 8 */}
          <section className="card space-y-2.5">
            <h2 className="lab-h2">Таблица 8. Стандартные ОВР-потенциалы φ° (25 °C)</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Полуреакция</th>
                    <th>φ° (ПИМУ), В</th>
                    <th>Примечание</th>
                  </tr>
                </thead>
                <tbody>
                  {POTENTIALS_TABLE.map((p) => (
                    <tr key={p.id}>
                      <td><ChemFormula tex={ionStringToTex(p.halfReaction)} /></td>
                      <td className="num font-semibold">
                        {p.E0_pimu >= 0 ? `+${p.E0_pimu.toFixed(3)}` : p.E0_pimu.toFixed(3)}
                      </td>
                      <td className="text-xs lab-muted">{p.errataNote ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ── 22 аналитические реакции ──────────────────────────────────────── */}
      {sec === 'analytical' && (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="lab-h2">22 канонические аналитические реакции (№36–45)</h2>
              <p className="m-0 text-xs lab-muted">{ANALYTICAL_REACTIONS_22[0]?.epistemicNote}</p>
            </div>
            <input
              type="search"
              className="chem-input chem-input-sans max-w-xs min-h-[38px]"
              placeholder="Поиск иона, реактива или цвета..."
              value={ionQuery}
              onChange={(e) => setIonQuery(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredIons.map((item) => (
              <div key={item.ion} className="card-subtle space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-base">
                    <ChemFormula tex={ionStringToTex(item.ion)} />
                  </span>
                  <span className="text-xs lab-muted">
                    {item.kind === 'cation' ? 'Катион' : 'Анион'}
                    {item.flame ? ` · пламя: ${item.flame}` : ''}
                  </span>
                </div>
                <ul className="m-0 pl-4 space-y-1">
                  {item.reactions.map((rx, idx) => (
                    <li key={idx}>
                      <strong>{rx.reagent}</strong>
                      {rx.conditions ? <span className="lab-muted"> ({rx.conditions})</span> : null}
                      {' → '}
                      {rx.product}
                      {rx.note ? <div className="text-xs lab-muted">{rx.note}</div> : null}
                    </li>
                  ))}
                </ul>
                {item.interferes && <div className="text-xs" style={{ color: 'var(--co)' }}>Мешают: {item.interferes}</div>}
                {item.differential && <div className="text-xs" style={{ color: 'var(--ct)' }}>Отличие: {item.differential}</div>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Errata и происхождение данных ─────────────────────────────────── */}
      {sec === 'errata' && (
        <div className="space-y-4">
          <section className="card space-y-2 text-sm">
            <h2 className="lab-h2">Происхождение справочных таблиц</h2>
            <p className="m-0">{REFERENCE_PROVENANCE.note}</p>
            <ul className="m-0 pl-4 space-y-1 lab-muted">
              <li>Шкала энтропии ионов: {REFERENCE_PROVENANCE.conventions.ionEntropy}</li>
              <li>Энтальпия: {REFERENCE_PROVENANCE.conventions.enthalpyUnits} · Энтропия: {REFERENCE_PROVENANCE.conventions.entropyUnits}</li>
              <li>Потенциалы: {REFERENCE_PROVENANCE.conventions.potentialUnits}</li>
            </ul>
          </section>

          <section className="card space-y-2.5">
            <h2 className="lab-h2">Исправленные опечатки таблиц методички (ERRATA_ALLOWLIST)</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Таблица</th>
                    <th>Вещество</th>
                    <th>Поле</th>
                    <th>В скане</th>
                    <th>Исправлено</th>
                    <th>Комментарий</th>
                  </tr>
                </thead>
                <tbody>
                  {ERRATA_ALLOWLIST.map((e, i) => (
                    <tr key={i}>
                      <td>{e.table}</td>
                      <td>{e.subject}</td>
                      <td>{e.field}</td>
                      <td style={{ color: 'var(--bad)' }}>{e.scanValue}</td>
                      <td style={{ color: 'var(--ct)' }}>{e.correctedValue}</td>
                      <td className="text-xs lab-muted">{e.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
