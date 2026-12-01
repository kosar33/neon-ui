/** Запрет строковых формул: все расчёты возвращают пошаговую трассу. */

/** Тип токена (текст | TeX | химическая частица). */
export type RichTokenType = 'text' | 'tex' | 'species';

export interface RichToken {
  type: RichTokenType;
  /** Содержимое токена (обычный текст, TeX-строка или формула частицы). */
  content: string;
}

/** Пошаговая трасса расчёта (Zero-Assumption: каждый шаг объясняет смысл до формулы). */
export interface StepTrace {
  /** Смысл шага на естественном языке. */
  meaning: string;
  /** Символическая формула (массив токенов: текст + TeX + химия). */
  symbolic: RichToken[];
  /** Подстановка числовых значений (массив токенов). */
  substitution: RichToken[];
  /** Результат шага (число с единицей измерения). */
  result: RichToken[];
  /** Опциональное примечание (граница применимости, допущение). */
  note?: string;
}

/** Сборщик трассы (хелпер для построчного заполнения). */
export class TraceBuilder {
  private steps: StepTrace[] = [];

  addStep(trace: StepTrace): this {
    this.steps.push(trace);
    return this;
  }

  build(): StepTrace[] {
    return this.steps;
  }
}

/** Хелперы для создания токенов. */
export const text = (s: string): RichToken => ({ type: 'text', content: s });
export const tex = (s: string): RichToken => ({ type: 'tex', content: s });
export const species = (formula: string): RichToken => ({ type: 'species', content: formula });
