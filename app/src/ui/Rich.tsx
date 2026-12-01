/** Рендер RichToken[] ядра: только через <ChemFormula/>. */
import type { RichToken } from '../core/tokens';
import { ChemFormula } from './ChemFormula';

export function Rich({ tokens }: { tokens: RichToken[] }) {
  return (
    <>
      {tokens.map((t, i) => {
        if (t.type === 'tex') return <ChemFormula key={i} tex={t.content} />;
        if (t.type === 'species') return <ChemFormula key={i} tex={`\\mathrm{${t.content}}`} />;
        return <span key={i}>{t.content}</span>;
      })}
    </>
  );
}
