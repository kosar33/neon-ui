/** Branded-единицы и пресеты констант (ПИМУ / ИЮПАК). */

export type ConstantsPreset = 'pimu' | 'iupac';

// Branded-типы для безопасности на границах I/O
export type Fraction01 = number & { readonly __brand: 'Fraction01' };
export type Kelvin = number & { readonly __brand: 'Kelvin' };
export type Liters = number & { readonly __brand: 'Liters' };
export type Grams = number & { readonly __brand: 'Grams' };
export type MolPerL = number & { readonly __brand: 'MolPerL' };
export type MolPerKg = number & { readonly __brand: 'MolPerKg' };
export type GPerMl = number & { readonly __brand: 'GPerMl' };
export type GPerMol = number & { readonly __brand: 'GPerMol' };
export type JoulesPerMol = number & { readonly __brand: 'JoulesPerMol' };
export type StudyDayIndex = number & { readonly __brand: 'StudyDayIndex' };

// Конструкторы branded-типов (валидация на входе)
export const Fraction01 = (x: number): Fraction01 => {
  if (x < 0 || x > 1 || !Number.isFinite(x)) throw new Error(`Fraction01: ${x} вне [0, 1]`);
  return x as Fraction01;
};
export const Kelvin = (x: number): Kelvin => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`Kelvin: ${x} < 0`);
  return x as Kelvin;
};
export const Liters = (x: number): Liters => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`Liters: ${x} < 0`);
  return x as Liters;
};
export const Grams = (x: number): Grams => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`Grams: ${x} < 0`);
  return x as Grams;
};
export const MolPerL = (x: number): MolPerL => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`MolPerL: ${x} < 0`);
  return x as MolPerL;
};
export const MolPerKg = (x: number): MolPerKg => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`MolPerKg: ${x} < 0`);
  return x as MolPerKg;
};
export const GPerMl = (x: number): GPerMl => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`GPerMl: ${x} < 0`);
  return x as GPerMl;
};
export const GPerMol = (x: number): GPerMol => {
  if (x <= 0 || !Number.isFinite(x)) throw new Error(`GPerMol: ${x} <= 0`);
  return x as GPerMol;
};
export const JoulesPerMol = (x: number): JoulesPerMol => {
  if (!Number.isFinite(x)) throw new Error(`JoulesPerMol: ${x} не finite`);
  return x as JoulesPerMol;
};
export const StudyDayIndex = (x: number): StudyDayIndex => {
  if (!Number.isInteger(x) || x < 0) throw new Error(`StudyDayIndex: ${x} не целый >= 0`);
  return x as StudyDayIndex;
};

/** Дельта-константы для двух пресетов. */
export interface ConstantSet {
  /** Абсолютный ноль в Кельвинах. */
  zeroC_K: number;
  /** Универсальная газовая постоянная, Дж/(моль·К). */
  R: number;
  /** Универсальная газовая постоянная, атм·л/(моль·К). */
  R_atm: number;
  /** Постоянная Фарадея, Кл/моль. */
  F: number;
  /** ln(2). */
  ln2: number;
  /** pKa2 серной кислоты. */
  pKa2_H2SO4: number;
  /** Насыщенное напряжение Ag/AgCl электрода, В. */
  satAgClV: number;
}

export const CONSTANTS: Record<ConstantsPreset, ConstantSet> = {
  pimu: {
    zeroC_K: 273,
    R: 8.314,
    R_atm: 0.082,
    F: 96500,
    ln2: 0.69,
    pKa2_H2SO4: 1.92,
    satAgClV: 0.201,
  },
  iupac: {
    zeroC_K: 273.15,
    R: 8.3144626,
    R_atm: 0.082057,
    F: 96485.33,
    ln2: Math.LN2,
    pKa2_H2SO4: 1.99,
    satAgClV: 0.197,
  },
};

/** Конверсия °C → K. */
export function celsiusToKelvin(celsius: number, preset: ConstantsPreset): Kelvin {
  return Kelvin(celsius + CONSTANTS[preset].zeroC_K);
}

/** Конверсия единиц массовой доли (23 UnitId, включая %, мг, мл, атм, кПа, Па, мВ, В, См/см, См/м, мОсмоль/л, pH). */
export type UnitId =
  | 'dimensionless'
  | '%'
  | 'К'
  | 'л'
  | 'мл'
  | 'мг'
  | 'г'
  | 'моль/л'
  | 'моль/кг'
  | 'г/мл'
  | 'г/моль'
  | 'Дж/моль'
  | 'кДж/моль'
  | 'Дж'
  | 'кДж'
  | 'атм'
  | 'кПа'
  | 'Па'
  | 'мВ'
  | 'В'
  | 'См/см'
  | 'См/м'
  | 'мОсмоль/л'
  | 'pH';

/** Множитель для конверсии в базовую единицу (несовместимые размерности не делятся). */
export const UNIT_SCALE: Record<UnitId, number> = {
  dimensionless: 1,
  '%': 1,
  К: 1,
  л: 1,
  мл: 0.001,
  мг: 0.001,
  г: 1,
  'моль/л': 1,
  'моль/кг': 1,
  'г/мл': 1,
  'г/моль': 1,
  'Дж/моль': 1,
  'кДж/моль': 1000,
  Дж: 1,
  кДж: 1000,
  атм: 1,
  кПа: 1000,
  Па: 1,
  мВ: 0.001,
  В: 1,
  'См/см': 1,
  'См/м': 1,
  'мОсмоль/л': 1,
  pH: 1,
};

/** Карта размерностей UnitId → имя физ.размерности (для UNIT_DIM-проверки несовместимости). */
export const UNIT_DIM: Record<UnitId, string> = {
  dimensionless: 'dimensionless',
  '%': 'dimensionless',
  К: 'temperature',
  л: 'volume',
  мл: 'volume',
  мг: 'mass',
  г: 'mass',
  'моль/л': 'concentration',
  'моль/кг': 'molality',
  'г/мл': 'density',
  'г/моль': 'molar_mass',
  'Дж/моль': 'energy_per_mol',
  'кДж/моль': 'energy_per_mol',
  Дж: 'energy',
  кДж: 'energy',
  атм: 'pressure',
  кПа: 'pressure',
  Па: 'pressure',
  мВ: 'voltage',
  В: 'voltage',
  'См/см': 'conductivity',
  'См/м': 'conductivity',
  'мОсмоль/л': 'osmolarity',
  pH: 'acidity',
};

/** Конверсия энергии: кДж/моль → Дж/моль. Возвращает incorrect-совместимость при разных размерностях. */
export function convertEnergy(val: number, fromUnit: 'Дж/моль' | 'кДж/моль'): JoulesPerMol {
  return JoulesPerMol(val * UNIT_SCALE[fromUnit]);
}

/** Совместимость размерностей: при несовместимости (моль/л vs кДж/моль) — разные размерности, не делим на 1000. */
export function sameDimension(a: UnitId, b: UnitId): boolean {
  return UNIT_DIM[a] === UNIT_DIM[b];
}
