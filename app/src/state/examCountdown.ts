/** Реальный календарный счётчик до даты экзамена (по умолчанию — ближайшее 16 января).
 *  Работает строго по локальному календарю (без сдвигов часового пояса/DST) и тикает в реальном времени. */
import { useEffect, useState } from 'react';

const MONTHS_GENITIVE_RU = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const MONTHS_SHORT_RU = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

/** Возвращает ближайшее 16 января в формате YYYY-MM-DD относительно локальной даты `now`. */
export function getDefaultExamDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = январь
  const day = now.getDate();
  const targetYear = month === 0 && day <= 16 ? year : year + 1;
  return `${targetYear}-01-16`;
}

/** Проверка корректности ISO-даты YYYY-MM-DD. */
export function isValidIsoDate(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

/** Склонение слова «день» по-русски. */
export function pluralizeDays(n: number): string {
  const abs = Math.abs(Math.trunc(n));
  const mod100 = abs % 100;
  const mod10 = abs % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'дней';
  if (mod10 === 1) return 'день';
  if (mod10 >= 2 && mod10 <= 4) return 'дня';
  return 'дней';
}

export interface ExamCountdown {
  examDateIso: string;
  /** Полные календарные дни до экзамена (0 = сегодня, < 0 = уже прошёл). */
  daysLeft: number;
  /** Часы и минуты до 09:00 в день экзамена (для живого счётчика). */
  hoursPart: number;
  minutesPart: number;
  /** Например: «16 января». */
  dateShortRu: string;
  /** Например: «16 янв». */
  dateCompactRu: string;
  /** Например: «До экзамена 46 дней» / «Экзамен сегодня». */
  headline: string;
  /** Компактная строка для шапки: «16 янв · 46 дн. 19 ч» / «Сегодня экзамен». */
  compactBadge: string;
}

/** Чистый расчёт календарного обратного отсчёта (легко тестируется с фиксированным `now`). */
export function getExamCountdown(examDateIso: string, now: Date = new Date()): ExamCountdown {
  const safeIso = isValidIsoDate(examDateIso) ? examDateIso : getDefaultExamDate(now);
  const [y, m, d] = safeIso.split('-').map(Number);

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const targetMidnight = new Date(y, m - 1, d, 0, 0, 0, 0);
  const daysLeft = Math.round((targetMidnight.getTime() - todayMidnight.getTime()) / 86_400_000);

  // Точное оставшееся время до 09:00 утра дня экзамена
  const targetStart = new Date(y, m - 1, d, 9, 0, 0, 0);
  const diffMs = Math.max(0, targetStart.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hoursPart = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutesPart = totalMinutes % 60;

  const dateShortRu = `${d} ${MONTHS_GENITIVE_RU[m - 1]}`;
  const dateCompactRu = `${d} ${MONTHS_SHORT_RU[m - 1]}`;

  let headline: string;
  let compactBadge: string;

  if (daysLeft > 0) {
    headline = `До экзамена ${daysLeft} ${pluralizeDays(daysLeft)}`;
    compactBadge = `${dateShortRu} · ${daysLeft} дн. ${hoursPart} ч`;
  } else if (daysLeft === 0) {
    headline = 'Экзамен сегодня';
    compactBadge = `${dateShortRu} · сегодня`;
  } else {
    const passed = Math.abs(daysLeft);
    headline = `Экзамен был ${dateShortRu}`;
    compactBadge = `${dateShortRu} · ${passed} дн. назад`;
  }

  return {
    examDateIso: safeIso,
    daysLeft,
    hoursPart,
    minutesPart,
    dateShortRu,
    dateCompactRu,
    headline,
    compactBadge,
  };
}

/** React-хук с реальным живым обновлением раз в 30 секунд. */
export function useExamCountdown(examDateIso: string): ExamCountdown {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return getExamCountdown(examDateIso, now);
}
