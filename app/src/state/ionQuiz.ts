/** Чистая логика интерактивного тренажёра «22 качественные реакции ионов (вопросы №36–45)».
 *  Использует единственный источник истины ANALYTICAL_REACTIONS_22 из pimuExtraBank.ts. */
import { ANALYTICAL_REACTIONS_22, type AnalyticalReaction } from '../data/pimuExtraBank';

export type IonGroupId = 'ALL' | 'EXT_BIO_S' | 'EXT_BIO_D' | 'EXT_BIO_P';
export type IonQuizMode = 'guessIon' | 'guessEffect';

export interface IonQuizItem {
  id: string;
  ion: string;
  ionTex: string;
  kind: 'cation' | 'anion';
  group: Exclude<IonGroupId, 'ALL'>;
  reagent: string;
  conditions?: string;
  product: string;
  note?: string;
  flame?: string;
  interferes?: string;
  differential?: string;
}

export interface IonQuizQuestion {
  item: IonQuizItem;
  mode: IonQuizMode;
  promptLabel: string;
  promptMain: string;
  promptMeta?: string;
  options: { id: string; label: string; tex?: string }[];
  correctIndex: number;
}

const S_IONS = new Set(['Na+', 'K+', 'Mg2+', 'Ca2+', 'Ba2+']);
const D_IONS = new Set(['Cu2+', 'Ag+', 'Mn2+', 'Cr3+', 'Fe2+', 'Fe3+']);

export function classifyIonGroup(ion: string): Exclude<IonGroupId, 'ALL'> {
  if (S_IONS.has(ion)) return 'EXT_BIO_S';
  if (D_IONS.has(ion)) return 'EXT_BIO_D';
  return 'EXT_BIO_P';
}

/** Превращает каноническую запись иона («CO3^2-», «Fe3+», «Na+») в корректный TeX. */
export function ionToTex(ion: string): string {
  // Форматы: Na+, Mg2+, CO3^2-, HCO3-, PO4^3-, C2O4^2-, CH3COO-, SCN-
  const caretMatch = ion.match(/^(.+?)\^(\d*[+-])$/);
  if (caretMatch) {
    const [, base, charge] = caretMatch;
    const baseSub = base.replace(/(\d+)/g, '_$1');
    return `\\mathrm{${baseSub}}^{${charge}}`;
  }
  const tailMatch = ion.match(/^([A-Za-z0-9]+?)(\d*[+-])$/);
  if (tailMatch) {
    const [, base, charge] = tailMatch;
    const baseSub = base.replace(/(\d+)/g, '_$1');
    return `\\mathrm{${baseSub}}^{${charge}}`;
  }
  return `\\mathrm{${ion}}`;
}

/** Детерминированный список из 22 ключевых ионов (главная реакция каждого иона). */
export function getIonQuizItems(group: IonGroupId = 'ALL'): IonQuizItem[] {
  const all: IonQuizItem[] = ANALYTICAL_REACTIONS_22.map((r: AnalyticalReaction) => {
    const primary = r.reactions[0];
    return {
      id: `ion:${r.ion}`,
      ion: r.ion,
      ionTex: ionToTex(r.ion),
      kind: r.kind,
      group: classifyIonGroup(r.ion),
      reagent: primary.reagent,
      conditions: primary.conditions,
      product: primary.product,
      note: primary.note,
      flame: r.flame,
      interferes: r.interferes,
      differential: r.differential,
    };
  });
  return group === 'ALL' ? all : all.filter((x) => x.group === group);
}

/** Убирает химическую формулу продукта (содержащую определяемый ион) из слепого вопроса «Угадай ион»,
 *  оставляя только аналитические признаки (цвет, осадок, газ, запах, кристаллы). */
export function maskProductForBlindPrompt(product: string): string {
  // Удаляем формульные токены с латиницей/квадратными скобками/стрелками (Na[Sb(OH)₆]↓, [Cu(NH₃)₄]²⁺, AgCl↓, CO₂↑ и т.п.)
  const cleaned = product
    .replace(/\[[^\]]+\][⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻²³⁴]*[↓↑]?/g, '')
    .replace(/\b[A-Z][A-Za-z0-9₀-₉⁰-⁹⁺⁻()·]*[↓↑]?(?=\s|$|[.,;)])/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;)])/g, '$1')
    .trim();

  if (!cleaned || cleaned.length < 4) {
    if (product.includes('↑')) return 'выделение бесцветного газа без запаха';
    if (product.includes('↓')) return 'образование характерного осадка';
    return 'характерный аналитический эффект';
  }
  return cleaned;
}

/** Детерминированный хеш для стабильного, но разнообразного порядка вариантов. */
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Строит 4-вариантный вопрос по конкретному иону:
 *  - дистракторы подбираются из того же типа (катион ↔ катион, анион ↔ анион) и приоритетно из той же группы! */
export function buildIonQuizQuestion(
  item: IonQuizItem,
  mode: IonQuizMode,
  seed = 0,
): IonQuizQuestion {
  const all = getIonQuizItems('ALL');
  const sameKindSameGroup = all.filter(
    (x) => x.ion !== item.ion && x.kind === item.kind && x.group === item.group,
  );
  const sameKindOther = all.filter(
    (x) => x.ion !== item.ion && x.kind === item.kind && x.group !== item.group,
  );

  const sortByHash = (arr: IonQuizItem[]) =>
    [...arr].sort(
      (a, b) =>
        hashStr(`${item.ion}:${mode}:${seed}:${a.ion}`) -
        hashStr(`${item.ion}:${mode}:${seed}:${b.ion}`),
    );

  const distractorPool = [...sortByHash(sameKindSameGroup), ...sortByHash(sameKindOther)];
  const distractors: IonQuizItem[] = [];
  const usedLabels = new Set<string>([mode === 'guessIon' ? item.ion : item.product]);

  for (const cand of distractorPool) {
    const label = mode === 'guessIon' ? cand.ion : cand.product;
    if (usedLabels.has(label)) continue;
    usedLabels.add(label);
    distractors.push(cand);
    if (distractors.length === 3) break;
  }

  const rawOptions = [item, ...distractors].sort(
    (a, b) =>
      hashStr(`opt:${item.ion}:${mode}:${seed}:${a.ion}`) -
      hashStr(`opt:${item.ion}:${mode}:${seed}:${b.ion}`),
  );

  const correctIndex = rawOptions.findIndex((o) => o.ion === item.ion);

  if (mode === 'guessIon') {
    const metaParts: string[] = [];
    if (item.conditions) metaParts.push(`Условия: ${item.conditions}`);
    if (item.flame) metaParts.push(`Окраска пламени: ${item.flame}`);
    if (item.differential) metaParts.push(`Отличительный признак: ${item.differential}`);
    const blindEffect = maskProductForBlindPrompt(item.product);
    return {
      item,
      mode,
      promptLabel: item.kind === 'cation' ? 'Определи катион по качественной реакции' : 'Определи анион по качественной реакции',
      promptMain: `Реактив: ${item.reagent} → ${blindEffect}`,
      promptMeta: metaParts.length > 0 ? metaParts.join(' · ') : undefined,
      options: rawOptions.map((o) => ({
        id: o.ion,
        label: o.ion,
        tex: o.ionTex,
      })),
      correctIndex,
    };
  }

  return {
    item,
    mode,
    promptLabel: 'Выбери точный аналитический эффект реакции',
    promptMain: `Ион + реактив: ${item.reagent}`,
    promptMeta: item.conditions ? `Условия: ${item.conditions}` : undefined,
    options: rawOptions.map((o) => ({
      id: o.ion,
      label: o.product,
    })),
    correctIndex,
  };
}
