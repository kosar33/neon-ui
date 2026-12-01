/** Интерактивная лаборатория качественных реакций (вопросы №36–45, 22 канонических иона).
 *  Фильтр по блоку (s / d / p), режим «Определи ион по признаку» и таблица реакций. */
import { useMemo, useState } from 'react';
import { ANALYTICAL_REACTIONS_22, type AnalyticalReaction } from '../data/pimuExtraBank';
import { ChemFormula, ionStringToTex } from '../ui/ChemFormula';

type GroupFilter = 'all' | 's' | 'd' | 'p';

const S_IONS = new Set(['Na+', 'K+', 'Mg2+', 'Ca2+', 'Ba2+']);
const D_IONS = new Set(['Cu2+', 'Ag+', 'Mn2+', 'Cr3+', 'Fe2+', 'Fe3+']);

function ionGroup(r: AnalyticalReaction): 's' | 'd' | 'p' {
  if (S_IONS.has(r.ion)) return 's';
  if (D_IONS.has(r.ion)) return 'd';
  return 'p';
}

export function AnalyticalLab({ defaultGroup = 'all' }: { defaultGroup?: GroupFilter }) {
  const [group, setGroup] = useState<GroupFilter>(defaultGroup);
  const [mode, setMode] = useState<'atlas' | 'quiz'>('atlas');
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const filtered = useMemo(
    () => (group === 'all' ? ANALYTICAL_REACTIONS_22 : ANALYTICAL_REACTIONS_22.filter((r) => ionGroup(r) === group)),
    [group],
  );

  const quizTarget = filtered[quizIdx % Math.max(1, filtered.length)] ?? ANALYTICAL_REACTIONS_22[0];
  const quizOptions = useMemo(() => {
    const others = ANALYTICAL_REACTIONS_22.filter((r) => r.ion !== quizTarget.ion && r.kind === quizTarget.kind);
    const step = Math.max(1, Math.floor(others.length / 3));
    const picks = [quizTarget, others[quizIdx % others.length], others[(quizIdx + step) % others.length], others[(quizIdx + 2 * step) % others.length]]
      .filter((x): x is AnalyticalReaction => Boolean(x));
    const uniq = Array.from(new Map(picks.map((p) => [p.ion, p])).values());
    return uniq.sort((a, b) => a.ion.localeCompare(b.ion));
  }, [quizTarget, quizIdx]);

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="lab-h2">Лаборатория биогенных ионов · 22 канонические реакции</h2>
          <p className="m-0 text-sm lab-muted">
            11 катионов (s- и d-элементы) + 11 анионов (p-элементы): реактив, признак, помехи и отличия.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="seg-group">
            <button type="button" className="seg-btn" data-active={group === 'all'} onClick={() => { setGroup('all'); setPicked(null); }}>
              Все (22)
            </button>
            <button type="button" className="seg-btn" data-active={group === 's'} onClick={() => { setGroup('s'); setPicked(null); }}>
              s-катионы
            </button>
            <button type="button" className="seg-btn" data-active={group === 'd'} onClick={() => { setGroup('d'); setPicked(null); }}>
              d-катионы
            </button>
            <button type="button" className="seg-btn" data-active={group === 'p'} onClick={() => { setGroup('p'); setPicked(null); }}>
              Анионы (p)
            </button>
          </div>
          <div className="seg-group">
            <button type="button" className="seg-btn" data-active={mode === 'atlas'} onClick={() => setMode('atlas')}>
              Атлас
            </button>
            <button type="button" className="seg-btn" data-active={mode === 'quiz'} onClick={() => { setMode('quiz'); setPicked(null); }}>
              Узнай ион
            </button>
          </div>
        </div>
      </div>

      {mode === 'atlas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div key={item.ion} className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--bg-soft)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-base font-semibold">
                  <ChemFormula tex={ionStringToTex(item.ion)} />
                </div>
                <span className="text-xs lab-muted">
                  {item.kind === 'cation' ? 'Катион' : 'Анион'}
                  {item.flame ? ` · пламя: ${item.flame}` : ''}
                </span>
              </div>
              <ul className="m-0 pl-4 space-y-1.5 text-sm">
                {item.reactions.map((rx, idx) => (
                  <li key={idx}>
                    <strong>{rx.reagent}</strong>
                    {rx.conditions ? <span className="lab-muted"> ({rx.conditions})</span> : null}
                    {' → '}
                    <span>{rx.product}</span>
                    {rx.note ? <div className="text-xs lab-muted mt-0.5">{rx.note}</div> : null}
                  </li>
                ))}
              </ul>
              {item.interferes && (
                <div className="text-xs" style={{ color: 'var(--warn)' }}>
                  Мешают: {item.interferes}
                </div>
              )}
              {item.differential && (
                <div className="text-xs" style={{ color: 'var(--v-a)' }}>
                  Отличие: {item.differential}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {mode === 'quiz' && quizTarget && (
        <div className="p-4 rounded-xl border border-[var(--line)] bg-[var(--bg-soft)] space-y-4">
          <div className="text-xs uppercase tracking-wide lab-muted">
            Слепое опознание {quizTarget.kind === 'cation' ? 'катиона' : 'аниона'} · {quizIdx + 1} / {filtered.length}
          </div>
          <div className="space-y-1.5 text-sm">
            <div>
              <span className="lab-muted">Реактив: </span>
              <strong>{quizTarget.reactions[0]?.reagent}</strong>
            </div>
            {quizTarget.reactions[0]?.conditions && (
              <div>
                <span className="lab-muted">Условия: </span>
                <span>{quizTarget.reactions[0].conditions}</span>
              </div>
            )}
            <div>
              <span className="lab-muted">Наблюдаемый эффект: </span>
              <strong>{quizTarget.reactions[0]?.product}</strong>
            </div>
            {quizTarget.flame && (
              <div>
                <span className="lab-muted">Окрашивание пламени: </span>
                <strong>{quizTarget.flame}</strong>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {quizOptions.map((opt) => {
              const chosen = picked === opt.ion;
              const isCorrect = opt.ion === quizTarget.ion;
              return (
                <button
                  key={opt.ion}
                  type="button"
                  className="btn"
                  style={
                    picked
                      ? isCorrect
                        ? { borderColor: 'var(--ok)', color: 'var(--ok)' }
                        : chosen
                          ? { borderColor: 'var(--err)', color: 'var(--err)' }
                          : undefined
                      : undefined
                  }
                  onClick={() => setPicked(opt.ion)}
                >
                  <ChemFormula tex={ionStringToTex(opt.ion)} />
                </button>
              );
            })}
          </div>

          {picked && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line)]">
              <div className="text-sm">
                {picked === quizTarget.ion ? (
                  <span style={{ color: 'var(--ok)' }}>Верно!</span>
                ) : (
                  <span style={{ color: 'var(--err)' }}>
                    Это <ChemFormula tex={ionStringToTex(quizTarget.ion)} />.
                  </span>
                )}
                {quizTarget.reactions[0]?.note && (
                  <span className="lab-muted ml-2">{quizTarget.reactions[0].note}</span>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => { setQuizIdx((i) => (i + 1) % filtered.length); setPicked(null); }}
              >
                Следующий ион →
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
