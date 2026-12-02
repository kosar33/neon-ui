/** Тесты генератора билетов: баланс (2 вопроса из разных блоков + 1 задача),
 *  учёт examScope и Anti-Spoiler (сериализованный JSON не содержит утечек). */

import { describe, it, expect } from 'vitest';
import {
  buildTicket,
  toBlindItemDTO,
  toBlindTicketDTO,
  SPOILER_FIELDS,
  type TicketItem,
} from './ticketGenerator.js';

const mk = (over: Partial<TicketItem>): TicketItem => ({
  id: over.id ?? 'X',
  kind: over.kind ?? 'question',
  block: over.block ?? 'Т1',
  topicLabel: over.topicLabel ?? 'ТЕМА-СПОЙЛЕР',
  lawName: over.lawName ?? 'ЗАКОН-СПОЙЛЕР',
  mediumBadge: over.mediumBadge ?? 'СРЕДА-СПОЙЛЕР',
  misconceptionId: over.misconceptionId ?? 'МИС-СПОЙЛЕР',
  hints: over.hints ?? ['ПОДСКАЗКА-СПОЙЛЕР'],
  answer: over.answer ?? 'ОТВЕТ-СПОЙЛЕР',
  prompt: over.prompt ?? 'Вопрос: чему равно pH?',
  scope: over.scope ?? 'both',
  difficulty: over.difficulty ?? 2,
});

const POOL: TicketItem[] = [
  mk({ id: 'q1', block: 'Т1', kind: 'question' }),
  mk({ id: 'q2', block: 'Т4', kind: 'question' }),
  mk({ id: 'q3', block: 'Т8', kind: 'question' }),
  mk({ id: 'p1', block: 'Т6', kind: 'problem' }),
  mk({ id: 'p2', block: 'Т10', kind: 'problem' }),
  mk({ id: 'x1', block: 'Т1', kind: 'question', scope: 'extended45' }),
];

/** Детерминированный ГПСЧ (mulberry32) — чтобы тест был воспроизводим. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('ticketGenerator: баланс билета', () => {
  it('2 вопроса из разных блоков + 1 задача', () => {
    const t = buildTicket(POOL, 'core32', mulberry32(42));
    const qs = t.items.filter((i) => i.kind === 'question');
    const ps = t.items.filter((i) => i.kind === 'problem');
    console.log(`PROBE билет: всего = ${t.items.length}, вопросов = ${qs.length} (блоки ${qs.map((q) => q.block).join(', ')}), задач = ${ps.length}`);
    expect(t.items.length).toBe(3);
    expect(qs.length).toBe(2);
    expect(ps.length).toBe(1);
    expect(qs[0].block).not.toBe(qs[1].block); // разные блоки
  });

  it('соблюдает examScope: в core32 нет extended-элементов', () => {
    for (let seed = 0; seed < 20; seed++) {
      const t = buildTicket(POOL, 'core32', mulberry32(seed));
      console.log(`PROBE scope core32 (seed ${seed}): ${t.items.map((i) => `${i.id}/${i.scope}`).join(', ')}`);
      expect(t.items.some((i) => i.id === 'x1')).toBe(false);
    }
    const ext = buildTicket(POOL, 'extended45', mulberry32(7));
    expect(ext.scope).toBe('extended45');
    // extended45 включает базовые (core32) и расширенные вопросы.
    const extPool: TicketItem[] = [
      mk({ id: 'b1', block: 'Т1', kind: 'question', scope: 'core32' }),
      mk({ id: 'b2', block: 'Т4', kind: 'question', scope: 'core32' }),
      mk({ id: 'e1', block: 'EXT', kind: 'question', scope: 'extended45' }),
      mk({ id: 'p1', block: 'Т6', kind: 'problem' }),
    ];
    const seen = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) {
      buildTicket(extPool, 'extended45', mulberry32(seed)).items.forEach((i) => seen.add(i.id));
    }
    expect(seen.has('b1') && seen.has('b2') && seen.has('e1')).toBe(true);
  });

  it('детерминированность: один seed → один и тот же билет', () => {
    const a = buildTicket(POOL, 'core32', mulberry32(1)).items.map((i) => i.id);
    const b = buildTicket(POOL, 'core32', mulberry32(1)).items.map((i) => i.id);
    console.log(`PROBE детерминизм: ${a.join(',')} == ${b.join(',')}`);
    expect(a).toEqual(b);
  });
});

describe('ticketGenerator: Anti-Spoiler', () => {
  it('revealed = false: JSON не содержит ни одного спойлера', () => {
    const dto = toBlindItemDTO(POOL[0], false);
    const json = JSON.stringify(dto);
    console.log(`PROBE слепой DTO: ${json}`);
    for (const f of SPOILER_FIELDS) {
      expect(Object.prototype.hasOwnProperty.call(dto, f), `поле ${f} не должно быть в DTO`).toBe(false);
    }
    for (const s of ['ТЕМА-СПОЙЛЕР', 'ЗАКОН-СПОЙЛЕР', 'СРЕДА-СПОЙЛЕР', 'МИС-СПОЙЛЕР', 'ПОДСКАЗКА-СПОЙЛЕР', 'ОТВЕТ-СПОЙЛЕР']) {
      expect(json.includes(s), `утечка «${s}»`).toBe(false);
    }
    expect(json).toContain('Вопрос: чему равно pH?'); // безопасный текст остаётся
  });

  it('revealed = true: спойлеры присутствуют', () => {
    const dto = toBlindItemDTO(POOL[0], true);
    const json = JSON.stringify(dto);
    console.log(`PROBE открытый DTO содержит спойлеры: ${json.includes('ОТВЕТ-СПОЙЛЕР') && json.includes('ТЕМА-СПОЙЛЕР')}`);
    for (const f of SPOILER_FIELDS) {
      if (f === 'misconceptionId') continue; // может быть undefined — проверяем только наличие ключа
      expect(Object.prototype.hasOwnProperty.call(dto, f), `поле ${f} должно быть`).toBe(true);
    }
    expect(json).toContain('ОТВЕТ-СПОЙЛЕР');
    expect(json).toContain('ТЕМА-СПОЙЛЕР');
  });

  it('слепой билет целиком: утечек нет, структура сохранена', () => {
    const t = buildTicket(POOL, 'core32', mulberry32(3));
    const blind = JSON.stringify(toBlindTicketDTO(t, false));
    console.log(`PROBE слепой билет: ${blind}`);
    for (const s of ['ТЕМА-СПОЙЛЕР', 'ЗАКОН-СПОЙЛЕР', 'СРЕДА-СПОЙЛЕР', 'МИС-СПОЙЛЕР', 'ПОДСКАЗКА-СПОЙЛЕР', 'ОТВЕТ-СПОЙЛЕР']) {
      expect(blind.includes(s), `утечка «${s}»`).toBe(false);
    }
    const parsed = JSON.parse(blind) as { items: unknown[] };
    expect(parsed.items.length).toBe(3);
    const open = JSON.stringify(toBlindTicketDTO(t, true));
    expect(open).toContain('ОТВЕТ-СПОЙЛЕР');
  });

  it('список SPOILER_FIELDS ровно 6 полей (контракт Anti-Spoiler)', () => {
    console.log(`PROBE контракт: ${SPOILER_FIELDS.join(', ')}`);
    expect(SPOILER_FIELDS.length).toBe(6);
    expect([...SPOILER_FIELDS].sort()).toEqual(
      ['answer', 'hints', 'lawName', 'mediumBadge', 'misconceptionId', 'topicLabel'].sort(),
    );
  });
});