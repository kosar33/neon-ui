/* Ядро химии: типизированные частицы, парсер формул, весы атомов и заряда. */

export interface Species {
  /** Формула без коэффициента: "H2O", "Cr2(SO4)3", "OH", "H", "e" (электрон). */
  f: string;
  /** Заряд: 0 для молекул, -1 для электрона, +1 для H+ и т.д. */
  q: number;
  /** Осадок / простое вещество / газ — пишем целиком, на ионы не дробим. */
  solid?: boolean;
}

export interface Term {
  s: Species;
  n: number;
}

/** Полуреакция. eLeft — знаковое число электронов СЛЕВА:
 *  +6e- (восстановление) → eLeft = +6; «-2e-» (окисление) → eLeft = -2. */
export interface HalfReaction {
  left: Term[];
  right: Term[];
  eLeft: number;
  role: 'ox' | 'red';
}

export interface Molecular {
  left: Term[];
  right: Term[];
}

export const WATER: Species = { f: 'H2O', q: 0 };
export const PROTON: Species = { f: 'H', q: 1 };
export const HYDROXIDE: Species = { f: 'OH', q: -1 };
export const ELECTRON: Species = { f: 'e', q: -1 };

export const keyOf = (s: Species): string => `${s.f}|${s.q}`;
export const speciesFromKey = (k: string): Species => {
  const [f, q] = k.split('|');
  return { f, q: Number(q) };
};

const parseCache = new Map<string, Map<string, number>>();

/** Реальный парсер формул: скобки любой вложенности, многозначные индексы.
 *  Cr2(SO4)3 → {Cr:2, S:3, O:12}; (NH4)2Cr2O7 → {N:2, H:8, Cr:2, O:7}. */
export function parseFormula(f: string): Map<string, number> {
  const hit = parseCache.get(f);
  if (hit) return hit;
  if (f === 'e') {
    const empty = new Map<string, number>();
    parseCache.set(f, empty);
    return empty;
  }
  let i = 0;
  const readNum = (): number => {
    const m = /^\d+/.exec(f.slice(i));
    if (!m) return 1;
    i += m[0].length;
    return parseInt(m[0], 10);
  };
  const parseGroup = (): Map<string, number> => {
    const acc = new Map<string, number>();
    while (i < f.length && f[i] !== ')') {
      if (f[i] === '(') {
        i += 1;
        const inner = parseGroup();
        if (f[i] !== ')') throw new Error(`Незакрытая скобка в формуле «${f}»`);
        i += 1;
        const mult = readNum();
        inner.forEach((v, k) => acc.set(k, (acc.get(k) ?? 0) + v * mult));
      } else {
        const m = /^[A-Z][a-z]?/.exec(f.slice(i));
        if (!m) throw new Error(`Не удалось разобрать формулу «${f}» на позиции ${i}`);
        i += m[0].length;
        const cnt = readNum();
        acc.set(m[0], (acc.get(m[0]) ?? 0) + cnt);
      }
    }
    return acc;
  };
  const res = parseGroup();
  if (i !== f.length) throw new Error(`Хвост формулы «${f}» не разобран (позиция ${i})`);
  parseCache.set(f, res);
  return res;
}

export function atomsOfTerms(terms: Term[]): Map<string, number> {
  const acc = new Map<string, number>();
  for (const t of terms) {
    parseFormula(t.s.f).forEach((cnt, el) => acc.set(el, (acc.get(el) ?? 0) + cnt * t.n));
  }
  return acc;
}

export function chargeOfTerms(terms: Term[]): number {
  return terms.reduce((acc, t) => acc + t.s.q * t.n, 0);
}

export interface BalanceRow {
  el: string;
  l: number;
  r: number;
}

export interface BalanceReport {
  rows: BalanceRow[];
  chargeL: number;
  chargeR: number;
  atomsOk: boolean;
  chargeOk: boolean;
  ok: boolean;
}

export function balanceSides(left: Term[], right: Term[], eLeft = 0): BalanceReport {
  const la = atomsOfTerms(left);
  const ra = atomsOfTerms(right);
  const els = [...new Set([...la.keys(), ...ra.keys()])].sort();
  const rows = els.map((el) => ({ el, l: la.get(el) ?? 0, r: ra.get(el) ?? 0 }));
  const chargeL = chargeOfTerms(left) + eLeft * ELECTRON.q;
  const chargeR = chargeOfTerms(right);
  const atomsOk = rows.every((r) => r.l === r.r);
  const chargeOk = chargeL === chargeR;
  return { rows, chargeL, chargeR, atomsOk, chargeOk, ok: atomsOk && chargeOk };
}

export const halfBalance = (h: HalfReaction): BalanceReport =>
  balanceSides(h.left, h.right, h.eLeft);

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export const gcdAll = (ns: number[]): number => ns.reduce((g, n) => gcd(g, n), 0);

export interface MolecularReport extends BalanceReport {
  gcd: number;
  minimal: boolean;
}

export function molecularCheck(m: Molecular): MolecularReport {
  const rep = balanceSides(m.left, m.right);
  const coefs = [...m.left, ...m.right].map((t) => t.n);
  const g = gcdAll(coefs);
  return { ...rep, gcd: g, minimal: g === 1 };
}

/** Склейка двух полуреакций с множителями: электроны исчезают,
 *  одинаковые частицы слева/справа сокращаются. */
export function sumHalves(a: HalfReaction, ma: number, b: HalfReaction, mb: number): Molecular {
  const eSum = a.eLeft * ma + b.eLeft * mb;
  if (eSum !== 0) throw new Error(`Электроны не сошлись: осталось ${eSum}e-`);
  const L = new Map<string, Term>();
  const R = new Map<string, Term>();
  const add = (map: Map<string, Term>, t: Term, m: number) => {
    const k = keyOf(t.s);
    const cur = map.get(k);
    if (cur) cur.n += t.n * m;
    else map.set(k, { s: t.s, n: t.n * m });
  };
  a.left.forEach((t) => add(L, t, ma));
  a.right.forEach((t) => add(R, t, ma));
  b.left.forEach((t) => add(L, t, mb));
  b.right.forEach((t) => add(R, t, mb));
  // H+ и OH- на одной стороне нейтрализуются в воду (нейтральная среда).
  const pk = keyOf(PROTON);
  const ok = keyOf(HYDROXIDE);
  const wk = keyOf(WATER);
  for (const map of [L, R]) {
    const h = map.get(pk);
    const oh = map.get(ok);
    if (h && oh) {
      const m = Math.min(h.n, oh.n);
      h.n -= m;
      oh.n -= m;
      const w = map.get(wk);
      if (w) w.n += m;
      else map.set(wk, { s: WATER, n: m });
      if (h.n === 0) map.delete(pk);
      if (oh.n === 0) map.delete(ok);
    }
  }
  for (const [k, lt] of L) {
    const rt = R.get(k);
    if (!rt) continue;
    const m = Math.min(lt.n, rt.n);
    lt.n -= m;
    rt.n -= m;
    if (lt.n === 0) L.delete(k);
    if (rt.n === 0) R.delete(k);
  }
  return { left: [...L.values()], right: [...R.values()] };
}

/* ---------- Состояние интерактивного конструктора ---------- */

export interface BuilderState {
  /** key частицы → количества слева/справа */
  counts: Record<string, { l: number; r: number }>;
  eLeft: number;
}

export const MEDIUM_KEYS = [keyOf(WATER), keyOf(PROTON), keyOf(HYDROXIDE)] as const;

export function builderTerms(st: BuilderState): { left: Term[]; right: Term[] } {
  const left: Term[] = [];
  const right: Term[] = [];
  for (const [k, c] of Object.entries(st.counts)) {
    const s = speciesFromKey(k);
    if (c.l > 0) left.push({ s, n: c.l });
    if (c.r > 0) right.push({ s, n: c.r });
  }
  return { left, right };
}

export function builderBalance(st: BuilderState): BalanceReport {
  const { left, right } = builderTerms(st);
  return balanceSides(left, right, st.eLeft);
}

/** Минимальность полуреакции: нет частиц с обеих сторон, НОД = 1, электроны есть. */
export function halfMinimal(st: BuilderState): boolean {
  if (st.eLeft === 0) return false;
  const ns: number[] = [Math.abs(st.eLeft)];
  for (const c of Object.values(st.counts)) {
    if (c.l > 0 && c.r > 0) return false;
    if (c.l > 0) ns.push(c.l);
    if (c.r > 0) ns.push(c.r);
  }
  return gcdAll(ns) === 1;
}

export interface QuenchReport {
  state: BuilderState;
  actions: string[];
}

/** «Погасить H+ ионами OH-»: к обеим частям добавляется n OH-,
 *  на стороне H+ пара H+ + OH- превращается в H2O, лишняя вода сокращается. */
export function quenchAcid(st: BuilderState): QuenchReport {
  const counts: BuilderState['counts'] = {};
  for (const [k, c] of Object.entries(st.counts)) counts[k] = { ...c };
  const actions: string[] = [];
  const pk = keyOf(PROTON);
  const ok = keyOf(HYDROXIDE);
  const wk = keyOf(WATER);
  const ensure = (k: string) => (counts[k] ??= { l: 0, r: 0 });
  for (const side of ['l', 'r'] as const) {
    const n = counts[pk]?.[side] ?? 0;
    if (n <= 0) continue;
    ensure(ok).l += n;
    ensure(ok).r += n;
    actions.push(`Добавили ${n} OH⁻ к обеим частям (чтобы не сломать баланс).`);
    counts[pk][side] = 0;
    ensure(ok)[side] -= n;
    ensure(wk)[side] += n;
    actions.push(`${n} H⁺ + ${n} OH⁻ → ${n} H₂O (нейтрализация).`);
  }
  for (const k of [wk, ok]) {
    const c = counts[k];
    if (!c) continue;
    const m = Math.min(c.l, c.r);
    if (m > 0) {
      c.l -= m;
      c.r -= m;
      actions.push(`Сократили ${m} ${k === wk ? 'H₂O' : 'OH⁻'} с обеих сторон.`);
    }
  }
  return { state: { counts, eLeft: st.eLeft }, actions };
}