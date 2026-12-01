/** Настройки платформы: тёмная тема по умолчанию (Obsidian Lab), бюджет, режим 32/45,
 *  пресет констант ПИМУ/ИЮПАК и блокировка справочника во время слепого контроля. */
import type { ExamScope } from '../core/curriculum';
import type { ConstantsPreset } from '../core/units';
import { createStore } from './store';

export type Theme = 'dark' | 'light';
export type BudgetXP = 30 | 45 | 60;

export interface Settings {
  theme: Theme;
  budgetXP: BudgetXP;
  scope: ExamScope;
  preset: ConstantsPreset;
  onboarded: boolean;
  blindLockActive: boolean;
}

function hasAutostartParam(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  budgetXP: 45,
  scope: 'core32',
  preset: 'pimu',
  onboarded: hasAutostartParam(),
  blindLockActive: false,
};

export const settingsStore = createStore<Settings>('hbz.settings.v2', DEFAULT_SETTINGS, (raw) => {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<Settings>;
  const theme: Theme = obj.theme === 'light' ? 'light' : 'dark';
  const budgetXP: BudgetXP = obj.budgetXP === 30 || obj.budgetXP === 60 ? obj.budgetXP : 45;
  const scope: ExamScope = obj.scope === 'extended45' ? 'extended45' : 'core32';
  const preset: ConstantsPreset = obj.preset === 'iupac' ? 'iupac' : 'pimu';
  const onboarded = hasAutostartParam() || Boolean(obj.onboarded);
  return {
    theme,
    budgetXP,
    scope,
    preset,
    onboarded,
    blindLockActive: false, // блокировка всегда снимается при новом запуске
  };
});

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#0b0b0f' : '#faf9f5');
  }
}

export const settingsActions = {
  setTheme(theme: Theme) {
    settingsStore.set((s) => ({ ...s, theme }));
    applyTheme(theme);
  },
  toggleTheme() {
    const next: Theme = settingsStore.get().theme === 'dark' ? 'light' : 'dark';
    settingsStore.set((s) => ({ ...s, theme: next }));
    applyTheme(next);
  },
  setBudget(budgetXP: BudgetXP) {
    settingsStore.set((s) => ({ ...s, budgetXP }));
  },
  setScope(scope: ExamScope) {
    settingsStore.set((s) => ({ ...s, scope }));
  },
  setPreset(preset: ConstantsPreset) {
    settingsStore.set((s) => ({ ...s, preset }));
  },
  completeOnboarding() {
    settingsStore.set((s) => ({ ...s, onboarded: true }));
  },
  reopenOnboarding() {
    settingsStore.set((s) => ({ ...s, onboarded: false }));
  },
  setBlindLock(active: boolean) {
    settingsStore.set((s) => ({ ...s, blindLockActive: active }));
  },
};
