/** Диагностика ответов: OR-семантика пресетов, детекторы заблуждений, конверсия единиц. */

import type { UnitId } from './units.js';
import { UNIT_SCALE, UNIT_DIM } from './units.js';
import { parseChemNumber, type ParsedNumber } from './inputParser.js';

/** Статус проверки ответа. */
export type GradeStatus =
  | 'correct'
  | 'unit_conversion_retry'
  | 'misconception_detected'
  | 'incorrect';

/** Результат проверки ответа. */
export interface GradeResult {
  status: GradeStatus;
  /** Введённая единица (если отличается от ожидаемой). */
  enteredUnit?: UnitId;
  /** Ожидаемая единица. */
  expectedUnit?: UnitId;
  /** Код заблуждения (если обнаружено). */
  misconceptionCode?: string;
  /** Код ошибки парсера (если статус incorrect из-за unevaluated_euler_exp). */
  parseErrorCode?: ParsedNumber['code'];
  /** Пояснение (подсказка для пользователя). */
  hint?: string;
}

/** Детектор заблуждения. */
export interface MisconceptionDetector {
  /** Уникальный код заблуждения. */
  code: string;
  /** Приоритет проверки (меньше = раньше). */
  priority: number;
  /** Функция-детектор: входное значение, эталонное значение → true если заблуждение обнаружено. */
  detect: (entered: number, expected: number) => boolean;
  /** Пояснение для пользователя. */
  hint: string;
}

/** Спецификация для проверки ответа. */
export interface GradeSpec {
  /** Ожидаемое значение (пресет ПИМУ). */
  expectedPimu?: number;
  /** Ожидаемое значение (пресет ИЮПАК). */
  expectedIupac?: number;
  /** Относительная погрешность (по умолчанию). */
  relTol: number;
  /** Абсолютная погрешность. */
  absTol: number;
  /** Ожидаемая единица измерения. */
  expectedUnit?: UnitId;
  /** Показатель экспоненты эталонного значения (для динамического допуска). */
  expectedExponent?: number;
  /** Применимые детекторы заблуждений (отсортированы по priority). */
  applicableMisconceptions: MisconceptionDetector[];
}

/** Формула допуска: динамическая relTol для очень больших/малых чисел. */
function effectiveRelTol(spec: GradeSpec, referenceValue: number): number {
  // Вычисляем exponentMag из referenceValue, если expectedExponent не задан явно
  let exponentMag = Math.abs(spec.expectedExponent ?? 0);
  if (exponentMag === 0 && referenceValue !== 0) {
    exponentMag = Math.abs(Math.floor(Math.log(Math.abs(referenceValue))));
  }
  if (exponentMag > 15) {
    return Math.min(0.08, Math.max(0.05, 0.03 + 0.001 * exponentMag));
  }
  return spec.relTol;
}

/** Проверка попадания в допуск. */
function withinTolerance(entered: number, expected: number, spec: GradeSpec): boolean {
  const effRelTol = effectiveRelTol(spec, expected);
  const tol = Math.max(Math.abs(expected) * effRelTol, spec.absTol);
  return Math.abs(entered - expected) <= tol;
}

/** OR-семантика: зачёт при попадании в допуск хотя бы одного из пресетов. */
export function gradeAnswer(rawInput: string, spec: GradeSpec): GradeResult {
  // Парсинг (делегируем inputParser, здесь упрощённая версия для демо)
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      status: 'incorrect',
      hint: 'Введите число.',
    };
  }

  // Используем parseChemNumber для корректной обработки кириллицы и научной записи
  const parsed = parseChemNumber(trimmed);
  if (!parsed.ok) {
    return {
      status: 'incorrect',
      hint: parsed.hint,
      parseErrorCode: parsed.code, // ТЗ 1.5: пробрасываем код парсера (unevaluated_euler_exp и т.п.)
    };
  }

  const enteredValue = parsed.value ?? 0;
  const enteredUnit = parsed.unit;

  // Конверсия единиц: при несовместимых размерностях (моль/л vs кДж/моль) — incorrect, без деления на 1000.
  let normalizedValue = enteredValue;
  if (enteredUnit && spec.expectedUnit && enteredUnit !== spec.expectedUnit) {
    if (UNIT_DIM[enteredUnit] !== UNIT_DIM[spec.expectedUnit]) {
      return {
        status: 'incorrect',
        enteredUnit,
        expectedUnit: spec.expectedUnit,
        hint: `Несовместимые размерности: ${enteredUnit} и ${spec.expectedUnit}. Проверьте единицы.`,
      };
    }
    const enteredScale = UNIT_SCALE[enteredUnit];
    const expectedScale = UNIT_SCALE[spec.expectedUnit];
    normalizedValue = enteredValue * (enteredScale / expectedScale);

    // Проверка после конверсии
    const refPimu = spec.expectedPimu;
    const refIupac = spec.expectedIupac;
    const matchPimu = refPimu !== undefined && withinTolerance(normalizedValue, refPimu, spec);
    const matchIupac = refIupac !== undefined && withinTolerance(normalizedValue, refIupac, spec);

    if (matchPimu || matchIupac) {
      return {
        status: 'unit_conversion_retry',
        enteredUnit,
        expectedUnit: spec.expectedUnit,
        hint: `Верно, но в единицах ${enteredUnit}. Переведите в ${spec.expectedUnit} и попробуйте снова (бесплатная пересдача).`,
      };
    }
  }

  // OR-семантика: проверка попадания в допуск хотя бы одного пресета
  const refPimu = spec.expectedPimu;
  const refIupac = spec.expectedIupac;
  const matchPimu = refPimu !== undefined && withinTolerance(normalizedValue, refPimu, spec);
  const matchIupac = refIupac !== undefined && withinTolerance(normalizedValue, refIupac, spec);

  if (matchPimu || matchIupac) {
    return { status: 'correct' };
  }

  // Прогон по детекторам заблуждений (только applicableMisconceptions)
  const ref = refPimu ?? refIupac ?? 0;
  if (ref !== undefined) {
    for (const detector of spec.applicableMisconceptions) {
      if (detector.detect(normalizedValue, ref)) {
        return {
          status: 'misconception_detected',
          misconceptionCode: detector.code,
          hint: detector.hint,
        };
      }
    }
  }

  return {
    status: 'incorrect',
    hint: 'Ответ не попал в допуск.',
  };
}

/** Библиотека стандартных детекторов заблуждений. */
export const MISCONCEPTION_LIBRARY: Record<string, MisconceptionDetector> = {
  misc_lg_vs_ln: {
    code: 'misc_lg_vs_ln', priority: 1,
    detect: (entered, ref) => Math.abs(entered - ref) > 1 && Math.abs(entered - ref * 2.302585092994046) < Math.abs(entered - ref) * 0.05,
    hint: 'Похоже, использован десятичный lg вместо натурального ln (или наоборот). Пересчитай логарифм.',
  },
  misc_missing_i: {
    code: 'misc_missing_i', priority: 1,
    detect: (entered, ref) => Math.abs(entered - ref) > 1e-9 && Math.abs(entered - ref / 2) < Math.abs(entered - ref) * 0.05,
    hint: 'Похоже, пропущен множитель i (число ионов/электронов). Проверь стехиометрию.',
  },
  misc_inverted_feqv: {
    code: 'misc_inverted_feqv', priority: 1,
    detect: (entered, ref) => ref > 0 && Math.abs(entered - 1 / ref) < Math.abs(entered - ref) * 0.05,
    hint: 'Похоже, f_экв перевёрнут (вместо 1/5 взято 5). Проверь эквивалентность.',
  },
  misc_stoich_multiplier: {
    code: 'misc_stoich_multiplier', priority: 1,
    detect: (entered, ref) => Math.abs(entered - ref) > 1e-9 && (Math.abs(entered - ref * 2) < Math.abs(entered - ref) * 0.05 || Math.abs(entered - ref / 2) < Math.abs(entered - ref) * 0.05),
    hint: 'Похоже, перепутан стехиометрический множитель (×2 или ÷2). Проверь коэффициенты.',
  },
  forgot_units_factor: {
    code: 'forgot_units_factor',
    priority: 1,
    detect: (entered, expected) => {
      // Проверка: введено голое число без единицы (напр. 59900 вместо 59.9 кДж/моль)
      const ratio = entered / expected;
      return Math.abs(ratio - 1000) < 50 || Math.abs(ratio - 0.001) < 0.00005;
    },
    hint: 'Похоже, забыли перевести единицы (кДж ↔ Дж). Проверьте размерность.',
  },
  division_by_zero_at_0C: {
    code: 'division_by_zero_at_0C',
    priority: 2,
    detect: (entered, _expected) => {
      // Проверка: при 0°C деление на ноль (T₁·T₂ = 0·343 = 0)
      return !Number.isFinite(entered) || entered === 0;
    },
    hint: 'При 0°C (273 К) произведение T₁·T₂ не должно быть нулём. Используйте Кельвины.',
  },
  celsius_instead_of_kelvin: {
    code: 'celsius_instead_of_kelvin',
    priority: 3,
    detect: (entered, expected) => {
      // Проверка: занижение ~в 50 раз при подстановке °C вместо К
      const ratio = entered / expected;
      return ratio > 0.015 && ratio < 0.025;
    },
    hint: 'Температуру нужно подставлять в Кельвинах, а не в градусах Цельсия.',
  },
};
