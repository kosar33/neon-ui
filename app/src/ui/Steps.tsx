/** Нумерованные шаги .steps. */
export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="steps">
      {items.map((t, i) => (
        <li key={i}>
          <div>{t}</div>
          <span />
        </li>
      ))}
    </ol>
  );
}
