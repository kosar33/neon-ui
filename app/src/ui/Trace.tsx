/** Пошаговый разбор StepTrace ядра: формулы — только KaTeX. */
import type { StepTrace } from '../core/tokens';
import { Rich } from './Rich';

export function Trace({ trace }: { trace: StepTrace[] }) {
  return (
    <ol className="steps">
      {trace.map((s, i) => (
        <li key={i}>
          <div>
            <strong>{s.meaning}</strong>
            {s.symbolic.length ? (
              <div>
                <Rich tokens={s.symbolic} />
              </div>
            ) : null}
          </div>
          <span>
            <Rich tokens={s.substitution} />
            {s.result.length ? ' → ' : ''}
            <Rich tokens={s.result} />
          </span>
        </li>
      ))}
    </ol>
  );
}
