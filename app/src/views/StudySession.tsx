/** Пошаговая учебная сессия (Guided Mastery Flow):
 *  Вместо «стенда со всем сразу» — один сфокусированный шаг на экране (Cowan ≤ 4, L_extraneous → 0):
 *  1) Идея и 4 опоры → 2) Живой эксперимент в лаборатории с микро-заданием →
 *  3..N) Задачи одна за другой без спойлеров → Финал) Чек-лист билетных вопросов + FSRS-6 / FIRe. */
import { useMemo, useState } from 'react';
import { buildCurriculum, nodesForScope } from '../core/curriculum';
import type { Grade } from '../core/fsrs6';
import { EXAM_QUESTIONS_45, FORMULA_TEX, WEEK1_PROBLEMS } from '../data/pimuExamBank';
import { EXTRA_THEORY_SKELETONS, PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { renderLabForTopic } from '../labs';
import { getTaskSpec } from '../state/problemSpecs';
import { progressActions, progressStore } from '../state/progress';
import { canRateEasyOrGood, markNodeKnown, reviewNode } from '../state/session';
import { settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula } from '../ui/ChemFormula';
import { ProblemCard } from '../ui/ProblemCard';
import { ToolsDrawer } from '../ui/ToolsDrawer';

interface TopicGuide {
  idea: string;
  formulas: string[];
  labPrompt: string;
  trap: string;
}

const TOPIC_GUIDES: Record<string, TopicGuide> = {
  T1: {
    idea: 'Все способы выражения концентрации описывают один и тот же раствор — переход между массовой долей, молярностью, нормальностью и титром идёт через массу раствора m = ρ·V и фактор эквивалентности.',
    formulas: [
      'C_M = \\frac{10\\,\\omega\\,\\rho}{M}',
      'C_{\\text{н}} = \\frac{C_M}{f_{\\text{экв}}}, \\quad T = \\frac{C_{\\text{н}}\\,M_{\\text{экв}}}{1000}',
    ],
    labPrompt: 'Выстави 50% H₂SO₄ (ρ = 1,40 г/мл) и посмотри, сколько миллилитров концентрированной кислоты нужно для 200 мл 0,1 н. раствора.',
    trap: 'Не путай массу безводной соли с массой кристаллогидрата (CaCl₂ vs CaCl₂·6H₂O) и не забывай переводить мл в литры.',
  },
  T2: {
    idea: 'В точке эквивалентности числа эквивалентов титранта и определяемого вещества строго равны. Индикатор выбирают так, чтобы его интервал перехода попал внутрь скачка pH.',
    formulas: ['C_{\\text{н}1} V_1 = C_{\\text{н}2} V_2', 'm = C_{\\text{н}} \\cdot M_{\\text{экв}} \\cdot V_{\\text{л}}'],
    labPrompt: 'Переключи аналит с HCl на слабую CH₃COOH — посмотри, как сужается скачок титрования и почему метилоранж перестаёт подходить.',
    trap: 'Для слабой кислоты и сильной щёлочи точка эквивалентности лежит в щелочной области (pH > 7) — нужен фенолфталеин, а не метилоранж.',
  },
  T3: {
    idea: 'Уравнивание ОВР методом полуреакций держится на трёх строгих правилах: баланс атомов (кислород — водой и H⁺/OH⁻ по среде), баланс заряда электронами и НОК отданных/принятых электронов.',
    formulas: ['\\mathrm{MnO_4^-} + 8\\mathrm{H^+} + 5e^- \\rightarrow \\mathrm{Mn^{2+}} + 4\\mathrm{H_2O}'],
    labPrompt: 'Собери 1 уравнение по шагам в конструкторе ниже и проверь, как меняется продукт восстановления MnO₄⁻ в кислой, нейтральной и щелочной среде.',
    trap: 'Не перепутай среду: в нейтральной и щелочной среде нельзя писать H⁺, а в кислой — OH⁻.',
  },
  T4: {
    idea: 'Закон Гесса позволяет вычислить ΔH реакции через табличные энтальпии образования (продукты минус реагенты), а знак энергии Гиббса ΔG = ΔH − TΔS определяет самопроизвольность процесса.',
    formulas: [FORMULA_TEX.hess, FORMULA_TEX.gibbs, FORMULA_TEX.gibbsEq],
    labPrompt: 'Подвигай температуру T в лаборатории и найди точку смены знака ΔG (температуру равновесия T_равн = ΔH/ΔS).',
    trap: 'ΔH дана в кДж/моль, а ΔS — в Дж/(моль·К)! Обязательно дели ΔS на 1000 перед подстановкой в ΔG = ΔH − TΔS.',
  },
  T5: {
    idea: 'Скорость реакции растёт с температурой (правило Вант-Гоффа и уравнение Аррениуса) и зависит от порядка реакции: для 1-го порядка период полупревращения τ₀,₅ = ln 2 / k не зависит от начальной концентрации.',
    formulas: [FORMULA_TEX.vantHoff, FORMULA_TEX.arrhenius, FORMULA_TEX.firstOrder],
    labPrompt: 'Увеличь температуру на 30 °C и посмотри на кривую Максвелла–Больцмана: как резко растёт доля активных молекул за барьером Ea.',
    trap: 'Энергию активации Ea подставляй в Дж/моль (×1000), если R = 8,314 Дж/(моль·К), а температуру — строго в Кельвинах.',
  },
  T6: {
    idea: 'Равновесие динамично: константа K зависит только от температуры. Сравнение коэффициента реакции Q с K и знак ΔG = ΔG° + RT ln Q сразу показывают, куда пойдёт реакция.',
    formulas: [FORMULA_TEX.equilibrium, FORMULA_TEX.isotherm],
    labPrompt: 'Измени концентрацию продукта или температуру и проследи смещение равновесия по принципу Ле Шателье.',
    trap: 'Твёрдые вещества и чистые жидкости в выражение для K_c и Q не включаются.',
  },
  T7A: {
    idea: 'Растворимость газов в жидкостях (в том числе O₂ и CO₂ в плазме крови) пропорциональна их парциальному давлению (закон Генри–Дальтона) и падает при нагревании и добавлении солей (эффект Сеченова).',
    formulas: [FORMULA_TEX.henry, FORMULA_TEX.henryDalton],
    labPrompt: 'Посмотри, как меняется растворённый кислород в крови при росте давления (гипербарическая оксигенация) и при лихорадке.',
    trap: 'Не забывай переводить давление в нужные единицы и учитывать, что газы в воде растворяются хуже при повышении температуры.',
  },
  T7B: {
    idea: 'Коллигативные свойства (криоскопия, эбулиоскопия, осмос) зависят только от числа частиц в растворе: π = iCRT. Норма плазмы крови по ПИМУ — 285–295 мОсмоль/л (740–780 кПа).',
    formulas: [FORMULA_TEX.vantHoffFactor, FORMULA_TEX.osmotic, FORMULA_TEX.cryoscopy],
    labPrompt: 'Сравни 0,9% NaCl (норма) с 0,4% NaCl и 10% NaCl — посмотри, как меняется форма эритроцита между гемолизом и плазмолизом.',
    trap: 'Для электролитов нельзя забывать изотонический коэффициент i = 1 + α(n − 1). Без него осмолярность NaCl занижена почти вдвое.',
  },
  T8: {
    idea: 'Сильные электролиты учитывают через ионную силу I и активность (Дебай–Хюккель), а слабые — через закон разбавления Оствальда K = α²C / (1 − α). Осадок выпадает только при П_и > K_s.',
    formulas: [FORMULA_TEX.ionicStrength, FORMULA_TEX.ostwald, FORMULA_TEX.ksp],
    labPrompt: 'Уменьши концентрацию слабой кислоты в 10 раз и посмотри, как степень диссоциации α растёт (закон Оствальда), хотя [H⁺] падает.',
    trap: 'В произведении растворимости K_s для солей вида A_mB_n (например, Ca₃(PO₄)₂) степени концентраций ионов обязательно соответствуют стехиометрии.',
  },
  T9: {
    idea: 'Буферный раствор удерживает pH за счёт сопряжённой пары кислота/основание (уравнение Гендерсона–Хассельбаха). Максимальная буферная ёмкость β достигается при pH = pK_a.',
    formulas: [FORMULA_TEX.henderson, FORMULA_TEX.waterAuto],
    labPrompt: 'Посмотри на колокол буферной ёмкости β(pH) для бикарбонатного буфера крови (pH 7,4) и проверь, почему буферная ёмкость по кислоте выше, чем по щёлочи.',
    trap: 'В уравнении Гендерсона–Хассельбаха в числителе логарифма всегда стоит соль (акцептор H⁺), а в знаменателе — слабая кислота (донор H⁺).',
  },
  T10: {
    idea: 'Потенциал электрода зависит от активности ионов по уравнению Нернста. Самопроизвольное направление ОВР — от меньшего потенциала (анод) к большему (катод), а ΔG = −nFΔE.',
    formulas: [FORMULA_TEX.nernst, FORMULA_TEX.gibbsEmf, FORMULA_TEX.lnKEmf],
    labPrompt: 'Измени соотношение [Ox]/[Red] в 10 раз и убедись, что потенциал сдвигается на 0,059/n В при 25 °C.',
    trap: 'Не путай стандартный хлорсеребряный электрод (+0,222 В при a(Cl⁻)=1) с насыщенным KCl (+0,201 В по ПИМУ / +0,197 В по ИЮПАК).',
  },
  T11_ADS: {
    idea: 'Мономолекулярная адсорбция описывается изотермой Ленгмюра: при малых концентрациях Γ линейна по C, а при высоких выходит на плато насыщения Γ_∞.',
    formulas: [FORMULA_TEX.adsorption],
    labPrompt: 'Поменяй концентрацию ПАВ и константу K — посмотри, как изотерма Ленгмюра выходит на плато насыщения Γ_∞.',
    trap: 'Следи за размерностью Γ_∞ (моль/м² vs мкмоль/м²) при расчёте площади молекулы S₀ и толщины монослоя δ.',
  },
  T12_COL: {
    idea: 'Устойчивость золя определяется зарядом гранулы и ζ-потенциалом. По правилу Шульце–Гарди порог коагуляции падает как z⁻⁶, а коагулирующая способность растёт как z⁶ (1 : 64 : 729).',
    formulas: [FORMULA_TEX.schulzeHardy],
    labPrompt: 'Переключи избыток KI ↔ AgNO₃ в конструкторе мицеллы AgI и проследи смену знака гранулы и выбор иона-коагулянта.',
    trap: 'Коагуляцию вызывает только ион с зарядом, ПРОТИВОПОЛОЖНЫМ заряду коллоидной гранулы (противоион).',
  },
  EXT_CPLX: {
    idea: 'Прочность комплексного иона характеризует константа нестойкости: чем она меньше, тем ниже равновесная концентрация свободного металла и выше устойчивость комплекса.',
    formulas: ['K_{\\text{нест}} = \\frac{[\\mathrm{M}][\\mathrm{L}]^n}{[\\mathrm{ML}_n]}'],
    labPrompt: 'Добавь избыток лиганда в лаборатории комплексов и посмотри, на сколько порядков падает концентрация свободных ионов металла.',
    trap: 'В присутствии избытка лиганда нельзя использовать упрощённую формулу без избытка — нужно учитывать общий лиганд.',
  },
};

interface SessionStep {
  id: string;
  kind: 'concept' | 'lab' | 'problem' | 'wrap';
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
  onExit,
  onNextDay,
}: {
  topicId: string;
  onExit: () => void;
  onNextDay: () => void;
}) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);

  const node = useMemo(() => {
    const curr = buildCurriculum(settings.scope);
    const list = nodesForScope(curr, settings.scope).filter((n) => n.kind === 'topic');
    return list.find((n) => n.id === topicId) ?? list[0];
  }, [settings.scope, topicId]);

  const questions = useMemo(
    () => (node ? EXAM_QUESTIONS_45.filter((q) => q.topicId === node.id) : []),
    [node],
  );

  const skeletons = useMemo(() => {
    const qIds = new Set(questions.map((q) => q.id));
    return EXTRA_THEORY_SKELETONS.filter((s) => qIds.has(s.questionId));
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
    // Фиксируем до 3 задач на старт сессии (приоритет нерешённым), чтобы решение не выкидывало задачу прямо во время показа «Верно!»
    const unsolved = list.filter((p) => !doneAtStart.includes(p.id));
    const solved = list.filter((p) => doneAtStart.includes(p.id));
    return [...unsolved, ...solved].slice(0, 3);
  }, [node, settings.scope]);

  const steps: SessionStep[] = useMemo(() => {
    if (!node) return [];
    const arr: SessionStep[] = [
      { id: 'concept', kind: 'concept', shortLabel: 'Идея' },
      { id: 'lab', kind: 'lab', shortLabel: 'Лаборатория' },
    ];
    sessionProblems.forEach((p, idx) => {
      arr.push({
        id: `prob-${p.id}`,
        kind: 'problem',
        shortLabel: `Задача ${idx + 1}`,
        problem: p,
      });
    });
    arr.push({ id: 'wrap', kind: 'wrap', shortLabel: 'Итог' });
    return arr;
  }, [node, sessionProblems]);

  const [stepIdx, setStepIdx] = useState(0);
  const [solvedInSession, setSolvedInSession] = useState<Record<string, boolean>>({});
  const [attemptedInSession, setAttemptedInSession] = useState<Record<string, boolean>>({});
  const [reviewOutcome, setReviewOutcome] = useState<string | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);

  if (!node || steps.length === 0) return null;

  const clampedIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[clampedIdx];
  const guide = TOPIC_GUIDES[node.id] ?? {
    idea: `Разбери ключевые законы темы «${node.title}», проверь их на интерактивной модели и закрепи задачами без спойлеров.`,
    formulas: skeletons[0]?.formulasLatex ?? [],
    labPrompt: 'Измени параметры в интерактивной модели ниже и проследи, как меняются итоговые величины.',
    trap: skeletons[0]?.traps[0] ?? 'Проверяй размерности и температуру в Кельвинах перед подстановкой.',
  };

  const reviewKey = `${progress.day}:${node.id}`;
  const existingReview = progress.reviewedByDay[reviewKey];
  const solvedCount = sessionProblems.filter(
    (p) => solvedInSession[p.id] || progress.done.includes(p.id),
  ).length;
  const allowEasyGood = canRateEasyOrGood(solvedCount, sessionProblems.length);

  const handleGrade = (g: Grade) => {
    if (existingReview) return;
    if (g >= 3 && !allowEasyGood) return;
    const out = reviewNode(settings.scope, node.id, g, progress);
    progressActions.commitReview({
      fsrs: out.nextFsrs,
      fire: out.nextFire,
      bkt: out.nextBkt,
      xpGain: g >= 3 ? 20 : 10,
      reviewKey: out.reviewKey,
      reviewRecord: out.reviewRecord,
    });
    const parts = [`Записано: повтор через +${Math.max(1, Math.round(out.predictedIntervalDays))} дн.`];
    if (out.creditedPrereqs.length > 0) parts.push(`зачёт базовым темам: ${out.creditedPrereqs.join(', ')}`);
    if (out.penalty.softRepair.length > 0) parts.push(`освежить базу: ${out.penalty.softRepair.join(', ')}`);
    setReviewOutcome(parts.join(' · '));
  };

  const goStep = (next: number) => {
    setStepIdx(Math.max(0, Math.min(steps.length - 1, next)));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <div className="lesson-shell">
      {/* Минималистичная верхняя полоса урока: возврат + тонкий трекер + Инструменты */}
      <header className="lesson-topbar no-print">
        <div className="lesson-topbar-inner">
          <button
            type="button"
            className="btn btn-sm btn-ghost shrink-0"
            onClick={() => (clampedIdx > 0 ? goStep(clampedIdx - 1) : onExit())}
          >
            {clampedIdx > 0 ? '← Назад' : '← Выйти'}
          </button>

          <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <div className="text-[11px] font-semibold lab-muted num">
              День {progress.day} / 46 · Шаг {clampedIdx + 1} из {steps.length}
            </div>
            <div className="lesson-segments w-full" role="tablist" aria-label="Шаги занятия">
              {steps.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  className="lesson-seg"
                  data-state={idx < clampedIdx ? 'done' : idx === clampedIdx ? 'current' : 'todo'}
                  aria-label={`Шаг ${idx + 1}: ${st.shortLabel}`}
                  title={`${idx + 1}. ${st.shortLabel}`}
                  onClick={() => goStep(idx)}
                />
              ))}
            </div>
          </div>

          <button type="button" className="btn btn-sm shrink-0" onClick={() => setToolsOpen(true)}>
            Инструменты
          </button>
        </div>
      </header>

      <main className="lesson-stage space-y-6">
        {/* ── ШАГ 1: Суть темы и 4 опоры ── */}
        {current.kind === 'concept' && (
          <section className="card-hero space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold lab-muted">
                {node.id === 'T7A' ? 'Тема 7А' : node.id === 'T7B' ? 'Тема 7Б' : node.block} · Шаг 1 из {steps.length} · Суть и формулы
              </div>
              <h1 className="lab-h1">{node.title}</h1>
              <p className="m-0 text-base leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                {skeletons[0]?.essence ?? guide.idea}
              </p>
            </div>

            {guide.formulas.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold lab-muted">Ключевые формулы</div>
                <div className="flex flex-wrap gap-3">
                  {guide.formulas.map((tex, i) => (
                    <div key={i} className="card-subtle px-4 py-3 katex-display-wrap">
                      <ChemFormula tex={tex} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {skeletons[0]?.clinicalAnchors && skeletons[0].clinicalAnchors.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold lab-muted">Зачем это врачу (клиническая связка)</div>
                <ul className="m-0 pl-5 space-y-1 text-sm">
                  {skeletons[0].clinicalAnchors.slice(0, 3).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card-tint-co text-sm space-y-1">
              <div className="font-semibold" style={{ color: 'var(--co)' }}>
                Главная ловушка на экзамене
              </div>
              <p className="m-0">{skeletons[0]?.traps[0] ?? guide.trap}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs lab-muted">
                Дальше: проверим это руками в интерактивной лаборатории
              </span>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => goStep(clampedIdx + 1)}>
                Понял, к эксперименту →
              </button>
            </div>
          </section>
        )}

        {/* ── ШАГ 2: Интерактивная лаборатория с микро-заданием ── */}
        {current.kind === 'lab' && (
          <div className="space-y-5">
            <div className="card-tint-ac space-y-1">
              <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
                Шаг 2 из {steps.length} · Попробуй на живой модели
              </div>
              <p className="m-0 text-sm">{guide.labPrompt}</p>
            </div>

            {renderLabForTopic(node.id)}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button type="button" className="btn btn-ghost" onClick={() => goStep(clampedIdx - 1)}>
                ← Вернуться к сути
              </button>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => goStep(clampedIdx + 1)}>
                {sessionProblems.length > 0 ? 'Перейти к задачам →' : 'Перейти к закреплению →'}
              </button>
            </div>
          </div>
        )}

        {/* ── ШАГИ 3..N: Задачи по одной (One-at-a-Time) ── */}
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
                key={current.problem.id}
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

        {/* ── ФИНАЛ: Вопросы билетов + оценка памяти FSRS-6 ── */}
        {current.kind === 'wrap' && (
          <section className="card-hero space-y-6">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
                Завершение занятия · {node.block}
              </div>
              <h1 className="lab-h1">Зафиксируй результат в памяти</h1>
              <p className="m-0 text-sm lab-muted">
                Отметь экзаменационные вопросы, которые уже можешь пересказать своими словами, и выбери, насколько легко далась тема.
              </p>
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
                          day: progress.day,
                          nodeId: node.id,
                          grade: 4,
                          intervalDays: 8,
                          ts: Date.now(),
                        },
                      });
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => goStep(clampedIdx - 1)}>
                ← Назад
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className="btn" onClick={onExit}>
                  На главную
                </button>
                {progress.day < 46 && (
                  <button type="button" className="btn btn-primary btn-lg" onClick={onNextDay}>
                    Перейти к Дню {progress.day + 1} →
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
