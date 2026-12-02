/** Логика анти-двойного приветствия (< 4 часов или бесшовный переход между днями):
 *  - При первом визите или после перерыва ≥ 4 ч показываем контекстное приветствие с датой экзамена;
 *  - При возврате < 4 ч или переходе к следующему дню сразу после прошлого — НИКАКОГО повторного
 *    «Добрый день / Добрый вечер», вместо этого короткий мостик в одну связную мысль. */

export const GREETING_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const STORAGE_KEY = 'hbz.lastGreetedAtMs.v1';

/** Чистая функция: нужно ли показывать полное приветствие по времени суток. */
export function shouldShowFullGreeting(
  lastGreetedAtMs: number | null,
  nowMs: number,
  seamlessTransition: boolean,
): boolean {
  if (seamlessTransition) return false;
  if (lastGreetedAtMs === null || !Number.isFinite(lastGreetedAtMs)) return true;
  if (nowMs < lastGreetedAtMs) return true;
  return nowMs - lastGreetedAtMs >= GREETING_COOLDOWN_MS;
}

export function readLastGreetedAtMs(): number | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  } catch {
    return null;
  }
}

export function recordGreetingShown(nowMs = Date.now()): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, String(nowMs));
  } catch {
    /* ignore */
  }
}

export interface DayBridgeCopy {
  /** Короткая связная мысль-мостик (БЕЗ повторного «Добрый день/вечер»). */
  lead: string;
  /** Сфокусированный акцент текущего дня. */
  focus: string;
}

/** Тексты короткого экрана-мостика в одну мысль при продолжении сессии (< 4 ч или переход дня). */
export function getDayBridgeCopy(day: number, fallbackTopicTitle?: string): DayBridgeCopy {
  if (day === 1) {
    return {
      lead: 'Продолжаем с того же места — концентрации без зубрёжки.',
      focus: 'Сначала опыт со стаканом и водой внутри сухой соли, затем формула и задача №19.',
    };
  }
  if (day === 2) {
    return {
      lead: 'С концентрациями и молями разобрались — переходим к «билетам» эквивалентов.',
      focus: 'Почему 1 молекула H₂SO₄ нейтрализует вдвое больше щёлочи, и как считать нормальность и титр.',
    };
  }
  if (day === 3) {
    return {
      lead: 'Эквиваленты в руках — теперь ставим настоящую бюретку и смотрим скачок pH.',
      focus: 'Закон эквивалентов C₁·V₁ = C₂·V₂, живая S-кривая нейтрализации и выбор индикатора.',
    };
  }
  if (day === 4) {
    return {
      lead: 'От сильной кислоты — к слабой уксусной CH₃COOH и расчёту массы пробы.',
      focus: 'Почему точка эквивалентности сдвигается выше pH 7 и как переводить объём титранта в миллиграммы.',
    };
  }
  return {
    lead: `Продолжаем маршрут — День ${day} из 46.`,
    focus: fallbackTopicTitle
      ? `В фокусе: ${fallbackTopicTitle}.`
      : 'Короткое повторение и закрепление ключевых задач без лишнего шума.',
  };
}
