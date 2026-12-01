/** Неделя 1 (Дни 1–7): задачи WEEK1_PROBLEMS + лаборатория дня; День 7 — слепой контроль. */
import { useMemo } from 'react';
import { WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { progressStore } from '../state/progress';
import { labForDay } from '../labs/registry';
import { Capsule } from '../ui/Capsule';
import { Control } from './Control';

export function Week1() {
  const pr = progressStore.use();
  const day = Math.min(7, Math.max(1, pr.day));
  const info = useMemo(() => WEEK1_PROBLEMS.find((d) => d.day === day), [day]);
  const lab = labForDay(day);

  if (day === 7) {
    return (
      <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
        <Control />
      </main>
    );
  }

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="spread">
          <div>
            <div className="muted" style={{ fontSize: 12.5 }}>
              Неделя 1
            </div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              День {day} · {info?.topicId ?? 'Т1'}
            </div>
          </div>
          <Capsule value={pr.closed.length} unit="закрыто" tone="g" />
        </div>
      </div>

      {lab ? (
        <div className="card" style={{ marginTop: 12 }}>
          <strong>{lab.title}</strong>
          <div style={{ marginTop: 10 }}>
            <lab.Comp />
          </div>
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Задачи дня</strong>
        {info && info.problems.length > 0 ? (
          <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {info.problems.map((p) => (
              <li key={p.id}>
                <div className="spread">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{p.id}</div>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                      {p.condition}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 4 }}>
                  <Capsule value={p.answer} tone="r" />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted" style={{ fontSize: 13.5, marginTop: 8 }}>
            На этот день задач нет — только лаборатория и повторение.
          </p>
        )}
      </div>
    </main>
  );
}
