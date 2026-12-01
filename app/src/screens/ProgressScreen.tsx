/** Экспорт / импорт JSON-прогресса. */
import { useState } from 'react';
import { progressActions, progressStore } from '../state/progress';

export function ProgressScreen() {
  const pr = progressStore.use();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="spread">
          <strong>Прогресс</strong>
          <span className="muted" style={{ fontSize: 12.5 }}>
            День {pr.day} · закрыто {pr.closed.length} · ловушек {pr.traps.length}
          </span>
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              const json = progressActions.exportJSON();
              setText(json);
              setMsg('Экспортировано — скопируйте JSON ниже.');
            }}
          >
            Экспорт JSON
          </button>
          <button className="btn" onClick={() => progressActions.reset()}>
            Сброс
          </button>
        </div>
        {msg ? (
          <div className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>
            {msg}
          </div>
        ) : null}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <strong>Импорт</strong>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          style={{
            width: '100%',
            marginTop: 8,
            background: 'var(--fld)',
            color: 'var(--tx)',
            border: 0,
            borderRadius: 10,
            padding: 8,
            font: '12.5px/1.4 ui-monospace, monospace',
          }}
          placeholder="вставьте JSON прогресса"
        />
        <div className="row" style={{ marginTop: 8 }}>
          <button
            className="btn"
            onClick={() => {
              const r = progressActions.importJSON(text);
              setMsg(r.ok ? 'Импортировано.' : `Ошибка: ${r.error ?? 'некорректный JSON'}`);
            }}
          >
            Импортировать
          </button>
        </div>
        {msg ? (
          <div className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>
            {msg}
          </div>
        ) : null}
      </div>
    </main>
  );
}
