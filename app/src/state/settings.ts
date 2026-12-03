/** Настройки платформы: тёмная обсидиановая палитра (#0b0b0f / #16161e) строго по умолчанию,
 *  светлая тёплая палитра (#dfdbd0) — только при ручном переключении; режим «Туннель возможностей» по умолчанию. */
import type { ExamScope } from '../core/curriculum';
import type { ConstantsPreset } from '../core/units';
import { getDefaultExamDate, isValidIsoDate } from './examCountdown';
import { createStore } from './store';

export type Theme = 'light' | 'dark';
export type BudgetXP = 30 | 45 | 60;

export interface Settings {
  theme: Theme;
  budgetXP: BudgetXP;
  scope: ExamScope;
  preset: ConstantsPreset;
  onboarded: boolean;
  tunnelMode: boolean;
  blindLockActive: boolean;
  /** Реальная дата экзамена (YYYY-MM-DD), по умолчанию — ближайшее 16 января. */
  examDate: string;
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  budgetXP: 45,
  scope: 'extended45',
  preset: 'pimu',
  onboarded: true,
  tunnelMode: true,
  blindLockActive: false,
  examDate: getDefaultExamDate(),
};

export function sanitizeSettings(raw: unknown): Settings {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<Settings>;
  const theme: Theme = obj.theme === 'light' ? 'light' : 'dark';
  const budgetXP: BudgetXP = obj.budgetXP === 30 || obj.budgetXP === 60 ? obj.budgetXP : 45;
  const scope: ExamScope = obj.scope === 'core32' ? 'core32' : 'extended45';
  const preset: ConstantsPreset = obj.preset === 'iupac' ? 'iupac' : 'pimu';
  const onboarded = obj.onboarded === undefined ? true : Boolean(obj.onboarded);
  const tunnelMode = obj.tunnelMode === undefined ? true : Boolean(obj.tunnelMode);
  const examDate = isValidIsoDate(obj.examDate) ? obj.examDate : getDefaultExamDate();
  return {
    theme,
    budgetXP,
    scope,
    preset,
    onboarded,
    tunnelMode,
    blindLockActive: false,
    examDate,
  };
}

export const settingsStore = createStore<Settings>('hbz.settings.v6', DEFAULT_SETTINGS, sanitizeSettings);

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#0b0b0f' : '#dfdbd0');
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
  setTunnelMode(tunnelMode: boolean) {
    settingsStore.set((s) => ({ ...s, tunnelMode }));
  },
  setExamDate(examDate: string) {
    if (!isValidIsoDate(examDate)) return;
    settingsStore.set((s) => ({ ...s, examDate }));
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
  restoreSnapshot(raw: unknown) {
    const clean = sanitizeSettings(raw);
    settingsStore.set(clean);
    applyTheme(clean.theme);
  },
};
