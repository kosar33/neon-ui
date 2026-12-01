/** Слепой контроль Дня 7: без подсказок, спойлеры вырезаны toBlindItemDTO. */
import { useMemo, useState } from 'react';
import { EXAM_QUESTIONS_45 } from '../data/pimuExamBank';
import { buildTicket, toBlindTicketDTO, type TicketItem } from '../core/ticketGenerator';
import { settingsStore } from '../state/settings';
import { progressActions, progressStore } from '../state/progress';
import { grade } from '../state/session';
import { Capsule } from '../ui/Capsule';
import { Trace } from '../ui/Trace';

function poolFromQuestions(): TicketItem[] {
  return EXAM_QUESTIONS_45.map((q) => ({
    id: `q${q.id}`,
    kind: 'question' as const,
    block: q.topicId,
    topicLabel: q.title,
    lawName: '',
    mediumBadge: '',
    hints: [],
    answer: q.title,
    prompt: q.title,
    scope: q.scope,
    difficulty: 2 as const,
  }));
}

export function Control() {
  const st = settingsStore.use();
  const pr = progressStore.use();
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<ReturnType<typeof grade> | null>(null);

  const blind = useMemo(() => {
    const t = buildTicket(poolFromQuestions(), st.scope, () => 0.42, 'control-7');
    return toBlindTicketDTO(t, false);
  }, [st.scope]);

  const items = (blind.items ?? []) as { id: string; prompt: string }[];

  return (
    <div>
      <div className="card">
        <div className="spread">
          <strong>Слепой контроль · День 7</strong>
          <span className="muted" style={{ fontSize: 12.5 }}>
            без подсказок
          </span>
        </div>
        <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
          Спойлеры (тема, закон, среда, ответ) вырезаны на уровне DTO — интерфейс их не получает.
        </p>
      </div>

      {items.map((it) => (
        <div key={it.id} className="card" style={{ marginTop: 12 }}>
          <div className="muted" style={{ fontSize: 12 }}>
            {it.id}
          </div>
          <div style={{ fontSize: 14, marginTop: 2 }}>{it.prompt}</div>
          <div className="row" style={{ marginTop: 8 }}>
            <Capsule value={answer} onChange={setAnswer} editable tone="g" placeholder="ответ" />
            <button
              className="btn btn-primary"
              onClick={() => {
                const r = grade(answer, {
                  expectedPimu: Number(answer) || 0,
                  relTol: 0.02,
                  absTol: 1e-9,
                  applicableMisconceptions: [],
                });
                setResult(r);
                progressActions.closeQuestion(Number(it.id.replace(/\D/g, '')) || 0);
              }}
            >
              Проверить
            </button>
          </div>
          {result ? (
            <div className="card" style={{ marginTop: 10 }}>
              <Trace trace={[]} />
              <div className="muted" style={{ fontSize: 13 }}>
                Статус: {result.status}
                {result.misconceptionCode ? ` · ${result.misconceptionCode}` : ''}
              </div>
            </div>
          ) : null}
        </div>
      ))}

      <div className="card" style={{ marginTop: 12 }}>
        <span className="muted" style={{ fontSize: 12.5 }}>
          Закрыто вопросов: {pr.closed.length}
        </span>
      </div>
    </div>
  );
}
