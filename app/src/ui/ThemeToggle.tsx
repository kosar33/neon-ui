/** Переключатель темы Obsidian Lab (тёмная ↔ светлая). */
import { settingsActions, settingsStore } from '../state/settings';
import { useStore } from '../state/store';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const settings = useStore(settingsStore);
  const isDark = settings.theme === 'dark';

  return (
    <button
      type="button"
      className="btn btn-sm"
      onClick={() => settingsActions.toggleTheme()}
      aria-label={isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
      title={isDark ? 'Светлая тема' : 'Тёмная тема'}
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
      {!compact && <span>{isDark ? 'Светлая' : 'Тёмная'}</span>}
    </button>
  );
}
