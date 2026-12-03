/** Юнит-тесты полной методологии METODOLOGIYA_chat.md:
 *  - Программа по умолчанию: extended45 (все 45 вопросов) + переключение на core32;
 *  - pedagogyPack: POE-прогнозы и 4-шаговый «Дотошный аудитор» для всех 14 тем,
 *    все 14 задокументированных багов методички/шпор, все 45 скелетов «Святая Троица билета»;
 *  - blindMixQueue: неразрывные контрастные пары-двойники с пересдачей в обратном порядке (Б → А) через лаг >= 2;
 *  - Слепой аудит каждые 120 XP (isBlindAuditDue + markBlindAuditCompleted);
 *  - Единый атомарный JSON-бэкап v3 (progress + tunnelHistory + settings) и обратная совместимость с v2. */
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  AUDITED_BUGS_14,
  COMPARISON_TABLES,
  POE_PREDICTIONS,
  SYNTHESIS_BRIDGES,
  TOPIC_AUDITOR_CHECKS,
  getTicketSkeleton,
} from '../data/pedagogyPack';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { exportFullBackupJSON, importFullBackupJSON, resetAllAppState } from './backup';
import { BLIND_MIX_PAIRS } from './blindMixData';
import { createInitialTwinQueue, scheduleTwinRetry } from './blindMixQueue';
import { isBlindAuditDue, progressActions, progressStore } from './progress';
import { settingsActions, settingsStore } from './settings';
import { tunnelHistoryActions, tunnelHistoryStore } from './tunnelHistory';

const ALL_14_TOPICS = [
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T6',
  'T7A',
  'T7B',
  'T8',
  'T9',
  'T10',
  'T11_ADS',
  'T12_COL',
  'EXT_CPLX',
];

describe('Методология: объём программы по умолчанию (45 вопросов)', () => {
  it('по умолчанию активна расширенная программа extended45 и поддерживается переключение на core32', () => {
    expect(settingsStore.get().scope).toBe('extended45');
    settingsActions.setScope('core32');
    expect(settingsStore.get().scope).toBe('core32');
    settingsActions.setScope('extended45');
    expect(settingsStore.get().scope).toBe('extended45');
  });
});

describe('Методология: pedagogyPack (POE, Аудитор, 14 багов, 45 скелетов, таблицы и мосты)', () => {
  it('POE-прогнозы покрывают все 14 тем с 3 вариантами и валидным correctIndex', () => {
    for (const topicId of ALL_14_TOPICS) {
      const poe = POE_PREDICTIONS[topicId];
      expect(poe, `missing POE for ${topicId}`).toBeDefined();
      expect(poe.options.length).toBe(3);
      expect([0, 1, 2]).toContain(poe.correctIndex);
      expect(poe.explanation.length).toBeGreaterThan(20);
      expect(poe.labCheckPrompt.length).toBeGreaterThan(10);
    }
  });

  it('4-шаговый «Дотошный аудитор» покрывает все 14 тем со всеми 4 видами проверок', () => {
    const requiredKinds = ['method', 'stress', 'trap', 'mini'];
    for (const topicId of ALL_14_TOPICS) {
      const checks = TOPIC_AUDITOR_CHECKS[topicId];
      expect(checks, `missing auditor checks for ${topicId}`).toBeDefined();
      expect(checks.length).toBe(4);
      expect(checks.map((c) => c.kind)).toEqual(requiredKinds);
      for (const c of checks) {
        expect(c.prompt.length).toBeGreaterThan(10);
        expect(c.answer.length).toBeGreaterThan(10);
      }
    }
  });

  it('содержит все 14 проверенных багов (8 фото-задач + 6 табличных) с 3 шагами и валидным bugStepIdx', () => {
    expect(AUDITED_BUGS_14.length).toBe(14);
    const photoBugs = AUDITED_BUGS_14.filter((b) => b.id.startsWith('audit-pt'));
    const tableBugs = AUDITED_BUGS_14.filter((b) => b.id.startsWith('audit-tbl'));
    expect(photoBugs.length).toBe(8);
    expect(tableBugs.length).toBe(6);

    for (const bug of AUDITED_BUGS_14) {
      expect(bug.steps.length).toBe(3);
      expect([0, 1, 2]).toContain(bug.bugStepIdx);
      expect(bug.correctedTex.length).toBeGreaterThan(3);
      expect(bug.correctedAnswer.length).toBeGreaterThan(0);
    }
  });

  it('покрывает скелетами «Святая Троица билета» все 45 вопросов экзамена ПИМУ без сдвига номеров', () => {
    expect(EXAM_QUESTIONS_45.length).toBe(45);
    for (const q of EXAM_QUESTIONS_45) {
      const sk = getTicketSkeleton(q.id);
      expect(sk.questionId).toBe(q.id);
      expect(sk.essence.length).toBeGreaterThan(15);
      expect(sk.clinicalAnchors.length).toBeGreaterThan(0);
      expect(sk.traps.length).toBeGreaterThan(0);
    }
    expect(getTicketSkeleton(1).essence.toLowerCase()).toContain('термодинамик');
    expect(getTicketSkeleton(4).essence.toLowerCase()).toContain('сопряжен');
    expect(getTicketSkeleton(6).essence.toLowerCase()).toContain('порядк');
    expect(getTicketSkeleton(7).essence.toLowerCase()).toContain('аррениус');
    expect(getTicketSkeleton(8).essence.toLowerCase()).toContain('катализ');
    expect(getTicketSkeleton(9).essence.toLowerCase()).toContain('равновеси');
    expect(getTicketSkeleton(15).essence.toLowerCase()).toContain('оствальд');
    expect(getTicketSkeleton(16).essence.toLowerCase()).toContain('деба');
  });

  it('содержит сводные таблицы сравнения (включая Т2 и Т3 без смешения) и 4 межтемных моста-суперузла', () => {
    expect(COMPARISON_TABLES.length).toBeGreaterThanOrEqual(7);
    const t2Tables = COMPARISON_TABLES.filter((t) => t.topicIds.includes('T2'));
    expect(t2Tables.map((t) => t.id)).toEqual(['strong_vs_weak_titration']);
    const t3Tables = COMPARISON_TABLES.filter((t) => t.topicIds.includes('T3'));
    expect(t3Tables.map((t) => t.id)).toEqual(['perm_vs_iodo']);
    expect(SYNTHESIS_BRIDGES.length).toBe(4);
    for (const b of SYNTHESIS_BRIDGES) {
      expect(b.requiredTopics.length).toBeGreaterThanOrEqual(2);
      expect(b.formulaTex.length).toBeGreaterThan(5);
    }
  });

  it('все KaTeX-формулы в POE, Аудиторе, таблицах, мостах, 14 багах и 45 скелетах рендерятся без ошибок', () => {
    const texList: { where: string; tex: string }[] = [];
    for (const [k, v] of Object.entries(POE_PREDICTIONS)) {
      if (v.formulaTex) texList.push({ where: `POE:${k}`, tex: v.formulaTex });
    }
    for (const [k, arr] of Object.entries(TOPIC_AUDITOR_CHECKS)) {
      arr.forEach((c, i) => {
        if (c.formulaTex) texList.push({ where: `AUD:${k}[${i}]`, tex: c.formulaTex });
      });
    }
    for (const t of COMPARISON_TABLES) {
      t.rows.forEach((r, i) => {
        if (r.aTex) texList.push({ where: `TBL:${t.id}[${i}].a`, tex: r.aTex });
        if (r.bTex) texList.push({ where: `TBL:${t.id}[${i}].b`, tex: r.bTex });
      });
    }
    for (const b of SYNTHESIS_BRIDGES) {
      texList.push({ where: `BRIDGE:${b.id}`, tex: b.formulaTex });
    }
    for (const bug of AUDITED_BUGS_14) {
      bug.steps.forEach((s, i) => {
        if (s.tex) texList.push({ where: `BUG:${bug.id}[${i}]`, tex: s.tex });
      });
      texList.push({ where: `BUG:${bug.id}.fix`, tex: bug.correctedTex });
    }
    for (const q of EXAM_QUESTIONS_45) {
      const sk = getTicketSkeleton(q.id);
      sk.formulasLatex.forEach((f, i) => texList.push({ where: `SKEL:Q${q.id}[${i}]`, tex: f }));
    }

    expect(texList.length).toBeGreaterThan(100);
    for (const item of texList) {
      expect(
        () => katex.renderToString(item.tex, { throwOnError: true, strict: 'ignore' }),
        `KaTeX error at ${item.where}: ${item.tex}`,
      ).not.toThrow();
    }
  });
});

describe('Методология: неразрывные пары-двойники «Слепой микс» (blindMixQueue)', () => {
  it('переставляет проваленную пару через лаг >= 2 в обратном порядке (inverted: true) и защищает от дублей', () => {
    const part1 = BLIND_MIX_PAIRS.filter((p) => p.part === 1);
    const initial = createInitialTwinQueue(part1);
    expect(initial.length).toBe(part1.length);
    expect(initial[0].inverted).toBe(false);

    // Провалили пару 0 → вставка не раньше индекса 0 + 1 + 2 = 3 с inverted: true
    const afterFail = scheduleTwinRetry(initial, 0, initial[0], 2);
    expect(afterFail.length).toBe(initial.length + 1);
    const retry = afterFail[3];
    expect(retry.pairId).toBe(initial[0].pairId);
    expect(retry.inverted).toBe(true);
    expect(retry.retryNumber).toBe(1);

    // Повторный вызов для той же пары не должен создавать дубль
    const noDup = scheduleTwinRetry(afterFail, 0, initial[0], 2);
    expect(noDup.length).toBe(afterFail.length);

    // Вторая пересдача переворачивает обратно (false), третья ограничена максимумом (retryNumber <= 2)
    const afterSecondFail = scheduleTwinRetry(afterFail, 3, retry, 2);
    const retry2 = afterSecondFail.find((e) => e.pairId === initial[0].pairId && e.retryNumber === 2);
    expect(retry2).toBeDefined();
    expect(retry2!.inverted).toBe(false);

    const capped = scheduleTwinRetry(afterSecondFail, afterSecondFail.indexOf(retry2!), retry2!, 2);
    expect(capped.length).toBe(afterSecondFail.length);
  });
});

describe('Методология: триггер слепого аудита каждые 120 XP', () => {
  it('срабатывает при накоплении >= 120 XP и сбрасывается после прохождения аудита', () => {
    progressActions.resetAll();
    expect(isBlindAuditDue(progressStore.get())).toBe(false);

    progressActions.addXP(110);
    expect(isBlindAuditDue(progressStore.get())).toBe(false);

    progressActions.addXP(15);
    expect(progressStore.get().totalXP).toBe(125);
    expect(isBlindAuditDue(progressStore.get())).toBe(true);

    progressActions.markBlindAuditCompleted();
    expect(isBlindAuditDue(progressStore.get())).toBe(false);
    expect(progressStore.get().lastBlindAuditXP).toBe(125);
  });
});

describe('Методология: единый атомарный JSON-бэкап v3', () => {
  it('сохраняет и полностью восстанавливает progress + tunnelHistory + settings, а также понимает v2', () => {
    resetAllAppState();
    settingsActions.setScope('core32');
    settingsActions.setTheme('light');
    progressActions.setDay(11);
    progressActions.markDone('PT-10', 15);
    tunnelHistoryActions.patchSessionDay(11, {
      stepIdx: 2,
      maxReachedIdx: 3,
      completed: false,
      topicId: 'T5',
    });

    const v3Json = exportFullBackupJSON();
    const parsed = JSON.parse(v3Json) as { version: number };
    expect(parsed.version).toBe(3);

    // Сбрасываем всё и меняем настройки
    resetAllAppState();
    settingsActions.setScope('extended45');
    settingsActions.setTheme('dark');
    expect(progressStore.get().day).toBe(1);
    expect(tunnelHistoryStore.get().sessions[11]).toBeUndefined();

    // Восстанавливаем v3
    const res = importFullBackupJSON(v3Json);
    expect(res.ok).toBe(true);
    expect(progressStore.get().day).toBe(11);
    expect(progressStore.get().done).toContain('PT-10');
    expect(tunnelHistoryStore.get().sessions[11]?.topicId).toBe('T5');
    expect(settingsStore.get().scope).toBe('core32');
    expect(settingsStore.get().theme).toBe('light');

    // Обратная совместимость с v2 (только progress)
    const v2Json = JSON.stringify({
      version: 2,
      progress: { day: 7, xpToday: 30, totalXP: 90, done: ['W1-D1-1.1'] },
    });
    const resV2 = importFullBackupJSON(v2Json);
    expect(resV2.ok).toBe(true);
    expect(progressStore.get().day).toBe(7);

    // Возвращаем чистый default для последующих тестов
    resetAllAppState();
    settingsActions.setScope('extended45');
    settingsActions.setTheme('dark');
  });
});
