/** Автопроверка физики справочных данных (7 инвариантов ТЗ №2).
 *
 *  Тест сознательно проверяет НЕ «согласованность, которую я сам вписал», а физические
 *  требования: второе начало считается из S° вещества и S° простых веществ
 *  (для ионов — с компенсацией условной шкалы S°(H⁺) = 0), а не из заранее
 *  подогнанного ΔfS°.
 */

import { describe, it, expect } from 'vitest';
import {
  THERMO_TABLE,
  ELEMENT_ENTROPY,
  INDICATORS_TABLE,
  KIELLAND_TABLE,
  KA_TABLE,
  KB_TABLE,
  KS_TABLE,
  POTENTIALS_TABLE,
  REACTION_ORDERS_TABLE,
  ERRATA_ALLOWLIST,
  SECOND_LAW_EXEMPT,
  REFERENCE_PROVENANCE,
  PHYSIOLOGICAL_37C,
  SILVER_CHLORIDE_ELECTRODE,
  silverChlorideReferenceV,
  entropyOfFormation_J_per_K,
  secondLawResidual_kJ,
  isDocumentedErratum,
  ionicStrength,
  type ThermoEntry,
} from './referenceData.js';

const STANDARD_ELEMENT_FORMULAS = ['O2', 'H2', 'C', 'N2', 'Ca', 'Fe'];

describe('referenceData: инвариант I — энтропия', () => {
  it('S° > 0 для всех нейтральных веществ (ионы — с условной шкалой, проверяются отдельно)', () => {
    const neutral = THERMO_TABLE.filter((e) => !e.z);
    console.log(`нейтральных записей: ${neutral.length}, min S° = ${Math.min(...neutral.map((e) => e.S_J_per_K))}`);
    for (const e of neutral) expect(e.S_J_per_K, `${e.formula} S°`).toBeGreaterThan(0);
  });

  it('S°(г) > S°(ж) > S°(тв) для воды (единственное соединение с тремя состояниями)', () => {
    const byState = (st: string) => THERMO_TABLE.filter((e) => e.formula === 'H2O' && e.state === st)[0];
    const g = byState('g');
    const l = byState('l');
    const s = byState('s');
    expect(g && l && s).toBeTruthy();
    console.log(`H2O: S°(г)=${g.S_J_per_K} > S°(ж)=${l.S_J_per_K} > S°(тв)=${s.S_J_per_K}`);
    expect(g.S_J_per_K).toBeGreaterThan(l.S_J_per_K);
    expect(l.S_J_per_K).toBeGreaterThan(s.S_J_per_K);
  });
});

describe('referenceData: инвариант II — стандартные простые вещества', () => {
  it('ΔfH° = 0 и ΔfG° = 0 для O2, H2, C(графит), N2, Ca, Fe', () => {
    for (const formula of STANDARD_ELEMENT_FORMULAS) {
      const row = THERMO_TABLE.find((e) => e.formula === formula && e.elements[formula === 'C' ? 'C' : formula] === 1);
      expect(row, `строка для ${formula}`).toBeTruthy();
      expect(row!.dHf_kJ, `${formula} ΔfH°`).toBe(0);
      expect(row!.dGf_kJ, `${formula} ΔfG°`).toBe(0);
    }
  });
});

describe('referenceData: инвариант III — второе начало', () => {
  it('|ΔfG° − (ΔfH° − T·ΔfS°)| < 2.5 кДж/моль для всех записей (кроме документированных опечаток)', () => {
    const exempt = new Set(SECOND_LAW_EXEMPT);
    let checked = 0;
    for (const e of THERMO_TABLE) {
      if (exempt.has(e.name) || exempt.has(e.id)) continue;
      const residual = secondLawResidual_kJ(e, 298.15);
      checked++;
      expect(residual, `${e.formula} (${e.state}): ΔfG° vs второе начало`).toBeLessThan(2.5);
    }
    console.log(`проверено вторым началом: ${checked} из ${THERMO_TABLE.length}`);
    expect(checked).toBeGreaterThanOrEqual(60);
  });

  it('поправка условной шкалы S°(H⁺)=0 воспроизводит справочные ΔfS° ионов', () => {
    // Na⁺: ΔfS° = S°(Na⁺) − S°(Na) + 0.5·(+1)·S°(H₂) = 59.0 − 51.21 + 65.34 = 73.13
    const na = THERMO_TABLE.find((e) => e.id === 'Na_aq')!;
    expect(entropyOfFormation_J_per_K(na)).toBeCloseTo(73.13, 1);
    // Cl⁻: 56.5 − 0.5·223.07 + 0.5·(−1)·130.68 = −120.38
    const cl = THERMO_TABLE.find((e) => e.id === 'Cl_aq')!;
    expect(entropyOfFormation_J_per_K(cl)).toBeCloseTo(-120.38, 1);
    // OH⁻: −10.75 − 0.5·205.15 − 0.5·130.68 − 0.5·130.68 = −244.0
    const oh = THERMO_TABLE.find((e) => e.id === 'OH_aq')!;
    expect(entropyOfFormation_J_per_K(oh)).toBeCloseTo(-244.0, 1);
  });

  it('механизм исключения работает (документированная опечатка тристеарина пропускается)', () => {
    const synthetic: ThermoEntry = {
      id: 'tristearin_synthetic',
      formula: 'C57H110O6',
      name: 'тристеарин C57H110O6(тв)',
      state: 's',
      dHf_kJ: -2828.4,
      dGf_kJ: -100.0, // заведомо несогласовано — как в опечатке скана
      S_J_per_K: 1063.0,
      elements: { C: 57, H2: 55, O2: 3 },
      condition: 'standard_25C',
      provenance: 'standard_reference',
    };
    const residual = secondLawResidual_kJ(synthetic, 298.15);
    console.log(`тристеарин (синтетика): невязка = ${residual.toFixed(1)} кДж/моль → исключается по SECOND_LAW_EXEMPT`);
    expect(residual).toBeGreaterThan(2.5); // невязка реальна
    expect(SECOND_LAW_EXEMPT).toContain('тристеарин C57H110O6(тв)'); // и он в списке исключений
    expect(isDocumentedErratum('Табл. 3', 'тристеарин C57H110O6(тв)')).toBe(true);
  });
});

describe('referenceData: инвариант IV — Ka ⇄ pKa', () => {
  it('|pKa + lg(Ka)| <= 0.02 по всем ступеням', () => {
    for (const a of KA_TABLE) {
      expect(a.Kas.length).toBe(a.pKas.length);
      for (let i = 0; i < a.Kas.length; i++) {
        const derived = -Math.log10(a.Kas[i]);
        expect(Math.abs(a.pKas[i] - derived), `${a.formula} ступень ${i + 1}`).toBeLessThanOrEqual(0.02);
      }
    }
    console.log(`кислот проверено: ${KA_TABLE.length}`);
  });

  it('pKa строго возрастает по ступеням (pKa1 < pKa2 < pKa3)', () => {
    for (const a of KA_TABLE) {
      for (let i = 1; i < a.pKas.length; i++) {
        expect(a.pKas[i], `${a.formula}: pKa${i} < pKa${i + 1}`).toBeGreaterThan(a.pKas[i - 1]);
      }
    }
  });

  it('Kb ⇄ pKb согласованы', () => {
    for (const b of KB_TABLE) {
      expect(Math.abs(b.pKb - -Math.log10(b.Kb)), `${b.formula} pKb`).toBeLessThanOrEqual(0.02);
    }
  });
});

describe('referenceData: инвариант V — индикаторы', () => {
  it('pT ∈ [pHmin, pHmax] для всех индикаторов Табл. 1', () => {
    for (const ind of INDICATORS_TABLE) {
      expect(ind.pT, `${ind.name}: pT=${ind.pT} в [${ind.pHmin}, ${ind.pHmax}]`).toBeGreaterThanOrEqual(ind.pHmin);
      expect(ind.pT, `${ind.name}: pT=${ind.pT} в [${ind.pHmin}, ${ind.pHmax}]`).toBeLessThanOrEqual(ind.pHmax);
      expect(ind.pHmax).toBeGreaterThan(ind.pHmin);
    }
    console.log(`индикаторов: ${INDICATORS_TABLE.length}`);
  });
});

describe('referenceData: инвариант VI — коэффициенты активности Килланда', () => {
  it('f монотонно убывает с ростом I при I <= 0.1', () => {
    const sorted = [...KIELLAND_TABLE].sort((a, b) => a.I - b.I);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].f1, `f1 при I=${sorted[i].I}`).toBeLessThan(sorted[i - 1].f1);
      expect(sorted[i].f2, `f2 при I=${sorted[i].I}`).toBeLessThan(sorted[i - 1].f2);
      expect(sorted[i].f3, `f3 при I=${sorted[i].I}`).toBeLessThan(sorted[i - 1].f3);
    }
  });

  it('f(z=1) > f(z=2) > f(z=3) при фиксированной I', () => {
    for (const row of KIELLAND_TABLE) {
      expect(row.f1, `I=${row.I}`).toBeGreaterThan(row.f2);
      expect(row.f2, `I=${row.I}`).toBeGreaterThan(row.f3);
      expect(row.f3).toBeGreaterThan(0);
    }
  });

  it('ионная сила считается по I = 0.5·Σ C·z² (плазма: 0.154)', () => {
    // Стандартный электролитный состав плазмы (ммоль/л): Na⁺ 142, K⁺ 4, Ca²⁺ 2.5, Mg²⁺ 1,
    // Cl⁻ 104, HCO₃⁻ 24, HPO₄²⁻ 1, SO₄²⁻ 0.5, органические кислоты 5, белковые анионы 8 (z≈1).
    const I = ionicStrength([
      { C: 0.142, z: 1 },
      { C: 0.004, z: 1 },
      { C: 0.0025, z: 2 },
      { C: 0.001, z: 2 },
      { C: 0.104, z: -1 },
      { C: 0.024, z: -1 },
      { C: 0.001, z: -2 },
      { C: 0.0005, z: -2 },
      { C: 0.005, z: -1 },
      { C: 0.008, z: -1 },
    ]);
    console.log(`I(плазма) = ${I.toFixed(4)} M (справочно 0.154)`);
    expect(I).toBeCloseTo(PHYSIOLOGICAL_37C.plasmaIonicStrength, 3);
  });
});

describe('referenceData: инвариант VII — ERRATA_ALLOWLIST', () => {
  const REQUIRED: [string, string, string][] = [
    ['Табл. 3', 'CaCO3(тв)', 'ΔfH°'],
    ['Табл. 3', 'глицилглицин(aq)', 'ΔfG°'],
    ['Табл. 3', 'NH3(водн)', 'ΔfG°'],
    ['Табл. 3', 'NH4+(водн)', 'S°'],
    ['Табл. 3', 'тристеарин C57H110O6(тв)', 'ΔfG° / S°'],
    ['Табл. 8', 'Ag+/Ag', 'φ°'],
    ['Табл. 8', 'Ag, AgCl | KCl', 'φ°'],
    ['Табл. 8', 'SO4^2- + 4H+ / SO2 + 2H2O', 'φ°'],
  ];

  it('все известные опечатки присутствуют и заполнены', () => {
    for (const [table, subject, field] of REQUIRED) {
      const found = ERRATA_ALLOWLIST.find((e) => e.table === table && e.subject === subject && e.field === field);
      expect(found, `опечатка ${table}/${subject}/${field}`).toBeTruthy();
      expect(found!.scanValue.length).toBeGreaterThan(0);
      expect(found!.correctedValue.length).toBeGreaterThan(0);
      expect(found!.note.length).toBeGreaterThan(0);
    }
    console.log(`документированных опечаток: ${ERRATA_ALLOWLIST.length}`);
  });

  it('SECOND_LAW_EXEMPT ⊆ субъекты ERRATA_ALLOWLIST', () => {
    const subjects = new Set(ERRATA_ALLOWLIST.map((e) => e.subject));
    for (const s of SECOND_LAW_EXEMPT) expect(subjects.has(s), `${s} объявлен исключением`).toBe(true);
  });

  it('исправленные значения реально внесены в таблицы (а не только в allowlist)', () => {
    const caco3 = THERMO_TABLE.find((e) => e.id === 'CaCO3_s')!;
    expect(caco3.dHf_kJ).toBeCloseTo(-1206.92, 2);
    expect(THERMO_TABLE.find((e) => e.id === 'glycylglycine_aq')!.dGf_kJ).toBeCloseTo(-492.1, 1);
    expect(THERMO_TABLE.find((e) => e.id === 'NH3_aq')!.dGf_kJ).toBeCloseTo(-26.7, 1);
    expect(THERMO_TABLE.find((e) => e.id === 'NH4_aq')!.S_J_per_K).toBeCloseTo(113.4, 1);
    const ag = POTENTIALS_TABLE.find((e) => e.id === 'Ag_Ag')!;
    expect(ag.E0_pimu).toBeCloseTo(0.8, 3);
    expect(ag.E0_iupac).toBeCloseTo(0.7996, 4);
    expect(POTENTIALS_TABLE.find((e) => e.id === 'SO4_SO2')!.E0_pimu).toBeCloseTo(0.17, 2);
  });

  it('Ag,AgCl|KCl разведены: 0.222 (a(Cl⁻)=1) vs насыщ. KCl 0.201/0.197 + локальный оверрайд', () => {
    expect(SILVER_CHLORIDE_ELECTRODE.E0_AgCl_Ag).toBe(0.222);
    expect(silverChlorideReferenceV('pimu')).toBe(0.201);
    expect(silverChlorideReferenceV('iupac')).toBe(0.197);
    // оверрайд: в условии ПИМУ явно задан 1 M KCl или +0.222 В
    expect(silverChlorideReferenceV('pimu', { explicitKCl1M: true })).toBe(0.222);
    expect(silverChlorideReferenceV('iupac', { explicitE0_222: true })).toBe(0.222);
  });

  it('физиологические константы 37 °C внесены', () => {
    expect(PHYSIOLOGICAL_37C.pKw).toBe(13.62);
    expect(PHYSIOLOGICAL_37C.pK1_HCO3).toBe(6.1);
    expect(PHYSIOLOGICAL_37C.pK2_HPO4).toBe(6.8);
    expect(PHYSIOLOGICAL_37C.T_K).toBeCloseTo(310.15, 2);
  });

  it('условие проставлено во всех таблицах, а происхождение данных задекларировано', () => {
    for (const e of THERMO_TABLE) expect(['standard_25C', 'physiological_37C']).toContain(e.condition);
    for (const k of KA_TABLE) expect(k.condition).toBe('standard_25C');
    for (const k of KS_TABLE) {
      expect(k.Ks).toBeGreaterThan(0);
      expect(k.cation.count).toBeGreaterThan(0);
      expect(k.anion.count).toBeGreaterThan(0);
    }
    for (const o of REACTION_ORDERS_TABLE) expect(o.order).toBeGreaterThanOrEqual(0);
    expect(Object.keys(ELEMENT_ENTROPY).length).toBeGreaterThanOrEqual(20);
    expect(REFERENCE_PROVENANCE.pimuAppendixScan).toBe(false);
  });
});
