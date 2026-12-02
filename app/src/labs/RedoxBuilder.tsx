/** Лаборатория Т3: Полный интерактивный конструктор полуреакций для всех 25 уникальных ОВР
 *  методички (стр. 66–67, с пометкой дубля №22 = №20). Живые весы атомов и заряда + «Погасить H⁺». */
import { useMemo, useState } from 'react';
import {
  ALL_TAGS,
  MEDIUM_LABEL,
  UNIQUE_REACTIONS,
  type Medium,
  type Reaction,
  type Tag,
} from '../data/equations';
import {
  HYDROXIDE,
  PROTON,
  WATER,
  builderBalance,
  builderTerms,
  gcd,
  halfMinimal,
  keyOf,
  molecularCheck,
  quenchAcid,
  speciesFromKey,
  sumHalves,
  type BuilderState,
  type HalfReaction,
} from '../lib/chem';
import { signed } from '../lib/format';
import { progressActions, progressStore } from '../state/progress';
import { useStore } from '../state/store';
import { ChemFormula, speciesToTex, termsToTex } from '../ui/ChemFormula';

function makeSeedState(r: Reaction, halfIdx: 0 | 1): BuilderState {
  const seed = r.seeds[halfIdx];
  const counts: BuilderState['counts'] = {};
  for (const t of seed.left) {
    const k = keyOf(t.s);
    counts[k] = { l: (counts[k]?.l ?? 0) + t.n, r: counts[k]?.r ?? 0 };
  }
  for (const t of seed.right) {
    const k = keyOf(t.s);
    counts[k] = { l: counts[k]?.l ?? 0, r: (counts[k]?.r ?? 0) + t.n };
  }
  for (const s of [WATER, PROTON, HYDROXIDE]) {
    const k = keyOf(s);
    if (!counts[k]) counts[k] = { l: 0, r: 0 };
  }
  return { counts, eLeft: 0 };
}

function BalanceBeamSVG({ chargeL, chargeR, atomsOk }: { chargeL: number; chargeR: number; atomsOk: boolean }) {
  const diff = chargeL - chargeR;
  const angle = Math.max(-14, Math.min(14, -diff * 2.5));
  const balanced = diff === 0 && atomsOk;

  return (
    <svg viewBox="0 0 320 76" className="w-full max-w-[340px] h-[74px]" role="img" aria-label={`Весы заряда: слева ${chargeL}, справа ${chargeR}`}>
      <line x1={160} y1={66} x2={160} y2={24} stroke="var(--bd-strong)" strokeWidth={3} />
      <polygon points="148,68 172,68 160,58" fill="var(--bd-strong)" />
      <g className="beam-arm" style={{ transform: `rotate(${angle}deg)` }}>
        <line x1={44} y1={28} x2={276} y2={28} stroke={balanced ? 'var(--ct)' : 'var(--co)'} strokeWidth={3} strokeLinecap="round" />
        <circle cx={160} cy={28} r={5} fill={balanced ? 'var(--ct)' : 'var(--ac)'} />
        <rect x={28} y={32} width={66} height={24} rx={7} fill="var(--solid-2)" stroke={diff === 0 ? 'var(--ct)' : 'var(--co)'} />
        <text x={61} y={48} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tx)">
          Σq = {signed(chargeL)}
        </text>
        <rect x={226} y={32} width={66} height={24} rx={7} fill="var(--solid-2)" stroke={diff === 0 ? 'var(--ct)' : 'var(--co)'} />
        <text x={259} y={48} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--tx)">
          Σq = {signed(chargeR)}
        </text>
      </g>
    </svg>
  );
}

export function RedoxBuilder() {
  const progress = useStore(progressStore);
  const [mediumFilter, setMediumFilter] = useState<Medium | 'all'>('all');
  const [tagFilter, setTagFilter] = useState<Tag | 'all'>('all');
  const [selectedId, setSelectedId] = useState<number>(UNIQUE_REACTIONS[0].id);

  const filtered = useMemo(
    () =>
      UNIQUE_REACTIONS.filter((r) => {
        if (mediumFilter !== 'all' && r.medium !== mediumFilter) return false;
        if (tagFilter !== 'all' && !r.tags.includes(tagFilter)) return false;
        return true;
      }),
    [mediumFilter, tagFilter],
  );

  const reaction = useMemo(
    () => UNIQUE_REACTIONS.find((r) => r.id === selectedId) ?? UNIQUE_REACTIONS[0],
    [selectedId],
  );

  const [halfIdx, setHalfIdx] = useState<0 | 1>(0);
  const [states, setStates] = useState<[BuilderState, BuilderState]>(() => [
    makeSeedState(UNIQUE_REACTIONS[0], 0),
    makeSeedState(UNIQUE_REACTIONS[0], 1),
  ]);
  const [quenchLog, setQuenchLog] = useState<string[]>([]);
  const [showMolecular, setShowMolecular] = useState(false);
  const [checkedAttempt, setCheckedAttempt] = useState(false);

  const selectReaction = (r: Reaction) => {
    setSelectedId(r.id);
    setHalfIdx(0);
    setStates([makeSeedState(r, 0), makeSeedState(r, 1)]);
    setQuenchLog([]);
    setShowMolecular(false);
    setCheckedAttempt(false);
  };

  const cur = states[halfIdx];
  const rep0 = builderBalance(states[0]);
  const rep1 = builderBalance(states[1]);
  const min0 = halfMinimal(states[0]);
  const min1 = halfMinimal(states[1]);
  const curRep = halfIdx === 0 ? rep0 : rep1;
  const curMin = halfIdx === 0 ? min0 : min1;

  const hasProtonInBase =
    reaction.medium === 'base' &&
    ((cur.counts[keyOf(PROTON)]?.l ?? 0) > 0 || (cur.counts[keyOf(PROTON)]?.r ?? 0) > 0);

  const half0Done = rep0.ok && min0 && !(reaction.medium === 'base' && ((states[0].counts[keyOf(PROTON)]?.l ?? 0) > 0 || (states[0].counts[keyOf(PROTON)]?.r ?? 0) > 0));
  const half1Done = rep1.ok && min1 && !(reaction.medium === 'base' && ((states[1].counts[keyOf(PROTON)]?.l ?? 0) > 0 || (states[1].counts[keyOf(PROTON)]?.r ?? 0) > 0));
  const bothReady = half0Done && half1Done && states[0].eLeft * states[1].eLeft < 0;

  const updateCur = (fn: (st: BuilderState) => BuilderState) => {
    setStates((prev) => {
      const next: [BuilderState, BuilderState] = [prev[0], prev[1]];
      next[halfIdx] = fn(prev[halfIdx]);
      return next;
    });
  };

  const nudgeSpecies = (k: string, side: 'l' | 'r', delta: number) => {
    setQuenchLog([]);
    updateCur((st) => {
      const old = st.counts[k] ?? { l: 0, r: 0 };
      const val = Math.max(0, Math.min(24, old[side] + delta));
      return { ...st, counts: { ...st.counts, [k]: { ...old, [side]: val } } };
    });
  };

  const nudgeE = (delta: number) => {
    updateCur((st) => ({ ...st, eLeft: Math.max(-20, Math.min(20, st.eLeft + delta)) }));
  };

  const handleQuench = () => {
    const q = quenchAcid(cur);
    updateCur(() => q.state);
    setQuenchLog(q.actions);
  };

  const applyReferenceHalf = () => {
    const ref = reaction.halves[halfIdx];
    const counts: BuilderState['counts'] = {
      [keyOf(WATER)]: { l: 0, r: 0 },
      [keyOf(PROTON)]: { l: 0, r: 0 },
      [keyOf(HYDROXIDE)]: { l: 0, r: 0 },
    };
    for (const t of ref.left) counts[keyOf(t.s)] = { l: t.n, r: counts[keyOf(t.s)]?.r ?? 0 };
    for (const t of ref.right) counts[keyOf(t.s)] = { l: counts[keyOf(t.s)]?.l ?? 0, r: t.n };
    updateCur(() => ({ counts, eLeft: ref.eLeft }));
    setQuenchLog([]);
  };

  const combined = useMemo(() => {
    if (!bothReady) return null;
    try {
      const e0 = Math.abs(states[0].eLeft);
      const e1 = Math.abs(states[1].eLeft);
      const g = gcd(e0, e1);
      const m0 = e1 / g;
      const m1 = e0 / g;
      const t0 = builderTerms(states[0]);
      const t1 = builderTerms(states[1]);
      const h0: HalfReaction = { left: t0.left, right: t0.right, eLeft: states[0].eLeft, role: states[0].eLeft < 0 ? 'ox' : 'red' };
      const h1: HalfReaction = { left: t1.left, right: t1.right, eLeft: states[1].eLeft, role: states[1].eLeft < 0 ? 'ox' : 'red' };
      const ionic = sumHalves(h0, m0, h1, m1);
      return { m0, m1, ionic };
    } catch {
      return null;
    }
  }, [bothReady, states]);

  const molReport = useMemo(() => molecularCheck(reaction.molecular), [reaction]);
  const curTerms = builderTerms(cur);
  const doneId = `redox-${reaction.id}`;
  const isSolved = progress.done.includes(doneId);

  const visibleKeys = Object.keys(cur.counts).filter((k) => {
    const isMed = k === keyOf(WATER) || k === keyOf(PROTON) || k === keyOf(HYDROXIDE);
    if (!isMed) return true;
    if (reaction.medium === 'acid' && k === keyOf(HYDROXIDE)) return false;
    return true;
  });

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория Т3 · Конструктор полуреакций (25 ОВР методички)</h2>
          <p className="m-0 text-sm lab-muted">
            Собирай обе полуреакции по весам атомов и заряда. В щёлочи можно уравнять «как в кислой», а затем нажать «Погасить H⁺».
          </p>
        </div>
        <div className="text-xs lab-mono lab-muted">
          Решено ОВР: {UNIQUE_REACTIONS.filter((r) => progress.done.includes(`redox-${r.id}`)).length} / {UNIQUE_REACTIONS.length}
        </div>
      </div>

      {/* Фильтры по среде и тегам */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="seg-group">
          {(['all', 'acid', 'base', 'neutral'] as const).map((m) => (
            <button
              key={m}
              type="button"
              className="seg-btn"
              data-active={mediumFilter === m}
              onClick={() => setMediumFilter(m)}
            >
              {m === 'all' ? 'Все среды' : MEDIUM_LABEL[m]}
            </button>
          ))}
        </div>
        <select
          className="chem-select text-sm"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value as Tag | 'all')}
          aria-label="Фильтр по особенности реакции"
        >
          <option value="all">Все особенности (25)</option>
          {ALL_TAGS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Выбор номера реакции */}
      <div className="flex flex-wrap gap-1.5">
        {filtered.map((r) => {
          const solved = progress.done.includes(`redox-${r.id}`);
          const active = r.id === reaction.id;
          return (
            <button
              key={r.id}
              type="button"
              className={`btn btn-sm num ${active ? 'btn-primary' : ''}`}
              style={!active && solved ? { borderColor: 'var(--ct)', color: 'var(--ct)' } : undefined}
              onClick={() => selectReaction(r)}
            >
              №{r.id}{solved ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Схема текущей реакции */}
      <div className="card-subtle space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold" style={{ color: 'var(--ac)' }}>
            Реакция №{reaction.id} · среда: {MEDIUM_LABEL[reaction.medium]}
            {reaction.id === 20 ? ' (№22 в методичке — дубль)' : ''}
          </span>
          {reaction.tags.length > 0 && (
            <span className="lab-muted">{reaction.tags.join(' · ')}</span>
          )}
        </div>
        <ChemFormula
          tex={`${reaction.molecular.left.map((t) => speciesToTex(t.s)).join(' + ')} \\to ${reaction.molecular.right.map((t) => speciesToTex(t.s)).join(' + ')}`}
          display
        />
        {(checkedAttempt || bothReady) && reaction.note && (
          <div className="text-xs lab-muted">{reaction.note}</div>
        )}
      </div>

      {/* Переключатель полуреакций */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="seg-group">
          <button type="button" className="seg-btn" data-active={halfIdx === 0} onClick={() => setHalfIdx(0)}>
            1. Окисление (−e⁻) {half0Done ? '✓' : ''}
          </button>
          <button type="button" className="seg-btn" data-active={halfIdx === 1} onClick={() => setHalfIdx(1)}>
            2. Восстановление (+e⁻) {half1Done ? '✓' : ''}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasProtonInBase && (
            <button type="button" className="btn btn-sm btn-mint" onClick={handleQuench}>
              Погасить H⁺ ионами OH⁻
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => setCheckedAttempt(true)}
          >
            Проверить полуреакцию
          </button>
          {checkedAttempt && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={applyReferenceHalf}>
              Подставить эталон полуреакции
            </button>
          )}
        </div>
      </div>

      {/* Текущая формула полуреакции + весы */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <div className="card-subtle space-y-2 min-w-0">
          <div className="text-xs lab-muted">Собираемая полуреакция:</div>
          <div className="katex-display-wrap">
            <ChemFormula tex={`${termsToTex(curTerms.left, cur.eLeft)} \\to ${termsToTex(curTerms.right)}`} display />
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <span style={{ color: curRep.atomsOk ? 'var(--ct)' : 'var(--co)' }}>
              Атомы: {curRep.atomsOk ? 'сходятся ✓' : curRep.rows.filter((r) => r.l !== r.r).map((r) => `${r.el} (${r.l}≠${r.r})`).join(', ')}
            </span>
            <span style={{ color: curRep.chargeOk ? 'var(--ct)' : 'var(--co)' }}>
              Заряд: {signed(curRep.chargeL)} vs {signed(curRep.chargeR)}
            </span>
            {curRep.ok && !curMin && (
              <span style={{ color: 'var(--co)' }}>Сократи одинаковые частицы с обеих сторон / НОД = 1</span>
            )}
            {hasProtonInBase && (
              <span style={{ color: 'var(--bad)' }}>В щёлочи H⁺ недопустим — нажми «Погасить H⁺»!</span>
            )}
          </div>
        </div>
        <BalanceBeamSVG chargeL={curRep.chargeL} chargeR={curRep.chargeR} atomsOk={curRep.atomsOk} />
      </div>

      {/* Панель редактирования частиц и электронов — просторная 2-строчная карточка без наезда на кнопки */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {visibleKeys.map((k) => {
          const sp = speciesFromKey(k);
          const cnt = cur.counts[k] ?? { l: 0, r: 0 };
          return (
            <div key={k} className="card-subtle flex flex-col gap-2 py-2.5 min-w-0">
              <div className="font-semibold text-sm">
                <ChemFormula tex={speciesToTex(sp)} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="inline-flex items-center gap-1.5">
                  <span className="lab-muted">Слева:</span>
                  <button type="button" className="btn btn-sm px-2.5 min-w-[34px]" onClick={() => nudgeSpecies(k, 'l', -1)} aria-label={`Уменьшить ${sp.f} слева`}>−</button>
                  <span className="num w-5 text-center font-bold">{cnt.l}</span>
                  <button type="button" className="btn btn-sm px-2.5 min-w-[34px]" onClick={() => nudgeSpecies(k, 'l', 1)} aria-label={`Увеличить ${sp.f} слева`}>+</button>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <span className="lab-muted">Справа:</span>
                  <button type="button" className="btn btn-sm px-2.5 min-w-[34px]" onClick={() => nudgeSpecies(k, 'r', -1)} aria-label={`Уменьшить ${sp.f} справа`}>−</button>
                  <span className="num w-5 text-center font-bold">{cnt.r}</span>
                  <button type="button" className="btn btn-sm px-2.5 min-w-[34px]" onClick={() => nudgeSpecies(k, 'r', 1)} aria-label={`Увеличить ${sp.f} справа`}>+</button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Электроны */}
        <div className="card-tint-ac flex flex-col gap-2 py-2.5 min-w-0">
          <div className="text-sm font-semibold">
            <ChemFormula tex="e^{-}" /> (слева)
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-sm px-3" onClick={() => nudgeE(-1)} aria-label="Отдать электрон">−</button>
            <span className="num w-10 text-center font-bold">{signed(cur.eLeft)}</span>
            <button type="button" className="btn btn-sm px-3" onClick={() => nudgeE(1)} aria-label="Принять электрон">+</button>
          </div>
        </div>
      </div>

      {quenchLog.length > 0 && (
        <div className="card-tint-ct space-y-1 text-sm">
          <div className="font-semibold">Гашение H⁺ ионами OH⁻ выполнено:</div>
          {quenchLog.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}

      {/* Склейка полуреакций и итоговое молекулярное уравнение */}
      {combined && (
        <div className="card-tint-ct space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold">
              Обе полуреакции уравнены! Множители: ×{combined.m0} и ×{combined.m1}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-mint"
              onClick={() => {
                setShowMolecular(true);
                progressActions.markDone(doneId, 12);
              }}
            >
              {isSolved ? 'Зачтено ✓ · Показать молекулярное' : 'Зачесть ОВР (+12 XP) и показать молекулярное'}
            </button>
          </div>
          <div className="text-xs lab-muted">Сокращённое ионное уравнение (sumHalves):</div>
          <ChemFormula tex={`${termsToTex(combined.ionic.left)} \\to ${termsToTex(combined.ionic.right)}`} display />
          {showMolecular && (
            <div className="pt-2 border-t space-y-1" style={{ borderColor: 'var(--bd)' }}>
              <div className="text-xs font-semibold">
                Молекулярное уравнение (баланс: {molReport.ok ? 'OK' : 'err'}, НОД = {molReport.gcd}):
              </div>
              <ChemFormula tex={`${termsToTex(reaction.molecular.left)} \\to ${termsToTex(reaction.molecular.right)}`} display />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
