/** Лаборатории Дней 8–46: хаб + лаборатория текущего дня. */
import { useMemo } from 'react';
import { LABS, labForDay } from '../labs/registry';
import { EXTRA_THEORY_SKELETONS } from '../data/pimuExtraBank';
import { progressStore, progressActions } from '../state/progress';
import { Capsule } from '../ui/Capsule';

export function Labs() {
  const pr = progressStore.use();
  const lab = useMemo(() => labForDay(pr.day), [pr.day]);
  const skeleton = useMemo(
    () => EXTRA_THEORY_SKELETONS.find((s) => s.questionId === pr.day) ?? EXTRA_THEORY_SKELETONS[0],
    [pr.day],
  );

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="spread">
          <strong>Лаборатории</strong>
          <Capsule value={pr.day} unit="день" tone="g" />
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn" onClick={() => progressActions.setDay(Math.min(46, pr.day + 1))}>
            → день {Math.min(46, pr.day + 1)}
          </button>
        </div>
      </div>

      {lab ? (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="spread">
            <strong>{lab.title}</strong>
            <span className="muted" style={{ fontSize: 12.5 }}>
              Дни {lab.fromDay}–{lab.toDay}
            </span>
          </div>
          <div style={{ marginTop: 10 }}>
            <lab.Comp />
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginTop: 12 }}>
          <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
            На день {pr.day} лаборатории нет — идут контрольные точки и резерв. Выберите лабораторию ниже.
          </p>
        </div>
      )}

      {skeleton ? (
        <div className="card" style={{ marginTop: 12 }}>
          <strong>Опорный конспект · вопрос №{skeleton.questionId}</strong>
          <p style={{ fontSize: 13.5, marginTop: 6 }}>{skeleton.essence}</p>
          <div className="muted" style={{ fontSize: 12.5 }}>
            Ловушки: {skeleton.traps.join(' · ')}
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
            Клиника: {skeleton.clinicalAnchors.join(' · ')}
          </div>
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Все лаборатории</strong>
        <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
          {LABS.map((l) => (
            <li key={l.id} className="spread">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{l.title}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Дни {l.fromDay}–{l.toDay}
                </div>
              </div>
              <button className="btn" onClick={() => progressActions.setDay(l.fromDay)}>
                открыть
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
