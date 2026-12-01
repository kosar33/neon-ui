/** Отображение пошаговой трассы расчёта StepTrace[] (смысл → формула → подстановка → результат). */
import type { StepTrace } from '../core/tokens';
import { Rich } from './Rich';

export function Trace({ steps, title }: { steps: StepTrace[]; title?: string }) {
  if (!steps.length) return null;
  return (
    <div className="space-y-2.5">
      {title && <div className="text-xs font-semibold uppercase tracking-wider lab-muted">{title}</div>}
      <ol className="m-0 list-none space-y-2 p-0">
        {steps.map((s, idx) => (
          <li key={idx} className="card-subtle space-y-1.5">
            <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              Шаг {idx + 1}. {s.meaning}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <Rich tokens={s.symbolic} />
              <span className="lab-muted">→</span>
              <Rich tokens={s.substitution} />
            </div>
            <div className="text-sm font-semibold" style={{ color: 'var(--ct)' }}>
              <Rich tokens={s.result} />
            </div>
            {s.note && <div className="text-xs lab-muted">{s.note}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}
