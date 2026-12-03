/** Полный печатный учебный пакет (#print):
 *  1) 45 детерминированных билетов (2 теории из разных блоков + 1 задача);
 *  2) Все 45 скелетов «Святая Троица билета» с формулами KaTeX, клиническими якорями и ловушками;
 *  3) Сводные таблицы сравнения + 4 межтемных моста-суперузла;
 *  4) Личный лист пойманных ловушек (если накоплены).
 *  На экране доступны переключатели разделов (.no-print); при печати вывод чистый чёрно-белый. */

import { useMemo, useState } from 'react';
import { buildTicket, type Ticket, type TicketItem } from '../core/ticketGenerator';
import {
  COMPARISON_TABLES,
  SYNTHESIS_BRIDGES,
  getTicketSkeleton,
} from '../data/pedagogyPack';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { progressStore } from '../state/progress';
import { buildTicketPool } from '../state/session';
import { useStore } from '../state/store';
import { ChemFormula } from '../ui/ChemFormula';
import { ComparisonTableCard } from '../ui/ComparisonTableCard';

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
  const progress = useStore(progressStore);
  const tickets = useMemo(() => buildPrintTickets(), []);
  const skeletons = useMemo(
    () => EXAM_QUESTIONS_45.map((q) => ({ question: q, skeleton: getTicketSkeleton(q.id) })),
    [],
  );

  const [showTickets, setShowTickets] = useState(true);
  const [showSkeletons, setShowSkeletons] = useState(true);
  const [showTables, setShowTables] = useState(true);
  const [showTraps, setShowTraps] = useState(true);

  return (
    <div className="print-root max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="no-print card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="lab-h1">Печатный пакет к экзамену ПИМУ</h1>
            <p className="m-0 text-sm lab-muted">
              {TICKET_COUNT} билетов · {skeletons.length} скелетов «Святая Троица билета» · {COMPARISON_TABLES.length} сводных таблиц · {SYNTHESIS_BRIDGES.length} мостов-суперузлов
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => {
                window.location.hash = '#archive';
              }}
            >
              ← Вернуться в приложение
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              Печать / Сохранить в PDF
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showSkeletons} onChange={(e) => setShowSkeletons(e.target.checked)} />
            <span>45 скелетов ответов</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showTables} onChange={(e) => setShowTables(e.target.checked)} />
            <span>Таблицы сравнения и мосты</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showTickets} onChange={(e) => setShowTickets(e.target.checked)} />
            <span>45 экзаменационных билетов</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showTraps} onChange={(e) => setShowTraps(e.target.checked)} />
            <span>Личный лист ловушек ({progress.traps.length})</span>
          </label>
        </div>
      </div>

      {/* 1) Оглавление 45 вопросов программы */}
      <section className="print-cheatsheet space-y-3">
        <h2 className="lab-h2">Программа экзамена ПИМУ: 45 вопросов</h2>
        <ol className="space-y-1 pl-5">
          {EXAM_QUESTIONS_45.map((q) => (
            <li key={q.id}>
              №{q.id}. {q.title}
            </li>
          ))}
        </ol>
      </section>

      {/* 2) 45 скелетов «Святая Троица билета» */}
      {showSkeletons && (
        <section className="print-section space-y-4">
          <h2 className="lab-h2">45 скелетов ответов («Святая Троица билета»)</h2>
          <div className="space-y-3">
            {skeletons.map(({ question, skeleton }) => (
              <article key={question.id} className="print-skeleton card-subtle space-y-2 text-sm">
                <div className="font-semibold">
                  Вопрос №{question.id} ({question.topicId}). {question.title}
                </div>
                <p className="m-0">{skeleton.essence}</p>
                {skeleton.formulasLatex.length > 0 && (
                  <div className="flex flex-wrap gap-3 py-1">
                    {skeleton.formulasLatex.map((tex, idx) => (
                      <span key={idx} className="katex-display-wrap">
                        <ChemFormula tex={tex} />
                      </span>
                    ))}
                  </div>
                )}
                {skeleton.clinicalAnchors.length > 0 && (
                  <div className="text-xs lab-muted">
                    <strong>Клиника:</strong> {skeleton.clinicalAnchors.join(' · ')}
                  </div>
                )}
                {skeleton.traps.length > 0 && (
                  <div className="text-xs" style={{ color: 'var(--co)' }}>
                    <strong>Ловушка:</strong> {skeleton.traps.join(' · ')}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 3) Сводные таблицы сравнения + Межтемные мосты-суперузлы */}
      {showTables && (
        <section className="print-section space-y-4">
          <h2 className="lab-h2">Сводные таблицы сравнения</h2>
          <div className="space-y-4">
            {COMPARISON_TABLES.map((table) => (
              <ComparisonTableCard key={table.id} table={table} />
            ))}
          </div>

          <h2 className="lab-h2 pt-2">Межтемные мосты-суперузлы</h2>
          <div className="space-y-3">
            {SYNTHESIS_BRIDGES.map((bridge) => (
              <article key={bridge.id} className="print-skeleton card-subtle space-y-2 text-sm">
                <div className="font-semibold">
                  {bridge.title} ({bridge.requiredTopics.join(' ∩ ')})
                </div>
                <p className="m-0 text-xs lab-muted">{bridge.summary}</p>
                <div className="katex-display-wrap">
                  <ChemFormula tex={bridge.formulaTex} display />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {bridge.links.map((lk, idx) => (
                    <div key={idx}>
                      <strong>{lk.label}:</strong> {lk.detail}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 4) Личный лист пойманных ловушек */}
      {showTraps && progress.traps.length > 0 && (
        <section className="print-section space-y-3">
          <h2 className="lab-h2">Личный лист пойманных ловушек ({progress.traps.length})</h2>
          <div className="space-y-2">
            {progress.traps.map((t) => (
              <article key={t.id} className="print-skeleton card-subtle text-sm space-y-1">
                <div className="font-semibold">
                  {t.taskPrompt} ({t.topicId})
                </div>
                <div className="text-xs lab-muted">Ошибка: «{t.entered}»</div>
                <div>{t.hint}</div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5) 45 детерминированных билетов */}
      {showTickets && (
        <section className="space-y-3">
          <h2 className="lab-h2 no-print">45 экзаменационных билетов</h2>
          {tickets.map((t) => (
            <article key={t.id} className="print-ticket">
              <h2>{t.id}</h2>
              {t.items.map((item, i) => (
                <ItemBlock key={item.id} item={item} index={i} />
              ))}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
