/** Единый атомарный JSON-бэкап платформы (v3):
 *  - Экспортирует и восстанавливает ВСЕ 3 хранилища целиком:
 *    progress (FSRS-6/FIRe/BKT/закрытые вопросы/ловушки/билеты),
 *    tunnelHistory (пройденные шаги Дней 1–46 и сохранённые решения),
 *    settings (тема, объём 45/32, дата экзамена, бюджет).
 *  - Обратно совместим со старыми v2-бэкапами (где был только progress). */
import { progressActions, progressStore, type Progress } from './progress';
import { settingsActions, settingsStore, type Settings } from './settings';
import { tunnelHistoryActions, tunnelHistoryStore, type TunnelHistory } from './tunnelHistory';

export interface FullBackupPayload {
  version: 3;
  exportedAt: string;
  progress: Progress;
  tunnelHistory: TunnelHistory;
  settings: Settings;
}

export interface FullSnapshot {
  progress: Progress;
  tunnelHistory: TunnelHistory;
  settings: Settings;
}

export function captureFullSnapshot(): FullSnapshot {
  return {
    progress: JSON.parse(JSON.stringify(progressStore.get())) as Progress,
    tunnelHistory: JSON.parse(JSON.stringify(tunnelHistoryStore.get())) as TunnelHistory,
    settings: JSON.parse(JSON.stringify(settingsStore.get())) as Settings,
  };
}

export function restoreFullSnapshot(snapshot: FullSnapshot): void {
  progressActions.restoreSnapshot(snapshot.progress);
  tunnelHistoryActions.restoreSnapshot(snapshot.tunnelHistory);
  settingsActions.restoreSnapshot(snapshot.settings);
}

export function exportFullBackupJSON(): string {
  const payload: FullBackupPayload = {
    version: 3,
    exportedAt: new Date().toISOString(),
    progress: progressStore.get(),
    tunnelHistory: tunnelHistoryStore.get(),
    settings: settingsStore.get(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importFullBackupJSON(raw: string): { ok: boolean; restoredSections?: string[]; error?: string } {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Файл не содержит JSON-объект резервной копии.' };
    }

    const sections: string[] = [];
    if ('progress' in parsed) {
      const res = progressActions.importJSON(JSON.stringify({ progress: parsed.progress }));
      if (!res.ok) return res;
      sections.push('прогресс FSRS-6/FIRe');
    } else if ('day' in parsed || 'fsrs' in parsed || 'done' in parsed) {
      const res = progressActions.importJSON(raw);
      if (!res.ok) return res;
      sections.push('прогресс FSRS-6/FIRe');
    } else {
      return { ok: false, error: 'В JSON не найден блок прогресса (progress).' };
    }

    if ('tunnelHistory' in parsed && parsed.tunnelHistory && typeof parsed.tunnelHistory === 'object') {
      tunnelHistoryActions.restoreSnapshot(parsed.tunnelHistory);
      sections.push('история шагов Туннеля');
    }
    if ('settings' in parsed && parsed.settings && typeof parsed.settings === 'object') {
      settingsActions.restoreSnapshot(parsed.settings);
      sections.push('настройки');
    }

    return { ok: true, restoredSections: sections };
  } catch {
    return { ok: false, error: 'Не удалось разобрать JSON. Проверь целостность файла резервной копии.' };
  }
}

export function resetAllAppState(): void {
  progressActions.resetAll();
  tunnelHistoryActions.resetAll();
}
