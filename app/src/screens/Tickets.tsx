/** Генератор билетов: 2 вопроса + 1 задача, слепой DTO. */
import { useMemo, useState } from 'react';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { PHOTO_TASKS_33 } from '../data/pimuExtraBank';
import { buildTicket, toBlindTicketDTO, type TicketItem } from '../core/ticketGenerator';
import { settingsStore, settingsActions } from '../state/settings';

function pool(): TicketItem[] {
  const qs: TicketItem[] = EXAM_QUESTIONS_45.map((q) => ({
    id: `q${q.id}`,
    kind: 'question',
    block: q.topicId,
    topicLabel: q.title,
    lawName: '',
    mediumBadge: '',
    hints: [],
    answer: q.title,
    prompt: q.title,
    scope: q.scope,
    difficulty: 2,
  }));
  const ps: TicketItem[] = PHOTO_TASKS_33.map((t) => ({
    id: `p${t.id}`,
    kind: 'problem',
    block: t.topicId,
    topicLabel: `Задача ${t.id}`,
    lawName: '',
    mediumBadge: '',
    hints: [],
    answer: `${t.expected} ${t.unit}`,
    prompt: t.prompt,
    scope: t.scope,
    difficulty: 2,
  }));
  return [...qs, ...ps];
}

export function Tickets() {
  const st = settingsStore.use();
  const [seed, setSeed] = useState(1);
  const [blind, setBlind] = useState(true);

  const ticket = useMemo(() => {
    let s = seed * 9301 + 49297;
    const rng = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    return buildTicket(pool(), st.scope, rng, `T-${seed}`);
  }, [st.scope, seed]);

  const dto = toBlindTicketDTO(ticket, !blind);
  const items = (dto.items ?? []) as Record<string, unknown>[];

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="spread">
          <strong>Генератор билетов</strong>
          <div className="row">
            <button className={`btn${blind ? ' btn-primary' : ''}`} onClick={() => setBlind(true)}>
              слепой
            </button>
            <button className={`btn${!blind ? ' btn-primary' : ''}`} onClick={() => setBlind(false)}>
              с ответами
            </button>
          </div>
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <button
            className={`btn${st.scope === 'core32' ? ' btn-primary' : ''}`}
            onClick={() => settingsActions.setScope('core32')}
          >
            32
          </button>
          <button
            className={`btn${st.scope === 'extended45' ? ' btn-primary' : ''}`}
            onClick={() => settingsActions.setScope('extended45')}
          >
            45
          </button>
          <button className="btn" onClick={() => setSeed((v) => v + 1)}>
            другой билет
          </button>
        </div>
      </div>

      {items.map((it, i) => (
        <div key={String(it.id)} className="card" style={{ marginTop: 12 }}>
          <div className="muted" style={{ fontSize: 12 }}>
            {i + 1}. {String(it.kind)}
          </div>
          <div style={{ fontSize: 14, marginTop: 2 }}>{String(it.prompt ?? '')}</div>
          {!blind && it.answer ? (
            <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              Ответ: {String(it.answer)}
            </div>
          ) : null}
        </div>
      ))}
    </main>
  );
}
