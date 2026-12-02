import { describe, it, expect } from 'vitest';
import { buildTicket } from '../core/ticketGenerator';
import { buildTicketPool } from '../state/session';

// Детерминированность печатной сборки: один и тот же seed даёт один и тот же билет.
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('печатная сборка билетов', () => {
  const pool = buildTicketPool('extended45');

  it('детерминирована: тот же seed → тот же билет', () => {
    const a = buildTicket(pool, 'extended45', seeded(7), 'БИЛЕТ-7');
    const b = buildTicket(pool, 'extended45', seeded(7), 'БИЛЕТ-7');
    expect(a.items.map((i) => i.id)).toEqual(b.items.map((i) => i.id));
  });

  it('каждый билет: 2 вопроса из разных блоков + 1 задача', () => {
    for (let n = 1; n <= 45; n++) {
      const t = buildTicket(pool, 'extended45', seeded(n), `БИЛЕТ-${n}`);
      const qs = t.items.filter((i) => i.kind === 'question');
      const ps = t.items.filter((i) => i.kind === 'problem');
      expect(qs.length).toBe(2);
      expect(ps.length).toBe(1);
      expect(qs[0].block).not.toBe(qs[1].block);
    }
  });
});
