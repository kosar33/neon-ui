import { describe, expect, it } from 'vitest';
import {
  R,
  arrheniusEa,
  barrierPrice,
  budget,
  catalystFactor,
  cToK,
  gammaAtT,
  mbPeak,
  mbShape,
  tailFraction,
  vantHoffFactor,
  mbShapeLog10,
  zoomRightBound,
  massActionQuotient,
  concAtTime,
  halfLife,
  timeToConversion,
  determineOrderFromHalfLives,
  decayFraction,
  decayTime,
  type MassActionSpecies,} from './kinetics';

describe('кинетика: числа методички (стр. 111)', () => {
  it('Пример 5: Ea ≈ 59 892,5 Дж/моль ≈ 59,9 кДж/моль', () => {
    const ea = arrheniusEa(2, cToK(30), cToK(70));
    expect(ea).toBeGreaterThan(59_890);
    expect(ea).toBeLessThan(59_895);
    expect(ea / 1000).toBeCloseTo(59.9, 1);
  });

  it('Пример 5: экономия бюджетов 23,78 → 21,00 = 2,773 ⇒ e^2,773 = 16', () => {
    const ea = arrheniusEa(2, 303, 343);
    const p1 = barrierPrice(ea, 303);
    const p2 = barrierPrice(ea, 343);
    expect(p1).toBeCloseTo(23.78, 1);
    expect(p2).toBeCloseTo(21.0, 1);
    const saved = p1 - p2;
    expect(saved).toBeCloseTo(2.773, 2);
    expect(Math.exp(saved)).toBeCloseTo(16, 0);
  });

  it('Пример 6: e^26 ≈ 1,96·10^11', () => {
    const f = catalystFactor(107_000 - 40_000, 310);
    expect(f).toBeGreaterThan(1.9e11);
    expect(f).toBeLessThan(2.0e11);
    expect(barrierPrice(107_000, 310)).toBeCloseTo(41.5, 0);
    expect(barrierPrice(40_000, 310)).toBeCloseTo(15.5, 0);
  });

  it('edge case кДж/Дж: ускорение рушится до ≈ 1,026', () => {
    const broken = Math.exp(67 / (R * 310));
    expect(broken).toBeCloseTo(1.026, 2);
  });

  it('микро-проверка А1: γ=3, ΔT=30 ⇒ 5·27 = 135', () => {
    expect(vantHoffFactor(3, 30)).toBe(27);
    expect(5 * vantHoffFactor(3, 30)).toBe(135);
  });

  it('микро-проверка А3: 5,16/2,58 = 2 бюджета ⇒ e² ≈ 7,4', () => {
    expect(5.16 / 2.58).toBeCloseTo(2, 5);
    expect(catalystFactor(5160, 310)).toBeCloseTo(7.4, 0);
  });

  it('микро-проверка А4: 25 800/(8,314·310) ≈ 10 ⇒ e^10 ≈ 22 000', () => {
    const budgets = 25_800 / (R * 310);
    expect(budgets).toBeCloseTo(10, 1);
    const f = Math.exp(budgets);
    expect(f).toBeGreaterThan(20_000);
    expect(f).toBeLessThan(25_000);
  });

  it('γ не константа: 2,17 при 300 K и 1,07 при 1000 K', () => {
    expect(gammaAtT(60_000, 300)).toBeCloseTo(2.17, 1);
    expect(gammaAtT(60_000, 1000)).toBeCloseTo(1.07, 1);
  });

  it('тепловой бюджет при 0 °C не ноль', () => {
    expect(budget(273)).toBeGreaterThan(2200);
    expect(budget(273)).toBeLessThan(2300);
  });
});

describe('новые поломки А4 (по ТЗ Аргона)', () => {
  it('поломка 5: ΔT в °C совпадает, но T1·T2 занижает Ea ~в 50 раз', () => {
    // разность: +273 сокращается
    expect((70 + 273) - (30 + 273)).toBe(70 - 30);
    const good = arrheniusEa(2, 303, 343);
    const bad = arrheniusEa(2, 30, 70);
    const ratio = good / bad;
    expect(ratio).toBeGreaterThan(49);
    expect(ratio).toBeLessThan(50);
    expect(bad / 1000).toBeCloseTo(1.21, 1);
    // при 0 °C бюджет RT = 0 → деление на ноль
    expect(budget(0)).toBe(0);
  });

  it('бонус lg вместо ln: промах ~15 порядков', () => {
    const correct = Math.exp(26); // e^26
    const wrong = Math.pow(10, 26); // 10^26
    const orders = Math.log10(wrong / correct);
    expect(orders).toBeGreaterThan(14);
    expect(orders).toBeLessThan(15);
  });

  it('поломка 6: катализатор опускает только перевал, ΔH и обратный барьер связаны', () => {
    const dH = -40; // фиксирован
    const eaF1 = 107, eaF2 = 40;
    const eaR1 = eaF1 - dH; // обратный = прямой + |ΔH|
    const eaR2 = eaF2 - dH;
    expect(eaR1).toBe(147);
    expect(eaR2).toBe(80);
    // обратный падает ровно на ту же величину, что и прямой
    expect(eaR1 - eaR2).toBe(eaF1 - eaF2);
  });
});

describe('А5 мостик в вуз: ln k от 1/T', () => {
  it('наклон = -Ea/R; катализатор делает прямую положе', () => {
    const slopeUncat = -107_000 / R;
    const slopeCat = -40_000 / R;
    expect(slopeUncat).toBeCloseTo(-12870, -2);
    expect(Math.abs(slopeCat)).toBeLessThan(Math.abs(slopeUncat));
    // ln k в горячей точке (343 K) при якоре 303 K
    const lnkHot = (-107_000 / R) * (1 / 343 - 1 / 303);
    expect(lnkHot).toBeGreaterThan(4.9);
    expect(lnkHot).toBeLessThan(5.0);
  });
});

describe('guards и нормировка MB (ревью Аргона, раунд 3)', () => {
  it('TK<=0: mbShape и tailFraction возвращают 0, не NaN/Infinity', () => {
    for (const tk of [0, -10, -300]) {
      expect(mbShape(50_000, tk)).toBe(0);
      expect(tailFraction(50_000, tk)).toBe(0);
    }
  });

  it('EJ<=0: mbShape=0 (нет 0*Infinity=NaN); catalyst/arrhenius guards', () => {
    expect(mbShape(0, 303)).toBe(0);
    expect(mbShape(-5, 303)).toBe(0);
    expect(catalystFactor(1000, 0)).toBe(1);
    expect(arrheniusEa(0, 303, 343)).toBe(0);
    expect(arrheniusEa(2, 0, 343)).toBe(0);
    expect(arrheniusEa(2, 303, -1)).toBe(0);
  });

  it('mbShape нормирован: численный ∫f dE ≈ 1 при разных T', () => {
    for (const tk of [303, 343, 400]) {
      let s = 0;
      const dE = 20; // Дж/моль
      for (let e = 0; e < 200_000; e += dE) s += mbShape(e, tk) * dE;
      expect(s).toBeGreaterThan(0.99);
      expect(s).toBeLessThan(1.01);
    }
  });

  it('пик проседает при нагреве (нормировка 1/RT)', () => {
    expect(mbPeak(400)).toBeLessThan(mbPeak(303));
  });

  it('tailFraction точен против erfc-эталона и монотонен по T', () => {
    const ref = (x: number) => math_erfc(Math.sqrt(x)) + (2 / Math.sqrt(Math.PI)) * Math.sqrt(x) * Math.exp(-x);
    const ea = 59_892;
    for (const tk of [303, 343, 400]) {
      const x = ea / (R * tk);
      expect(Math.abs(tailFraction(ea, tk) - ref(x)) / ref(x)).toBeLessThan(1e-5);
    }
    expect(tailFraction(ea, 343)).toBeGreaterThan(tailFraction(ea, 303));
    expect(tailFraction(ea, 400)).toBeGreaterThan(tailFraction(ea, 343));
  });
});

// эталон erfc (Numerical Recipes) для тройной сверки в тестах
function math_erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const y = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? y : 2 - y;
}

describe('Тема 5, №5–8: log10-профиль, ЗДМ, порядки реакций', () => {
  it('mbShapeLog10(2000000, 250, −3) конечен и равен полу yMaxLog − 4.5', () => {
    const y = mbShapeLog10(2000000, 250, -3);
    console.log(`PROBE mbShapeLog10(2e6, 250, −3) = ${y} (пол = ${-3 - 4.5})`);
    expect(Number.isFinite(y)).toBe(true);
    expect(y).toBe(-7.5);
  });

  it('mbShapeLog10 не ломается на EJ=0 и TK=0', () => {
    expect(Number.isFinite(mbShapeLog10(0, 250, -3))).toBe(true);
    expect(Number.isFinite(mbShapeLog10(1000, 0, -3))).toBe(true);
  });

  it('zoomRightBound(Ea_kJ, T_hot_K) = Ea + max(15, 5·R·T/1000)', () => {
    const bound = zoomRightBound(107, 310);
    console.log(`PROBE zoomRightBound(107, 310) = ${bound.toFixed(2)} кДж/моль`);
    expect(bound).toBeCloseTo(107 + Math.max(15, (5 * 8.314 * 310) / 1000), 6);
    expect(zoomRightBound(0, 200)).toBeCloseTo(15, 6);
  });

  it('ЗДМ исключает твёрдые фазы и учитывает давление газов (Δν_газ)', () => {
    const withSolid: MassActionSpecies[] = [
      { id: 'CaCO3', C: 1, nu: 1, side: 'reactant', phase: 's' },
      { id: 'CaO', C: 1, nu: 1, side: 'product', phase: 's' },
      { id: 'CO2', C: 0.5, nu: 1, side: 'product', phase: 'g' },
    ];
    console.log(`PROBE ЗДМ (твёрдые исключены): Q = ${massActionQuotient(withSolid)}, при p=2 → ${massActionQuotient(withSolid, 2)}`);
    expect(massActionQuotient(withSolid)).toBeCloseTo(0.5, 12);
    expect(massActionQuotient(withSolid, 2)).toBeCloseTo(1.0, 12);

    const gas: MassActionSpecies[] = [
      { id: 'N2', C: 1, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'H2', C: 3, nu: 3, side: 'reactant', phase: 'g' },
      { id: 'NH3', C: 2, nu: 2, side: 'product', phase: 'g' },
    ];
    const q1 = massActionQuotient(gas, 1);
    const q2 = massActionQuotient(gas, 2);
    console.log(`PROBE ЗДМ газов: Q(1) = ${q1.toFixed(4)}, Q(2) = ${q2.toFixed(4)} (Δν_газ = −2)`);
    expect(q2 / q1).toBeCloseTo(0.25, 12);
  });

  it('concAtTime и halfLife для порядков 0/1/2; у 0-го порядка есть пол 0', () => {
    console.log(`PROBE order0: C(100) = ${concAtTime(1, 0.5, 100, 0)} (пол 0, а не −49), τ½ = ${halfLife(1, 0.5, 0)}`);
    expect(concAtTime(1, 0.5, 100, 0)).toBe(0);
    expect(halfLife(1, 0.5, 0)).toBeCloseTo(1, 12);
    expect(halfLife(0.1, 1, 1)).toBeCloseTo(Math.LN2, 12);
    expect(halfLife(0.1, 1, 2)).toBeCloseTo(10, 12);
    expect(concAtTime(0.1, 1, 10, 2)).toBeCloseTo(1 / 20, 12);
  });

  it('Пример 2: 0.1/0.2/0.4 → 19.15/9.45/4.62 ч ⇒ порядок 2 (|n−2| ≤ 0.15)', () => {
    const r = determineOrderFromHalfLives([0.1, 0.2, 0.4], [19.15, 9.45, 4.62]);
    console.log(`PROBE Пример 2: n = ${r.order.toFixed(3)}, slope = ${r.slope.toFixed(3)}, r² = ${r.r2.toFixed(6)} (ТЗ: 2)`);
    expect(Math.abs(r.order - 2)).toBeLessThanOrEqual(0.15);
  });

  it('Пример 3: τ½ = 20 мин, 75 % превращения ⇒ 40 мин', () => {
    const k = Math.LN2 / 20;
    const tt = timeToConversion(0.1, k, 1, 0.75);
    console.log(`PROBE Пример 3: τ½ = 20 мин → 75 % за ${tt.toFixed(2)} мин (ТЗ: 40)`);
    expect(tt).toBeCloseTo(40, 6);
  });

  it('Фото-Задача 30: ¹³¹I, t½ = 8.00 сут, 90 % распада → 26.58 сут (iupac) и 26.70 сут (pimu)', () => {
    const t802 = decayTime(8.02, 0.9);
    // ТЗ 2.1 #4.2: preset задаёт ln2 (pimu 0.69 / iupac Math.LN2) — отсюда два эталона 26.70 / 26.58.
    const t_iupac = decayTime(8.0, 0.9, 'iupac');
    const t_pimu = decayTime(8.0, 0.9, 'pimu');
    console.log(`PROBE Фото-30: t½ = 8.00 сут → iupac = ${t_iupac.toFixed(4)} сут (ТЗ 26.58); pimu = ${t_pimu.toFixed(4)} сут (ТЗ 26.70); t½ = 8.02 сут → ${t802.toFixed(3)} сут`);
    expect(t_iupac).toBeCloseTo(26.58, 2);
    expect(t_pimu).toBeCloseTo(26.70, 2);
    expect(t_pimu).toBeGreaterThan(t_iupac);
    expect(t802).toBeGreaterThanOrEqual(26.58);
    expect(t802).toBeLessThanOrEqual(26.7);
  });

  it('распад: доля остатка через период полураспада = 0.5', () => {
    expect(decayFraction(8, 8)).toBeCloseTo(0.5, 12);
    expect(decayFraction(8, 16)).toBeCloseTo(0.25, 12);
  });
});
