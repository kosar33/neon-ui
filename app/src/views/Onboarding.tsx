/** Спокойный 1-экранный онбординг на тёплом пергаменте (#dfdbd0):
 *  3 понятных выбора без карточек-в-карточках и одна главная кнопка старта. */
import { settingsActions, settingsStore, type BudgetXP } from '../state/settings';
import { useStore } from '../state/store';
import { ThemeToggle } from '../ui/ThemeToggle';

export function Onboarding() {
  const settings = useStore(settingsStore);

  return (
    <div className="min-h-[100svh] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl card-hero space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              ПИМУ · Общая химия · 46 дней
            </div>
            <h1 className="lab-h1">Химия без зубрёжки</h1>
            <p className="m-0 text-sm lab-muted">
              Пошаговые занятия, живые модели вместо формул впустую, проверка задач без спойлеров и умные повторения FSRS-6.
            </p>
          </div>
          <ThemeToggle compact />
        </div>

        {/* 1. Объём программы */}
        <div className="space-y-2 pt-3 border-t border-[var(--bd)]">
          <div className="text-sm font-semibold">1. Программа экзамена</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              className="btn flex-col items-start gap-0.5 py-3 px-4 h-auto text-left"
              data-active={settings.scope === 'core32'}
              onClick={() => settingsActions.setScope('core32')}
            >
              <span className="font-semibold">База · 32 вопроса</span>
              <span className="text-xs lab-muted font-normal">Основные темы Т1–Т12</span>
            </button>
            <button
              type="button"
              className="btn flex-col items-start gap-0.5 py-3 px-4 h-auto text-left"
              data-active={settings.scope === 'extended45'}
              onClick={() => settingsActions.setScope('extended45')}
            >
              <span className="font-semibold">Полная · 45 вопросов</span>
              <span className="text-xs lab-muted font-normal">Т1–Т12 + комплексы и биоэлементы</span>
            </button>
          </div>
        </div>

        {/* 2. Дневной темп */}
        <div className="space-y-2 pt-3 border-t border-[var(--bd)]">
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-sm font-semibold">2. Темп в день</div>
            <span className="text-xs lab-muted">можно менять в любой момент</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([30, 45, 60] as BudgetXP[]).map((xp) => (
              <button
                key={xp}
                type="button"
                className="btn flex-col py-2.5 h-auto"
                data-active={settings.budgetXP === xp}
                onClick={() => settingsActions.setBudget(xp)}
              >
                <span className="num text-base font-bold">{xp} мин</span>
                <span className="text-[11px] lab-muted font-normal">
                  {xp === 30 ? 'лёгкий' : xp === 45 ? 'оптимальный' : 'интенсив'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Стандарт констант */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--bd)]">
          <div>
            <div className="text-sm font-semibold">3. Табличные константы</div>
            <div className="text-xs lab-muted">
              ПИМУ: 0 °C = 273 К, Ag/AgCl +0,201 В
            </div>
          </div>
          <div className="seg-group">
            <button
              type="button"
              className="seg-btn"
              data-active={settings.preset === 'pimu'}
              onClick={() => settingsActions.setPreset('pimu')}
            >
              ПИМУ
            </button>
            <button
              type="button"
              className="seg-btn"
              data-active={settings.preset === 'iupac'}
              onClick={() => settingsActions.setPreset('iupac')}
            >
              ИЮПАК
            </button>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            className="btn btn-primary btn-lg w-full sm:w-auto"
            onClick={() => settingsActions.completeOnboarding()}
          >
            Начать День 1 →
          </button>
        </div>
      </div>
    </div>
  );
}
