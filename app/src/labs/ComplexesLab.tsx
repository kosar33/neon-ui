/** Лаборатория EXT_CPLX: комплексные соединения — точный решатель диссоциации по K_нест
 *  (log-бисекция), эффект избытка лиганда и клиническое разведение комплексонов (Трилон Б ≠ Тетацин-Ca). */
import { useMemo, useState } from 'react';
import { solveComplexFormation, complexDegree } from '../chem/complexes';
import { parseLabNumber } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { ChemFormula } from '../ui/ChemFormula';
import { Pair } from '../ui/Pair';
import { Trace } from '../ui/Trace';
import { fmt as fmtNum, sciText as fmtSci } from '../lib/format';

interface ComplexPreset {
  id: string;
  name: string;
  formulaTex: string;
  n: number;
  kInstab: number;
  cComplex: string;
  cExcess: string;
}

const COMPLEX_PRESETS: ComplexPreset[] = [
  { id: 'ag_nh3', name: 'Диамминсеребро(I)', formulaTex: '[\\mathrm{Ag(NH_3)_2}]^+', n: 2, kInstab: 6.8e-8, cComplex: '0.1', cExcess: '0.2' },
  { id: 'ag_cn', name: 'Дицианоаргентат(I)', formulaTex: '[\\mathrm{Ag(CN)_2}]^-', n: 2, kInstab: 1.0e-21, cComplex: '0.1', cExcess: '0.1' },
  { id: 'cu_nh3', name: 'Тетраамминмедь(II)', formulaTex: '[\\mathrm{Cu(NH_3)_4}]^{2+}', n: 4, kInstab: 2.1e-13, cComplex: '0.05', cExcess: '0.5' },
  { id: 'ca_edta', name: 'Тетацин-Ca (ЭДТА)', formulaTex: '[\\mathrm{Ca(EDTA)}]^{2-}', n: 1, kInstab: 2.0e-11, cComplex: '0.01', cExcess: '0.001' },
];

const CHELATORS = [
  {
    name: 'Трилон Б (Na₂H₂ЭДТА)',
    role: 'In vitro: жёсткость воды, антикоагулянт в пробирке',
    warning: 'Внутривенно ОПАСЕН: связывает ионизированный Ca²⁺ крови → гипокальциемическая тетания!',
    tone: 'err' as const,
  },
  {
    name: 'Тетацин-кальций (CaNa₂ЭДТА)',
    role: 'Антидот в/в при отравлении Pb²⁺, Cd²⁺, Hg²⁺',
    warning: 'Уже содержит Ca²⁺ и обменивает его на более прочный комплекс с Pb²⁺ (pK Pb > pK Ca), не роняя кальций крови.',
    tone: 'ok' as const,
  },
  {
    name: 'Пентацин (CaNa₃ДТПА)',
    role: 'Выведение радионуклидов и тяжёлых металлов (Pu, Y, Pb)',
    warning: 'Полидентатный кальциевый хелатор, усиливает почечный клиренс.',
    tone: 'ok' as const,
  },
  {
    name: 'Унитиол (димеркапрол)',
    role: 'Тиоловый антидот: Hg²⁺, As³⁺, Bi³⁺, сердечные гликозиды',
    warning: 'Две −SH группы образуют хелатный цикл с тиоловыми ядами, защищая SH-ферменты.',
    tone: 'ok' as const,
  },
  {
    name: 'D-пеницилламин / Дефероксамин',
    role: 'Болезнь Вильсона (Cu²⁺) / гемосидероз (Fe³⁺)',
    warning: 'Селективное связывание избытка биометаллов с выведением почками.',
    tone: 'ok' as const,
  },
];

export function ComplexesLab() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [cCompStr, setCCompStr] = useState('0.1');
  const [cExStr, setCExStr] = useState('0.2');
  const [nStr, setNStr] = useState('2');
  const [kInstStr, setKInstStr] = useState('6.8e-8');

  const applyPreset = (idx: number) => {
    const p = COMPLEX_PRESETS[idx] ?? COMPLEX_PRESETS[0];
    setPresetIdx(idx);
    setCCompStr(p.cComplex);
    setCExStr(p.cExcess);
    setNStr(String(p.n));
    setKInstStr(p.kInstab.toExponential(1));
  };

  const solved = useMemo(() => {
    const Ck = Math.max(1e-6, parseLabNumber(cCompStr, 0.1).value);
    const Cl = Math.max(0, parseLabNumber(cExStr, 0.2).value);
    const n = Math.max(1, Math.min(6, Math.round(parseLabNumber(nStr, 2).value)));
    const Kinst = Math.max(1e-35, Math.min(1, parseLabNumber(kInstStr, 6.8e-8).value));

    const withExcess = solveComplexFormation(Ck, Cl, n, Kinst);
    const pureWater = solveComplexFormation(Ck, 0, n, Kinst);
    const alpha = complexDegree(Ck, withExcess.x);
    const suppression = withExcess.x > 0 ? pureWater.x / withExcess.x : Infinity;
    return { Ck, Cl, n, Kinst, withExcess, pureWater, alpha, suppression };
  }, [cCompStr, cExStr, nStr, kInstStr]);

  const activePreset = COMPLEX_PRESETS[presetIdx] ?? COMPLEX_PRESETS[0];

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория EXT · Комплексы (Kнест) и клиническая хелатотерапия</h2>
          <p className="m-0 text-sm lab-muted">
            Точная log-бисекция по [M] с избытком лиганда + разведение Трилона Б и Тетацина-Ca.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {COMPLEX_PRESETS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="btn btn-sm"
              data-active={presetIdx === i}
              onClick={() => applyPreset(i)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="text-sm lab-muted">
        <ChemFormula tex={`${activePreset.formulaTex} \\rightleftharpoons M + nL,\\qquad K_{\\text{нест}} = \\frac{[M][L]^n}{[ML_n]}`} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Capsule label="C(комплекса)" value={cCompStr} onChange={setCCompStr} unit="моль/л" role="a" min={0.0001} max={2} step={0.01} />
        <Capsule label="Избыток лиганда Cл" value={cExStr} onChange={setCExStr} unit="моль/л" role="b" min={0} max={2} step={0.05} />
        <Capsule label="КЧ (n)" value={nStr} onChange={setNStr} role="n" min={1} max={6} step={1} />
        <Capsule label="Kнест" value={kInstStr} onChange={setKInstStr} role="c" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <Pair label="Свободный металл [M]" value={`${fmtSci(solved.withExcess.x, 3)} М`} tone="ok" sub={`Невязка ${fmtSci(solved.withExcess.residual, 1)}`} />
        <Pair label="Без избытка лиганда [M]₀" value={`${fmtSci(solved.pureWater.x, 3)} М`} sub={`Подавление ×${solved.suppression > 1e5 ? fmtSci(solved.suppression, 2) : fmtNum(solved.suppression, 1)}`} />
        <Pair label="Свободный лиганд [L]" value={`${fmtNum(solved.withExcess.free_L, 4)} М`} sub="Cл + n·[M]" />
        <Pair label="Степень диссоциации α" value={`${fmtSci(solved.alpha * 100, 2)} %`} sub={`pKуст = ${fmtNum(-Math.log10(solved.Kinst), 2)}`} />
      </div>

      <Trace steps={solved.withExcess.trace} />

      <div className="border-t border-[var(--line)] pt-4 space-y-2.5">
        <h3 className="text-sm font-semibold m-0">Клиническая шпаргалка по комплексонам (Вопрос №35)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CHELATORS.map((ch) => (
            <div
              key={ch.name}
              className={`p-3 rounded-xl border ${
                ch.tone === 'err'
                  ? 'border-[var(--err)]/40 bg-[var(--err-bg)]'
                  : 'border-[var(--line)] bg-[var(--bg-soft)]'
              }`}
            >
              <div className="text-sm font-semibold">{ch.name}</div>
              <div className="text-xs lab-muted mt-0.5">{ch.role}</div>
              <div className="text-xs mt-1.5" style={{ color: ch.tone === 'err' ? 'var(--err)' : 'var(--ink-soft)' }}>
                {ch.warning}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
