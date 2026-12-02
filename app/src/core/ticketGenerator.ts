/** Генератор билетов и Anti-Spoiler: сборка сбалансированного билета
 *  (2 вопроса из разных блоков + 1 задача) и вырезание подсказок в DTO. */

import type { ExamScope } from './curriculum.js';

export type ItemKind = 'question' | 'problem';

/** Элемент билета. Поля topicLabel/lawName/mediumBadge/misconceptionId/hints/answer —
 *  спойлеры: они не должны попадать в DTO при revealed = false. */
export interface TicketItem {
  id: string;
  kind: ItemKind;
  /** Блок темы: 'Т1'..'Т10', 'KP'. */
  block: string;
  /** Спойлер: название темы. */
  topicLabel: string;
  /** Спойлер: название закона. */
  lawName: string;
  /** Спойлер: badge среды (кислая/щелочная/…). */
  mediumBadge: string;
  /** Спойлер: код заблуждения. */
  misconceptionId?: string;
  /** Спойлер: подсказки. */
  hints: string[];
  /** Спойлер: ответ. */
  answer: string;
  /** Безопасный текст задания. */
  prompt: string;
  scope: ExamScope | 'both';
  difficulty: 1 | 2 | 3;
}

export interface Ticket {
  id: string;
  scope: ExamScope;
  items: TicketItem[];
}

/** Перечень полей-спойлеров — единый источник истины для DTO и теста. */
export const SPOILER_FIELDS = [
  'topicLabel',
  'lawName',
  'mediumBadge',
  'misconceptionId',
  'hints',
  'answer',
] as const;

export type SpoilerField = (typeof SPOILER_FIELDS)[number];

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

/** Случайный пересчёт без мутаций входного пула. */
function shuffled<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Сборка сбалансированного билета: 2 вопроса из РАЗНЫХ блоков + 1 задача. */
export function buildTicket(
  pool: TicketItem[],
  scope: ExamScope,
  rng: () => number = Math.random,
  ticketId = 'T-1',
): Ticket {
  // extended45 = core32 + extended-вопросы: базовые 1–32 входят и в расширенный экзамен.
  const usable = pool.filter(
    (i) => i.scope === 'both' || i.scope === scope || (scope === 'extended45' && i.scope === 'core32'),
  );
  const questions = shuffled(usable.filter((i) => i.kind === 'question'), rng);
  const problems = shuffled(usable.filter((i) => i.kind === 'problem'), rng);

  const picked: TicketItem[] = [];
  const usedBlocks = new Set<string>();
  for (const q of questions) {
    if (picked.length === 2) break;
    if (usedBlocks.has(q.block)) continue; // 2 вопроса — из разных блоков
    picked.push(q);
    usedBlocks.add(q.block);
  }
  // Если блоков не хватило — добираем вопросами, но без повтора блока при возможности.
  for (const q of questions) {
    if (picked.length === 2) break;
    if (picked.some((p) => p.id === q.id)) continue;
    picked.push(q);
  }
  if (problems.length > 0) picked.push(pick(problems, rng));

  return { id: ticketId, scope, items: picked };
}

/** DTO элемента билета. При revealed = false гарантированно вырезает спойлеры. */
export function toBlindItemDTO(
  item: TicketItem,
  revealed: boolean,
): Record<string, unknown> {
  if (revealed) {
    return {
      id: item.id,
      kind: item.kind,
      block: item.block,
      topicLabel: item.topicLabel,
      lawName: item.lawName,
      mediumBadge: item.mediumBadge,
      misconceptionId: item.misconceptionId,
      hints: [...item.hints],
      answer: item.answer,
      prompt: item.prompt,
      difficulty: item.difficulty,
      scope: item.scope,
    };
  }
  // Слепой DTO: только безопасные поля. Спойлеры не попадают даже как undefined-ключи.
  return {
    id: item.id,
    kind: item.kind,
    prompt: item.prompt,
    difficulty: item.difficulty,
  };
}

/** DTO всего билета. */
export function toBlindTicketDTO(ticket: Ticket, revealed: boolean): Record<string, unknown> {
  return {
    id: ticket.id,
    scope: ticket.scope,
    items: ticket.items.map((i) => toBlindItemDTO(i, revealed)),
  };
}