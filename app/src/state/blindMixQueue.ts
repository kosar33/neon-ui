/** Чистый движок очереди неразрывных контрастных пар-двойников (2k, 2k+1) для «Слепого микса»:
 *  - Каждая пара идёт вместе как единый блок (А + Б);
 *  - При ошибке хотя бы в одной из половин пара повторно вставляется в очередь
 *    с лагом >= 2 позиций и в перевёрнутом порядке (inverted: true → сначала Б, затем А),
 *    чтобы закреплялось именно различение законов, а не заучивание позиции. */
import type { ContrastTwinItem } from './blindMixData';

export interface TwinQueueEntry {
  uid: string;
  pairId: string;
  inverted: boolean;
  retryNumber: number;
}

export function createInitialTwinQueue(pairs: ContrastTwinItem[]): TwinQueueEntry[] {
  return pairs.map((p) => ({
    uid: `${p.id}-0`,
    pairId: p.id,
    inverted: false,
    retryNumber: 0,
  }));
}

/** Вставляет неудавшуюся пару повторно с лагом >= 2 и перевёрнутым порядком (B/A). */
export function scheduleTwinRetry(
  queue: TwinQueueEntry[],
  currentIdx: number,
  entry: TwinQueueEntry,
  minLag = 2,
): TwinQueueEntry[] {
  const nextRetry = entry.retryNumber + 1;
  // Защита от бесконечных повторов в одной сессии (макс 2 пересдачи пары)
  if (nextRetry > 2) return queue;
  // Не дублируем, если такая пересдача уже стоит впереди в очереди
  const alreadyQueued = queue
    .slice(currentIdx + 1)
    .some((e) => e.pairId === entry.pairId && e.retryNumber === nextRetry);
  if (alreadyQueued) return queue;

  const insertAt = Math.min(queue.length, currentIdx + 1 + Math.max(2, minLag));
  const retryEntry: TwinQueueEntry = {
    uid: `${entry.pairId}-retry-${nextRetry}`,
    pairId: entry.pairId,
    inverted: !entry.inverted,
    retryNumber: nextRetry,
  };
  const next = [...queue];
  next.splice(insertAt, 0, retryEntry);
  return next;
}
