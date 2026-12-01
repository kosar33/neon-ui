import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { TEX } from './tex';
import { EXTRA_THEORY_SKELETONS } from '../data/pimuExtraBank';
import { FORMULA_TEX } from '../data/pimuExamBank';

/* Гарантия «100% без ошибок рендеринга»: каждая TeX-строка курса
 * прогоняется через KaTeX с throwOnError:true. Сырых $...$ и \ce{} нет. */

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (/\.(tsx?|ts)$/.test(e.name) && !e.name.endsWith('.test.ts')) out.push(p);
  }
  return out;
}

const SRC = fileURLToPath(new URL('../', import.meta.url));

function collectTex(): string[] {
  const set = new Set<string>([
    ...Object.values(TEX),
    ...Object.values(FORMULA_TEX),
    ...EXTRA_THEORY_SKELETONS.flatMap((s) => s.formulasLatex),
  ]);
  for (const file of walk(SRC)) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/tex="([^"]+)"/g)) set.add(m[1]);
    for (const m of src.matchAll(/tex=\{`([^`]+)`\}/g)) set.add(m[1]);
    for (const m of src.matchAll(/String\.raw`([^`]+)`/g)) set.add(m[1]);
  }
  // динамические вставки ${...} заменяем числом-образцом
  return [...set].map((s) => s.replace(/\$\{[^}]+\}/g, '1'));
}

describe('KaTeX: все формулы курса рендерятся без ошибок', () => {
  const all = collectTex();
  it('собрано достаточно формул для проверки', () => {
    expect(all.length).toBeGreaterThan(20);
  });
  for (const [i, tex] of all.entries()) {
    it(`формула #${i}: ${tex.slice(0, 60)}`, () => {
      expect(() =>
        katex.renderToString(tex, { throwOnError: true, strict: false, displayMode: true }),
      ).not.toThrow();
    });
  }
  it('запрещённых сырых маркеров нет в DOM-строках', () => {
    for (const tex of all) {
      expect(tex.includes('\\ce{')).toBe(false);
    }
  });
});