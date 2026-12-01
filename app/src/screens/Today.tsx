/** «Сегодня · День N из 46»: очередь FSRS-6 + FIRe, бюджет, режим, счётчики. */
import { useMemo } from 'react';
import { settingsStore, settingsActions, type Budget } from '../state/settings';
import { progressStore, progressActions } from '../state/progress';
import { coverage, scopeNodes, todayQueue } from '../state/session';
import { Bar } from '../ui/Bar';
import { Capsule } from '../ui/Capsule';

const BUDGETS: Budget[] = [30, 45, 60];

export function Today() {
  const st = settingsStore.use();
  const pr = progressStore.use();
  const queue = useMemo(() => todayQueue(st.scope, pr.day, st.budget), [st.scope, pr.day, st.budget]);
  const cov = useMemo(() => coverage(st.scope), [st.scope]);
  const nodes = useMemo(() => scopeNodes(st.scope), [st.scope]);
  const total = cov.max;
  const closedCount = pr.closed.length;

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="spread">
          <div>
            <div className="muted" style={{ fontSize: 12.5 }}>
              Сегодня
            </div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>
              День {pr.day} из 46
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {BUDGETS.map((b) => (
              <button
                key={b}
                className={`btn${st.budget === b ? ' btn-primary' : ''}`}
                onClick={() => settingsActions.setBudget(b)}
              >
                {b} мин
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <Bar frac={total ? closedCount / total : 0} label={`Закрыто ${closedCount} из ${total}`} />
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <span className="muted" style={{ fontSize: 12.5 }}>
            Режим:
          </span>
          <button
            className={`btn${st.scope === 'core32' ? ' btn-primary' : ''}`}
            onClick={() => settingsActions.setScope('core32')}
          >
            32 вопроса
          </button>
          <button
            className={`btn${st.scope === 'extended45' ? ' btn-primary' : ''}`}
            onClick={() => settingsActions.setScope('extended45')}
          >
            45 вопросов
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="spread" style={{ marginBottom: 8 }}>
          <strong>Очередь дня</strong>
          <span className="muted" style={{ fontSize: 12.5 }}>
            {queue.length} узлов · FIRe
          </span>
        </div>
        {queue.length === 0 ? (
          <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
            На сегодня всё закрыто. Можно взять резервный день или генератор билетов.
          </p>
        ) : (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
            {queue.slice(0, 12).map((id) => {
              const n = nodes.find((x) => x.id === id);
              const fs = pr.fsrs[id];
              return (
                <li key={id} className="spread">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{n?.title ?? id}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {n ? `Дни ${n.dayStart}–${n.dayEnd}` : ''} {fs ? `· S=${fs.S.toFixed(2)}` : ''}
                    </div>
                  </div>
                  <Capsule value={fs ? fs.D.toFixed(2) : '—'} unit="D" tone="M" />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>День</strong>
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn" onClick={() => progressActions.setDay(Math.min(46, pr.day + 1))}>
            Следующий →
          </button>
          <button className="btn" onClick={() => progressActions.setDay(Math.max(1, pr.day - 1))}>
            ← Назад
          </button>
        </div>
      </div>
    </main>
  );
}
