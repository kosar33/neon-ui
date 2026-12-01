/** Архив ловушек: diagnose + bugcards + баги из PHOTO_TASKS_33. */
import { useMemo } from 'react';
import { BUG_CARDS } from '../data/bugcards';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { MISCONCEPTION_LIBRARY } from '../core/diagnose';
import { progressStore, progressActions } from '../state/progress';
import { Capsule } from '../ui/Capsule';

export function Archive() {
  const pr = progressStore.use();

  const photoBugs = useMemo(() => PHOTO_TASKS_33.filter((t) => t.cheatSheetBug), []);
  const libKeys = useMemo(() => Object.keys(MISCONCEPTION_LIBRARY), []);

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="spread">
          <strong>Архив ловушек</strong>
          <Capsule value={pr.traps.length} unit="записей" tone="coral" />
        </div>
        <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
          Сюда попадает всё, что сработало как заблуждение: неверные ответы, ошибки в шпорах и карточки багов.
        </p>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Мои ошибки</strong>
        {pr.traps.length === 0 ? (
          <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
            Пока пусто — ни одного зафиксированного заблуждения.
          </p>
        ) : (
          <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
            {pr.traps.map((t) => (
              <li key={t.id} className="spread">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {t.misconceptionId ?? t.note ?? 'ошибка'}
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    День {t.day}
                    {t.questionId ? ` · вопрос №${t.questionId}` : ''}
                    {t.taskId ? ` · задача ${t.taskId}` : ''}
                  </div>
                </div>
                <button className="btn" onClick={() => progressActions.removeTrap(t.id)}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Ошибки в шпорах ({photoBugs.length})</strong>
        <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
          {photoBugs.map((t) => (
            <li key={t.id}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>Задача {t.id}</div>
              <div className="muted" style={{ fontSize: 12.5 }}>
                {t.cheatSheetBug}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Карточки багов ({BUG_CARDS.length})</strong>
        <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
          {BUG_CARDS.slice(0, 10).map((b) => (
            <li key={b.id}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{b.title}</div>
              <div className="muted" style={{ fontSize: 12.5 }}>
                {b.story}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Библиотека заблуждений ({libKeys.length})</strong>
        <div className="row" style={{ marginTop: 6 }}>
          {libKeys.map((k) => (
            <Capsule key={k} value={k} tone="T" />
          ))}
        </div>
      </div>
    </main>
  );
}
