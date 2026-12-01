/** Пошаговая лента (для коротких алгоритмов без вложенности > 2). */
import type { ReactNode } from 'react';

export interface StepItem {
  title: string;
  body: ReactNode;
}

export function Steps({ items }: { items: StepItem[] }) {
  return (
    <ol className="m-0 list-none space-y-2 p-0">
      {items.map((item, i) => (
        <li key={i} className="card-subtle flex gap-3">
          <span
            className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold"
            style={{ background: 'var(--ac-soft)', color: 'var(--ac)' }}
          >
            {i + 1}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-sm font-semibold">{item.title}</div>
            <div className="text-sm lab-muted">{item.body}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
