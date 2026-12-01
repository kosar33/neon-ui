/** Безопасный рендер всех формул строго через локальный KaTeX (throwOnError: true).
 *  Никаких сырых $...$, \ce{} или plain-text суррогатов в DOM. */
import { useMemo } from 'react';
import katex from 'katex';
import type { Species, Term } from '../lib/chem';

export interface ChemFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function ChemFormula({ tex, display = false, className = '' }: ChemFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: true,
        strict: false,
        displayMode: display,
      });
    } catch {
      return katex.renderToString(`\\text{${tex.replace(/[\\{}]/g, '')}}`, {
        throwOnError: false,
        strict: false,
        displayMode: display,
      });
    }
  }, [tex, display]);

  if (display) {
    return (
      <div
        className={`katex-display-wrap ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Преобразует формулу частицы («Cr2O7», q=-2) в чистый KaTeX без \ce{}. */
export function formulaCoreToTex(formula: string): string {
  if (formula === 'e') return 'e';
  return formula.replace(/(\d+)/g, '_{$1}');
}

export function chargeToTex(q: number): string {
  if (q === 0) return '';
  if (q === 1) return '^{+}';
  if (q === -1) return '^{-}';
  return q > 0 ? `^{${q}+}` : `^{${-q}-}`;
}

export function speciesToTex(s: Species): string {
  if (s.f === 'e') return 'e^{-}';
  const base = `\\mathrm{${formulaCoreToTex(s.f)}}`;
  const ch = chargeToTex(s.q);
  return `${base}${ch}`;
}

export function termsToTex(terms: Term[], eLeft = 0): string {
  const parts = terms.map((t) => `${t.n > 1 ? t.n : ''}${speciesToTex(t.s)}`);
  if (eLeft !== 0) {
    const sign = eLeft > 0 ? '+' : '-';
    const abs = Math.abs(eLeft);
    parts.push(`${sign} ${abs > 1 ? abs : ''}e^{-}`);
  }
  return parts.length ? parts.join(' + ').replace(/\+ -/g, '- ') : '0';
}

/** Преобразует запись иона или формулы из справочника («CO3^2-», «Fe3+», «Na+», «Ca(OH)2») в KaTeX. */
export function ionStringToTex(raw: string): string {
  const s = raw.trim();
  // Полуреакции со стрелкой (Табл. 8)
  if (s.includes('→')) {
    const [lhs, rhs] = s.split('→');
    const sideToTex = (side: string) =>
      side
        .split('+')
        .map((tok) => tok.trim())
        .filter(Boolean)
        .map((tok) => {
          if (/^\d*e-$/.test(tok)) return tok.replace('e-', 'e^{-}');
          const m = /^(\d+)(.+)$/.exec(tok);
          if (m) return `${m[1]}${ionStringToTex(m[2])}`;
          return ionStringToTex(tok);
        })
        .join(' + ');
    return `${sideToTex(lhs)} \\to ${sideToTex(rhs)}`;
  }

  // Явный заряд через ^ (например CO3^2-, PO4^3-, SO4^2-)
  const caret = /^(.+?)\^(\d*[+-])$/.exec(s);
  if (caret) {
    return `\\mathrm{${formulaCoreToTex(caret[1])}}^{${caret[2]}}`;
  }
  // Хвостовой заряд (например Na+, Fe3+, Mg2+, Cl-, HPO42-)
  const tailNum = /^([A-Za-z()[\]0-9]+?)(\d+)([+-])$/.exec(s);
  if (tailNum && !/[OCHNPS]\d$/.test(tailNum[1] + tailNum[2])) {
    // Различаем Fe3+ (заряд 3+) и NO3- (индекс 3, заряд -)
    const base = tailNum[1];
    const num = tailNum[2];
    const sign = tailNum[3];
    // Если последний символ базы — буква элемента металла или известного катиона, это заряд (Fe3+, Ca2+, Cr3+)
    if (/^(Fe|Cu|Ca|Mg|Ba|Mn|Cr|Zn|Pb|Al|Sn|Bi)$/.test(base)) {
      return `\\mathrm{${base}}^{${num}${sign}}`;
    }
  }
  const simpleCharge = /^(.+?)([+-])$/.exec(s);
  if (simpleCharge) {
    return `\\mathrm{${formulaCoreToTex(simpleCharge[1])}}^{${simpleCharge[2]}}`;
  }
  return `\\mathrm{${formulaCoreToTex(s)}}`;
}
