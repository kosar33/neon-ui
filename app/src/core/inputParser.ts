/** Парсер ввода: числа с единицами, нормализация химических формул. */

import type { UnitId } from './units.js';

/** Таблица кириллица → латиница (ТОЛЬКО для химических формул, НЕ для строк ответа!). */
const CYR_TO_LAT: Record<string, string> = {
  А: 'A',
  В: 'B',
  С: 'C',
  Е: 'E',
  Н: 'H',
  К: 'K',
  М: 'M',
  О: 'O',
  Р: 'P',
  Т: 'T',
  Х: 'X',
};

/** Нормализация химической формулы: кириллица → латиница. */
export function normalizeChemFormula(raw: string): string {
  return raw
    .split('')
    .map((ch) => CYR_TO_LAT[ch] ?? ch)
    .join('');
}

/** Разрешение неоднозначного токена частицы: SO42-/SO4^2-/Fe++ → канонический вид.
 *  allowed — множество допустимых id частиц (например 'SO42-').
 */
export function disambiguateSpeciesToken(raw: string, allowed: Set<string>): string {
  // хвостовые заряды без надстрочников: Fe++ → Fe^2+, Fe2+ → Fe^2+, SO42- → SO4^2-, NO3- → NO3- (точный вид в allowed)
  const exact = raw.trim();
  if (allowed.has(exact)) return exact; // ТЗ 1.5: сырой вид проверяется ДО regex (NO3- не пробует NO^3-)
  let t = exact;
  const baseTail = /([A-Za-z])(\+\+|--)$/;
  if (baseTail.test(t)) t = t.replace(baseTail, (_, b: string, z: string) => `${b}^2${z[0]}`);
  t = t.replace(/([0-9])([+-])$/, '^$1$2')
      .replace(/([A-Za-z])([+-])$/, '^$1$2')
      .replace(/⁺/g, '+').replace(/⁻/g, '-');
  const variants = [t, t.replace(/\^([0-9])([+-])$/, '$1$2'), t.replace(/\^([0-9]+)([+-])$/, '$1$2')];
  for (const v of variants) if (allowed.has(v)) return v;
  const canon = t.replace(/([A-Za-z])(\d+)([+-])$/, '$1^$2$3');
  return canon;
}

/** Результат парсинга числа. */
export interface ParsedNumber {
  ok: boolean;
  /** Числовое значение (если ok = true). */
  value?: number;
  /** Единица измерения (если распознана). */
  unit?: UnitId;
  /** Код ошибки. */
  code?: 'unevaluated_euler_exp' | 'invalid_format' | 'no_number';
  /** Подсказка для пользователя. */
  hint?: string;
}

/** Парсинг надстрочников (⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺). */
const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
};

function convertSuperscript(s: string): string {
  return s
    .split('')
    .map((ch) => SUPERSCRIPT_MAP[ch] ?? ch)
    .join('');
}

/** Распознавание единиц измерения (кириллица, регистронезависимо). */
const UNIT_PATTERNS: Array<{ regex: RegExp; unit: UnitId }> = [
  { regex: /кДж\/моль$/i, unit: 'кДж/моль' },
  { regex: /Дж\/моль$/i, unit: 'Дж/моль' },
  { regex: /кДж$/i, unit: 'кДж' },
  { regex: /Дж$/i, unit: 'Дж' },
  { regex: /г\/моль$/i, unit: 'г/моль' },
  { regex: /г\/мл$/i, unit: 'г/мл' },
  { regex: /моль\/л$/i, unit: 'моль/л' },
  { regex: /моль\/кг$/i, unit: 'моль/кг' },
  { regex: /К$/i, unit: 'К' },
  { regex: /л$/i, unit: 'л' },
  { regex: /%$/i, unit: '%' },
  { regex: /мг$/i, unit: 'мг' },
  { regex: /мл$/i, unit: 'мл' },
  { regex: /атм$/i, unit: 'атм' },
  { regex: /кПа$/i, unit: 'кПа' },
  { regex: /Па$/i, unit: 'Па' },
  { regex: /мВ$/i, unit: 'мВ' },
  { regex: /В$/i, unit: 'В' },
  { regex: /См\/см$/i, unit: 'См/см' },
  { regex: /См\/м$/i, unit: 'См/м' },
  { regex: /мОсмоль\/л$/i, unit: 'мОсмоль/л' },
  { regex: /pH$/i, unit: 'pH' },
  { regex: /г$/i, unit: 'г' },
];

/** Перехват невычисленной экспоненты: e^26, e+26, e-26, e26 (без мантиссы перед e).
 *  Не включает e123.45 (дробную часть без знака/^). */
const UNEVALUATED_EULER = /^[eе](\^\s*[+-]?\d+|[+-]?\d+)$/i;

/** Парсинг химического числа:
 *  - очистка пробелов, приведение [−–—] к `-`, `,` к `.`
 *  - парсинг надстрочников ⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺
 *  - научная запись: 1,95·10¹¹ / 1.95*10^11 / 10¹¹
 *  - отбрасывание `×`
 *  - распознавание единицы (UnitId)
 */
export function parseChemNumber(raw: string): ParsedNumber {
  // Очистка пробелов и неразрывных пробелов
  let s = raw.replace(/[\s\u00a0\u2009\u202f]+/g, '').trim();
  if (!s)
    return {
      ok: false,
      code: 'no_number',
      hint: 'Введите число.',
    };

  // Приведение дефисов к минусу
  s = s.replace(/[−–—]/g, '-');
  // Запятая → точка
  s = s.replace(/,/g, '.');
  // Удаление знака умножения ×
  s = s.replace(/×/g, '');

  // Поиск единицы (сначала ищем самые длинные)
  let unit: UnitId | undefined;
  for (const { regex, unit: u } of UNIT_PATTERNS) {
    const match = regex.exec(s);
    if (match) {
      unit = u;
      s = s.slice(0, match.index).trim();
      break;
    }
  }

  // Научная запись с надстрочниками: 1,95·10¹¹ / 10¹¹ (обрабатываем ДО конверсии)
  s = s.replace(/·/g, '*');
  const sciSuperMatch = /^([+-]?\d+(\.\d+)?)?\*?10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)$/.exec(s);
  if (sciSuperMatch) {
    const mantissaStr = sciSuperMatch[1];
    const mantissa = mantissaStr ? parseFloat(mantissaStr) : 1; // 10¹¹ = 1×10¹¹ (НЕ 10)
    const exponentStr = convertSuperscript(sciSuperMatch[3]);
    const exponent = parseInt(exponentStr, 10);
    const value = mantissa * Math.pow(10, exponent);
    return { ok: true, value, unit };
  }

  // Конверсия оставшихся надстрочников
  s = convertSuperscript(s);

  // Перехват невычисленной экспоненты: e^26, e+26, e-26
  if (UNEVALUATED_EULER.test(s)) {
    return {
      ok: false,
      code: 'unevaluated_euler_exp',
      hint: 'Похоже на e^n без мантиссы. Вычислите экспоненту перед вводом.',
    };
  }

  // Научная запись (уже конвертированные надстрочники): 1.95*10^11, 10^11
  const sciMatch = /^([+-]?\d+(\.\d+)?)?\*?10\^([+-]?\d+)$/.exec(s);
  if (sciMatch) {
    const mantissaStr = sciMatch[1];
    const mantissa = mantissaStr ? parseFloat(mantissaStr) : 1; // 10^11 = 1×10^11 (НЕ 10)
    const exponent = parseInt(sciMatch[3], 10);
    const value = mantissa * Math.pow(10, exponent);
    return { ok: true, value, unit };
  }

  // Стандартная JavaScript-форма: 2.0e17, 1.5e-8
  const eMatch = /^[+-]?\d+(\.\d+)?[eе][+-]?\d+$/i.exec(s);
  if (eMatch) {
    const value = parseFloat(s);
    if (!Number.isFinite(value)) {
      return {
        ok: false,
        code: 'invalid_format',
        hint: 'Не удалось распознать число.',
      };
    }
    return { ok: true, value, unit };
  }

  // Простой формат: 123.45, -67.8
  const numMatch = /^[+-]?\d+(\.\d+)?$/.exec(s);
  if (numMatch) {
    const value = parseFloat(s);
    if (!Number.isFinite(value)) {
      return {
        ok: false,
        code: 'invalid_format',
        hint: 'Не удалось распознать число.',
      };
    }
    return { ok: true, value, unit };
  }

  return {
    ok: false,
    code: 'invalid_format',
    hint: 'Не удалось распознать число.',
  };
}
