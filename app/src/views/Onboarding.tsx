/** Лаконичный 1-экранный онбординг перед стартом 46-дневного маршрута ПИМУ. */
import { settingsActions, settingsStore, type BudgetXP } from '../state/settings';
import { useStore } from '../state/store';
import { ThemeToggle } from '../ui/ThemeToggle';
import { ChemFormula } from '../ui/ChemFormula';

export function Onboarding() {
  const settings = useStore(settingsStore);

  return (
    <div className="min-h-[100svh] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl card space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--ac)' }}>
              ПИМУ · Общая химия · 46 дней
            </div>
            <h1 className="lab-h1">Химия без зубрёжки</h1>
            <p className="m-0 text-sm lab-muted">
              Интерактивные лаборатории, пошаговые задачи без спойлеров, слепые контроли и интервальное повторение к экзамену.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="card-subtle flex flex-wrap items-center justify-between gap-3 text-sm">
          <ChemFormula tex="\Delta G^{\circ} = \Delta H^{\circ} - T\Delta S^{\circ} = -RT\ln K = -nFE^{\circ}" />
          <span className="text-xs lab-muted">100% офлайн · точные решатели</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Объём программы */}
          <div className="card-subtle space-y-2.5">
            <div className="text-sm font-semibold">Объём программы</div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                className="btn justify-between text-left"
                data-active={settings.scope === 'core32'}
                onClick={() => settingsActions.setScope('core32')}
              >
                <span>База · 32 вопроса</span>
                <span className="text-xs lab-muted">Темы 1–12</span>
              </button>
              <button
                type="button"
                className="btn justify-between text-left"
                data-active={settings.scope === 'extended45'}
                onClick={() => settingsActions.setScope('extended45')}
              >
                <span>Полная · 45 вопросов</span>
                <span className="text-xs lab-muted">+ комплексы и биоэлементы</span>
              </button>
            </div>
          </div>

          {/* Дневной ритм */}
          <div className="card-subtle space-y-2.5">
            <div className="text-sm font-semibold">Дневной бюджет времени</div>
            <div className="grid grid-cols-3 gap-2">
              {([30, 45, 60] as BudgetXP[]).map((xp) => (
                <button
                  key={xp}
                  type="button"
                  className="btn flex-col py-2.5"
                  data-active={settings.budgetXP === xp}
                  onClick={() => settingsActions.setBudget(xp)}
                >
                  <span className="num text-base font-bold">{xp}</span>
                  <span className="text-[11px] lab-muted">мин / XP</span>
                </button>
              ))}
            </div>
            <p className="m-0 text-xs lab-muted">
              Рекомендуемый темп — 45 мин/день: разминка по FSRS-6 + 1 тема или слепой контроль.
            </p>
          </div>
        </div>

        {/* Константы */}
        <div className="card-subtle flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">Стандарт констант</div>
            <div className="text-xs lab-muted">
              ПИМУ: 0 °C = 273 К, Ag/AgCl +0,201 В · ИЮПАК: 273,15 К, +0,197 В
            </div>
          </div>
          <div className="seg-group">
            <button
              type="button"
              className="seg-btn"
              data-active={settings.preset === 'pimu'}
              onClick={() => settingsActions.setPreset('pimu')}
            >
              ПИМУ (методичка)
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs lab-muted">
            Все настройки можно изменить в любой момент в разделе «Архив и настройки».
          </div>
          <button
            type="button"
            className="btn btn-primary px-6"
            onClick={() => settingsActions.completeOnboarding()}
          >
            Начать 46-дневный маршрут →
          </button>
        </div>
      </div>
    </div>
  );
}
