/** Печатная версия: 45 карточек билетов (2 теории + 1 задача) и шпаргалка.
 *  Детерминированная сборка (без случайности), чтобы печать совпадала при каждом открытии.
 *  Вывод через @media print; на экране кнопка «Печать» скрыта при печати. */

import { useMemo } from 'react';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { EXTRA_THEORY_SKELETONS } from '../data/pimuExtraBank';
import { buildTicketPool } from '../state/session';
import { buildTicket, type Ticket, type TicketItem } from '../core/ticketGenerator';

const TICKET_COUNT = 45;

/** Детерминированный ГПСЧ (mulberry32), seed = номер билета. */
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

function buildPrintTickets(): Ticket[] {
  const pool = buildTicketPool('extended45');
  const out: Ticket[] = [];
  for (let n = 1; n <= TICKET_COUNT; n++) {
    out.push(buildTicket(pool, 'extended45', seeded(n), `БИЛЕТ-${n}`));
  }
  return out;
}

function ItemBlock({ item, index }: { item: TicketItem; index: number }) {
  const label = item.kind === 'question' ? `Теория ${index + 1}` : 'Задача';
  return (
    <div className="print-item">
      <div className="print-item-label">{label}</div>
      <div className="print-item-prompt">{item.prompt}</div>
    </div>
  );
}

export function PrintTicketsView() {
  const tickets = useMemo(() => buildPrintTickets(), []);
  const skeletonCount = EXTRA_THEORY_SKELETONS.length;
  const questionCount = EXAM_QUESTIONS_45.length;

  return (
    <div className="print-root">
      <div className="no-print print-toolbar">
        <h2>Печатная версия</h2>
        <p>
          {TICKET_COUNT} билетов · вопросов экзамена: {questionCount} · скелетов ответов: {skeletonCount}
        </p>
        <button type="button" className="btn" onClick={() => window.print()}>
          Печать
        </button>
      </div>

      <section className="print-cheatsheet">
        <h1>Шпаргалка</h1>
        <p>Вопросы экзамена с номерами и темами. Полный текст ответа — в учебнике.</p>
        <ol>
          {EXAM_QUESTIONS_45.map((q) => (
            <li key={q.id}>
              №{q.id}. {q.title}
            </li>
          ))}
        </ol>
      </section>

      {tickets.map((t) => (
        <article key={t.id} className="print-ticket">
          <h2>{t.id}</h2>
          {t.items.map((item, i) => (
            <ItemBlock key={item.id} item={item} index={i} />
          ))}
        </article>
      ))}
    </div>
  );
}
