/* Русское форматирование чисел: запятая-разделитель, научная нотация для KaTeX. */

export function fmt(n: number, digits = 2): string {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(n);
}

export const fmtInt = (n: number): string => fmt(n, 0);

/** Знаковое число для весов заряда: "+3", "−2", "0". */
export function signed(n: number): string {
  if (n === 0) return '0';
  return n > 0 ? `+${fmtInt(n)}` : `−${fmtInt(-n)}`;
}

export interface SciParts {
  mant: string;
  exp: number;
}

/** Научная нотация, если число очень большое/маленькое; иначе null. */
export function sci(n: number, digits = 2): SciParts | null {
  if (n === 0) return null;
  const a = Math.abs(n);
  if (a >= 0.01 && a < 100_000) return null;
  const exp = Math.floor(Math.log10(a));
  const mant = n / Math.pow(10, exp);
  return { mant: fmt(mant, digits), exp };
}

/** Число как TeX: 1{,}96 \cdot 10^{11} либо обычная запись. */
export function numTex(n: number, digits = 2): string {
  const s = sci(n, digits);
  if (!s) return fmt(n, digits).replace(/\s/g, '\\,').replace(',', '{,}');
  return `${s.mant.replace(',', '{,}')} \\cdot 10^{${s.exp}}`;
}

/**PlainText-версия научной нотации: «1,96·10¹¹». */
export function sciText(n: number, digits = 2): string {
  const s = sci(n, digits);
  if (!s) return fmt(n, digits);
  const sup = String(s.exp)
    .split('')
    .map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] ?? (c === '-' ? '⁻' : c))
    .join('');
  return `${s.mant}·10${sup}`;
}