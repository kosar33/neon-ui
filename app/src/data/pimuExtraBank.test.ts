/** Контроль целостности банка «вне книги»: состав, уникальность id, допустимые scope. */

import { describe, it, expect } from 'vitest';
import { PHOTO_TASKS_33, ANALYTICAL_REACTIONS_22, EXTRA_THEORY_SKELETONS } from './pimuExtraBank.js';

describe('pimuExtraBank: целостность', () => {
  it('PHOTO_TASKS_33: ровно 33 задачи, id 1..33 без пропусков и дублей', () => {
    const ids = PHOTO_TASKS_33.map((t) => t.id);
    console.log(`PROBE PHOTO_TASKS_33: ${PHOTO_TASKS_33.length} задач, id ${Math.min(...ids)}..${Math.max(...ids)}`);
    expect(PHOTO_TASKS_33.length).toBe(33);
    expect([...ids].sort((a, b) => a - b)).toEqual(Array.from({ length: 33 }, (_, i) => i + 1));
    for (const t of PHOTO_TASKS_33) {
      expect(['core32', 'extended45'], `id ${t.id}`).toContain(t.scope);
      expect(t.prompt.length, `id ${t.id}`).toBeGreaterThan(0);
      expect(t.unit.length, `id ${t.id}`).toBeGreaterThan(0);
    }
  });

  it('ANALYTICAL_REACTIONS_22: 11 катионов + 11 анионов, уникальные ионы', () => {
    const cations = ANALYTICAL_REACTIONS_22.filter((r) => r.kind === 'cation');
    const anions = ANALYTICAL_REACTIONS_22.filter((r) => r.kind === 'anion');
    console.log(`PROBE ANALYTICAL_REACTIONS_22: всего ${ANALYTICAL_REACTIONS_22.length} (катионов ${cations.length}, анионов ${anions.length})`);
    expect(ANALYTICAL_REACTIONS_22.length).toBe(22);
    expect(cations.length).toBe(11);
    expect(anions.length).toBe(11);
    const ions = ANALYTICAL_REACTIONS_22.map((r) => r.ion);
    expect(new Set(ions).size).toBe(ions.length);
    for (const r of ANALYTICAL_REACTIONS_22) {
      expect(r.reactions.length).toBeGreaterThan(0);
      expect(r.epistemicNote.length).toBeGreaterThan(0);
    }
  });

  it('EXTRA_THEORY_SKELETONS: билеты 10, 11, 22–26, 33–35', () => {
    const ids = EXTRA_THEORY_SKELETONS.map((s) => s.questionId).sort((a, b) => a - b);
    console.log(`PROBE EXTRA_THEORY_SKELETONS: ${ids.length} конспектов, вопросы ${ids.join(',')}`);
    expect(ids).toEqual([10, 11, 22, 23, 24, 25, 26, 33, 34, 35]);
    for (const s of EXTRA_THEORY_SKELETONS) {
      expect(s.formulasLatex.length, `вопрос ${s.questionId}`).toBeGreaterThan(0);
      expect(s.clinicalAnchors.length, `вопрос ${s.questionId}`).toBeGreaterThan(0);
      expect(s.traps.length, `вопрос ${s.questionId}`).toBeGreaterThan(0);
    }
  });

  it('extended45-задачи и конспекты помечены соответствующим scope', () => {
    const ext = PHOTO_TASKS_33.filter((t) => t.scope === 'extended45').map((t) => t.id);
    console.log(`PROBE extended45 в PHOTO_TASKS_33: id ${ext.join(',')}`);
    expect(ext).toEqual([6, 10, 14, 17, 20, 29]);
    expect(EXTRA_THEORY_SKELETONS.filter((s) => s.scope === 'extended45').map((s) => s.questionId)).toEqual([33, 34, 35]);
  });
});
