/** Рендер RichToken[] (text / tex / species) из core/tokens.ts строго через KaTeX
 *  с округлением длинных дробей (1.1011419249592171 → 1.101). */
import type { RichToken } from '../core/tokens';
import { formatTraceNumber } from '../state/session';
import { ChemFormula, ionStringToTex } from './ChemFormula';

export function Rich({ tokens, className = '' }: { tokens: RichToken[]; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-1 ${className}`}>
      {tokens.map((tok, i) => {
        if (tok.type === 'tex') return <ChemFormula key={i} tex={formatTraceNumber(tok.content)} />;
        if (tok.type === 'species') return <ChemFormula key={i} tex={ionStringToTex(tok.content)} />;
        return <span key={i}>{formatTraceNumber(tok.content)}</span>;
      })}
    </span>
  );
}
