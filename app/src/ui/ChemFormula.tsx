/** Единственный путь рендера формул: KaTeX (throwOnError) + <ChemFormula/>.
 *  Никаких сырых `$...$` и текстовых формул в UI. */
import { useMemo } from 'react';
import katex from 'katex';

export interface ChemFormulaProps {
  tex: string;
  /** Блочный режим ($$…$$). */
  block?: boolean;
  className?: string;
}

export function ChemFormula({ tex, block = false, className }: ChemFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: true,
        displayMode: block,
        output: 'htmlAndMathml',
      });
    } catch {
      // Невалидная TeX-строка не должна ронять экран: показываем исходник как текст.
      return null;
    }
  }, [tex, block]);

  if (html === null) {
    return (
      <code className={className} style={{ color: 'var(--coral)' }}>
        {tex}
      </code>
    );
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
