/** Переключатель тёмной/светлой темы. */
export function ThemeToggle({ theme, onToggle }: { theme: 'dark' | 'light'; onToggle: () => void }) {
  return (
    <button className="btn" onClick={onToggle} aria-label="Сменить тему">
      {theme === 'dark' ? '☾' : '☀'}
    </button>
  );
}
