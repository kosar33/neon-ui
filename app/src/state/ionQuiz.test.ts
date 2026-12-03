import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  buildIonQuizQuestion,
  classifyIonGroup,
  getIonQuizItems,
  ionToTex,
} from './ionQuiz';

describe('Тренажёр 22 качественных реакций ионов (№36–45)', () => {
  it('покрывает все 22 иона и корректно раскладывает их по блокам EXT_BIO_S / D / P', () => {
    const all = getIonQuizItems('ALL');
    expect(all.length).toBe(22);

    const s = getIonQuizItems('EXT_BIO_S');
    const d = getIonQuizItems('EXT_BIO_D');
    const p = getIonQuizItems('EXT_BIO_P');
    expect(s.length).toBe(5);
    expect(d.length).toBe(6);
    expect(p.length).toBe(11);
    expect(s.length + d.length + p.length).toBe(22);

    expect(classifyIonGroup('Ca2+')).toBe('EXT_BIO_S');
    expect(classifyIonGroup('Fe3+')).toBe('EXT_BIO_D');
    expect(classifyIonGroup('PO4^3-')).toBe('EXT_BIO_P');
  });

  it('генерирует 4 уникальных варианта того же типа (катион/анион) в обоих режимах', () => {
    const all = getIonQuizItems('ALL');
    for (const item of all) {
      for (const mode of ['guessIon', 'guessEffect'] as const) {
        const q = buildIonQuizQuestion(item, mode, 1);
        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.options[q.correctIndex].id).toBe(item.ion);

        const labels = new Set(q.options.map((o) => o.label));
        expect(labels.size).toBe(4);
      }
    }
  });

  it('в режиме «Угадай ион» эффект реакции не содержит формулу-спойлер целевого иона', () => {
    for (const item of getIonQuizItems('ALL')) {
      const q = buildIonQuizQuestion(item, 'guessIon', 0);
      const effectPart = q.promptMain.split('→')[1] ?? '';
      expect(effectPart.trim().length).toBeGreaterThan(3);
      // Проверяем, что после стрелки «→» нет латинских формул продуктов вроде Na[...], Cu(...), AgCl, Fe(...), BaSO4
      expect(effectPart, `spoiler leak in ${item.ion}: ${effectPart}`).not.toMatch(/[A-Z][a-z]?(?:\d|\[|\(|[₀-₉]|[↓↑])/);
    }
  });

  it('все TeX-записи 22 ионов рендерятся в KaTeX без ошибок', () => {
    for (const item of getIonQuizItems('ALL')) {
      const tex = ionToTex(item.ion);
      expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow();
    }
  });
});
