/** Шелл платформы «Химия без зубрёжки · ПИМУ (46 дней)».
 *  Ядро (src/core, src/chem, src/lib, src/data) только импортируется. */
import { useEffect, useState } from 'react';
import { settingsStore, settingsActions, applyTheme } from './state/settings';
import { progressStore } from './state/progress';
import { Onboarding } from './screens/Onboarding';
import { Today } from './screens/Today';
import { Week1 } from './screens/Week1';
import { Labs } from './screens/Labs';
import { Archive } from './screens/Archive';
import { Tickets } from './screens/Tickets';
import { Reference } from './screens/Reference';
import { ProgressScreen } from './screens/ProgressScreen';
import { ThemeToggle } from './ui/ThemeToggle';
import './ui/theme.css';

type Tab = 'today' | 'week1' | 'labs' | 'archive' | 'tickets' | 'ref' | 'progress';

const TABS: [Tab, string][] = [
  ['today', 'Сегодня'],
  ['week1', 'Неделя 1'],
  ['labs', 'Лаборатории'],
  ['archive', 'Архив'],
  ['tickets', 'Билеты'],
  ['ref', 'Справочник'],
  ['progress', 'Прогресс'],
];

export default function App() {
  const st = settingsStore.use();
  const pr = progressStore.use();
  const [tab, setTab] = useState<Tab>('today');

  useEffect(() => {
    applyTheme(st.theme);
  }, [st.theme]);

  if (!st.onboarded) return <Onboarding />;

  return (
    <div style={{ minHeight: '100dvh' }}>
      <header className="top">
        <div className="top-title">Химия без зубрёжки · ПИМУ</div>
        <div className="top-actions">
          <ThemeToggle theme={st.theme} onToggle={() => settingsActions.toggleTheme()} />
        </div>
      </header>

      <nav className="row no-print" style={{ padding: '0 14px 8px', gap: 6, overflowX: 'auto' }}>
        {TABS.map(([id, label]) => (
          <button key={id} className={`btn${tab === id ? ' btn-primary' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'today' ? <Today /> : null}
      {tab === 'week1' ? <Week1 /> : null}
      {tab === 'labs' ? <Labs /> : null}
      {tab === 'archive' ? <Archive /> : null}
      {tab === 'tickets' ? <Tickets /> : null}
      {tab === 'ref' ? <Reference blocked={pr.day === 7} /> : null}
      {tab === 'progress' ? <ProgressScreen /> : null}
    </div>
  );
}
