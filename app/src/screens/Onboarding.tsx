/** Zero-Assumption онбординг: 3 экрана + «Пропустить». */
import { useState } from 'react';
import { settingsActions } from '../state/settings';

const SLIDES: { title: string; body: string }[] = [
  {
    title: 'Здесь не нужно ничего угадывать',
    body: 'Каждый расчёт объясняет смысл шага до формулы. Если данных не хватает — задача скажет об этом прямо, а не подставит число из воздуха.',
  },
  {
    title: '46 дней, 32 или 45 вопросов',
    body: 'План уже построен: темы, контрольные точки и резерв. Выберите бюджет дня — 30, 45 или 60 минут — и режим экзамена.',
  },
  {
    title: 'Ошибки становятся архивом',
    body: 'Неверный ответ уходит в Архив ловушек: там видно, какое именно заблуждение сработало и как его закрыть.',
  },
];

export function Onboarding() {
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  return (
    <main style={{ padding: 'calc(16px + env(safe-area-inset-top,0px)) 16px 24px', maxWidth: 560, margin: '0 auto' }}>
      <div className="spread" style={{ marginBottom: 18 }}>
        <span className="muted" style={{ fontSize: 12.5 }}>
          {i + 1} / {SLIDES.length}
        </span>
        <button className="btn" onClick={() => settingsActions.finishOnboarding()}>
          Пропустить
        </button>
      </div>
      <div className="card">
        <h2 style={{ margin: '0 0 8px', fontSize: 19 }}>{s.title}</h2>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          {s.body}
        </p>
      </div>
      <div className="row" style={{ marginTop: 16, justifyContent: 'space-between' }}>
        <button className="btn" disabled={i === 0} onClick={() => setI((v) => Math.max(0, v - 1))}>
          Назад
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            if (i === SLIDES.length - 1) settingsActions.finishOnboarding();
            else setI((v) => v + 1);
          }}
        >
          {i === SLIDES.length - 1 ? 'Начать' : 'Дальше'}
        </button>
      </div>
    </main>
  );
}
