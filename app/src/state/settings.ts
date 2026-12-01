/** Настройки: тема, бюджет, режим экзамена, онбординг. */
import type { ExamScope } from '../core/curriculum';
import { createStore } from './store';

export type Theme = 'dark' | 'light';
export type Budget = 30 | 45 | 60;

export interface Settings {
  theme: Theme;
  budget: Budget;
  scope: ExamScope;
  onboarded: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  budget: 45,
  scope: 'core32',
  onboarded: false,
};

function revive(raw: unknown): Settings {
  const p = (raw ?? {}) as Partial<Settings>;
  return {
    theme: p.theme === 'light' ? 'light' : 'dark',
    budget: p.budget === 30 || p.budget === 60 ? p.budget : 45,
    scope: p.scope === 'extended45' ? 'extended45' : 'core32',
    onboarded: Boolean(p.onboarded),
  };
}

export const settingsStore = createStore<Settings>('himiya-neon-settings-v1', DEFAULT_SETTINGS, revive);

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
}

export const settingsActions = {
  setTheme(theme: Theme) {
    settingsStore.set((s) => ({ ...s, theme }));
    applyTheme(theme);
  },
  toggleTheme() {
    const t = settingsStore.get().theme === 'dark' ? 'light' : 'dark';
    settingsStore.set((s) => ({ ...s, theme: t }));
    applyTheme(t);
  },
  setBudget(budget: Budget) {
    settingsStore.set((s) => ({ ...s, budget }));
  },
  setScope(scope: ExamScope) {
    settingsStore.set((s) => ({ ...s, scope }));
  },
  finishOnboarding() {
    settingsStore.set((s) => ({ ...s, onboarded: true }));
  },
};
