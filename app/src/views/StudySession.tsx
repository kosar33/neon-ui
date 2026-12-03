/** Пошаговая учебная сессия (Дни 5–46 в Туннеле и из карты курса):
 *  Полный цикл методики METODOLOGIYA_chat.md (строго СНИЗУ ВВЕРХ):
 *  0) Разминка FSRS-6 (или скрытый FIRE_EASY_WIN при активном FatigueGuard) с Cloze-формулой →
 *  1) POE-прогноз (Predict → Observe → Explain) + живой опыт в интерактивной лаборатории →
 *  2) Большие кликабельные формулы <InteractiveFormula /> + «Дырявый конспект» (Cloze) +
 *     таблицы сравнения и межтемные мосты-суперузлы →
 *  3..N) Боевые задачи одна за другой (без спойлеров, правило трения 3 мин, 4-шаговый «Дотошный аудитор») →
 *  Финал) Чек-лист билетных вопросов (45/32) + честная оценка FSRS-6 / FIRe + мягкое предложение 120-XP аудита. */
import { useEffect, useMemo, useState } from 'react';
import { buildCurriculum, nodesForScope } from '../core/curriculum';
import type { Grade } from '../core/fsrs6';
import {
  COMPARISON_TABLES,
  POE_PREDICTIONS,
  SYNTHESIS_BRIDGES,
  getTicketSkeleton,
} from '../data/pedagogyPack';
import { EXAM_QUESTIONS_45, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { EXTRA_THEORY_SKELETONS, PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { TOPIC_INTERACTIVE_FORMULAS } from '../data/topicFormulas';
import { renderLabForTopic } from '../labs';
import { getTaskSpec } from '../state/problemSpecs';
import { isBlindAuditDue, progressActions, progressStore } from '../state/progress';
import {
  canRateEasyOrGood,
  isFatigueGuardActive,
  markNodeKnown,
  reviewNode,
  todayQueue,
} from '../state/session';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import {
  applyLockedChoice,
  tunnelHistoryActions,
  tunnelHistoryStore,
} from '../state/tunnelHistory';
import { ChemFormula } from '../ui/ChemFormula';
import { ComparisonTableCard } from '../ui/ComparisonTableCard';
import { DayPickerButton } from '../ui/DayPickerButton';
import { InteractiveFormula } from '../ui/InteractiveFormula';
import { ProblemCard } from '../ui/ProblemCard';
import { ToolsDrawer } from '../ui/ToolsDrawer';

interface TopicGuide {
  idea: string;
  labPrompt: string;
  trap: string;
}

const TOPIC_GUIDES: Record<string, TopicGuide> = {
  T1: {
    idea: 'Все способы выражения концентрации описывают один и тот же раствор — переход между массовой долей, молярностью, нормальностью и титром идёт через массу раствора m = ρ·V и фактор эквивалентности.',
    labPrompt: 'Выстави 50% H₂SO₄ (ρ = 1,40 г/мл) и посмотри, сколько миллилитров концентрированной кислоты нужно для 200 мл 0,1 н. раствора.',
    trap: 'Не путай массу безводной соли с массой кристаллогидрата (CaCl₂ vs CaCl₂·6H₂O) и не забывай переводить мл в литры.',
  },
  T2: {
    idea: 'В точке эквивалентности числа эквивалентов титранта и определяемого вещества строго равны. Индикатор выбирают так, чтобы его интервал перехода попал внутрь скачка pH.',
    labPrompt: 'Переключи аналит с HCl на слабую CH₃COOH — посмотри, как сужается скачок титрования и почему метилоранж перестаёт подходить.',
    trap: 'Для слабой кислоты и сильной щёлочи точка эквивалентности лежит в щелочной области (pH > 7) — нужен фенолфталеин, а не метилоранж.',
  },
  T3: {
    idea: 'Уравнивание ОВР методом полуреакций держится на трёх строгих правилах: баланс атомов (кислород — водой и H⁺/OH⁻ по среде), баланс заряда электронами и НОК отданных/принятых электронов.',
    labPrompt: 'Собери 1 уравнение по шагам в конструкторе ниже и проверь, как меняется продукт восстановления MnO₄⁻ в кислой, нейтральной и щелочной среде.',
    trap: 'Не перепутай среду: в нейтральной и щелочной среде нельзя писать H⁺, а в кислой — OH⁻.',
  },
  T4: {
    idea: 'Закон Гесса позволяет вычислить ΔH реакции через табличные энтальпии образования (продукты минус реагенты), а знак энергии Гиббса ΔG = ΔH − TΔS определяет самопроизвольность процесса.',
    labPrompt: 'Подвигай температуру T в лаборатории и найди точку смены знака ΔG (температуру равновесия T_равн = ΔH/ΔS).',
    trap: 'ΔH дана в кДж/моль, а ΔS — в Дж/(моль·К)! Обязательно дели ΔS на 1000 перед подстановкой в ΔG = ΔH − TΔS.',
  },
  T5: {
    idea: 'Скорость реакции растёт с температурой (правило Вант-Гоффа и уравнение Аррениуса) и зависит от порядка реакции: для 1-го порядка период полупревращения τ₀,₅ = ln 2 / k не зависит от начальной концентрации.',
    labPrompt: 'Увеличь температуру на 30 °C и посмотри на кривую Максвелла–Больцмана: как резко растёт доля активных молекул за барьером Ea.',
    trap: 'Энергию активации Ea подставляй в Дж/моль (×1000), если R = 8,314 Дж/(моль·К), а температуру — строго в Кельвинах.',
  },
  T6: {
    idea: 'Равновесие динамично: константа K зависит только от температуры. Сравнение коэффициента реакции Q с K и знак ΔG = ΔG° + RT ln Q сразу показывают, куда пойдёт реакция.',
    labPrompt: 'Измени концентрацию продукта или температуру и проследи смещение равновесия по принципу Ле Шателье.',
    trap: 'Твёрдые вещества и чистые жидкости в выражение для K_c и Q не включаются.',
  },
  T7A: {
    idea: 'Растворимость газов в жидкостях (в том числе O₂ и CO₂ в плазме крови) пропорциональна их парциальному давлению (закон Генри–Дальтона) и падает при нагревании и добавлении солей (эффект Сеченова).',
    labPrompt: 'Посмотри, как меняется растворённый кислород в крови при росте давления (гипербарическая оксигенация) и при лихорадке.',
    trap: 'Не забывай переводить давление в нужные единицы и учитывать, что газы в воде растворяются хуже при повышении температуры.',
  },
  T7B: {
    idea: 'Коллигативные свойства (криоскопия, эбулиоскопия, осмос) зависят только от числа частиц в растворе: π = iCRT. Норма плазмы крови по ПИМУ — 285–295 мОсмоль/л (740–780 кПа).',
    labPrompt: 'Сравни 0,9% NaCl (норма) с 0,4% NaCl и 10% NaCl — посмотри, как меняется форма эритроцита между гемолизом и плазмолизом.',
    trap: 'Для электролитов нельзя забывать изотонический коэффициент i = 1 + α(n − 1). Без него осмолярность NaCl занижена почти вдвое.',
  },
  T8: {
    idea: 'Сильные электролиты учитывают через ионную силу I и активность (Дебай–Хюккель), а слабые — через закон разбавления Оствальда K = α²C / (1 − α). Осадок выпадает только при П_и > K_s.',
    labPrompt: 'Уменьши концентрацию слабой кислоты в 10 раз и посмотри, как степень диссоциации α растёт (закон Оствальда), хотя [H⁺] падает.',
    trap: 'В произведении растворимости K_s для солей вида A_mB_n (например, Ca₃(PO₄)₂) степени концентраций ионов обязательно соответствуют стехиометрии.',
  },
  T9: {
    idea: 'Буферный раствор удерживает pH за счёт сопряжённой пары кислота/основание (уравнение Гендерсона–Хассельбаха). Максимальная буферная ёмкость β достигается при pH = pK_a.',
    labPrompt: 'Посмотри на колокол буферной ёмкости β(pH) для бикарбонатного буфера крови (pH 7,4) и проверь, почему буферная ёмкость по кислоте выше, чем по щёлочи.',
    trap: 'В уравнении Гендерсона–Хассельбаха в числителе логарифма всегда стоит соль (акцептор H⁺), а в знаменателе — слабая кислота (донор H⁺).',
  },
  T10: {
    idea: 'Потенциал электрода зависит от активности ионов по уравнению Нернста. Самопроизвольное направление ОВР — от меньшего потенциала (анод) к большему (катод), а ΔG = −nFΔE.',
    labPrompt: 'Измени соотношение [Ox]/[Red] в 10 раз и убедись, что потенциал сдвигается на 0,059/n В при 25 °C.',
    trap: 'Не путай стандартный хлорсеребряный электрод (+0,222 В при a(Cl⁻)=1) с насыщенным KCl (+0,201 В по ПИМУ / +0,197 В по ИЮПАК).',
  },
  T11_ADS: {
    idea: 'Мономолекулярная адсорбция описывается изотермой Ленгмюра: при малых концентрациях Γ линейна по C, а при высоких выходит на плато насыщения Γ_∞.',
    labPrompt: 'Поменяй концентрацию ПАВ и константу K — посмотри, как изотерма Ленгмюра выходит на плато насыщения Γ_∞.',
    trap: 'Следи за размерностью Γ_∞ (моль/м² vs мкмоль/м²) при расчёте площади молекулы S₀ и толщины монослоя δ.',
  },
  T12_COL: {
    idea: 'Устойчивость золя определяется зарядом гранулы и ζ-потенциалом. По правилу Шульце–Гарди порог коагуляции падает как z⁻⁶, а коагулирующая способность растёт как z⁶ (1 : 64 : 729).',
    labPrompt: 'Переключи избыток KI ↔ AgNO₃ в конструкторе мицеллы AgI и проследи смену знака гранулы и выбор иона-коагулянта.',
    trap: 'Коагуляцию вызывает только ион с зарядом, ПРОТИВОПОЛОЖНЫМ заряду коллоидной гранулы (противоион).',
  },
  EXT_CPLX: {
    idea: 'Прочность комплексного иона характеризует константа нестойкости: чем она меньше, тем ниже равновесная концентрация свободного металла и выше устойчивость комплекса.',
    labPrompt: 'Добавь избыток лиганда в лаборатории комплексов и посмотри, на сколько порядков падает концентрация свободных ионов металла.',
    trap: 'В присутствии избытка лиганда нельзя использовать упрощённую формулу без избытка — нужно учитывать общий лиганд.',
  },
};

interface SessionStep {
  id: string;
  kind: 'warmup' | 'lab' | 'concept' | 'problem' | 'wrap';
  shortLabel: string;
  problem?: { id: string; title: string; condition: string };
}

const GRADES: { g: Grade; label: string; sub: string; color: string }[] = [
  { g: 1, label: 'Снова', sub: 'повторить завтра', color: 'var(--bad)' },
  { g: 2, label: 'Трудно', sub: 'короче интервал', color: 'var(--co)' },
  { g: 3, label: 'Хорошо', sub: 'стандарт FSRS-6', color: 'var(--ct)' },
  { g: 4, label: 'Легко', sub: 'длинный интервал', color: 'var(--ac)' },
];

export function StudySessionView({
  topicId,
  day,
  onExit,
  onNextDay,
  onSelectDay,
  onOpenBlindAudit,
}: {
  topicId: string;
  day?: number;
  onExit: () => void;
  onNextDay: () => void;
  onSelectDay?: (targetDay: number) => void;
  onOpenBlindAudit?: () => void;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const activeDay = day ?? progress.day;
  const fatigueActive = useMemo(() => isFatigueGuardActive(progress), [progress]);

  const topicNodes = useMemo(() => {
    const curr = buildCurriculum(settings.scope);
    return nodesForScope(curr, settings.scope).filter((n) => n.kind === 'topic');
  }, [settings.scope]);

  const node = useMemo(
    () => topicNodes.find((n) => n.id === topicId) ?? topicNodes[0],
    [topicNodes, topicId],
  );

  // Выбор узла для Шага 0 (Разминка FSRS-6 или тихий FIRE_EASY_WIN при FatigueGuard)
  const warmupTarget = useMemo(() => {
    if (!node || activeDay < 5) return null;

    const findWithFormula = (id: string | undefined) => {
      if (!id || id === node.id) return null;
      const candidate = topicNodes.find((t) => t.id === id);
      const formulas = TOPIC_INTERACTIVE_FORMULAS[id];
      if (candidate && formulas && formulas.length > 0) {
        return { node: candidate, formula: formulas[0], reason: 'fsrs' as const };
      }
      return null;
    };

    // Если активен скрытый FatigueGuard → даём знакомую стабильную опору (FIRE_EASY_WIN)
    if (fatigueActive) {
      const stableReviewed = topicNodes
        .filter((t) => t.id !== node.id && Boolean(progress.fsrs[t.id]) && (TOPIC_INTERACTIVE_FORMULAS[t.id]?.length ?? 0) > 0)
        .sort((a, b) => (progress.fsrs[b.id]?.S ?? 0) - (progress.fsrs[a.id]?.S ?? 0));
      if (stableReviewed[0]) {
        return {
          node: stableReviewed[0],
          formula: TOPIC_INTERACTIVE_FORMULAS[stableReviewed[0].id][0],
          reason: 'easy_win' as const,
        };
      }
    }

    // 1) Узел, требующий повторения по FSRS-6 сегодня
    const plan = todayQueue(settings.scope, activeDay, settings.budgetXP, progress);
    for (const item of plan.items) {
      if (item.kind === 'warmup' && item.nodeId) {
        const hit = findWithFormula(item.nodeId);
        if (hit) return hit;
      }
    }

    // 2) Предыдущая тема курса как естественная опора
    const idx = topicNodes.findIndex((t) => t.id === node.id);
    for (let i = idx - 1; i >= 0; i--) {
      const hit = findWithFormula(topicNodes[i].id);
      if (hit) return { ...hit, reason: 'prior' as const };
    }
    return null;
  }, [activeDay, fatigueActive, node, progress, settings.budgetXP, settings.scope, topicNodes]);

  const questions = useMemo(
    () => (node ? EXAM_QUESTIONS_45.filter((q) => q.topicId === node.id) : []),
    [node],
  );

  const skeletons = useMemo(() => {
    const qIds = new Set(questions.map((q) => q.id));
    const rich = EXTRA_THEORY_SKELETONS.filter((s) => qIds.has(s.questionId));
    if (rich.length > 0) return rich;
    if (questions[0]) return [getTicketSkeleton(questions[0].id)];
    return [];
  }, [questions]);

  const sessionProblems = useMemo(() => {
    if (!node) return [];
    const doneAtStart = progressStore.get().done;
    const list: { id: string; title: string; condition: string }[] = [];
    for (const wd of WEEK1_PROBLEMS) {
      if (wd.topicId !== node.id) continue;
      for (const p of wd.problems) {
        list.push({ id: `W1-D${wd.day}-${p.id}`, title: `Практика · День ${wd.day} (${p.id})`, condition: p.condition });
      }
    }
    for (const pt of PHOTO_TASKS_33) {
      if (pt.topicId !== node.id) continue;
      if (settings.scope === 'core32' && pt.scope === 'extended45') continue;
      list.push({ id: `PT-${pt.id}`, title: `Экзаменационная задача №${pt.id}`, condition: pt.prompt });
    }
    const unsolved = list.filter((p) => !doneAtStart.includes(p.id));
    const solved = list.filter((p) => doneAtStart.includes(p.id));
    // Тихое сжатие при FatigueGuard: 1 задача вместо 3, чтобы сохранить ясную голову
    const limit = fatigueActive ? 1 : 3;
    return [...unsolved, ...solved].slice(0, limit);
  }, [node, settings.scope, fatigueActive]);

  // Полный цикл СНИЗУ ВВЕРХ: Разминка → POE + Лаборатория → Формулы + Cloze + Таблицы + Мосты → Задачи → Итог
  const steps: SessionStep[] = useMemo(() => {
    if (!node) return [];
    const arr: SessionStep[] = [];
    if (warmupTarget) {
      arr.push({
        id: 'warmup',
        kind: 'warmup',
        shortLabel: warmupTarget.reason === 'easy_win' ? 'Лёгкая опора' : 'Разминка FSRS',
      });
    }
    arr.push(
      { id: 'lab', kind: 'lab', shortLabel: 'POE и лаборатория' },
      { id: 'concept', kind: 'concept', shortLabel: 'Формулы и суть' },
    );
    sessionProblems.forEach((p, idx) => {
      arr.push({
        id: `prob-${p.id}`,
        kind: 'problem',
        shortLabel: `Задача ${idx + 1}`,
        problem: p,
      });
    });
    arr.push({ id: 'wrap', kind: 'wrap', shortLabel: 'Итог дня' });
    return arr;
  }, [node, sessionProblems, warmupTarget]);

  const savedSession = tunnelHistoryStore.get().sessions[activeDay];
  const reviewKey = `${activeDay}:${node?.id ?? topicId}`;
  const existingReview = progress.reviewedByDay[reviewKey];
  const alreadyCompleted = Boolean(savedSession?.completed || existingReview);

  const [completed, setCompleted] = useState(alreadyCompleted);
  const [stepIdx, setStepIdx] = useState(() => {
    const raw = savedSession?.stepIdx ?? 0;
    return Math.max(0, Math.min(Math.max(0, steps.length - 1), raw));
  });
  const [maxReachedIdx, setMaxReachedIdx] = useState(() =>
    Math.max(savedSession?.maxReachedIdx ?? 0, alreadyCompleted ? Math.max(0, steps.length - 1) : 0),
  );
  const [warmupStatus, setWarmupStatus] = useState<'idle' | 'known' | 'refresh'>('idle');
  const [poeChoice, setPoeChoice] = useState<number | null>(null);
  const [conceptMode, setConceptMode] = useState<'explore' | 'cloze'>('explore');
  const [solvedInSession, setSolvedInSession] = useState<Record<string, boolean>>({});
  const [attemptedInSession, setAttemptedInSession] = useState<Record<string, boolean>>({});
  const [reviewOutcome, setReviewOutcome] = useState<string | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);

  // Сохраняем прогресс шагов дня в localStorage
  useEffect(() => {
    if (!node) return;
    tunnelHistoryActions.patchSessionDay(activeDay, {
      stepIdx,
      maxReachedIdx,
      completed,
      topicId: node.id,
    });
  }, [activeDay, node, stepIdx, maxReachedIdx, completed]);

  if (!node || steps.length === 0) return null;

  const clampedIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[clampedIdx];
  const poe = POE_PREDICTIONS[node.id] ?? null;
  const guide = TOPIC_GUIDES[node.id] ?? {
    idea: `Разбери ключевые законы темы «${node.title}», проверь их на интерактивной модели и закрепи задачами без спойлеров.`,
    labPrompt: 'Измени параметры в интерактивной модели ниже и проследи, как меняются итоговые величины.',
    trap: skeletons[0]?.traps[0] ?? 'Проверяй размерности и температуру в Кельвинах перед подстановкой.',
  };
  const interactiveFormulas = TOPIC_INTERACTIVE_FORMULAS[node.id] ?? [];
  const fallbackFormulas = skeletons[0]?.formulasLatex ?? [];

  const topicTables = useMemo(
    () => COMPARISON_TABLES.filter((t) => t.topicIds.includes(node.id)),
    [node.id],
  );

  const topicBridges = useMemo(
    () =>
      SYNTHESIS_BRIDGES.filter((b) => {
        if (!b.requiredTopics.includes(node.id)) return false;
        const otherReviewed = b.requiredTopics.some(
          (tid) => tid !== node.id && Boolean(progress.fsrs[tid]),
        );
        return otherReviewed || activeDay >= 12;
      }),
    [activeDay, node.id, progress.fsrs],
  );

  const solvedCount = sessionProblems.filter(
    (p) => solvedInSession[p.id] || progress.done.includes(p.id),
  ).length;
  const allowEasyGood = canRateEasyOrGood(solvedCount, sessionProblems.length);

  const maxQ = settings.scope === 'extended45' ? 45 : 32;
  const closedTotal = progress.closed.filter((id) => id <= maxQ).length;
  const blindAuditDue = isBlindAuditDue(progress);

  const handleGrade = (g: Grade) => {
    if (existingReview) return;
    if (g >= 3 && !allowEasyGood) return;
    const out = reviewNode(settings.scope, node.id, g, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: g >= 3 ? 20 : 10,
      reviewKey: `${activeDay}:${node.id}`,
      reviewRecord: { ...out.reviewRecord, day: activeDay },
    });
    setCompleted(true);
    const parts = [`Записано: повтор через +${Math.max(1, Math.round(out.predictedIntervalDays))} дн.`];
    if (out.creditedPrereqs.length > 0) parts.push(`зачёт базовым темам: ${out.creditedPrereqs.join(', ')}`);
    if (out.penalty.softRepair.length > 0) parts.push(`освежить базу: ${out.penalty.softRepair.join(', ')}`);
    setReviewOutcome(parts.join(' · '));
  };

  const goStep = (next: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, next));
    setStepIdx(clamped);
    setMaxReachedIdx((m) => Math.max(m, clamped));
    if (clamped === steps.length - 1) {
      setCompleted(true);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectDay = (targetDay: number) => {
    if (onSelectDay) onSelectDay(targetDay);
    else progressActions.setDay(targetDay);
  };

  const handleResetDay = () => {
    tunnelHistoryActions.resetSessionDay(
      activeDay,
      sessionProblems.map((p) => p.id),
    );
    setCompleted(false);
    setStepIdx(0);
    setMaxReachedIdx(0);
    setWarmupStatus('idle');
    setPoeChoice(null);
    setConceptMode('explore');
    setSolvedInSession({});
    setAttemptedInSession({});
    setReviewOutcome(null);
    setResetNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleTopBack = () => {
    if (clampedIdx > 0) {
      goStep(clampedIdx - 1);
      return;
    }
    if (completed && activeDay > 1 && settings.tunnelMode) {
      handleSelectDay(activeDay - 1);
      return;
    }
    onExit();
  };

  return (
    <div className="lesson-shell">
      <header className="lesson-topbar no-print">
        <div className="lesson-topbar-inner">
          <button
            type="button"
            className="btn btn-sm btn-ghost shrink-0"
            onClick={handleTopBack}
          >
            {clampedIdx > 0
              ? '← Назад'
              : completed && activeDay > 1 && settings.tunnelMode
                ? `← День ${activeDay - 1}`
                : '← Выйти'}
          </button>

          <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <DayPickerButton
              currentDay={activeDay}
              label={`День ${activeDay} / 46 · ${current.shortLabel}`}
              onSelectDay={handleSelectDay}
            />
            <div className="lesson-segments w-full" role="tablist" aria-label={`Шаги Дня ${activeDay}`}>
              {steps.map((st, idx) => {
                const state = idx < clampedIdx ? 'done' : idx === clampedIdx ? 'current' : 'todo';
                const canClick = completed || idx <= maxReachedIdx || idx <= clampedIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    className="lesson-seg"
                    data-state={state}
                    disabled={!canClick}
                    aria-label={`Шаг ${idx + 1}: ${st.shortLabel}`}
                    title={`${idx + 1}. ${st.shortLabel}`}
                    onClick={() => canClick && goStep(idx)}
                  />
                );
              })}
            </div>
          </div>

          <button type="button" className="btn btn-sm shrink-0" onClick={() => setToolsOpen(true)}>
            Инструменты
          </button>
        </div>
      </header>

      <main className="lesson-stage space-y-6">
        {completed && (
          <div className="card-subtle flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="lab-muted">
              <strong style={{ color: 'var(--ct)' }}>День {activeDay} пройден</strong> · листаешь сохранённые шаги и решения по полоске сверху
            </span>
            <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={handleResetDay}>
              Пройти заново
            </button>
          </div>
        )}

        {/* ── ШАГ 0: Разминка FSRS-6 / Скрытый FIRE_EASY_WIN (Cloze по памяти) ── */}
        {current.kind === 'warmup' && warmupTarget && (
          <section className="card-hero space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                Шаг 1 из {steps.length} ·{' '}
                {warmupTarget.reason === 'easy_win'
                  ? 'Сжатый режим дня · начнём со знакомой опоры'
                  : 'Короткая разминка памяти (FSRS-6)'}
              </div>
              <h1 className="lab-h1">Вспомни перед новой темой: {warmupTarget.node.title}</h1>
              <p className="m-0 text-sm sm:text-base lab-muted">
                {warmupTarget.reason === 'easy_win'
                  ? 'Сегодня темп плотный — сжал план до одной главной задачи. Сначала спокойно восстанови в голове знакомую формулу.'
                  : 'Оживи ключевую формулу прошлой темы: сначала назови спрятанные величины в уме, потом нажимай на них для проверки.'}
              </p>
            </div>

            <div className="card-subtle p-4 sm:p-5 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
                {warmupTarget.formula.title}
              </div>
              <InteractiveFormula
                key={`warmup-${warmupTarget.node.id}-${resetNonce}`}
                parts={warmupTarget.formula.parts}
                clozeMode
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={warmupStatus === 'known' ? 'btn btn-mint btn-sm' : 'btn btn-sm'}
                  onClick={() => setWarmupStatus('known')}
                >
                  ✓ Вспомнил(а) уверенно
                </button>
                <button
                  type="button"
                  className={warmupStatus === 'refresh' ? 'btn btn-primary btn-sm' : 'btn btn-sm btn-ghost'}
                  onClick={() => setWarmupStatus('refresh')}
                >
                  Надо освежить
                </button>
              </div>

              <button type="button" className="btn btn-primary btn-lg" onClick={() => goStep(clampedIdx + 1)}>
                К опыту Дня {activeDay} →
              </button>
            </div>

            {warmupStatus === 'refresh' && (
              <div className="card-tint-co text-xs sm:text-sm">
                Нормально — FSRS-6 вернёт тему «{warmupTarget.node.title}» на коротком интервале. Раскрой все элементы формулы выше и переходи к сегодняшнему опыту.
              </div>
            )}
          </section>
        )}

        {/* ── ШАГ 1 (СНИЗУ ВВЕРХ): POE-прогноз + Живой опыт в интерактивной лаборатории ── */}
        {current.kind === 'lab' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                {node.id === 'T7A' ? 'Тема 7А' : node.id === 'T7B' ? 'Тема 7Б' : node.block} · Шаг {clampedIdx + 1} из {steps.length} · Прогноз → Опыт
              </div>
              <h1 className="lab-h1">{node.title}</h1>
            </div>

            {/* POE-прогноз (Predict → Observe → Explain) до эксперимента */}
            {poe && (
              <section className="card space-y-3" data-poe-topic={node.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--co)' }}>
                    Прогноз до опыта (POE)
                  </span>
                  <span className="text-xs lab-muted">
                    {poeChoice === null ? 'Сначала предскажи результат, потом проверь руками' : 'Прогноз зафиксирован'}
                  </span>
                </div>
                <p className="m-0 text-sm sm:text-base font-medium leading-snug">{poe.question}</p>

                <div className="grid grid-cols-1 gap-2">
                  {poe.options.map((opt, idx) => {
                    const isPicked = poeChoice === idx;
                    const isRight = idx === poe.correctIndex;
                    let border = 'var(--bd-strong)';
                    let bg = 'var(--solid-2)';
                    if (poeChoice !== null) {
                      if (isRight) {
                        border = 'var(--ct)';
                        bg = 'var(--ct-soft)';
                      } else if (isPicked) {
                        border = 'var(--bad)';
                        bg = 'var(--bad-soft)';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={poeChoice !== null && !isPicked && !isRight}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer"
                        style={{ borderColor: border, background: bg }}
                        onClick={() => {
                          setPoeChoice((prev) => applyLockedChoice(prev, idx));
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {poeChoice !== null && (
                  <div className={poeChoice === poe.correctIndex ? 'card-tint-ct space-y-2 text-sm' : 'card-tint-co space-y-2 text-sm'}>
                    <div className="font-semibold">
                      {poeChoice === poe.correctIndex
                        ? 'Точный прогноз! Теперь проверь это руками в лаборатории ниже.'
                        : 'Полезное расхождение — именно оно лучше всего запоминается!'}
                    </div>
                    <p className="m-0">{poe.explanation}</p>
                    {poe.formulaTex && (
                      <div className="katex-display-wrap">
                        <ChemFormula tex={poe.formulaTex} display />
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            <div className="card-tint-ac space-y-1">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Задание в лаборатории (до формул!)
              </div>
              <p className="m-0 text-sm sm:text-base">{poe && poeChoice !== null ? poe.labCheckPrompt : guide.labPrompt}</p>
            </div>

            {renderLabForTopic(node.id)}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                {clampedIdx > 0 && (
                  <button type="button" className="btn btn-ghost" onClick={() => goStep(clampedIdx - 1)}>
                    ← К разминке
                  </button>
                )}
                <span className="text-xs lab-muted">
                  Когда увидишь закономерность руками — соберём из неё интерактивные формулы
                </span>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => goStep(clampedIdx + 1)}>
                Понятно, к формулам →
              </button>
            </div>
          </div>
        )}

        {/* ── ШАГ 2: Большие кликабельные формулы + Дырявый конспект (Cloze) + Таблицы + Мосты ── */}
        {current.kind === 'concept' && (
          <section className="card-hero space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2 flex-1 min-w-[240px]">
                <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                  Шаг {clampedIdx + 1} из {steps.length} · Разбор формул и активное воспроизведение
                </div>
                <h1 className="lab-h1">Формулы темы «{node.title}»</h1>
                <p className="m-0 text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                  {skeletons[0]?.essence ?? guide.idea}
                </p>
              </div>

              {interactiveFormulas.length > 0 && (
                <div className="seg-group shrink-0" role="group" aria-label="Режим изучения формул">
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={conceptMode === 'explore'}
                    onClick={() => setConceptMode('explore')}
                  >
                    Разбор букв
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={conceptMode === 'cloze'}
                    onClick={() => setConceptMode('cloze')}
                  >
                    Дырявый конспект
                  </button>
                </div>
              )}
            </div>

            {interactiveFormulas.length > 0 ? (
              <div className="space-y-4">
                {interactiveFormulas.map((block, idx) => (
                  <div key={`${idx}-${conceptMode}`} className="card-subtle space-y-2.5 p-4 sm:p-5">
                    <div className="text-xs font-semibold uppercase tracking-wide lab-muted">
                      {block.title}
                    </div>
                    <InteractiveFormula parts={block.parts} clozeMode={conceptMode === 'cloze'} />
                  </div>
                ))}
              </div>
            ) : (
              fallbackFormulas.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold lab-muted">Ключевые формулы</div>
                  <div className="flex flex-wrap gap-3">
                    {fallbackFormulas.map((tex, i) => (
                      <div key={i} className="card-subtle px-5 py-4 katex-display-wrap">
                        <ChemFormula tex={tex} display />
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}

            {/* Сводные таблицы сравнения для этой темы */}
            {topicTables.length > 0 && (
              <div className="space-y-3">
                {topicTables.map((table) => (
                  <ComparisonTableCard key={table.id} table={table} compact />
                ))}
              </div>
            )}

            {/* Межтемные мосты-суперузлы */}
            {topicBridges.length > 0 && (
              <div className="space-y-3">
                {topicBridges.map((bridge) => (
                  <div key={bridge.id} className="card-tint-ct space-y-3">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ct)' }}>
                        Межтемный мост · связка {bridge.requiredTopics.join(' ∩ ')}
                      </div>
                      <h3 className="lab-h3">{bridge.title}</h3>
                      <p className="m-0 text-sm">{bridge.summary}</p>
                    </div>
                    <div className="katex-display-wrap py-1">
                      <ChemFormula tex={bridge.formulaTex} display />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      {bridge.links.map((lk, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-[var(--solid)] border border-[var(--bd)] space-y-0.5">
                          <div className="font-semibold" style={{ color: 'var(--ac)' }}>{lk.label}</div>
                          <div className="lab-muted">{lk.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {skeletons[0]?.clinicalAnchors && skeletons[0].clinicalAnchors.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold lab-muted">Зачем это врачу (клиническая связка)</div>
                <ul className="m-0 pl-5 space-y-1 text-sm sm:text-base">
                  {skeletons[0].clinicalAnchors.slice(0, 3).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card-tint-co text-sm sm:text-base space-y-1">
              <div className="font-semibold" style={{ color: 'var(--co)' }}>
                Главная ловушка на экзамене
              </div>
              <p className="m-0">{skeletons[0]?.traps[0] ?? guide.trap}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => goStep(clampedIdx - 1)}>
                ← Вернуться в лабораторию
              </button>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => goStep(clampedIdx + 1)}>
                {sessionProblems.length > 0 ? 'Проверить на задачах →' : 'Перейти к итогам →'}
              </button>
            </div>
          </section>
        )}

        {/* ── ШАГИ 3..N: Задачи по одной (One-at-a-Time + правило трения + Дотошный аудитор) ── */}
        {current.kind === 'problem' && current.problem && (() => {
          const spec = getTaskSpec(current.problem.id);
          if (!spec) return null;
          const isSolved = solvedInSession[current.problem.id] || progress.done.includes(current.problem.id);
          const isAttempted = attemptedInSession[current.problem.id] || isSolved;
          const nextLabel =
            clampedIdx + 1 < steps.length - 1
              ? isAttempted
                ? 'Следующая задача →'
                : 'Пропустить задачу →'
              : isAttempted
                ? 'К итогам занятия →'
                : 'Пропустить к итогам →';
          return (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 text-xs lab-muted">
                <span>
                  Шаг {clampedIdx + 1} из {steps.length} · Одна задача в фокусе (ответ скрыт до попытки)
                </span>
                {isSolved && (
                  <span className="font-semibold" style={{ color: 'var(--ct)' }}>
                    Зачтено ✓
                  </span>
                )}
              </div>

              <ProblemCard
                key={`${current.problem.id}-${resetNonce}`}
                spec={spec}
                title={current.problem.title}
                condition={current.problem.condition}
                onSolved={(ok) => {
                  setAttemptedInSession((prev) => ({ ...prev, [current.problem!.id]: true }));
                  if (ok) {
                    setSolvedInSession((prev) => ({ ...prev, [current.problem!.id]: true }));
                  }
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button type="button" className="btn btn-ghost" onClick={() => goStep(clampedIdx - 1)}>
                  ← Назад
                </button>
                <button
                  type="button"
                  className={isSolved ? 'btn btn-mint btn-lg' : isAttempted ? 'btn btn-lg' : 'btn btn-ghost'}
                  onClick={() => goStep(clampedIdx + 1)}
                >
                  {nextLabel}
                </button>
              </div>
            </div>
          );
        })()}

        {/* ── ФИНАЛ: Вопросы билетов (45/32) + оценка памяти FSRS-6 + 120-XP слепой аудит ── */}
        {current.kind === 'wrap' && (
          <section className="card-hero space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                  Завершение Дня {activeDay} · {node.block}
                </div>
                <h1 className="lab-h1">Зафиксируй результат в памяти</h1>
                <p className="m-0 text-sm sm:text-base lab-muted">
                  Отметь экзаменационные вопросы, которые уже можешь пересказать своими словами, и выбери, насколько легко далась тема.
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-xl border border-[var(--bd)] bg-[var(--fld)] text-xs num font-semibold shrink-0">
                Программа: {closedTotal} / {maxQ}
              </div>
            </div>

            {questions.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold lab-muted">Билетные вопросы этой темы</div>
                <div className="space-y-2">
                  {questions.map((q) => {
                    const done = progress.closed.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => progressActions.toggleClosed(q.id)}
                        className="w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer"
                        style={{
                          background: done ? 'var(--ct-soft)' : 'var(--fld)',
                          borderColor: done ? 'var(--ct)' : 'transparent',
                        }}
                      >
                        <span className="num font-bold text-sm shrink-0 whitespace-nowrap" style={{ color: done ? 'var(--ct)' : 'var(--mu)' }}>
                          {done ? '✓' : '○'} №{q.id}
                        </span>
                        <span className="text-sm">{q.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-2 border-t border-[var(--bd)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold">Как уверенно держишь тему в голове?</div>
                {!existingReview && allowEasyGood && (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => {
                      const res = markNodeKnown(node.id, progress);
                      progressActions.commitReview({
                        fsrs: res.nextFsrs,
                        fire: progress.fire,
                        bkt: res.nextBkt,
                        xpGain: 10,
                        reviewKey,
                        reviewRecord: {
                          day: activeDay,
                          nodeId: node.id,
                          grade: 4,
                          intervalDays: 8,
                          ts: Date.now(),
                        },
                      });
                      setCompleted(true);
                      setReviewOutcome('Записано: повтор через +8 дн.');
                    }}
                  >
                    Уже хорошо знаю
                  </button>
                )}
              </div>

              {!allowEasyGood && !existingReview && (
                <div className="card-tint-co text-xs">
                  Задачи занятия пропущены пустыми — оценки «Хорошо» и «Легко» заблокированы. Реши хотя бы одну задачу или выбери «Снова / Трудно».
                </div>
              )}

              {existingReview ? (
                <div className="card-tint-ct text-sm font-semibold" role="status" data-review-locked="true">
                  {reviewOutcome ?? `Записано: повтор через +${existingReview.intervalDays} дн.`}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GRADES.map((item) => {
                    const blocked = item.g >= 3 && !allowEasyGood;
                    return (
                      <button
                        key={item.g}
                        type="button"
                        disabled={blocked}
                        className="btn flex-col py-3 h-auto"
                        style={{ borderColor: item.color }}
                        onClick={() => handleGrade(item.g)}
                      >
                        <span className="font-bold">{item.label}</span>
                        <span className="text-[11px] lab-muted font-normal">{item.sub}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {blindAuditDue && (
              <div className="card-tint-ac flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="space-y-0.5">
                  <div className="font-semibold" style={{ color: 'var(--ac)' }}>
                    Пора сделать слепой аудит (накоплено ≥ 120 XP)
                  </div>
                  <div className="text-xs lab-muted">
                    3 задачи из пройденных тем без ярлыка, подсказок и справочника — проверяем перенос в долгую память.
                  </div>
                </div>
                {onOpenBlindAudit && (
                  <button type="button" className="btn btn-sm btn-primary shrink-0" onClick={onOpenBlindAudit}>
                    Пройти слепой аудит →
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => goStep(clampedIdx - 1)}>
                ← Назад
              </button>
              <div className="flex flex-wrap items-center gap-2">
                {!settings.tunnelMode && (
                  <button type="button" className="btn" onClick={onExit}>
                    На главную
                  </button>
                )}
                {activeDay < 46 && (
                  <button type="button" className="btn btn-primary btn-lg" onClick={onNextDay}>
                    Перейти к Дню {activeDay + 1} →
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <ToolsDrawer open={toolsOpen} onClose={() => setToolsOpen(false)} />
    </div>
  );
}
