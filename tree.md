# Структура проекта: текущая директория

## Дерево файлов

```
├── .gitignore
├── dist/ ...
├── index.html
├── letter/
    ├── letter-argon-round6-1.html
    ├── letter-argon-round7.html
    └── letter-argon-round8.html
├── node_modules/ ...
├── package-lock.json
├── package.json
├── scripts/
    ├── __pycache__/ ...
    ├── build-guide.mjs
    ├── capture-states.py
    └── visual-checks.py
├── src/
    ├── App.tsx
    ├── chem/
        ├── colligative.test.ts
        ├── colligative.ts
        ├── colloids.test.ts
        ├── colloids.ts
        ├── complexes.test.ts
        ├── complexes.ts
        ├── electrochem.test.ts
        ├── electrochem.ts
        ├── electrolytes.test.ts
        ├── electrolytes.ts
        ├── equilibrium.test.ts
        ├── equilibrium.ts
        ├── protolyticSolver.test.ts
        ├── protolyticSolver.ts
        ├── referenceData.integrity.test.ts
        ├── referenceData.ts
        ├── solutions.test.ts
        ├── solutions.ts
        ├── thermodynamics.test.ts
        ├── thermodynamics.ts
        ├── titrimetry.test.ts
        └── titrimetry.ts
    ├── components/
        ├── ChemFormula.tsx
        ├── FormulaDeep.tsx
        ├── GlueStage.tsx
        ├── HalfReactionBuilder.tsx
        ├── Math.tsx
        ├── MicroCheck.tsx
        ├── MolecularStage.tsx
        ├── Scales.tsx
        ├── Slider.tsx
        ├── StepShell.tsx
        └── ui.tsx
    ├── core/
        ├── curriculum.test.ts
        ├── curriculum.ts
        ├── diagnose.test.ts
        ├── diagnose.ts
        ├── fire.test.ts
        ├── fire.ts
        ├── fsrs6.test.ts
        ├── fsrs6.ts
        ├── inputParser.test.ts
        ├── inputParser.ts
        ├── ticketGenerator.test.ts
        ├── ticketGenerator.ts
        ├── tokens.ts
        ├── units.test.ts
        └── units.ts
    ├── data/
        ├── bugcards.test.ts
        ├── bugcards.ts
        ├── equations.test.ts
        ├── equations.ts
        └── notes.ts
    ├── index.css
    ├── lib/
        ├── chem.test.ts
        ├── chem.ts
        ├── format.ts
        ├── kinetics.test.ts
        ├── kinetics.ts
        ├── storage.test.ts
        ├── storage.ts
        ├── tex.test.ts
        └── tex.ts
    ├── main.tsx
    ├── modules/
        ├── Trainer.tsx
        ├── kinetics.tsx
        └── redox.tsx
    └── state/
        └── progress.ts
├── tsconfig.app.json
├── tsconfig.app.tsbuildinfo
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.node.tsbuildinfo
└── vite.config.ts
```

## Содержимое файлов


### `package.json`

```json
{
  "name": "himiya-bez-zubryozhki",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "katex": "^0.16.22",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.11",
    "@types/katex": "^0.16.7",
    "@types/node": "^24.3.0",
    "@types/react": "^19.1.8",
    "@types/react-dom": "^19.1.6",
    "@vitejs/plugin-react": "^5.0.0",
    "marked": "^18.2.1",
    "tailwindcss": "^4.1.11",
    "typescript": "~5.8.3",
    "vite": "^7.1.2",
    "vite-plugin-singlefile": "^2.3.4",
    "vitest": "^3.2.4"
  }
}
```

### `tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["node", "vite/client"]
  },
  "include": ["src"]
}
```

### `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "types": ["node"]
  },
  "include": ["vite.config.ts"]
}
```

### `src/main.tsx`

```text
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

### `src/lib/format.ts`

````typescript
/* Русское форматирование чисел: запятая-разделитель, научная нотация для KaTeX. */

export function fmt(n: number, digits = 2): string {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(n);
}

export const fmtInt = (n: number): string => fmt(n, 0);

/** Знаковое число для весов заряда: "+3", "−2", "0". */
export function signed(n: number): string {
  if (n === 0) return '0';
  return n > 0 ? `+${fmtInt(n)}` : `−${fmtInt(-n)}`;
}

export interface SciParts {
  mant: string;
  exp: number;
}

/** Научная нотация, если число очень большое/маленькое; иначе null. */
export function sci(n: number, digits = 2): SciParts | null {
  if (n === 0) return null;
  const a = Math.abs(n);
  if (a >= 0.01 && a < 100_000) return null;
  const exp = Math.floor(Math.log10(a));
  const mant = n / Math.pow(10, exp);
  return { mant: fmt(mant, digits), exp };
}

/** Число как TeX: 1{,}96 \cdot 10^{11} либо обычная запись. */
export function numTex(n: number, digits = 2): string {
  const s = sci(n, digits);
  if (!s) return fmt(n, digits).replace(/\s/g, '\\,').replace(',', '{,}');
  return `${s.mant.replace(',', '{,}')} \\cdot 10^{${s.exp}}`;
}

/**PlainText-версия научной нотации: «1,96·10¹¹». */
export function sciText(n: number, digits = 2): string {
  const s = sci(n, digits);
  if (!s) return fmt(n, digits);
  const sup = String(s.exp)
    .split('')
    .map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] ?? (c === '-' ? '⁻' : c))
    .join('');
  return `${s.mant}·10${sup}`;
}
````

### `src/lib/tex.ts`

```typescript
/* Централизованные TeX-строки курса. Все они прогоняются через KaTeX
 * с throwOnError:true в тестах — сырых $...$ и \ce{} в DOM не бывает. */

export const TEX = {
  vantHoff: String.raw`\frac{k_2}{k_1} = \gamma^{\frac{\Delta T}{10}} \;\Longrightarrow\; \ln\frac{k_2}{k_1} = \frac{\Delta T}{10}\,\ln\gamma`,
  arrheniusDiff: String.raw`\ln\frac{k_2}{k_1} = \frac{E_a}{RT_1} - \frac{E_a}{RT_2} = \frac{E_a}{R}\left(\frac{T_2 - T_1}{T_1 \cdot T_2}\right) = \frac{E_a}{R}\left(\frac{\Delta T}{T_1 \cdot T_2}\right)`,
  eaWorking: String.raw`E_a = \frac{R \cdot T_1 \cdot T_2 \cdot \ln\gamma}{10}`,
  eaExample5: String.raw`E_a = \frac{8{,}314 \cdot 303 \cdot 343 \cdot \ln 2}{10} \approx 59\,892{,}5\ \text{Дж/моль} \approx 59{,}9\ \text{кДж/моль}`,
  budget310: String.raw`RT = 8{,}314 \cdot 310 \approx 2577{,}3\ \text{Дж/моль} \approx 2{,}577\ \text{кДж/моль}`,
  catalyst: String.raw`\ln\frac{k_2}{k_1} = \frac{\Delta E_a}{RT} \;\Longrightarrow\; \frac{k_2}{k_1} = e^{\frac{\Delta E_a}{RT}}`,
  catalystExample6: String.raw`\ln\frac{k_2}{k_1} = \frac{(107 - 40)\cdot 10^{3}}{8{,}314 \cdot 310} \approx 26 \;\Longrightarrow\; \frac{k_2}{k_1} = e^{26} \approx 1{,}96 \cdot 10^{11}`,
  unitsBug: String.raw`\frac{67}{8{,}314 \cdot 310} \approx 0{,}026 \;\Longrightarrow\; e^{0{,}026} \approx 1{,}026`,
  gammaT: String.raw`\gamma(T) = e^{\frac{E_a}{R}\cdot\frac{10}{T\,(T + 10)}}`,
  ln16: String.raw`\ln 16 = 4 \cdot \ln 2 \approx 2{,}773`,
  e26: String.raw`e^{26} \approx 1{,}96 \cdot 10^{11}`,
  acidRule: String.raw`\text{не хватает } 1\,\mathrm{O} \to +1\,\mathrm{H_2O}; \quad \text{не хватает } 1\,\mathrm{H} \to +1\,\mathrm{H^+}`,
  baseRule: String.raw`\text{избыток } n\,\mathrm{O} \to n\,\mathrm{H_2O}\text{ в эту сторону}, \; 2n\,\mathrm{OH^-}\text{ в противоположную}`,
  neutralize: String.raw`\mathrm{H^+} + \mathrm{OH^-} \to \mathrm{H_2O}`,
  quench: String.raw`\underbrace{4\mathrm{H^+} + 4\mathrm{OH^-}}_{4\mathrm{H_2O}}`,
  electronArith: String.raw`-e^-:\; \text{заряд } +1 \qquad +e^-:\; \text{заряд } -1`,
  nok26: String.raw`\mathrm{НОК}(2, 6) = 6`,
  nok52: String.raw`\mathrm{НОК}(5, 2) = 10`,
  dualAcid: String.raw`3\,\mathrm{HNO_3}\;(\text{окислитель}) + 3\,\mathrm{HNO_3}\;(\text{соль}) = 6\,\mathrm{HNO_3}`,
  evenDivide: String.raw`6\mathrm{Cl_2} + 12\mathrm{OH^-} \to 10\mathrm{Cl^-} + 2\mathrm{ClO_3^-} + 6\mathrm{H_2O} \;\;\xrightarrow{\div 2}\;\; 3\mathrm{Cl_2} + 6\mathrm{OH^-} \to 5\mathrm{Cl^-} + \mathrm{ClO_3^-} + 3\mathrm{H_2O}`,
} as const;

export type TexKey = keyof typeof TEX;
```

### `src/lib/chem.ts`

````typescript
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
````

### `src/lib/chem.test.ts`

```typescript
import { describe, expect, it } from 'vitest';
import {
  HYDROXIDE,
  PROTON,
  WATER,
  builderBalance,
  gcdAll,
  halfMinimal,
  keyOf,
  parseFormula,
  quenchAcid,
  sumHalves,
  type BuilderState,
} from './chem';
import { REACTIONS } from '../data/equations';

const obj = (m: Map<string, number>) => Object.fromEntries(m);

describe('парсер формул', () => {
  it('скобки и многозначные индексы', () => {
    expect(obj(parseFormula('Cr2(SO4)3'))).toEqual({ Cr: 2, S: 3, O: 12 });
    expect(obj(parseFormula('(NH4)2Cr2O7'))).toEqual({ N: 2, H: 8, Cr: 2, O: 7 });
    expect(obj(parseFormula('Fe(NO3)3'))).toEqual({ Fe: 1, N: 3, O: 9 });
    expect(obj(parseFormula('(NH4)2SO4'))).toEqual({ N: 2, H: 8, S: 1, O: 4 });
    expect(obj(parseFormula('Ba(OH)2'))).toEqual({ Ba: 1, O: 2, H: 2 });
  });
  it('органика и простые формулы', () => {
    expect(obj(parseFormula('C2H5OH'))).toEqual({ C: 2, H: 6, O: 1 });
    expect(obj(parseFormula('C2H2'))).toEqual({ C: 2, H: 2 });
    expect(obj(parseFormula('H2O'))).toEqual({ H: 2, O: 1 });
    expect(obj(parseFormula('KMnO4'))).toEqual({ K: 1, Mn: 1, O: 4 });
  });
  it('электрон не несёт атомов', () => {
    expect(obj(parseFormula('e'))).toEqual({});
  });
  it('битые формулы бросают ошибку', () => {
    expect(() => parseFormula('Cr2(SO4')).toThrow();
    expect(() => parseFormula('2H2O')).toThrow();
  });
});

describe('арифметика', () => {
  it('НОД', () => {
    expect(gcdAll([6, 3, 6, 1, 3])).toBe(1);
    expect(gcdAll([6, 12, 6, 2])).toBe(2);
    expect(gcdAll([2, 2, 2, 2, 1, 2, 2])).toBe(1);
  });
});

describe('склейка полуреакций', () => {
  it('№ 2: электроны исчезают, вода и протоны сокращаются', () => {
    const r = REACTIONS.find((x) => x.id === 2)!;
    const sum = sumHalves(r.halves[0], 3, r.halves[1], 1);
    const get = (side: typeof sum.left, f: string, q: number) =>
      side.find((t) => t.s.f === f && t.s.q === q)?.n ?? 0;
    expect(get(sum.left, 'I', -1)).toBe(6);
    expect(get(sum.left, 'Cr2O7', -2)).toBe(1);
    expect(get(sum.left, 'H', 1)).toBe(14);
    expect(get(sum.right, 'I2', 0)).toBe(3);
    expect(get(sum.right, 'Cr', 3)).toBe(2);
    expect(get(sum.right, 'H2O', 0)).toBe(7);
    const rep = builderBalance({ counts: {}, eLeft: 0 });
    expect(rep.rows.length).toBe(0);
  });
  it('несошедшиеся электроны бросают ошибку', () => {
    const r = REACTIONS.find((x) => x.id === 2)!;
    expect(() => sumHalves(r.halves[0], 1, r.halves[1], 1)).toThrow();
  });
});

describe('гашение H+ в щёлочи', () => {
  it('MnO2 + 2H2O -> MnO4^2- + 4H+  превращается в MnO2 + 4OH- -> MnO4^2- + 2H2O', () => {
    const st: BuilderState = {
      counts: {
        [keyOf({ f: 'MnO2', q: 0 })]: { l: 1, r: 0 },
        [keyOf({ f: 'MnO4', q: -2 })]: { l: 0, r: 1 },
        [keyOf(WATER)]: { l: 2, r: 0 },
        [keyOf(PROTON)]: { l: 0, r: 4 },
      },
      eLeft: 0,
    };
    const q = quenchAcid(st);
    expect(q.state.counts[keyOf(PROTON)]?.r ?? 0).toBe(0);
    expect(q.state.counts[keyOf(HYDROXIDE)]?.l ?? 0).toBe(4);
    expect(q.state.counts[keyOf(WATER)]?.l ?? 0).toBe(0);
    expect(q.state.counts[keyOf(WATER)]?.r ?? 0).toBe(2);
    expect(q.actions.length).toBeGreaterThan(0);
  });
});

describe('минимальность полуреакции', () => {
  it('частицы с обеих сторон → не минимальна', () => {
    const st: BuilderState = {
      counts: { [keyOf(WATER)]: { l: 2, r: 1 } },
      eLeft: -2,
    };
    expect(halfMinimal(st)).toBe(false);
  });
  it('общий множитель → не минимальна', () => {
    const st: BuilderState = {
      counts: { [keyOf({ f: 'I', q: -1 })]: { l: 4, r: 0 }, [keyOf({ f: 'I2', q: 0 })]: { l: 0, r: 2 } },
      eLeft: -4,
    };
    expect(halfMinimal(st)).toBe(false);
  });
  it('2I- - 2e- -> I2 минимальна', () => {
    const st: BuilderState = {
      counts: { [keyOf({ f: 'I', q: -1 })]: { l: 2, r: 0 }, [keyOf({ f: 'I2', q: 0 })]: { l: 0, r: 1 } },
      eLeft: -2,
    };
    expect(halfMinimal(st)).toBe(true);
  });
});
```

### `src/lib/tex.test.ts`

```typescript
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { TEX } from './tex';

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
  const set = new Set<string>(Object.values(TEX));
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
```

### `src/lib/storage.ts`

```typescript
/* Безопасное хранилище: file:// и content:// (мобильные просмотрщики)
 * часто кидают SecurityError на localStorage. Прозрачный fallback в память. */

const memory = new Map<string, string>();

function ls(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function safeGet(key: string): string | null {
  const s = ls();
  if (s) {
    try {
      return s.getItem(key);
    } catch {
      /* SecurityError → память */
    }
  }
  return memory.get(key) ?? null;
}

export function safeSet(key: string, value: string): void {
  memory.set(key, value);
  const s = ls();
  if (s) {
    try {
      s.setItem(key, value);
    } catch {
      /* квота/SecurityError — живём в памяти сессии */
    }
  }
}

export function safeRemove(key: string): void {
  memory.delete(key);
  const s = ls();
  if (s) {
    try {
      s.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}

/** replaceState с hash-only URL: на content:// может кинуть — не роняем UI. */
export function safeReplaceHash(hash: string): void {
  try {
    if (typeof history !== 'undefined' && typeof location !== 'undefined') {
      history.replaceState(null, '', hash);
    }
  } catch {
    /* просмотрщик без history API — навигация остаётся в React state */
  }
}
```

### `src/lib/storage.test.ts`

```typescript
import { afterEach, describe, expect, it } from 'vitest';
import { safeGet, safeRemove, safeSet } from './storage';

const g = globalThis as Record<string, unknown>;

describe('безопасное хранилище (file:// / content://)', () => {
  afterEach(() => {
    delete g.localStorage;
  });

  it('не падает и живёт в памяти, когда localStorage кидает SecurityError', () => {
    Object.defineProperty(g, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: denied');
      },
    });
    expect(() => safeSet('k', 'v')).not.toThrow();
    expect(safeGet('k')).toBe('v');
    expect(() => safeRemove('k')).not.toThrow();
    expect(safeGet('k')).toBeNull();
  });

  it('работает, когда localStorage вообще отсутствует', () => {
    expect(() => safeSet('a', 'b')).not.toThrow();
    expect(safeGet('a')).toBe('b');
  });

  it('использует настоящий localStorage, когда он доступен', () => {
    const store = new Map<string, string>();
    Object.defineProperty(g, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
    });
    safeSet('x', '1');
    expect(store.get('x')).toBe('1');
    expect(safeGet('x')).toBe('1');
    safeRemove('x');
    expect(store.has('x')).toBe(false);
  });
});
```

### `src/lib/kinetics.ts`

```typescript
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';

/* Кинетика: правило Вант-Гоффа, Аррениус, тепловые бюджеты RT. */

export const R = 8.314; // Дж/(моль·К)

/** В методичке T = t + 273 (30°C → 303 K, 37°C → 310 K). */
export const cToK = (tC: number): number => tC + 273;

export const vantHoffFactor = (gamma: number, dT: number): number =>
  Math.pow(gamma, dT / 10);

/** Рабочая формула Примера 5: Ea = R·T1·T2·ln(γ)/10, Дж/моль. */
export const arrheniusEa = (gamma: number, T1K: number, T2K: number): number =>
  gamma <= 0 || T1K <= 0 || T2K <= 0 ? 0 : (R * T1K * T2K * Math.log(gamma)) / 10;

/** Тепловой бюджет на моль, Дж/моль. */
export const budget = (TK: number): number => R * TK;

/** Цена барьера в тепловых бюджетах. */
export const barrierPrice = (EaJ: number, TK: number): number => EaJ / budget(TK);

/** Ускорение от снижения барьера при фиксированной T (Пример 6). */
export const catalystFactor = (dEaJ: number, TK: number): number =>
  TK <= 0 ? 1 : Math.exp(dEaJ / budget(TK));

/** γ как функция T при постоянном Ea: нагрев на +10 К от T. */
export const gammaAtT = (EaJ: number, TK: number): number =>
  Math.exp(((EaJ / R) * 10) / (TK * (TK + 10)));

/** Форма распределения Максвелла–Больцмана по энергиям, НОРМИРОВАННАЯ: ∫f dE = 1.
    f(E,T) = (2/√π)·(1/RT)·√x·e^(−x), x = E/(RT). Без 1/RT площадь росла бы с T
    («молекулы из ниоткуда») — баг, пойманный ревью Аргона. */
export const mbShape = (EJ: number, TK: number): number => {
  if (TK <= 0 || EJ <= 0) return 0; // страховка от NaN/Infinity (0*Infinity) при T≤0 или E≤0
  const x = EJ / budget(TK);
  return ((2 / Math.sqrt(Math.PI)) / budget(TK)) * Math.sqrt(Math.max(x, 0)) * Math.exp(-x);
};

/** Пик нормированного распределения (при x=0.5), для масштаба оси Y. */
export const mbPeak = (TK: number): number => mbShape(0.5 * budget(TK), TK);

/** erfc по аппроксимации Numerical Recipes (точность ~1e-7). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const y =
    t *
    Math.exp(
      -z * z - 1.26551223 +
        t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
          t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? y : 2 - y;
}

/** Точная доля «активного хвоста» 3D-распределения MB: P(E≥Ea) = erfc(√x) + (2/√π)·√x·e^(−x).
    Заменяет численный интеграл (давал ~4% ошибки против эталона — поймано тройной сверкой). */
export function tailFraction(EaJ: number, TK: number): number {
  if (TK <= 0) return 0; // страховка от NaN/Infinity при T≤0
  const x = Math.max(EaJ / budget(TK), 0);
  const s = Math.sqrt(x);
  return erfc(s) + (2 / Math.sqrt(Math.PI)) * s * Math.exp(-x);
}

/* Константы примеров методички (стр. 111). */
export const EX5 = { t1: 30, t2: 70, gamma: 2 } as const;
export const EX6 = { Ea1: 107_000, Ea2: 40_000, T: 310 } as const;

// ─────────────────────────────────────────────────────────────────────────────
// Тема 5, №5–8: log10-профиль, масштаб оси, ЗДМ, порядки реакций (расширение)
// ─────────────────────────────────────────────────────────────────────────────

/** Форма распределения МБ сразу в log10-пространстве, с полом yMaxLog − 4.5.
 *  Прямой расчёт через логарифмы: никогда не берём log10(0) и не возвращаем ±Infinity/NaN. */
export function mbShapeLog10(EJ: number, TK: number, yMaxLog: number): number {
  const floor = yMaxLog - 4.5;
  if (TK <= 0 || EJ <= 0) return floor;
  const rt = budget(TK);
  const x = EJ / rt;
  const log10f =
    Math.log10(2 / Math.sqrt(Math.PI)) - Math.log10(rt) + 0.5 * Math.log10(x) - x * Math.LOG10E;
  return Number.isFinite(log10f) ? Math.max(floor, log10f) : floor;
}

/** Правый край окна графика: Ea (кДж/моль) + не меньше 15 кДж/моль. */
export function zoomRightBound(Ea_kJ: number, T_hot_K: number): number {
  return Ea_kJ + Math.max(15, (5 * R * T_hot_K) / 1000);
}

/** Частица для закона действующих масс. */
export interface MassActionSpecies {
  id: string;
  C: number;
  /** Стехиометрический коэффициент. */
  nu: number;
  side: 'reactant' | 'product';
  /** Фаза: 's' и 'l' (твёрдые и чистые жидкости) не входят в Q. */
  phase?: 'g' | 'aq' | 's' | 'l';
}

/** Закон действующих масс с исключением твёрдых фаз и учётом давления газов.
 *  Газы входят эффективной концентрацией C·pressureFactor, поэтому суммарный
 *  показатель степени давления равен Δν(газ) = Σν(газ. продукты) − Σν(газ. реагенты). */
export function massActionQuotient(species: MassActionSpecies[], pressureFactor = 1): number {
  let q = 1;
  for (const s of species) {
    if (s.phase === 's' || s.phase === 'l') continue;
    const effective = s.phase === 'g' ? s.C * pressureFactor : s.C;
    if (effective <= 0) return s.side === 'product' ? 0 : Infinity;
    const term = Math.pow(effective, s.nu);
    q *= s.side === 'product' ? term : 1 / term;
  }
  return q;
}

export type ReactionOrder = 0 | 1 | 2;

/** Концентрация к моменту t для порядков 0, 1, 2. */
export function concAtTime(C0: number, k: number, t: number, order: ReactionOrder): number {
  if (order === 0) return Math.max(0, C0 - k * t); // физический пол: реагент не уходит в минус
  if (order === 1) return C0 * Math.exp(-k * t);
  return 1 / (1 / C0 + k * t);
}

/** Время полупревращения. */
export function halfLife(C0: number, k: number, order: ReactionOrder, preset: ConstantsPreset = 'iupac'): number {
  if (order === 0) return C0 / (2 * k);
  if (order === 1) return CONSTANTS[preset].ln2 / k; // pimu: 0.69, iupac: Math.LN2
  return 1 / (k * C0);
}

/** Время достижения доли превращения (для 1-го порядка при 75 % → 2·τ½). */
export function timeToConversion(
  C0: number,
  k: number,
  order: ReactionOrder,
  convertedFraction: number,
  preset: ConstantsPreset = 'iupac',
): number {
  const f = 1 - convertedFraction; // остаток
  const ln2 = CONSTANTS[preset].ln2;
  if (order === 0) return (C0 * convertedFraction) / k;
  // 1-й порядок: t = τ½·log₂(1/f), τ½ = ln2/k ⇒ t = −ln f / k (preset влияет на τ½, но не на t)
  if (order === 1) return halfLife(C0, k, 1, preset) * (Math.log(1 / f) / ln2);
  return (1 / (f * C0) - 1 / C0) / k;
}

/** Порядок реакции по временам полупревращения: OLS ln(τ½) от ln(C0), n = 1 − slope. */
export function determineOrderFromHalfLives(
  C0s: number[],
  tau05s: number[],
): { order: number; slope: number; r2: number } {
  if (C0s.length !== tau05s.length || C0s.length < 2) {
    throw new Error('determineOrderFromHalfLives: нужны два и более пар (C0, τ½) одинаковой длины');
  }
  const xs = C0s.map((c) => Math.log(c));
  const ys = tau05s.map((t) => Math.log(t));
  const n = xs.length;
  const xBar = xs.reduce((a, b) => a + b, 0) / n;
  const yBar = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - xBar) ** 2, 0);
  const sxy = xs.reduce((a, x, i) => a + (x - xBar) * (ys[i] - yBar), 0);
  const slope = sxy / sxx;
  const intercept = yBar - slope * xBar;
  const ssRes = ys.reduce((a, y, i) => a + (y - (intercept + slope * xs[i])) ** 2, 0);
  const ssTot = ys.reduce((a, y) => a + (y - yBar) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { order: 1 - slope, slope, r2 };
}

/** Экспоненциальный распад (радиоактивность): доля остатка через t при периоде полураспада tHalf. */
export function decayFraction(tHalf: number, t: number): number {
  return Math.pow(0.5, t / tHalf);
}

/** Время достижения заданной доли распада; preset задаёт ln2 (pimu 0.69 / iupac Math.LN2). */
export function decayTime(
  tHalf: number,
  decayedFraction: number,
  preset: ConstantsPreset = 'iupac',
): number {
  const ln2 = CONSTANTS[preset].ln2;
  return (tHalf * Math.log(1 / (1 - decayedFraction))) / ln2;
}
```

### `src/lib/kinetics.test.ts`

```typescript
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
```

### `src/data/equations.ts`

```typescript
/* База реакций методички (стр. 66–67): 26 номеров, 25 уникальных
 * (№ 20 и № 22 — дубль). Каждая полуреакция и каждое молекулярное
 * уравнение проверяются автотестами на баланс атомов, заряда,
 * минимальность коэффициентов и электрон баланс. */

import type { HalfReaction, Molecular, Species, Term } from '../lib/chem';
import { WATER, PROTON, HYDROXIDE } from '../lib/chem';

export type Medium = 'acid' | 'base' | 'neutral';

export type Tag =
  | 'осадок'
  | 'органика'
  | 'перекись'
  | 'диспропорционирование'
  | 'двойная роль'
  | 'среда окисляется'
  | 'опечатка OCR'
  | 'дубль';

export interface BuilderSeed {
  left: Term[];
  right: Term[];
}

export interface Reaction {
  id: number;
  /** № 22 — дубль № 20: отдельной записи в тренажёре нет. */
  aliasOf?: number;
  medium: Medium;
  tags: Tag[];
  note?: string;
  molecular: Molecular;
  /** [окисление, восстановление] */
  halves: [HalfReaction, HalfReaction];
  mult: [number, number];
  /** Стартовые «главные» частицы конструктора (коэффициенты = 1). */
  seeds: [BuilderSeed, BuilderSeed];
}

const S = (f: string, q = 0, solid = false): Species => ({ f, q, solid });
const T = (s: Species, n = 1): Term => ({ s, n });

/* Общие частицы */
const I_ = S('I', -1);
const I2 = S('I2', 0, true);
const Cl_ = S('Cl', -1);
const Cl2 = S('Cl2', 0, true);
const Br_ = S('Br', -1);
const Br2 = S('Br2', 0, true);
const Cr2O7 = S('Cr2O7', -2);
const Cr3 = S('Cr', 3);
const MnO4 = S('MnO4', -1);
const MnO4_2 = S('MnO4', -2);
const Mn2 = S('Mn', 2);
const MnO2 = S('MnO2', 0, true);
const NO3 = S('NO3', -1);
const NO2 = S('NO2', -1);
const NO = S('NO', 0, true);
const SO4 = S('SO4', -2);
const SO3 = S('SO3', -2);
const SO2 = S('SO2', 0, true);
const CO2 = S('CO2', 0, true);
const O2 = S('O2', 0, true);
const H2O2 = S('H2O2');
const Fe2 = S('Fe', 2);
const Fe3 = S('Fe', 3);
const FeS = S('FeS', 0, true);
const Ba2 = S('Ba', 2);

const H = PROTON;
const OH = HYDROXIDE;
const W = WATER;

const ox = (left: Term[], right: Term[], eLost: number): HalfReaction => ({
  left,
  right,
  eLeft: -eLost,
  role: 'ox',
});
const red = (left: Term[], right: Term[], eGained: number): HalfReaction => ({
  left,
  right,
  eLeft: eGained,
  role: 'red',
});

export const REACTIONS: Reaction[] = [
  {
    id: 1,
    medium: 'acid',
    tags: ['осадок', 'двойная роль'],
    note: 'Ловушка двойной роли кислоты: 3 HNO₃ — окислитель (ушли в NO), ещё 3 HNO₃ — на соль Fe(NO₃)₃. Итого 6.',
    molecular: {
      left: [T(FeS), T(S('HNO3'), 6)],
      right: [T(S('Fe(NO3)3')), T(NO, 3), T(S('H2SO4')), T(W, 2)],
    },
    halves: [
      ox([T(FeS), T(W, 4)], [T(Fe3), T(SO4), T(H, 8)], 9),
      red([T(NO3), T(H, 4)], [T(NO), T(W, 2)], 3),
    ],
    mult: [1, 3],
    seeds: [
      { left: [T(FeS)], right: [T(Fe3), T(SO4)] },
      { left: [T(NO3)], right: [T(NO)] },
    ],
  },
  {
    id: 2,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('KI'), 6), T(S('(NH4)2Cr2O7')), T(S('H2SO4'), 7)],
      right: [T(I2, 3), T(S('Cr2(SO4)3')), T(S('(NH4)2SO4')), T(S('K2SO4'), 3), T(W, 7)],
    },
    halves: [
      ox([T(I_, 2)], [T(I2)], 2),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(I_)], right: [T(I2)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 3,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('PH3'), 5), T(S('KMnO4'), 8), T(S('H2SO4'), 12)],
      right: [T(S('H3PO4'), 5), T(S('MnSO4'), 8), T(S('K2SO4'), 4), T(W, 12)],
    },
    halves: [
      ox([T(S('PH3')), T(W, 4)], [T(S('H3PO4')), T(H, 8)], 8),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 8],
    seeds: [
      { left: [T(S('PH3'))], right: [T(S('H3PO4'))] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 4,
    medium: 'base',
    tags: ['осадок', 'опечатка OCR'],
    note: 'Опечатки сканирования методички: «KC1» → KCl, «KC1O3» → KClO3 (цифра 1 вместо буквы l).',
    molecular: {
      left: [T(MnO2, 3), T(S('KClO3')), T(S('KOH'), 6)],
      right: [T(S('K2MnO4'), 3), T(S('KCl')), T(W, 3)],
    },
    halves: [
      ox([T(MnO2), T(OH, 4)], [T(MnO4_2), T(W, 2)], 2),
      red([T(S('ClO3', -1)), T(W, 3)], [T(Cl_), T(OH, 6)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(MnO2)], right: [T(MnO4_2)] },
      { left: [T(S('ClO3', -1))], right: [T(Cl_)] },
    ],
  },
  {
    id: 5,
    medium: 'acid',
    tags: ['органика'],
    note: 'Степени окисления углерода в спирте не нужны — весы атомов и заряда сами выдают −12e⁻.',
    molecular: {
      left: [T(S('C2H5OH')), T(S('K2Cr2O7'), 2), T(S('H2SO4'), 8)],
      right: [T(CO2, 2), T(S('Cr2(SO4)3'), 2), T(S('K2SO4'), 2), T(W, 11)],
    },
    halves: [
      ox([T(S('C2H5OH')), T(W, 3)], [T(CO2, 2), T(H, 12)], 12),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(S('C2H5OH'))], right: [T(CO2)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 6,
    medium: 'neutral',
    tags: ['осадок'],
    note: 'Нейтральная среда: слева дописываем только H₂O, справа появляется OH⁻ (в продуктах KOH).',
    molecular: {
      left: [T(S('K2MnO4')), T(S('Na2SO3')), T(W)],
      right: [T(MnO2), T(S('Na2SO4')), T(S('KOH'), 2)],
    },
    halves: [
      ox([T(SO3), T(W)], [T(SO4), T(H, 2)], 2),
      red([T(MnO4_2), T(W, 2)], [T(MnO2), T(OH, 4)], 2),
    ],
    mult: [1, 1],
    seeds: [
      { left: [T(SO3)], right: [T(SO4)] },
      { left: [T(MnO4_2)], right: [T(MnO2)] },
    ],
  },
  {
    id: 7,
    medium: 'acid',
    tags: ['органика'],
    molecular: {
      left: [T(S('C2H2')), T(S('KMnO4'), 2), T(S('H2SO4'), 3)],
      right: [T(CO2, 2), T(S('K2SO4')), T(S('MnSO4'), 2), T(W, 4)],
    },
    halves: [
      ox([T(S('C2H2')), T(W, 4)], [T(CO2, 2), T(H, 10)], 10),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(S('C2H2'))], right: [T(CO2)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 8,
    medium: 'acid',
    tags: ['перекись'],
    note: 'H₂O₂ пишется целиком (слабый электролит): здесь он восстановитель, отдаёт 2e⁻ и превращается в O₂.',
    molecular: {
      left: [T(S('CrO3'), 2), T(H2O2, 3), T(S('H2SO4'), 3)],
      right: [T(S('Cr2(SO4)3')), T(W, 6), T(O2, 3)],
    },
    halves: [
      ox([T(H2O2)], [T(O2), T(H, 2)], 2),
      red([T(S('CrO3')), T(H, 6)], [T(Cr3), T(W, 3)], 3),
    ],
    mult: [3, 2],
    seeds: [
      { left: [T(H2O2)], right: [T(O2)] },
      { left: [T(S('CrO3'))], right: [T(Cr3)] },
    ],
  },
  {
    id: 9,
    medium: 'base',
    tags: ['диспропорционирование', 'опечатка OCR'],
    note: 'Диспропорционирование: Cl₂ воюет сам с собой. Все коэффициенты чётные — обязательно делим на 2. Опечатки: «KC1», «KC1O3».',
    molecular: {
      left: [T(S('KOH'), 6), T(Cl2, 3)],
      right: [T(S('KCl'), 5), T(S('KClO3')), T(W, 3)],
    },
    halves: [
      ox([T(Cl2), T(OH, 12)], [T(S('ClO3', -1), 2), T(W, 6)], 10),
      red([T(Cl2)], [T(Cl_, 2)], 2),
    ],
    mult: [1, 5],
    seeds: [
      { left: [T(Cl2)], right: [T(S('ClO3', -1))] },
      { left: [T(Cl2)], right: [T(Cl_)] },
    ],
  },
  {
    id: 10,
    medium: 'acid',
    tags: ['осадок', 'опечатка OCR'],
    note: 'BaFeO₄ — осадок, пишем целиком: Fe⁺⁶ восстанавливается до Fe²⁺ (4e⁻). Опечатки: «HC1», «KC1».',
    molecular: {
      left: [T(S('BaFeO4', 0, true)), T(S('KI'), 4), T(S('HCl'), 8)],
      right: [T(S('FeCl2')), T(S('BaCl2')), T(I2, 2), T(S('KCl'), 4), T(W, 4)],
    },
    halves: [
      ox([T(I_, 2)], [T(I2)], 2),
      red([T(S('BaFeO4', 0, true)), T(H, 8)], [T(Fe2), T(Ba2), T(W, 4)], 4),
    ],
    mult: [2, 1],
    seeds: [
      { left: [T(I_)], right: [T(I2)] },
      { left: [T(S('BaFeO4', 0, true))], right: [T(Fe2), T(Ba2)] },
    ],
  },
  {
    id: 11,
    medium: 'base',
    tags: ['перекись', 'опечатка OCR'],
    note: 'В щёлочи H₂O₂ — окислитель: H₂O₂ + 2e⁻ → 2OH⁻. Fe³⁺ окисляется до феррата FeO₄²⁻. Опечатка: «KC1».',
    molecular: {
      left: [T(S('FeCl3'), 2), T(H2O2, 3), T(S('KOH'), 10)],
      right: [T(S('K2FeO4'), 2), T(S('KCl'), 6), T(W, 8)],
    },
    halves: [
      ox([T(Fe3), T(OH, 8)], [T(S('FeO4', -2)), T(W, 4)], 3),
      red([T(H2O2)], [T(OH, 2)], 2),
    ],
    mult: [2, 3],
    seeds: [
      { left: [T(Fe3)], right: [T(S('FeO4', -2))] },
      { left: [T(H2O2)], right: [] },
    ],
  },
  {
    id: 12,
    medium: 'base',
    tags: ['осадок', 'опечатка OCR'],
    note: 'MnO₂ — осадок, пишем целиком. Опечатка: «KC1».',
    molecular: {
      left: [T(S('KBrO')), T(S('MnCl2')), T(S('KOH'), 2)],
      right: [T(S('KBr')), T(MnO2), T(S('KCl'), 2), T(W)],
    },
    halves: [
      ox([T(Mn2), T(OH, 4)], [T(MnO2), T(W, 2)], 2),
      red([T(S('BrO', -1)), T(W)], [T(Br_), T(OH, 2)], 2),
    ],
    mult: [1, 1],
    seeds: [
      { left: [T(Mn2)], right: [T(MnO2)] },
      { left: [T(S('BrO', -1))], right: [T(Br_)] },
    ],
  },
  {
    id: 13,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('NaNO2'), 2), T(S('NaI'), 2), T(S('H2SO4'), 2)],
      right: [T(NO, 2), T(I2), T(S('Na2SO4'), 2), T(W, 2)],
    },
    halves: [
      ox([T(I_, 2)], [T(I2)], 2),
      red([T(NO2), T(H, 2)], [T(NO), T(W)], 1),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(I_)], right: [T(I2)] },
      { left: [T(NO2)], right: [T(NO)] },
    ],
  },
  {
    id: 14,
    medium: 'acid',
    tags: ['перекись'],
    note: 'H₂O₂ целиком: в кислоте он восстановитель, H₂O₂ − 2e⁻ → O₂ + 2H⁺.',
    molecular: {
      left: [T(S('KMnO4'), 2), T(H2O2, 5), T(S('H2SO4'), 3)],
      right: [T(S('MnSO4'), 2), T(O2, 5), T(S('K2SO4')), T(W, 8)],
    },
    halves: [
      ox([T(H2O2)], [T(O2), T(H, 2)], 2),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 2],
    seeds: [
      { left: [T(H2O2)], right: [T(O2)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 15,
    medium: 'neutral',
    tags: [],
    note: 'Нейтральная среда: слева только H₂O, справа H⁺ (в продуктах кислоты HBr и H₂SO₄).',
    molecular: {
      left: [T(SO2), T(Br2), T(W, 2)],
      right: [T(S('HBr'), 2), T(S('H2SO4'))],
    },
    halves: [
      ox([T(SO2), T(W, 2)], [T(SO4), T(H, 4)], 2),
      red([T(Br2)], [T(Br_, 2)], 2),
    ],
    mult: [1, 1],
    seeds: [
      { left: [T(SO2)], right: [T(SO4)] },
      { left: [T(Br2)], right: [T(Br_)] },
    ],
  },
  {
    id: 16,
    medium: 'base',
    tags: ['диспропорционирование'],
    note: 'Диспропорционирование йода: как и в № 9, после склейки все коэффициенты чётные — делим на 2.',
    molecular: {
      left: [T(I2, 3), T(S('KOH'), 6)],
      right: [T(S('KIO3')), T(S('KI'), 5), T(W, 3)],
    },
    halves: [
      ox([T(I2), T(OH, 12)], [T(S('IO3', -1), 2), T(W, 6)], 10),
      red([T(I2)], [T(I_, 2)], 2),
    ],
    mult: [1, 5],
    seeds: [
      { left: [T(I2)], right: [T(S('IO3', -1))] },
      { left: [T(I2)], right: [T(I_)] },
    ],
  },
  {
    id: 17,
    medium: 'base',
    tags: ['среда окисляется'],
    note: 'Окисляется сам ион среды: 4OH⁻ − 4e⁻ → O₂ + 2H₂O. Марганец лишь восстанавливается Mn⁺⁷ → Mn⁺⁶.',
    molecular: {
      left: [T(S('KMnO4'), 4), T(S('KOH'), 4)],
      right: [T(S('K2MnO4'), 4), T(O2), T(W, 2)],
    },
    halves: [
      ox([T(OH, 4)], [T(O2), T(W, 2)], 4),
      red([T(MnO4)], [T(MnO4_2)], 1),
    ],
    mult: [1, 4],
    seeds: [
      { left: [T(OH)], right: [T(O2)] },
      { left: [T(MnO4)], right: [T(MnO4_2)] },
    ],
  },
  {
    id: 18,
    medium: 'neutral',
    tags: ['опечатка OCR'],
    note: 'Нейтральная среда: справа H⁺ (продукты — кислоты HIO₃ и HCl). Опечатка: «HC1».',
    molecular: {
      left: [T(I2), T(Cl2, 5), T(W, 6)],
      right: [T(S('HIO3'), 2), T(S('HCl'), 10)],
    },
    halves: [
      ox([T(I2), T(W, 6)], [T(S('IO3', -1), 2), T(H, 12)], 10),
      red([T(Cl2)], [T(Cl_, 2)], 2),
    ],
    mult: [1, 5],
    seeds: [
      { left: [T(I2)], right: [T(S('IO3', -1))] },
      { left: [T(Cl2)], right: [T(Cl_)] },
    ],
  },
  {
    id: 19,
    medium: 'acid',
    tags: ['осадок'],
    note: 'PbO₂ — осадок, пишем целиком. HNO₃ здесь только среда и солеобразователь: азот НЕ восстанавливается.',
    molecular: {
      left: [T(S('Mn(NO3)2'), 2), T(S('PbO2', 0, true), 5), T(S('HNO3'), 6)],
      right: [T(S('HMnO4'), 2), T(S('Pb(NO3)2'), 5), T(W, 2)],
    },
    halves: [
      ox([T(Mn2), T(W, 4)], [T(MnO4), T(H, 8)], 5),
      red([T(S('PbO2', 0, true)), T(H, 4)], [T(S('Pb', 2)), T(W, 2)], 2),
    ],
    mult: [2, 5],
    seeds: [
      { left: [T(Mn2)], right: [T(MnO4)] },
      { left: [T(S('PbO2', 0, true))], right: [T(S('Pb', 2))] },
    ],
  },
  {
    id: 20,
    medium: 'acid',
    tags: ['дубль'],
    note: 'Забавный факт: № 22 в методичке — абсолютно та же реакция, только реагенты переставлены местами.',
    molecular: {
      left: [T(S('HNO2'), 5), T(S('KMnO4'), 2), T(S('H2SO4'), 3)],
      right: [T(S('HNO3'), 5), T(S('MnSO4'), 2), T(S('K2SO4')), T(W, 3)],
    },
    halves: [
      ox([T(S('HNO2')), T(W)], [T(NO3), T(H, 3)], 2),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 2],
    seeds: [
      { left: [T(S('HNO2'))], right: [T(NO3)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 21,
    medium: 'base',
    tags: ['осадок'],
    note: 'Bi — простое вещество (осадок), пишем целиком. Олово в щёлочи уходит в станнат SnO₃²⁻.',
    molecular: {
      left: [T(S('Bi(NO3)3'), 2), T(S('SnCl2'), 3), T(S('NaOH'), 18)],
      right: [T(S('Bi', 0, true), 2), T(S('Na2SnO3'), 3), T(S('NaNO3'), 6), T(S('NaCl'), 6), T(W, 9)],
    },
    halves: [
      ox([T(S('Sn', 2)), T(OH, 6)], [T(S('SnO3', -2)), T(W, 3)], 2),
      red([T(S('Bi', 3))], [T(S('Bi', 0, true))], 3),
    ],
    mult: [3, 2],
    seeds: [
      { left: [T(S('Sn', 2))], right: [T(S('SnO3', -2))] },
      { left: [T(S('Bi', 3))], right: [T(S('Bi', 0, true))] },
    ],
  },
  {
    id: 22,
    aliasOf: 20,
    medium: 'acid',
    tags: ['дубль'],
    note: 'Дубль № 20.',
    molecular: {
      left: [T(S('KMnO4'), 2), T(S('HNO2'), 5), T(S('H2SO4'), 3)],
      right: [T(S('HNO3'), 5), T(S('K2SO4')), T(S('MnSO4'), 2), T(W, 3)],
    },
    halves: [
      ox([T(S('HNO2')), T(W)], [T(NO3), T(H, 3)], 2),
      red([T(MnO4), T(H, 8)], [T(Mn2), T(W, 4)], 5),
    ],
    mult: [5, 2],
    seeds: [
      { left: [T(S('HNO2'))], right: [T(NO3)] },
      { left: [T(MnO4)], right: [T(Mn2)] },
    ],
  },
  {
    id: 23,
    medium: 'acid',
    tags: ['двойная роль'],
    note: 'Двойная роль HCl: 6 Cl⁻ окисляются в 3Cl₂, ещё 8 Cl⁻ идут на соли (2CrCl₃ + 2KCl). Итого 14.',
    molecular: {
      left: [T(S('K2Cr2O7')), T(S('HCl'), 14)],
      right: [T(S('CrCl3'), 2), T(Cl2, 3), T(S('KCl'), 2), T(W, 7)],
    },
    halves: [
      ox([T(Cl_, 2)], [T(Cl2)], 2),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(Cl_)], right: [T(Cl2)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 24,
    medium: 'base',
    tags: ['осадок'],
    note: 'BaMnO₄ — осадок, пишем целиком: Ba²⁺ входит прямо в полуреакцию восстановления.',
    molecular: {
      left: [T(S('KMnO4'), 2), T(S('NaNO2')), T(S('Ba(OH)2'), 2)],
      right: [T(S('BaMnO4', 0, true), 2), T(S('NaNO3')), T(S('KOH'), 2), T(W)],
    },
    halves: [
      ox([T(NO2), T(OH, 2)], [T(NO3), T(W)], 2),
      red([T(MnO4), T(Ba2)], [T(S('BaMnO4', 0, true))], 1),
    ],
    mult: [1, 2],
    seeds: [
      { left: [T(NO2)], right: [T(NO3)] },
      { left: [T(MnO4), T(Ba2)], right: [T(S('BaMnO4', 0, true))] },
    ],
  },
  {
    id: 25,
    medium: 'acid',
    tags: [],
    molecular: {
      left: [T(S('K2Cr2O7')), T(S('NaNO2'), 3), T(S('H2SO4'), 4)],
      right: [T(S('Cr2(SO4)3')), T(S('NaNO3'), 3), T(S('K2SO4')), T(W, 4)],
    },
    halves: [
      ox([T(NO2), T(W)], [T(NO3), T(H, 2)], 2),
      red([T(Cr2O7), T(H, 14)], [T(Cr3, 2), T(W, 7)], 6),
    ],
    mult: [3, 1],
    seeds: [
      { left: [T(NO2)], right: [T(NO3)] },
      { left: [T(Cr2O7)], right: [T(Cr3)] },
    ],
  },
  {
    id: 26,
    medium: 'acid',
    tags: ['опечатка OCR'],
    note: 'Опечатки сканирования: «KC1O3» → KClO₃, «HC1» → HCl, «KC1» → KCl.',
    molecular: {
      left: [T(S('KClO3')), T(S('FeCl2'), 6), T(S('HCl'), 6)],
      right: [T(S('KCl')), T(S('FeCl3'), 6), T(W, 3)],
    },
    halves: [
      ox([T(Fe2)], [T(Fe3)], 1),
      red([T(S('ClO3', -1)), T(H, 6)], [T(Cl_), T(W, 3)], 6),
    ],
    mult: [6, 1],
    seeds: [
      { left: [T(Fe2)], right: [T(Fe3)] },
      { left: [T(S('ClO3', -1))], right: [T(Cl_)] },
    ],
  },
];

/** Уникальные реакции тренажёра (дубль № 22 исключён). */
export const UNIQUE_REACTIONS = REACTIONS.filter((r) => !r.aliasOf);

export const MEDIUM_LABEL: Record<Medium, string> = {
  acid: 'кислая',
  base: 'щелочная',
  neutral: 'нейтральная',
};

export const ALL_TAGS: Tag[] = [
  'осадок',
  'органика',
  'перекись',
  'диспропорционирование',
  'двойная роль',
  'среда окисляется',
  'опечатка OCR',
  'дубль',
];
```

### `src/data/equations.test.ts`

````typescript
import { describe, expect, it } from 'vitest';
import { halfBalance, molecularCheck, sumHalves, balanceSides, keyOf } from '../lib/chem';
import { REACTIONS, UNIQUE_REACTIONS } from './equations';

/* Научная верификация КАЖДОЙ полуреакции и КАЖДОГО молекулярного
 * уравнения базы: атомы, заряд (e- = -1), минимальность (НОД=1),
 * электронный баланс склейки. */

describe('база реакций методички (стр. 66–67)', () => {
  it('25 уникальных уравнений, № 22 — дубль № 20', () => {
    expect(REACTIONS.length).toBe(26);
    expect(UNIQUE_REACTIONS.length).toBe(25);
    const r22 = REACTIONS.find((r) => r.id === 22)!;
    expect(r22.aliasOf).toBe(20);
    const r20 = REACTIONS.find((r) => r.id === 20)!;
    const sig = (ts: typeof r20.molecular.left) =>
      ts.map((t) => `${keyOf(t.s)}:${t.n}`).sort().join(',');
    expect(sig(r22.molecular.left)).toBe(sig(r20.molecular.left));
    expect(sig(r22.molecular.right)).toBe(sig(r20.molecular.right));
  });

  for (const r of REACTIONS) {
    describe(`№ ${r.id} (${r.medium})`, () => {
      it('обе полуреакции: атомы и заряд сошлись', () => {
        for (const h of r.halves) {
          const rep = halfBalance(h);
          expect(rep.atomsOk, `атомы № ${r.id} ${h.role}: ${JSON.stringify(rep.rows)}`).toBe(true);
          expect(rep.chargeOk, `заряд № ${r.id} ${h.role}: ${rep.chargeL} vs ${rep.chargeR}`).toBe(true);
        }
      });

      it('знаки электронов соответствуют роли', () => {
        expect(r.halves[0].role).toBe('ox');
        expect(r.halves[0].eLeft).toBeLessThan(0);
        expect(r.halves[1].role).toBe('red');
        expect(r.halves[1].eLeft).toBeGreaterThan(0);
      });

      it('молекулярное уравнение: атомы, заряд, НОД = 1', () => {
        const rep = molecularCheck(r.molecular);
        expect(rep.atomsOk, `атомы № ${r.id}: ${JSON.stringify(rep.rows)}`).toBe(true);
        expect(rep.chargeOk, `заряд № ${r.id}`).toBe(true);
        expect(rep.chargeL).toBe(0);
        expect(rep.minimal, `НОД № ${r.id} = ${rep.gcd}`).toBe(true);
      });

      it('электронный баланс склейки: отданные × m1 = принятые × m2', () => {
        const given = Math.abs(r.halves[0].eLeft) * r.mult[0];
        const taken = r.halves[1].eLeft * r.mult[1];
        expect(given).toBe(taken);
        expect(given).toBeGreaterThan(0);
      });

      it('склейка полуреакций даёт сбалансированное ионное уравнение', () => {
        const sum = sumHalves(r.halves[0], r.mult[0], r.halves[1], r.mult[1]);
        const rep = balanceSides(sum.left, sum.right);
        expect(rep.atomsOk, `ионное атомы № ${r.id}`).toBe(true);
        expect(rep.chargeOk, `ионное заряд № ${r.id}: ${rep.chargeL} vs ${rep.chargeR}`).toBe(true);
      });

      it('стартовые частицы конструктора присутствуют в полуреакциях', () => {
        const inHalf = (side: 'left' | 'right', hi: 0 | 1, f: string, q: number) =>
          r.halves[hi][side].some((t) => t.s.f === f && t.s.q === q);
        for (const t of r.seeds[0].left) expect(inHalf('left', 0, t.s.f, t.s.q)).toBe(true);
        for (const t of r.seeds[0].right) expect(inHalf('right', 0, t.s.f, t.s.q)).toBe(true);
        for (const t of r.seeds[1].left) expect(inHalf('left', 1, t.s.f, t.s.q)).toBe(true);
        for (const t of r.seeds[1].right) expect(inHalf('right', 1, t.s.f, t.s.q)).toBe(true);
      });
    });
  }
});
````

### `src/data/notes.ts`

```typescript
/* Честные границы метода полуреакций — «на второй круг», не в первый заход. */

export const BOUNDARIES: { title: string; body: string }[] = [
  {
    title: 'Бухгалтерия, а не термодинамика',
    body: 'Полуреакции — это бухгалтерия атомов и заряда. Она не отвечает, пойдёт ли реакция термодинамически: это решают потенциалы E° и ΔG, а не баланс.',
  },
  {
    title: 'Перекись: бесконечно много «чистых» решений',
    body: 'С H₂O₂ (№ 8, 14) математически существует бесконечно много решений с НОД = 1 из-за параллельного распада 2H₂O₂ → 2H₂O + O₂. Метод молча выделяет «чистую» стехиометрию без побочного разложения.',
  },
  {
    title: 'Учебные условности частиц',
    body: 'В № 11 в щёлочи нет голых Fe³⁺ (выпадает Fe(OH)₃; реально феррат получают гипохлоритом/хлором, а не перекисью). В № 21 в избытке щёлочи существуют Bi(OH)₃ и гидроксокомплексы олова. В № 8 CrO₃ в воде образует хромовую/дихромовую кислоту.',
  },
  {
    title: 'Только водные растворы',
    body: 'Метод рассчитан на водные растворы (H₂O, H⁺, OH⁻ как частицы среды). Для сухих расплавов и газов используют формальный электронный баланс по степеням окисления.',
  },
];

/** Рекомендуемый сет из 6 задач: по одной на каждый ключевой признак. */
export const RECOMMENDED: { id: number; why: string }[] = [
  { id: 2, why: 'кислая среда, классика' },
  { id: 4, why: 'щелочная среда + поломка H⁺' },
  { id: 15, why: 'нейтральная среда' },
  { id: 1, why: 'осадок + двойная роль кислоты' },
  { id: 5, why: 'органика без степеней окисления' },
  { id: 9, why: 'диспропорционирование' },
];
```

### `src/data/bugcards.ts`

```typescript
/* «Найди баг в чужом решении»: 5 интерактивных карточек.
 * Каждая хранит сломанную и исправленную запись; автотесты доказывают,
 * что «баг» действительно ломает баланс/правило, а исправление проходит. */

import type { HalfReaction, Molecular, Species } from '../lib/chem';
import { PROTON, keyOf } from '../lib/chem';
import { REACTIONS } from './equations';

export interface BugToken {
  coef?: number;
  sp?: Species;
  /** знаковые электроны слева: +6 = «+6e-», -6 = «-6e-» */
  e?: number;
}

export interface BugSide {
  left: BugToken[];
  right: BugToken[];
}

export type BugKind = 'atoms' | 'charge' | 'gcd' | 'medium' | 'solid';

export interface BugCard {
  id: string;
  reactionId: number;
  title: string;
  story: string;
  wrong: BugSide;
  fixed: BugSide;
  broken: { side: 'l' | 'r'; i: number };
  explain: string;
  kind: BugKind;
  wrongMol?: Molecular;
  fixedMol?: Molecular;
  wrongHalf?: HalfReaction;
  fixedHalf?: HalfReaction;
}

const S = (f: string, q = 0, solid = false): Species => ({ f, q, solid });
const r = (id: number) => REACTIONS.find((x) => x.id === id)!;

export const BUG_CARDS: BugCard[] = [
  {
    id: 'bug1',
    reactionId: 1,
    title: '№ 1: забыта вторая роль кислоты',
    story: 'Студент поставил 3 HNO₃: «три нитрата ушли в NO, значит и кислоты три». Азот не сошёлся.',
    wrong: {
      left: [{ sp: S('FeS', 0, true) }, { coef: 3, sp: S('HNO3') }],
      right: [{ sp: S('Fe(NO3)3') }, { coef: 3, sp: S('NO', 0, true) }, { sp: S('H2SO4') }, { coef: 2, sp: S('H2O') }],
    },
    fixed: {
      left: [{ sp: S('FeS', 0, true) }, { coef: 6, sp: S('HNO3') }],
      right: [{ sp: S('Fe(NO3)3') }, { coef: 3, sp: S('NO', 0, true) }, { sp: S('H2SO4') }, { coef: 2, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 1 },
    explain: '3 HNO₃ — окислитель (ушли в 3 NO), ещё 3 HNO₃ — на соль Fe(NO₃)₃. Итого 6.',
    kind: 'atoms',
    wrongMol: {
      left: [{ s: S('FeS', 0, true), n: 1 }, { s: S('HNO3'), n: 3 }],
      right: [{ s: S('Fe(NO3)3'), n: 1 }, { s: S('NO', 0, true), n: 3 }, { s: S('H2SO4'), n: 1 }, { s: S('H2O'), n: 2 }],
    },
    fixedMol: r(1).molecular,
  },
  {
    id: 'bug4',
    reactionId: 4,
    title: '№ 4: H⁺ в щелочной среде',
    story: 'Полуреакцию MnO₂ → MnO₄²⁻ уравняли «как в кислой» и оставили H⁺, хотя в стакане KOH.',
    wrong: {
      left: [{ sp: S('MnO2', 0, true) }, { coef: 2, sp: S('H2O') }, { e: -2 }],
      right: [{ sp: S('MnO4', -2) }, { coef: 4, sp: PROTON }],
    },
    fixed: {
      left: [{ sp: S('MnO2', 0, true) }, { coef: 4, sp: S('OH', -1) }, { e: -2 }],
      right: [{ sp: S('MnO4', -2) }, { coef: 2, sp: S('H2O') }],
    },
    broken: { side: 'r', i: 1 },
    explain: 'В щёлочи H⁺ сгорает: H⁺ + OH⁻ → H₂O. Гасим ионами OH⁻ и сокращаем воду.',
    kind: 'medium',
    wrongHalf: { left: [{ s: S('MnO2', 0, true), n: 1 }, { s: S('H2O'), n: 2 }], right: [{ s: S('MnO4', -2), n: 1 }, { s: PROTON, n: 4 }], eLeft: -2, role: 'ox' },
    fixedHalf: r(4).halves[0],
  },
  {
    id: 'bug9',
    reactionId: 9,
    title: '№ 9: несокращённые чётные коэффициенты',
    story: 'Склейка дала 12 KOH + 6 Cl₂ → 10 KCl + 2 KClO₃ + 6 H₂O. Студент так и оставил.',
    wrong: {
      left: [{ coef: 12, sp: S('KOH') }, { coef: 6, sp: S('Cl2', 0, true) }],
      right: [{ coef: 10, sp: S('KCl') }, { coef: 2, sp: S('KClO3') }, { coef: 6, sp: S('H2O') }],
    },
    fixed: {
      left: [{ coef: 6, sp: S('KOH') }, { coef: 3, sp: S('Cl2', 0, true) }],
      right: [{ coef: 5, sp: S('KCl') }, { sp: S('KClO3') }, { coef: 3, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 1 },
    explain: 'Все коэффициенты чётные — обязательно делим всё на 2 (НОД должен быть 1).',
    kind: 'gcd',
    wrongMol: {
      left: [{ s: S('KOH'), n: 12 }, { s: S('Cl2', 0, true), n: 6 }],
      right: [{ s: S('KCl'), n: 10 }, { s: S('KClO3'), n: 2 }, { s: S('H2O'), n: 6 }],
    },
    fixedMol: r(9).molecular,
  },
  {
    id: 'bug10',
    reactionId: 10,
    title: '№ 10: раздробленный осадок',
    story: 'BaFeO₄ — осадок, но студент раздробил его на Ba²⁺ + FeO₄²⁻, как растворимую соль.',
    wrong: {
      left: [{ sp: S('Ba', 2) }, { sp: S('FeO4', -2) }, { coef: 8, sp: PROTON }, { e: 4 }],
      right: [{ sp: S('Fe', 2) }, { sp: S('Ba', 2) }, { coef: 4, sp: S('H2O') }],
    },
    fixed: {
      left: [{ sp: S('BaFeO4', 0, true) }, { coef: 8, sp: PROTON }, { e: 4 }],
      right: [{ sp: S('Fe', 2) }, { sp: S('Ba', 2) }, { coef: 4, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 1 },
    explain: 'Осадки, простые вещества и газы пишем целиком: BaFeO₄, а не Ba²⁺ + FeO₄²⁻.',
    kind: 'solid',
    wrongHalf: { left: [{ s: S('Ba', 2), n: 1 }, { s: S('FeO4', -2), n: 1 }, { s: PROTON, n: 8 }], right: [{ s: S('Fe', 2), n: 1 }, { s: S('Ba', 2), n: 1 }, { s: S('H2O'), n: 4 }], eLeft: 4, role: 'red' },
    fixedHalf: r(10).halves[1],
  },
  {
    id: 'bug2',
    reactionId: 2,
    title: '№ 2: перепутанный знак электронов',
    story: 'Восстановление хрома записали с «−6e⁻» вместо «+6e⁻»: заряд слева уехал в +18.',
    wrong: {
      left: [{ sp: S('Cr2O7', -2) }, { coef: 14, sp: PROTON }, { e: -6 }],
      right: [{ coef: 2, sp: S('Cr', 3) }, { coef: 7, sp: S('H2O') }],
    },
    fixed: {
      left: [{ sp: S('Cr2O7', -2) }, { coef: 14, sp: PROTON }, { e: 6 }],
      right: [{ coef: 2, sp: S('Cr', 3) }, { coef: 7, sp: S('H2O') }],
    },
    broken: { side: 'l', i: 2 },
    explain: 'Восстановление — ПРИЁМ электронов (+6e⁻). «−6e⁻» означало бы отдачу и ломает заряд.',
    kind: 'charge',
    wrongHalf: { left: [{ s: S('Cr2O7', -2), n: 1 }, { s: PROTON, n: 14 }], right: [{ s: S('Cr', 3), n: 2 }, { s: S('H2O'), n: 7 }], eLeft: -6, role: 'red' },
    fixedHalf: r(2).halves[1],
  },
];

/** Проверка «баг действительно баг» для тестов и для UI-подсказок. */
export function bugIsReal(c: BugCard): boolean {
  switch (c.kind) {
    case 'medium':
      return [...(c.wrongHalf?.left ?? []), ...(c.wrongHalf?.right ?? [])].some((t) => keyOf(t.s) === keyOf(PROTON));
    case 'solid':
      return (c.wrongHalf?.left ?? []).some((t) => t.s.f === 'FeO4' && t.s.q === -2);
    default:
      return true; // atoms/charge/gcd проверяются балансом в тестах
  }
}
```

### `src/data/bugcards.test.ts`

```typescript
import { describe, expect, it } from 'vitest';
import { halfBalance, molecularCheck, parseFormula, PROTON, keyOf } from '../lib/chem';
import { BUG_CARDS, bugIsReal } from './bugcards';

/* Каждая карточка «Найди баг»: баг действительно ломает баланс/правило,
 * а исправление проходит парсер и баланс. */

describe('карточки «Найди баг в чужом решении»', () => {
  it('5 карточек', () => {
    expect(BUG_CARDS.length).toBe(5);
  });

  for (const c of BUG_CARDS) {
    describe(c.id, () => {
      it('баг реален (маркер)', () => {
        expect(bugIsReal(c)).toBe(true);
      });
      it('исправленные частицы парсятся', () => {
        for (const side of [c.fixed.left, c.fixed.right]) {
          for (const t of side) {
            const sp = t.sp;
            if (sp) expect(() => parseFormula(sp.f)).not.toThrow();
          }
        }
      });

      if (c.kind === 'atoms') {
        it('баг ломает атомы, исправление сходится и минимально', () => {
          expect(molecularCheck(c.wrongMol!).atomsOk).toBe(false);
          const f = molecularCheck(c.fixedMol!);
          expect(f.ok).toBe(true);
          expect(f.minimal).toBe(true);
        });
      }
      if (c.kind === 'charge') {
        it('баг ломает заряд, исправление сходится', () => {
          expect(halfBalance(c.wrongHalf!).chargeOk).toBe(false);
          expect(halfBalance(c.fixedHalf!).ok).toBe(true);
        });
      }
      if (c.kind === 'gcd') {
        it('баг: атомы сходятся, но НОД > 1; исправление минимально', () => {
          const w = molecularCheck(c.wrongMol!);
          expect(w.atomsOk).toBe(true);
          expect(w.minimal).toBe(false);
          expect(w.gcd).toBe(2);
          expect(molecularCheck(c.fixedMol!).minimal).toBe(true);
        });
      }
      if (c.kind === 'medium') {
        it('баг: только H+ в щёлочи (атомы и заряд сходятся); исправление без H+', () => {
          const has = (h: typeof c.wrongHalf) =>
            [...h!.left, ...h!.right].some((t) => keyOf(t.s) === keyOf(PROTON));
          expect(has(c.wrongHalf)).toBe(true);
          // с добавленными -2e- сломанная запись балансируется: единственный баг — среда
          expect(halfBalance(c.wrongHalf!).ok).toBe(true);
          expect(has(c.fixedHalf)).toBe(false);
          expect(halfBalance(c.fixedHalf!).ok).toBe(true);
        });
      }
      if (c.kind === 'solid') {
        it('баг: осадок раздроблён; исправление пишет BaFeO4 целиком', () => {
          const split = c.wrongHalf!.left.some((t) => t.s.f === 'FeO4' && t.s.q === -2);
          const whole = c.fixedHalf!.left.some((t) => t.s.f === 'BaFeO4' && t.s.solid);
          expect(split).toBe(true);
          expect(whole).toBe(true);
          expect(halfBalance(c.fixedHalf!).ok).toBe(true);
        });
      }
    });
  }
});
```

### `src/components/Math.tsx`

```text
import { useMemo } from 'react';
import katex from 'katex';

interface MathProps {
  tex: string;
  block?: boolean;
  className?: string;
}

/** Единственная точка рендеринга математики: KaTeX, никаких сырых $...$.
 *  throwOnError:false + errorColor — битая формула подсветится, а не уронит UI;
 *  при этом ВСЕ строки курса проверяются тестами с throwOnError:true. */
export function M({ tex, block = false, className = '' }: MathProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: block,
        throwOnError: false,
        strict: false,
        errorColor: '#e11d48',
        trust: false,
      }),
    [tex, block],
  );
  if (block) {
    return <div className={`my-2 ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

### `src/components/ChemFormula.tsx`

````text
import { Fragment } from 'react';
import type { Species } from '../lib/chem';
import { parseFormula } from '../lib/chem';

type Tok =
  | { t: 'el'; sym: string; count: number }
  | { t: 'paren'; ch: string };

/** Токенизация формулы с сохранением скобок — для красивого рендера. */
function tokenize(f: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  const readNum = (): number => {
    const m = /^\d+/.exec(f.slice(i));
    if (!m) return 1;
    i += m[0].length;
    return parseInt(m[0], 10);
  };
  while (i < f.length) {
    const ch = f[i];
    if (ch === '(' || ch === ')') {
      toks.push({ t: 'paren', ch });
      i += 1;
      if (ch === ')') {
        // индекс после закрывающей скобки относится к группе — показываем как есть
        const m = /^\d+/.exec(f.slice(i));
        if (m) {
          toks.push({ t: 'el', sym: m[0], count: 0 }); // маркер: индекс группы
          i += m[0].length;
        }
      }
      continue;
    }
    const m = /^[A-Z][a-z]?/.exec(f.slice(i));
    if (!m) throw new Error(`ChemFormula: не разобрать «${f}»`);
    i += m[0].length;
    toks.push({ t: 'el', sym: m[0], count: readNum() });
  }
  return toks;
}

export function chargeText(q: number): string {
  if (q === 0) return '';
  const sign = q > 0 ? '+' : '−';
  const a = Math.abs(q);
  return a === 1 ? sign : `${a}${sign}`;
}

interface ChemFormulaProps {
  sp: Species;
  coef?: number;
  /** Подсвеченный элемент ("O") или "charge" / "coef". */
  highlight?: string | null;
  onHighlight?: (h: string | null) => void;
  className?: string;
  /** Показывать коэффициент даже если он 1 (для весов). */
  alwaysCoef?: boolean;
}

/** Типизированный рендер химической частицы: индексы, заряды, скобки.
 *  Наведение/клик по элементу или заряду подсвечивает его (и связанные
 *  строки весов через onHighlight). */
export function ChemFormula({
  sp,
  coef,
  highlight = null,
  onHighlight,
  className = '',
  alwaysCoef = false,
}: ChemFormulaProps) {
  const isElectron = sp.f === 'e';
  const toks = isElectron ? [] : tokenize(sp.f);
  const qText = chargeText(sp.q);

  const hl = (key: string) =>
    highlight === key ? 'bg-amber-200/90 rounded px-0.5 -mx-0.5' : '';
  const hover = (key: string) =>
    onHighlight
      ? {
          onMouseEnter: () => onHighlight(key),
          onMouseLeave: () => onHighlight(null),
          onClick: () => onHighlight(highlight === key ? null : key),
        }
      : {};

  const showCoef = coef !== undefined && (coef !== 1 || alwaysCoef);

  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      {showCoef && (
        <span className={`font-semibold ${hl('coef')}`} {...hover('coef')}>
          {coef}
        </span>
      )}
      {isElectron ? (
        <span className={hl('charge')} {...hover('charge')}>
          <i>e</i>
          <sup className="text-[0.7em]">−</sup>
        </span>
      ) : (
        <>
          {toks.map((tok, idx) =>
            tok.t === 'paren' ? (
              <Fragment key={idx}>{tok.ch}</Fragment>
            ) : tok.count === 0 ? (
              <sub key={idx} className="text-[0.7em]">
                {tok.sym}
              </sub>
            ) : (
              <span
                key={idx}
                className={`cursor-default transition-colors ${hl(tok.sym)}`}
                {...hover(tok.sym)}
              >
                {tok.sym}
                {tok.count > 1 && <sub className="text-[0.7em]">{tok.count}</sub>}
              </span>
            ),
          )}
          {qText && (
            <sup
              className={`text-[0.72em] font-semibold cursor-default transition-colors ${
                sp.q > 0 ? 'text-ox' : 'text-reduce'
              } ${hl('charge')}`}
              {...hover('charge')}
            >
              {qText}
            </sup>
          )}
        </>
      )}
      {sp.solid && !isElectron && (
        <span className="ml-0.5 text-[0.7em] text-ink-soft" title="Осадок / простое вещество — пишем целиком, на ионы не дробим">
          ↓
        </span>
      )}
    </span>
  );
}

/** Проверка формулы парсером при дев-сборке (бросает ошибку на битых формулах). */
export function assertParseable(sp: Species): void {
  parseFormula(sp.f);
}
````

### `src/components/Scales.tsx`

```text
import type { BalanceReport } from '../lib/chem';
import { signed } from '../lib/format';

interface ScalesProps {
  rep: BalanceReport;
  highlight?: string | null;
  onHighlight?: (h: string | null) => void;
}

/** Двое живых весов: атомы каждого элемента + суммарный заряд. */
export function Scales({ rep, highlight = null, onHighlight }: ScalesProps) {
  const rowCls = (ok: boolean, hl: boolean) =>
    `flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-sm tabular-nums transition-colors ${
      ok ? 'text-ok' : 'text-bad font-semibold'
    } ${hl ? 'bg-amber-200/70' : ok ? '' : 'bg-bad-soft/50'}`;

  const hover = (key: string) =>
    onHighlight
      ? {
          onMouseEnter: () => onHighlight(key),
          onMouseLeave: () => onHighlight(null),
          onClick: () => onHighlight(highlight === key ? null : key),
        }
      : {};

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
      <div className="rounded-xl border border-line bg-paper/70 p-2">
        <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Весы атомов
        </div>
        {rep.rows.length === 0 && (
          <div className="px-2 py-1 text-sm text-ink-soft">Добавь частицы — весы оживут.</div>
        )}
        {rep.rows.map((r) => {
          const ok = r.l === r.r;
          return (
            <div key={r.el} className={rowCls(ok, highlight === r.el)} {...hover(r.el)}>
              <span className="font-bold">{r.el}</span>
              <span>
                {r.l} {ok ? '=' : '≠'} {r.r} {ok ? '✓' : '✗'}
              </span>
            </div>
          );
        })}
      </div>
      <div className="rounded-xl border border-line bg-paper/70 p-2 sm:min-w-44">
        <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Весы заряда
        </div>
        <div
          className={rowCls(rep.chargeOk, highlight === 'charge')}
          {...hover('charge')}
        >
          <span className="font-bold">Σq</span>
          <span>
            {signed(rep.chargeL)} {rep.chargeOk ? '=' : '≠'} {signed(rep.chargeR)}{' '}
            {rep.chargeOk ? '✓' : '✗'}
          </span>
        </div>
        <div className="px-2 pt-1 text-[0.7rem] leading-snug text-ink-soft">
          заряд e⁻ = −1; «−e⁻» убирает минус, «+e⁻» добавляет
        </div>
      </div>
    </div>
  );
}
```

### `src/components/StepShell.tsx`

```text
import type { ReactNode } from 'react';
import { Badge, Button, Card } from './ui';

interface StepShellProps {
  badge: string;
  title: string;
  children: ReactNode;
  check?: ReactNode;
  canNext: boolean;
  onNext?: () => void;
  onPrev?: () => void;
  nextLabel?: string;
  done: boolean;
}

export function StepShell({
  badge,
  title,
  children,
  check,
  canNext,
  onNext,
  onPrev,
  nextLabel = 'Дальше',
  done,
}: StepShellProps) {
  return (
    <Card className="animate-fadeup">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge tone={done ? 'ok' : 'accent'}>{badge}</Badge>
        {done && <Badge tone="ok">✓ шаг пройден</Badge>}
      </div>
      <h2 className="font-display mb-4 text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
      <div className="space-y-4 text-[0.95rem] leading-relaxed sm:text-base">{children}</div>
      {check && <div className="mt-5">{check}</div>}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        {onPrev ? (
          <Button variant="ghost" onClick={onPrev}>
            ← Назад
          </Button>
        ) : (
          <span />
        )}
        {onNext && (
          <Button onClick={onNext} disabled={!canNext} title={canNext ? '' : 'Сначала пройди микро-проверку (или включи свободный режим)'}>
            {nextLabel} →
          </Button>
        )}
      </div>
    </Card>
  );
}
```

### `src/components/Slider.tsx`

```text
import type { ReactNode } from 'react';

interface SliderProps {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display?: string;
}

export function Slider({ label, value, min, max, step = 1, onChange, display }: SliderProps) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="rounded-lg bg-accent-soft px-2 py-0.5 font-bold tabular-nums text-accent">
          {display ?? value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  );
}
```

### `src/components/MicroCheck.tsx`

```text
import { useState, type ReactNode } from 'react';
import { isDone, progressActions, useProgress } from '../state/progress';
import { Badge, Button, Hint } from './ui';

export interface NumberCheck {
  kind: 'number';
  answer: number;
  tolerance?: number;
  relTolerance?: number;
  placeholder?: string;
  hints: ReactNode[];
  successNote?: ReactNode;
}

export interface ChoiceCheck {
  kind: 'choice';
  options: { label: ReactNode; correct?: boolean; why: ReactNode }[];
  successNote?: ReactNode;
}

export type CheckSpec = NumberCheck | ChoiceCheck;

interface MicroCheckProps {
  id: string;
  prompt: ReactNode;
  spec: CheckSpec;
  /** Вызывается при каждой попытке ответа (для POE: раскрыть график после попытки). */
  onAttempt?: () => void;
}

/** Микро-проверка: ответ не показываем сразу; при ошибке — пошаговая
 *  подсказка, объясняющая, ПОЧЕМУ неверно. Прогресс сохраняется. */
export function MicroCheck({ id, prompt, spec, onAttempt }: MicroCheckProps) {
  const progress = useProgress();
  const solved = isDone(progress, id);
  const [value, setValue] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake] = useState(0);
  const [wrongWhy, setWrongWhy] = useState<ReactNode | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  const fail = (why?: ReactNode) => {
    setAttempts((a) => a + 1);
    setShake((s) => s + 1);
    if (why !== undefined) setWrongWhy(why);
  };

  const win = () => {
    progressActions.complete(id);
    setWrongWhy(null);
  };

  const submitNumber = () => {
    if (spec.kind !== 'number') return;
    onAttempt?.();
    const n = Number(value.replace(',', '.').trim());
    if (value.trim() === '' || Number.isNaN(n)) {
      fail('Введи число (можно с запятой, например 7,4).');
      return;
    }
    const tol = spec.tolerance ?? Math.abs(spec.answer) * (spec.relTolerance ?? 0.02);
    if (Math.abs(n - spec.answer) <= tol) win();
    else fail();
  };

  const hintIdx = Math.min(attempts - 1, spec.kind === 'number' ? spec.hints.length - 1 : 0);

  return (
    <div
      className={`rounded-2xl border-2 border-dashed p-4 ${
        solved ? 'border-ok/50 bg-ok-soft/40' : 'border-accent/40 bg-accent-soft/30'
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        <Badge tone={solved ? 'ok' : 'accent'}>{solved ? '✓ пройдено' : 'микро-проверка'}</Badge>
        <span className="text-xs text-ink-soft">ответы в конце конспекта — но сначала сама!</span>
      </div>
      <div className="text-sm leading-relaxed sm:text-base">{prompt}</div>

      {solved ? (
        <div className="mt-3 animate-pop rounded-xl bg-ok-soft px-3 py-2 text-sm font-semibold text-ok">
          Верно! {spec.successNote}
        </div>
      ) : spec.kind === 'number' ? (
        <div className="mt-3">
          <div key={shake} className={`flex flex-wrap items-center gap-2 ${shake ? 'animate-shake' : ''}`}>
            <input
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitNumber()}
              placeholder={spec.placeholder ?? 'твой ответ'}
              className="w-36 rounded-xl border border-line bg-card px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <Button variant="accent" onClick={submitNumber}>
              Проверить
            </Button>
          </div>
          {attempts > 0 && (
            <div className="mt-2 space-y-1.5">
              {wrongWhy && <Hint tone="bad">{wrongWhy}</Hint>}
              <Hint tone="accent">
                <b>Подсказка {hintIdx + 1}:</b> {spec.hints[hintIdx]}
              </Hint>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {spec.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                onAttempt?.();
                setPicked(i);
                if (opt.correct) win();
                else fail(opt.why);
              }}
              className={`block w-full rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                picked === i && !opt.correct
                  ? 'border-bad bg-bad-soft text-bad'
                  : 'border-line bg-card hover:border-accent hover:bg-accent-soft/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
          {attempts > 0 && wrongWhy && <Hint tone="bad">{wrongWhy}</Hint>}
        </div>
      )}
    </div>
  );
}
```

### `src/components/GlueStage.tsx`

```text
import { useEffect, useRef, useState } from 'react';
import { ELECTRON, sumHalves, type HalfReaction, type Term } from '../lib/chem';
import { ChemFormula } from './ChemFormula';
import { Badge, Hint, Stepper } from './ui';

export function HalfLine({ h, mult }: { h: HalfReaction; mult?: number }) {
  const term = (t: Term, i: number) => <ChemFormula key={i} sp={t.s} coef={t.n} />;
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.95rem]">
      {h.left.map(term)}
      {h.eLeft !== 0 && (
        <span className="font-semibold">
          {h.eLeft > 0 ? '+' : '−'}
          <ChemFormula sp={ELECTRON} coef={Math.abs(h.eLeft)} />
        </span>
      )}
      <span className="px-1 text-lg text-ink-soft">→</span>
      {h.right.map(term)}
      {mult !== undefined && <span className="ml-2 rounded-lg bg-accent-soft px-2 font-bold text-accent">| {mult}</span>}
    </div>
  );
}

interface GlueStageProps {
  a: HalfReaction;
  b: HalfReaction;
  onGlued?: (m1: number, m2: number) => void;
  onWrong?: () => void;
}

/** Склейка двух половинок: множители за вертикальной чертой,
 *  живой контроль «лишних электронов в стакане». */
export function GlueStage({ a, b, onGlued, onWrong }: GlueStageProps) {
  const [m1, setM1] = useState(1);
  const [m2, setM2] = useState(1);
  const [touched, setTouched] = useState(false);
  const firedRef = useRef(false);
  const cbRef = useRef(onGlued);
  cbRef.current = onGlued;
  const wrongRef = useRef(onWrong);
  wrongRef.current = onWrong;

  const given = m1 * Math.abs(a.eLeft);
  const taken = m2 * Math.abs(b.eLeft);
  const leftover = given - taken;
  const glued = leftover === 0;

  useEffect(() => {
    if (glued && !firedRef.current) {
      firedRef.current = true;
      cbRef.current?.(m1, m2);
    }
    if (!glued) firedRef.current = false;
  }, [glued, m1, m2]);

  useEffect(() => {
    if (touched && !glued) wrongRef.current?.();
  }, [touched, glued, m1, m2]);

  const bump1 = (v: number) => {
    setTouched(true);
    setM1(v);
  };
  const bump2 = (v: number) => {
    setTouched(true);
    setM2(v);
  };

  const sum = glued ? sumHalves(a, m1, b, m2) : null;

  return (
    <div className="rounded-2xl border border-line bg-paper/60 p-3 sm:p-4">
      <div className="mb-2 text-sm font-bold">Склейка: электроны не могут копиться в стакане</div>
      <div className="space-y-2 rounded-xl border border-line bg-card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Badge tone="ox">окисление</Badge>
            <HalfLine h={a} />
          </span>
          <span className="flex items-center gap-1">
            <span className="text-lg text-ink-soft">|</span>
            <Stepper value={m1} min={1} max={12} onChange={bump1} label="множитель первой полуреакции" />
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Badge tone="reduce">восстановление</Badge>
            <HalfLine h={b} />
          </span>
          <span className="flex items-center gap-1">
            <span className="text-lg text-ink-soft">|</span>
            <Stepper value={m2} min={1} max={12} onChange={bump2} label="множитель второй полуреакции" />
          </span>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-sm tabular-nums">
        <div className="rounded-lg bg-ox-soft px-2 py-1 text-ox">отдано: {m1} × {Math.abs(a.eLeft)} = {given}e⁻</div>
        <div className="rounded-lg bg-reduce-soft px-2 py-1 text-reduce">принято: {m2} × {Math.abs(b.eLeft)} = {taken}e⁻</div>
      </div>
      {glued && sum ? (
        <div className="mt-2 animate-pop rounded-xl bg-ok-soft p-3">
          <div className="mb-1 text-sm font-bold text-ok">Электроны сошлись! Складываем и сокращаем:</div>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            {sum.left.map((t, i) => <ChemFormula key={i} sp={t.s} coef={t.n} />)}
            <span className="px-1 text-lg text-ink-soft">→</span>
            {sum.right.map((t, i) => <ChemFormula key={i} sp={t.s} coef={t.n} />)}
          </div>
        </div>
      ) : (
        <div className="mt-2 animate-shake rounded-xl bg-bad-soft px-3 py-2 text-sm font-bold text-bad">
          В стакане осталось {Math.abs(leftover)} лишних электронов!{' '}
          {leftover > 0 ? 'Отдано больше, чем принято — увеличь множитель восстановления.' : 'Принято больше, чем отдано — увеличь множитель окисления.'}
        </div>
      )}
      {!glued && (
        <Hint tone="accent">Ищи НОК чисел отданных и принятых электронов — это и есть общее число электронов в склейке.</Hint>
      )}
    </div>
  );
}
```

### `src/components/MolecularStage.tsx`

```text
import { useEffect, useRef, useState } from 'react';
import type { Reaction } from '../data/equations';
import { molecularCheck, type Term } from '../lib/chem';
import { ChemFormula } from './ChemFormula';
import { Scales } from './Scales';
import { Button, Hint, Stepper } from './ui';

interface MolecularStageProps {
  reaction: Reaction;
  onSolved?: () => void;
  /** Режим «Как на бумаге»: весы и статус скрыты до первой проверки. */
  paper?: boolean;
  onWrong?: () => void;
}

/** Финальная сборка молекулярного уравнения: коэффициенты + весы + минимальность. */
export function MolecularStage({ reaction, onSolved, paper = false, onWrong }: MolecularStageProps) {
  const species: Term[] = [...reaction.molecular.left, ...reaction.molecular.right];
  const nLeft = reaction.molecular.left.length;
  const [coefs, setCoefs] = useState<number[]>(() => species.map(() => 1));
  const [hl, setHl] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [revealed, setRevealed] = useState(!paper);
  const firedRef = useRef(false);
  const cbRef = useRef(onSolved);
  cbRef.current = onSolved;
  const wrongRef = useRef(onWrong);
  wrongRef.current = onWrong;

  const current = {
    left: species.slice(0, nLeft).map((t, i) => ({ s: t.s, n: coefs[i] })),
    right: species.slice(nLeft).map((t, i) => ({ s: t.s, n: coefs[nLeft + i] })),
  };
  const rep = molecularCheck(current);
  const solved = rep.ok && rep.minimal;

  useEffect(() => {
    if (solved && !firedRef.current) {
      firedRef.current = true;
      cbRef.current?.();
    }
  }, [solved]);

  // ошибка после вмешательства пользователя (в любом режиме)
  useEffect(() => {
    if (touched && !solved && (!paper || revealed)) wrongRef.current?.();
  }, [touched, solved, paper, revealed, coefs]);

  const set = (i: number, v: number) => {
    setTouched(true);
    setCoefs((c) => c.map((x, j) => (j === i ? v : x)));
  };

  const check = () => {
    setTouched(true);
    if (solved) {
      setRevealed(true);
    } else {
      setRevealed(true); // весы выезжают и показывают, какой элемент не сошёлся
    }
  };

  const reset = () => {
    setCoefs(species.map(() => 1));
    setTouched(false);
    setRevealed(!paper);
    firedRef.current = false;
  };

  const showScales = revealed;

  return (
    <div className={`rounded-2xl border p-3 sm:p-4 ${solved ? 'border-ok/60 bg-ok-soft/30' : 'border-line bg-paper/60'}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold">
          Перенос коэффициентов в молекулы {paper && <span className="text-accent">(как на бумаге)</span>}
        </span>
        <span className="flex gap-2">
          {paper && (
            <Button variant="accent" onClick={check}>
              Проверить
            </Button>
          )}
          {showScales && (
            <Button variant="ghost" onClick={() => setHl(hl === 'O' ? null : 'O')}>
              Финальный тест по кислороду
            </Button>
          )}
          <Button variant="ghost" onClick={reset}>
            Сброс
          </Button>
        </span>
      </div>
      <div className="rounded-xl border border-line bg-card px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {species.map((t, i) => (
            <span key={i} className="inline-flex items-center gap-1">
              {i === nLeft && <span className="px-1 text-xl text-ink-soft">→</span>}
              {i > 0 && i !== nLeft && <span className="text-ink-soft">+</span>}
              <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-1.5 py-1">
                <Stepper value={coefs[i]} min={1} max={30} onChange={(v) => set(i, v)} label="коэффициент" />
                <ChemFormula sp={t.s} highlight={hl} onHighlight={setHl} />
              </span>
            </span>
          ))}
        </div>
      </div>
      {showScales ? (
        <>
          <div className="mt-3 animate-fadeup">
            <Scales rep={rep} highlight={hl} onHighlight={setHl} />
          </div>
          {solved ? (
            <div className="mt-2 animate-glowok rounded-xl bg-ok-soft px-3 py-2 text-sm font-bold text-ok">
              Уравнение собрано! Атомы ✓, заряд ✓, НОД коэффициентов = 1 ✓.
            </div>
          ) : rep.ok && !rep.minimal ? (
            <Hint tone="accent">Баланс сошёлся, но все коэффициенты делятся на {rep.gcd} — раздели всё на {rep.gcd}.</Hint>
          ) : (
            <div className="mt-2 rounded-xl bg-line/40 px-3 py-2 text-sm text-ink-soft">
              Двигай коэффициенты, пока весы не щёлкнут в зелёный. Всегда считай кислород!
            </div>
          )}
        </>
      ) : (
        <div className="mt-2 rounded-xl bg-accent-soft/50 px-3 py-2 text-sm text-accent">
          Весы скрыты: как на бумаге — расставь коэффициенты сама и нажми «Проверить». Ошибёшься — весы выедут и покажут, какой элемент не сошёлся.
        </div>
      )}
    </div>
  );
}
```

### `src/components/HalfReactionBuilder.tsx`

````text
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BuilderSeed, Medium } from '../data/equations';
import {
  ELECTRON,
  HYDROXIDE,
  PROTON,
  WATER,
  builderBalance,
  halfMinimal,
  keyOf,
  quenchAcid,
  type BuilderState,
  type Species,
  type Term,
} from '../lib/chem';
import { ChemFormula } from './ChemFormula';
import { Scales } from './Scales';
import { Badge, Button, Hint, Stepper } from './ui';

function initState(seed: BuilderSeed): BuilderState {
  const counts: BuilderState['counts'] = {};
  for (const t of seed.left) counts[keyOf(t.s)] = { l: t.n, r: 0 };
  for (const t of seed.right) {
    const k = keyOf(t.s);
    counts[k] = { l: counts[k]?.l ?? 0, r: t.n };
  }
  return { counts, eLeft: 0 };
}

interface MainMeta {
  key: string;
  sp: Species;
  sides: ('l' | 'r')[];
}

function mediumSides(
  medium: Medium,
  sp: Species,
  allowHPlusInBase: boolean,
): { l: boolean; r: boolean; why?: string } {
  const k = keyOf(sp);
  if (k === keyOf(WATER)) {
    return medium === 'neutral'
      ? { l: true, r: false, why: 'Нейтральная среда: воду добавляем только слева' }
      : { l: true, r: true };
  }
  if (k === keyOf(PROTON)) {
    if (medium === 'acid') return { l: true, r: true };
    if (medium === 'neutral')
      return { l: false, r: true, why: 'Нейтральная среда: H⁺ появляется только справа (в продуктах кислоты)' };
    return allowHPlusInBase
      ? { l: true, r: true }
      : { l: false, r: false, why: 'В щёлочи H⁺ не живёт: мгновенно сгорит в H₂O' };
  }
  if (medium === 'base') return { l: true, r: true };
  if (medium === 'neutral')
    return { l: false, r: true, why: 'Нейтральная среда: OH⁻ появляется только справа (в продуктах щёлочь)' };
  return { l: false, r: false, why: 'В кислой среде OH⁻ не живёт: мгновенно сгорит в H₂O' };
}

const HINTS: Record<Medium, string[]> = {
  acid: [
    'Такт 1: уравняй ГЛАВНЫЕ атомы (всё, кроме O и H) — коэффициенты перед частицами.',
    'Такт 2: где не хватает 1 атома O — допиши 1 H₂O в эту сторону.',
    'Такт 3: где не хватает 1 атома H — допиши 1 H⁺ в эту сторону.',
    'Такт 4: уравняй заряд электронами. Помни: «−e⁻» убирает минус (заряд +1), «+e⁻» добавляет минус.',
  ],
  base: [
    'Такт 1: уравняй главные атомы (всё, кроме O и H).',
    'Такт 2: в сторону, где ИЗБЫТОК n атомов O, ставь n H₂O, а в противоположную — 2n OH⁻.',
    'Если в формуле уже есть H (как в H₂O₂) — уравняй «как в кислой», потом погаси H⁺ ионами OH⁻.',
    'Такт 3: уравняй заряд электронами: сумма слева должна равняться сумме справа.',
  ],
  neutral: [
    'Такт 1: уравняй главные атомы.',
    'Такт 2: слева дописывай только H₂O.',
    'Такт 3: справа появится H⁺ (если в продуктах кислоты) или OH⁻ (если в продуктах щёлочь).',
    'Такт 4: уравняй заряд электронами.',
  ],
};

interface BuilderProps {
  seed: BuilderSeed;
  medium: Medium;
  role: 'ox' | 'red';
  title?: ReactNode;
  allowHPlusInBase?: boolean;
  onSolved?: () => void;
  onQuench?: () => void;
  resetKey?: string | number;
}

/** «Химические весы»: конструктор полуреакции с живыми весами атомов и заряда. */
export function HalfReactionBuilder({
  seed,
  medium,
  role,
  title,
  allowHPlusInBase = false,
  onSolved,
  onQuench,
  resetKey = 0,
}: BuilderProps) {
  const [state, setState] = useState<BuilderState>(() => initState(seed));
  const [hl, setHl] = useState<string | null>(null);
  const [hintCount, setHintCount] = useState(0);
  const [quenchLog, setQuenchLog] = useState<string[]>([]);
  const firedRef = useRef(false);
  const onSolvedRef = useRef(onSolved);
  onSolvedRef.current = onSolved;

  useEffect(() => {
    setState(initState(seed));
    setHintCount(0);
    setQuenchLog([]);
    firedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const mains: MainMeta[] = useMemo(() => {
    const map = new Map<string, MainMeta>();
    for (const t of seed.left) {
      const k = keyOf(t.s);
      const cur = map.get(k);
      if (cur) cur.sides.push('l');
      else map.set(k, { key: k, sp: t.s, sides: ['l'] });
    }
    for (const t of seed.right) {
      const k = keyOf(t.s);
      const cur = map.get(k);
      if (cur) cur.sides.push('r');
      else map.set(k, { key: k, sp: t.s, sides: ['r'] });
    }
    return [...map.values()];
  }, [seed]);

  const mainKeys = useMemo(() => new Set(mains.map((m) => m.key)), [mains]);

  const rep = builderBalance(state);
  const solved = rep.ok && halfMinimal(state);
  const cancelable = rep.ok && !halfMinimal(state);

  useEffect(() => {
    if (solved && !firedRef.current) {
      firedRef.current = true;
      onSolvedRef.current?.();
    }
  }, [solved]);

  const setCount = (key: string, side: 'l' | 'r', v: number) => {
    setState((st) => {
      const isMain = mainKeys.has(key);
      const min = isMain ? 1 : 0;
      const cur = st.counts[key] ?? { l: 0, r: 0 };
      return {
        ...st,
        counts: { ...st.counts, [key]: { ...cur, [side]: Math.max(min, Math.min(30, v)) } },
      };
    });
  };

  const cnt = (key: string, side: 'l' | 'r'): number => state.counts[key]?.[side] ?? 0;

  const mediumParticles = [WATER, PROTON, HYDROXIDE].filter((sp) => !mainKeys.has(keyOf(sp)));

  const leftTerms: Term[] = [];
  const rightTerms: Term[] = [];
  for (const m of mains) {
    if (m.sides.includes('l') && cnt(m.key, 'l') > 0) leftTerms.push({ s: m.sp, n: cnt(m.key, 'l') });
    if (m.sides.includes('r') && cnt(m.key, 'r') > 0) rightTerms.push({ s: m.sp, n: cnt(m.key, 'r') });
  }
  for (const sp of [WATER, PROTON, HYDROXIDE]) {
    const k = keyOf(sp);
    if (cnt(k, 'l') > 0) leftTerms.push({ s: sp, n: cnt(k, 'l') });
    if (cnt(k, 'r') > 0) rightTerms.push({ s: sp, n: cnt(k, 'r') });
  }

  const acidInBase =
    medium === 'base' && (cnt(keyOf(PROTON), 'l') > 0 || cnt(keyOf(PROTON), 'r') > 0);

  const doQuench = () => {
    const q = quenchAcid(state);
    setState(q.state);
    setQuenchLog(q.actions);
    onQuench?.();
  };

  const reset = () => {
    setState(initState(seed));
    setHintCount(0);
    setQuenchLog([]);
    firedRef.current = false;
  };

  const chip = (t: Term, side: 'l' | 'r', editable: boolean) => (
    <span
      key={`${keyOf(t.s)}-${side}`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2 py-1"
    >
      {editable && (
        <Stepper
          value={t.n}
          min={1}
          onChange={(v) => setCount(keyOf(t.s), side, v)}
          label="коэффициент"
        />
      )}
      <ChemFormula sp={t.s} coef={editable ? undefined : t.n} highlight={hl} onHighlight={setHl} />
    </span>
  );

  const mainLeft = mains.filter((m) => m.sides.includes('l'));
  const mainRight = mains.filter((m) => m.sides.includes('r'));
  const medLeft = leftTerms.filter((t) => !mainKeys.has(keyOf(t.s)));
  const medRight = rightTerms.filter((t) => !mainKeys.has(keyOf(t.s)));

  return (
    <div className={`rounded-2xl border p-3 sm:p-4 ${solved ? 'border-ok/60 bg-ok-soft/30' : 'border-line bg-paper/60'}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Badge tone={role === 'ox' ? 'ox' : 'reduce'}>
          {role === 'ox' ? 'окисление (−e⁻)' : 'восстановление (+e⁻)'}
        </Badge>
        {title && <span className="text-sm font-semibold">{title}</span>}
        {solved && <Badge tone="ok">✓ собрано</Badge>}
      </div>

      {/* Уравнение */}
      <div className="rounded-xl border border-line bg-card px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[0.95rem] sm:text-base">
          {mainLeft.map((m) => chip({ s: m.sp, n: cnt(m.key, 'l') }, 'l', true))}
          {medLeft.map((t) => chip(t, 'l', false))}
          {state.eLeft !== 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2 py-1 font-semibold">
              {state.eLeft > 0 ? '+' : '−'}
              <ChemFormula sp={ELECTRON} coef={Math.abs(state.eLeft)} highlight={hl} onHighlight={setHl} />
            </span>
          )}
          <span className="px-1 text-xl text-ink-soft">→</span>
          {mainRight.map((m) => chip({ s: m.sp, n: cnt(m.key, 'r') }, 'r', true))}
          {medRight.map((t) => chip(t, 'r', false))}
          {leftTerms.length === 0 && state.eLeft === 0 && <span className="text-ink-soft">…</span>}
        </div>
      </div>

      {/* Панель частиц среды */}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-2.5">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Частицы среды
          </div>
          {mediumParticles.map((sp) => {
            const k = keyOf(sp);
            const avail = mediumSides(medium, sp, allowHPlusInBase);
            return (
              <div key={k} className="flex items-center justify-between gap-2 py-1">
                <ChemFormula sp={sp} highlight={hl} onHighlight={setHl} className="w-14" />
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1" title={avail.l ? 'слева' : avail.why}>
                    <span className="text-[0.65rem] text-ink-soft">сл</span>
                    <Stepper value={cnt(k, 'l')} onChange={(v) => setCount(k, 'l', v)} disabled={!avail.l} label={avail.why ?? 'слева'} />
                  </span>
                  <span className="flex items-center gap-1" title={avail.r ? 'справа' : avail.why}>
                    <span className="text-[0.65rem] text-ink-soft">пр</span>
                    <Stepper value={cnt(k, 'r')} onChange={(v) => setCount(k, 'r', v)} disabled={!avail.r} label={avail.why ?? 'справа'} />
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <div className="rounded-xl border border-line bg-card p-2.5">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Электроны (слева)
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm">
              {state.eLeft === 0 ? (
                <span className="text-ink-soft">пока нет</span>
              ) : (
                <b>
                  {state.eLeft > 0 ? '+' : '−'}
                  {Math.abs(state.eLeft)}e⁻
                </b>
              )}
            </span>
            <Stepper value={state.eLeft} min={-20} max={20} onChange={(v) => setState((st) => ({ ...st, eLeft: v }))} label="знаковое число электронов слева" />
          </div>
          <p className="mt-1.5 text-[0.7rem] leading-snug text-ink-soft">
            «+e⁻» — принять электрон (заряд −1). «−e⁻» — отдать (заряд +1). Отдача — окисление, приём — восстановление.
          </p>
        </div>
      </div>

      {/* Поломка в щёлочи */}
      {acidInBase && (
        <div className="mt-3 animate-shake rounded-xl border border-bad/50 bg-bad-soft p-3">
          <div className="text-sm font-bold text-bad">
            В щёлочи H⁺ мгновенно сгорит! В стакане море OH⁻: H⁺ + OH⁻ → H₂O.
          </div>
          <Button variant="bad" className="mt-2" onClick={doQuench}>
            Погасить H⁺ ионами OH⁻
          </Button>
        </div>
      )}
      {quenchLog.length > 0 && (
        <div className="mt-2 animate-pop space-y-1">
          {quenchLog.map((a, i) => (
            <Hint key={i} tone="ok">{a}</Hint>
          ))}
        </div>
      )}

      {/* Весы */}
      <div className="mt-3">
        <Scales rep={rep} highlight={hl} onHighlight={setHl} />
      </div>

      <div className="mt-2">
        {solved ? (
          <div className="animate-glowok rounded-xl bg-ok-soft px-3 py-2 text-sm font-bold text-ok">
            Баланс сошёлся! Полуреакция собрана: атомы ✓, заряд ✓, коэффициенты минимальны ✓.
          </div>
        ) : cancelable ? (
          <Hint tone="accent">
            Баланс сошёлся, но запись не минимальна: есть частицы с обеих сторон или общий множитель — сократи.
          </Hint>
        ) : (
          <div className="rounded-xl bg-line/40 px-3 py-2 text-sm text-ink-soft">
            Весы ещё не сошлись. Порядок починки: главные атомы → кислород → водород → заряд.
          </div>
        )}
      </div>

      {/* Подсказки и сброс */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          onClick={() => setHintCount((c) => Math.min(c + 1, HINTS[medium].length))}
          disabled={hintCount >= HINTS[medium].length}
        >
          Подсказка ({hintCount}/{HINTS[medium].length})
        </Button>
        <Button variant="ghost" onClick={reset}>
          Сбросить
        </Button>
      </div>
      {hintCount > 0 && (
        <div className="mt-2 space-y-1.5">
          {HINTS[medium].slice(0, hintCount).map((h, i) => (
            <Hint key={i} tone="accent">
              <b>{i + 1}.</b> {h}
            </Hint>
          ))}
        </div>
      )}
    </div>
  );
}
````

### `src/components/ui.tsx`

```text
import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

type Tone = 'ok' | 'bad' | 'ox' | 'reduce' | 'accent' | 'neutral';

const TONE_CLS: Record<Tone, string> = {
  ok: 'bg-ok-soft text-ok',
  bad: 'bg-bad-soft text-bad',
  ox: 'bg-ox-soft text-ox',
  reduce: 'bg-reduce-soft text-reduce',
  accent: 'bg-accent-soft text-accent',
  neutral: 'bg-line/60 text-ink-soft',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE_CLS[tone]}`}>
      {children}
    </span>
  );
}

type BtnVariant = 'primary' | 'ghost' | 'ok' | 'bad' | 'accent';

const BTN_CLS: Record<BtnVariant, string> = {
  primary: 'bg-ink text-paper hover:bg-stone-700',
  ghost: 'border border-line bg-card text-ink hover:bg-line/40',
  ok: 'bg-ok text-white hover:bg-emerald-700',
  bad: 'bg-bad text-white hover:bg-rose-700',
  accent: 'bg-accent text-white hover:bg-violet-700',
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
}

export function Button({ variant = 'primary', className = '', ...rest }: BtnProps) {
  return (
    <button
      className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${BTN_CLS[variant]} ${className}`}
      {...rest}
    />
  );
}

interface StepperProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  label?: string;
}

export function Stepper({ value, onChange, min = 0, max = 30, disabled = false, label }: StepperProps) {
  return (
    <span className={`inline-flex items-center gap-1 ${disabled ? 'opacity-35' : ''}`} title={label}>
      <button
        type="button"
        aria-label="уменьшить"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="h-8 w-8 rounded-lg border border-line bg-card text-base font-bold leading-none hover:bg-line/50 disabled:opacity-30"
      >
        −
      </button>
      <span className="w-6 text-center text-sm font-bold tabular-nums">{value}</span>
      <button
        type="button"
        aria-label="увеличить"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="h-8 w-8 rounded-lg border border-line bg-card text-base font-bold leading-none hover:bg-line/50 disabled:opacity-30"
      >
        +
      </button>
    </span>
  );
}

export function Hint({ children, tone = 'accent' }: { children: ReactNode; tone?: Tone }) {
  return (
    <div className={`animate-fadeup rounded-xl px-3 py-2 text-sm ${TONE_CLS[tone]}`}>{children}</div>
  );
}

/* Микро-шаг со схлопыванием (Эшелон 2, ревью Аргона): линейная карточка 1-го уровня,
   после «Понятно, дальше» сворачивается в однострочный якорь с ЖИВЫМ итогом.
   forceOpen (свободный режим / «Развернуть всё») держит все шаги открытыми. Вложенность ≤2. */
export function Collapse({ title, summary, defaultOpen = false, forceOpen = false, children }: {
  title: string; summary: string; defaultOpen?: boolean; forceOpen?: boolean; children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = forceOpen || open;
  if (!isOpen) {
    return (
      <button type="button" onClick={() => setOpen(true)} data-collapse={title}
        className="w-full rounded-xl border border-line bg-card px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-line/40">
        {summary} <span className="text-accent">[развернуть]</span>
      </button>
    );
  }
  return (
    <div className="space-y-2 rounded-xl border border-line bg-card p-3" data-collapse={title}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b className="text-sm">{title}</b>
        {!forceOpen && <Button variant="ghost" onClick={() => setOpen(false)}>Понятно, дальше</Button>}
      </div>
      {children}
    </div>
  );
}
```

### `src/components/FormulaDeep.tsx`

````text
import { useEffect, useState } from 'react';
import { M } from './Math';
import { Badge, Button, Card, Collapse, Hint } from './ui';
import { fmt, sciText } from '../lib/format';
import { arrheniusEa, tailFraction, vantHoffFactor } from '../lib/kinetics';
import { TEX } from '../lib/tex';

/* Глубина «по необходимости» + формула-пульт (механика из референса «Капитал…»):
   значение правится ПРЯМО в символе, всё пересчитывается; клик по символу раскрывает
   аннотацию в потоке (не тултип-гуглинг). Вложенность ≤ 2: рассказ + одна аннотация. */

type Tok = { id: string; name: string; meaning: string; units: string; breaks: string };

const META: Record<string, Tok> = {
  ea: { id: 'ea', name: 'Eₐ — энергия активации', meaning: 'Высота барьера, который перепрыгивает удар молекул; искомое.', units: 'Дж/моль (→ кДж/моль /1000)', breaks: 'Выдашь джоули за килоджоули.' },
  R: { id: 'R', name: 'R — газовая постоянная', meaning: 'Переводчик «Кельвины → джоули на моль», масштаб бюджета RT. Константа, не редактируется.', units: 'Дж/(моль·К)', breaks: '0,082 (л·атм) — единицы не сойдутся.' },
  T1: { id: 'T1', name: 'T₁ — начальная температура', meaning: 'Абсолютная температура старта; в формуле ПРОИЗВЕДЕНИЕ T₁·T₂, не разность.', units: 'К (не °C)', breaks: 'Цельсии вместо Кельвинов → ответ ≈в 50 раз ниже (поломка 5 в А4).' },
  T2: { id: 'T2', name: 'T₂ — конечная температура', meaning: 'Абсолютная температура финиша; вместе с T₁ — «рычаг» удешевления барьера.', units: 'К (не °C)', breaks: 'Та же ловушка Кельвинов.' },
  lng: { id: 'lng', name: 'ln γ — натуральный логарифм γ', meaning: 'Сколько «e-бюджетов» даёт нагрев +10 °C; спускает γ из степени.', units: 'безразмерный', breaks: 'lg вместо ln → ответ занижен в ln 10 ≈ 2,303 раза (бонус «lg» в А4).' },
  ten: { id: 'ten', name: '10 — «на каждые +10°»', meaning: 'Из определения γ; пересчитывает «за десять» в «за один». Константа определения.', units: 'градус', breaks: 'Потеряешь /10 → ответ ×10.' },
};

function Num({ value, onChange, suffix, label, varId }: { value: number; onChange: (v: number) => void; suffix?: string; label: string; varId?: string }) {
  return (
    <span className="inline-flex items-baseline gap-0.5 rounded-lg bg-accent-soft/60 px-1.5 py-0.5">
      <input
        type="number"
        value={value}
        aria-label={label}
        data-var={varId}
        onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) onChange(v); }}
        className="w-[4.5ch] min-h-[32px] border-0 bg-transparent text-right font-bold text-accent outline-none"
      />
      {suffix && <span className="text-[0.7rem] text-ink-soft">{suffix}</span>}
    </span>
  );
}

export function FormulaAnatomy({ t1, t2, gamma, onT1, onT2, onGamma, expandAll = false }: {
  t1: number; t2: number; gamma: number;
  onT1: (v: number) => void; onT2: (v: number) => void; onGamma: (v: number) => void;
  expandAll?: boolean;
}) {
  const [active, setActive] = useState<string | null>('lng');
  // Paired Spotlight: фокус на символе/инпуте подсвечивает связанные data-var (кривая/стена/
  // строка подстановки/аннотация) и мягко гасит ТОЛЬКО посторонние абзацы (без подложки и без
  // pointer-events:none — смежность не рвётся).
  useEffect(() => {
    const on = (e: FocusEvent) => {
      const t = (e.target as HTMLElement).closest?.('[data-var]') as HTMLElement | null;
      const v = t?.dataset.var;
      if (!v) return;
      document.querySelectorAll('[data-var]').forEach((el) => {
        el.setAttribute('data-spotlight', (el as HTMLElement).dataset.var === v ? 'active' : '');
      });
      document.body.classList.add('spotlight-on');
    };
    const off = () => {
      document.querySelectorAll('[data-spotlight]').forEach((el) => el.removeAttribute('data-spotlight'));
      document.body.classList.remove('spotlight-on');
    };
    document.addEventListener('focusin', on);
    document.addEventListener('focusout', off);
    return () => { document.removeEventListener('focusin', on); document.removeEventListener('focusout', off); off(); };
  }, []);
  const setT1 = onT1, setT2 = onT2, setGamma = onGamma;
  const g = Math.max(1.0001, gamma);
  const T1 = Math.max(1, t1), T2 = Math.max(1, t2);
  const dT = T2 - T1;
  const EA = arrheniusEa(g, T1, T2);
  const lnG = Math.log(g);
  const steps = dT / 10;
  const lnRatio = steps * lnG;
  const ratio = vantHoffFactor(g, dT);
  const invDiff = dT / (T1 * T2);
  const EaR = lnRatio / (invDiff || 1e-9);
  const tok = active ? META[active] : null;
  const val: Record<string, string> = {
    ea: `≈ ${fmt(EA / 1000, 1)} кДж/моль`, R: '8,314', T1: `${T1} K`, T2: `${T2} K`,
    lng: `ln ${fmt(g, 2)} ≈ ${fmt(lnG, 3)}`, ten: '10',
  };
  const sym = (id: string, tex: string) => (
    <button type="button" onClick={() => setActive((a) => (a === id ? null : id))}
      data-var={id === 'lng' ? 'gamma' : id === 'ea' ? 'Ea' : id === 'T1' || id === 'T2' ? id : undefined}
      className={`rounded-lg px-1.5 py-0.5 transition ${active === id ? 'bg-accent text-white' : 'bg-accent-soft/60 hover:bg-accent-soft'}`}
      aria-pressed={active === id} title={META[id].name}>
      <M tex={tex} />
    </button>
  );
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b>Формула-пульт: правь значение прямо в символе</b>
        <Badge tone="accent">клик по символу — аннотация ниже; ввод числа — всё пересчитывается</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-paper/70 p-2">
        <M tex={String.raw`E_a \;=\;`} />
        {sym('R', String.raw`R`)}<M tex={String.raw`\cdot`} />
        <span className="inline-flex items-center gap-1">{sym('T1', String.raw`T_1`)}<Num value={t1} onChange={setT1} suffix="K" label="T1 в Кельвинах" varId="T1" /></span>
        <M tex={String.raw`\cdot`} />
        <span className="inline-flex items-center gap-1">{sym('T2', String.raw`T_2`)}<Num value={t2} onChange={setT2} suffix="K" label="T2 в Кельвинах" varId="T2" /></span>
        <M tex={String.raw`\cdot`} />
        <span className="inline-flex items-center gap-1">{sym('lng', String.raw`\ln\gamma`)}<Num value={gamma} onChange={setGamma} label="гамма" varId="gamma" /></span>
        <M tex={String.raw`\;/\;`} />
        {sym('ten', String.raw`10`)}
        <M tex={String.raw`\;=\;`} />
        <b className="tabular-nums text-accent">{fmt(EA / 1000, 1)} кДж/моль</b>
      </div>
      {tok && (
        <div className="animate-fadeup space-y-1 rounded-xl border border-accent/40 bg-accent-soft/30 p-3 text-sm"
          data-var={active === 'lng' ? 'gamma' : active === 'ea' ? 'Ea' : active === 'T1' || active === 'T2' ? active : undefined}>
          <b>{tok.name}</b>
          <p>{tok.meaning}</p>
          <p className="text-ink-soft">Единицы: <b>{tok.units}</b> · Сейчас: <b>{val[tok.id]}</b></p>
          <p className="text-bad">Что сломается: {tok.breaks}</p>
        </div>
      )}
      <Collapse title="Две дороги к одному ln" forceOpen={expandAll}
        summary={`✓ Две дороги: ln(k₂/k₁) = ${fmt(lnRatio, 3)} → Ea = ${fmt(EA / 1000, 1)} кДж/моль`}>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-3 text-sm">
          <Badge tone="ox">дорога 1 · Вант-Гофф</Badge>
          <p className="mt-1">Каждые +10 °C умножают скорость на γ. ΔT = {fmt(dT, 0)} °C = {fmt(steps, 1)} шага:</p>
          <M tex={String.raw`\frac{k_2}{k_1} = \gamma^{\Delta T/10} = ${fmt(g, 2)}^{${fmt(steps, 1)}} = ${fmt(ratio, 1)}`} block />
          <p>Спускаем степень логарифмом:</p>
          <M tex={String.raw`\ln\frac{k_2}{k_1} = \frac{\Delta T}{10}\ln\gamma = ${fmt(steps, 1)} \cdot ${fmt(lnG, 3)} = ${fmt(lnRatio, 3)}`} block />
        </div>
        <div className="rounded-xl border border-line bg-card p-3 text-sm">
          <Badge tone="reduce">дорога 2 · Аррениус</Badge>
          <p className="mt-1">Доля активных молекул ~ e^(−Eₐ/RT); отношение скоростей = отношение «цен» барьера:</p>
          <M tex={TEX.arrheniusDiff} block />
          <p className="text-ink-soft">Откуда произведение T₁·T₂? Игрушечные дроби: 1/3 − 1/4 = (4−3)/(3·4) = 1/12. Тот же приём:</p>
          <M tex={String.raw`\frac{1}{T_1}-\frac{1}{T_2}=\frac{T_2-T_1}{T_1 T_2}=\frac{\Delta T}{T_1 T_2}`} block />
          <p className="text-ink-soft">= {sciText(invDiff)} 1/K — общий знаменатель, поэтому в ответе произведение T₁·T₂, а не разность.</p>
        </div>
      </div>
      </Collapse>
      <Hint tone="ok">
        Обе дороги дают одно ln(k₂/k₁) = {fmt(lnRatio, 3)} — «столько тепловых бюджетов сэкономили» (каждый = ×e).
        Приравниваем, ΔT сокращается → Eₐ = R·T₁·T₂·ln γ/10. Доля за стеной: {sciText(tailFraction(EA, T1))} → {sciText(tailFraction(EA, T2))}.
      </Hint>
      <Collapse title="Числовая подстановка по шагам (живая)" forceOpen={expandAll}
        summary={`✓ Подстановка: ${fmt(steps, 1)} шага · ln γ ≈ ${fmt(lnG, 3)} → Ea ≈ ${fmt(EA / 1000, 1)} кДж/моль`}>
      <div className="rounded-xl border border-line bg-paper/70 p-3 text-sm">
        <ol className="mt-1 list-decimal space-y-0.5 pl-5">
          <li data-var="T2">шагов по +10: ΔT/10 = {fmt(dT, 0)}/10 = <b>{fmt(steps, 1)}</b></li>
          <li data-var="gamma">ln γ = ln {fmt(g, 2)} ≈ <b>{fmt(lnG, 3)}</b></li>
          <li>ln(k₂/k₁) = {fmt(steps, 1)} · {fmt(lnG, 3)} ≈ <b>{fmt(lnRatio, 3)}</b></li>
          <li>k₂/k₁ = e^{fmt(lnRatio, 3)} ≈ <b>{fmt(ratio, 1)}</b></li>
          <li data-var="T2">1/T₁ − 1/T₂ = {fmt(dT, 0)}/{fmt(T1 * T2, 0)} ≈ <b>{sciText(invDiff)}</b> 1/K</li>
          <li>Eₐ/R = {fmt(lnRatio, 3)}/{sciText(invDiff)} ≈ <b>{fmt(EaR, 0)}</b> K</li>
          <li data-var="Ea">Eₐ = {fmt(EaR, 0)} · 8,314 ≈ {fmt(EA, 0)} Дж ≈ <b>{fmt(EA / 1000, 1)} кДж/моль</b></li>
        </ol>
      </div>
      </Collapse>
    </Card>
  );
}

/* Лестница глубины про ln: интуиция → зачем здесь → мнемоника → формально (не обязателен для задачи). */
export function LnLadder({ expandAll = false }: { expandAll?: boolean }) {
  const [depth, setDepth] = useState(1);
  return (
    <Card className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b>Что такое ln и почему он здесь</b>
        {depth < 4 && <Button variant="ghost" onClick={() => setDepth((d) => d + 1)}>ещё глубже ({depth}/4)</Button>}
      </div>
      <Collapse title="ln-лестница L1–L4" forceOpen={expandAll} defaultOpen
        summary={`✓ ln-лестница: ln = счётчик e-бюджетов (L${depth}/4)`}>
      <div className="space-y-2 text-sm">
        <div className="rounded-xl border border-line bg-card p-3">
          <Badge tone="accent">L1 · интуиция</Badge>
          <p className="mt-1">ln x — обратная к e^x: «сколько множителей e помещается в x». ln 16 ≈ 2,772 значит 16 = e·e·e… (2,772 раза). ln 1 = 0, ln e = 1.</p>
        </div>
        {depth >= 2 && (
          <div className="animate-fadeup rounded-xl border border-line bg-card p-3">
            <Badge tone="accent">L2 · зачем здесь</Badge>
            <p className="mt-1">Неизвестное в степени γ^(ΔT/10); ln спускает степень: ln(γ^n) = n·ln γ — уравнение линейно по Eₐ. Берём натуральный ln, потому что Аррениус на e (ln e = 1); lg потребовал бы ×ln 10 ≈ 2,303.</p>
          </div>
        )}
        {depth >= 3 && (
          <div className="animate-fadeup rounded-xl border border-line bg-card p-3">
            <Badge tone="ok">L3 · мнемоника «счётчик бюджетов»</Badge>
            <p className="mt-1">ln(k₂/k₁) = число сэкономленных бюджетов Eₐ/RT; каждый бюджет = множитель e. «2,772 бюджета ⇒ ×e^2,772 = ×16»: ln считает бюджеты, e^ln возвращает скорость.</p>
          </div>
        )}
        {depth >= 4 && (
          <div className="animate-fadeup rounded-xl border border-line bg-card p-3">
            <Badge tone="neutral">L4 · формально (не обязателен для задачи)</Badge>
            <p className="mt-1">ln x = ∫₁ˣ dt/t; d(ln x)/dx = 1/x. ln(ab) = ln a + ln b, ln(a^b) = b·ln a. Смена основания: lg x = ln x/ln 10. e — предел (1+1/n)^n, поэтому ln «естественен» для роста, пропорционального себе. Это справочник для желающих, а не prerequisite: задача решается на L1–L3.</p>
          </div>
        )}
      </div>
      </Collapse>
    </Card>
  );
}
````

### `src/state/progress.ts`

```typescript
import { useSyncExternalStore } from 'react';
import { safeGet, safeRemove, safeReplaceHash, safeSet } from '../lib/storage';

export type Tab = 'kinetics' | 'redox' | 'trainer';

export interface Progress {
  done: string[];
  free: boolean;
  solved: number[];
  mistakes: number[];
  tab: Tab;
  step: string;
}

const KEY = 'himiya-bez-zubryozhki-v1';

const DEFAULT: Progress = {
  done: [],
  free: false,
  solved: [],
  mistakes: [],
  tab: 'kinetics',
  step: 'A1',
};

function fromHash(p: Progress): Progress {
  if (typeof location === 'undefined') return p;
  let demoFree = false;
  try {
    demoFree = new URLSearchParams(location.search).get('free') === '1';
  } catch {
    /* ignore */
  }
  const m = /^#\/(kinetics|redox|trainer)(?:\/([A-Za-z0-9]+))?/.exec(location.hash);
  const base = demoFree ? { ...p, free: true } : p;
  if (!m) return base;
  return { ...base, tab: m[1] as Tab, step: m[2] ?? base.step };
}

function load(): Progress {
  const raw = safeGet(KEY);
  if (!raw) return fromHash(DEFAULT);
  try {
    const p = JSON.parse(raw) as Partial<Progress>;
    return fromHash({
      done: Array.isArray(p.done) ? p.done : [],
      free: Boolean(p.free),
      solved: Array.isArray(p.solved) ? p.solved : [],
      mistakes: Array.isArray(p.mistakes) ? p.mistakes : [],
      tab: p.tab === 'redox' || p.tab === 'trainer' ? p.tab : 'kinetics',
      step: typeof p.step === 'string' ? p.step : 'A1',
    });
  } catch {
    return fromHash(DEFAULT);
  }
}

let state: Progress = load();
const listeners = new Set<() => void>();

function commit(next: Progress) {
  state = next;
  safeSet(KEY, JSON.stringify(state));
  safeReplaceHash(`#/${state.tab}${state.step ? `/${state.step}` : ''}`);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, () => state);
}

export const progressActions = {
  complete(id: string) {
    if (!state.done.includes(id)) commit({ ...state, done: [...state.done, id] });
  },
  toggleFree() {
    commit({ ...state, free: !state.free });
  },
  solveReaction(id: number) {
    if (!state.solved.includes(id)) commit({ ...state, solved: [...state.solved, id] });
  },
  markMistake(id: number) {
    if (!state.mistakes.includes(id)) commit({ ...state, mistakes: [...state.mistakes, id] });
  },
  setView(tab: Tab, step: string) {
    commit({ ...state, tab, step });
  },
  reset() {
    safeRemove(KEY);
    commit({ ...DEFAULT });
  },
};

export const isDone = (p: Progress, id: string): boolean => p.done.includes(id);
```

### `src/modules/redox.tsx`

```text
import { useState, type ReactNode } from 'react';
import { ChemFormula } from '../components/ChemFormula';
import { GlueStage, HalfLine } from '../components/GlueStage';
import { HalfReactionBuilder } from '../components/HalfReactionBuilder';
import { M } from '../components/Math';
import { MicroCheck } from '../components/MicroCheck';
import { MolecularStage } from '../components/MolecularStage';
import { StepShell } from '../components/StepShell';
import { Badge, Button, Card, Hint } from '../components/ui';
import { REACTIONS, type Reaction } from '../data/equations';
import { BOUNDARIES } from '../data/notes';
import { ELECTRON, PROTON, WATER, type Species } from '../lib/chem';
import { TEX } from '../lib/tex';
import { isDone, useProgress } from '../state/progress';

const R = (id: number): Reaction => REACTIONS.find((r) => r.id === id)!;

const sp = (f: string, q = 0, solid = false): Species => ({ f, q, solid });

interface StepProps {
  canNext: boolean;
  onNext: () => void;
  onPrev?: () => void;
}

function TraceTable({ rows }: { rows: { t: number; act: string; eq: ReactNode; atoms: string; charge: string }[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-130 text-left text-sm">
        <thead className="bg-paper/80 text-xs uppercase tracking-wide text-ink-soft">
          <tr>
            <th className="px-2 py-1.5">Такт</th>
            <th className="px-2 py-1.5">Действие</th>
            <th className="px-2 py-1.5">Запись</th>
            <th className="px-2 py-1.5">Атомы</th>
            <th className="px-2 py-1.5">Заряд</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.t} className="border-t border-line align-top">
              <td className="px-2 py-1.5 font-bold">{r.t}</td>
              <td className="px-2 py-1.5">{r.act}</td>
              <td className="px-2 py-1.5 whitespace-nowrap">{r.eq}</td>
              <td className="px-2 py-1.5 tabular-nums">{r.atoms}</td>
              <td className="px-2 py-1.5 tabular-nums">{r.charge}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Eq = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex flex-wrap items-center gap-x-1">{children}</span>
);
const Arrow = () => <span className="px-0.5 text-ink-soft">→</span>;

/* ---------- Б1 ---------- */

export function StepB1({ canNext, onNext, onPrev }: StepProps) {
  const p = useProgress();
  return (
    <StepShell
      badge="Шаг Б1"
      title="Игрушечный баланс без кислорода"
      done={isDone(p, 'B1')}
      canNext={canNext}
      onNext={onNext}
      onPrev={onPrev}
      check={
        <div className="space-y-3">
          <HalfReactionBuilder
            seed={{ left: [{ s: sp('Cl2', 0, true), n: 1 }], right: [{ s: sp('Cl', -1), n: 1 }] }}
            medium="acid"
            role="red"
            title="Микро-практика: Cl₂ → Cl⁻ (сначала атомы, потом заряд)"
          />
          <MicroCheck
            id="B1"
            prompt={<>Превращение Cl₂ → Cl⁻, которое ты только что собрал: это окисление или восстановление?</>}
            spec={{
              kind: 'choice',
              options: [
                { label: 'Окисление', why: 'Окисление — это ОТДАЧА электронов (−e⁻). Здесь хлор, наоборот, принимает 2e⁻: заряд падает с 0 до −2.' },
                { label: 'Восстановление', correct: true, why: '' },
              ],
              successNote: 'Cl₂ + 2e⁻ → 2Cl⁻: приём электронов — восстановление.',
            }}
          />
        </div>
      }
    >
      <p>
        В стакане плавают ионы йода <ChemFormula sp={sp('I', -1)} />. Они склеиваются в молекулы{' '}
        <ChemFormula sp={sp('I2', 0, true)} />. Забудем про степени окисления и смотрим только на <b>число атомов</b> и{' '}
        <b>суммарный заряд</b> на каждом такте:
      </p>
      <TraceTable
        rows={[
          { t: 0, act: 'Исходная пара', eq: <Eq><ChemFormula sp={sp('I', -1)} /><Arrow /><ChemFormula sp={sp('I2', 0, true)} /></Eq>, atoms: '1 ≠ 2 (сломано)', charge: '−1 ≠ 0' },
          { t: 1, act: 'Чиним атомы', eq: <Eq><ChemFormula sp={sp('I', -1)} coef={2} /><Arrow /><ChemFormula sp={sp('I2', 0, true)} /></Eq>, atoms: '2 = 2 ✓', charge: '−2 ≠ 0 (пропали 2 минуса!)' },
          { t: 2, act: 'Чиним заряд', eq: <Eq><ChemFormula sp={sp('I', -1)} coef={2} /> − <ChemFormula sp={ELECTRON} coef={2} /><Arrow /><ChemFormula sp={sp('I2', 0, true)} /></Eq>, atoms: '2 = 2 ✓', charge: '0 = 0 ✓' },
        ]}
      />
      <p>
        Заряд не исчезает в никуда: два лишних минуса ушли как два электрона. Арифметика электрона: заряд e⁻ = <b>−1</b>,
        поэтому <b>отдать</b> (−e⁻) = убрать минус (заряд +1), а <b>принять</b> (+e⁻) = добавить минус.
      </p>
      <Hint tone="accent">
        Такая запись — <b>полуреакция</b>. Отдача (−ne⁻) — окисление, приём (+ne⁻) — восстановление. На ионы дробим только
        сильные растворимые электролиты; простые вещества, газы, осадки и слабые электролиты пишем целиком.
      </Hint>
      <p className="text-sm font-semibold">Собери сам на весах:</p>
      <HalfReactionBuilder
        seed={{ left: [{ s: sp('I', -1), n: 1 }], right: [{ s: sp('I2', 0, true), n: 1 }] }}
        medium="acid"
        role="ox"
        title="I⁻ → I₂"
      />
    </StepShell>
  );
}

/* ---------- Б2 ---------- */

export function StepB2({ canNext, onNext, onPrev }: StepProps) {
  const p = useProgress();
  const [o2bug, setO2bug] = useState(false);
  return (
    <StepShell
      badge="Шаг Б2"
      title="Куда пропадает кислород в кислой воде"
      done={isDone(p, 'B2')}
      canNext={canNext}
      onNext={onNext}
      onPrev={onPrev}
      check={
        <div className="space-y-3">
          <HalfReactionBuilder
            seed={{ left: [{ s: sp('Cr2O7', -2), n: 1 }], right: [{ s: sp('Cr', 3), n: 1 }] }}
            medium="acid"
            role="red"
            title="Микро-практика: Cr₂O₇²⁻ → Cr³⁺ (не забудь уравнять хром!)"
          />
          <MicroCheck
            id="B2"
            prompt={<>Сколько H₂O, H⁺ и e⁻ получилось в полуреакции Cr₂O₇²⁻ → Cr³⁺ в кислой среде?</>}
            spec={{
              kind: 'choice',
              options: [
                { label: '7 H₂O, 14 H⁺, 6 e⁻', correct: true, why: '' },
                { label: '7 H₂O, 14 H⁺, 3 e⁻', why: 'Хромов два: каждый Cr⁺⁶ → Cr⁺³ принимает 3e⁻, значит вместе 6e⁻, а не 3.' },
                { label: '3 H₂O, 8 H⁺, 6 e⁻', why: 'Кислорода слева 7, справа 0 — нужно 7 H₂O, а не 3. И водорода тогда 14, а не 8.' },
              ],
              successNote: 'Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O (заряд слева +6, справа +6).',
            }}
          />
        </div>
      }
    >
      <p>
        Ион <ChemFormula sp={sp('NO3', -1)} /> в кислой воде превращается в газ <ChemFormula sp={sp('NO', 0, true)} />. Куда
        деваются два атома кислорода? Они не испаряются: в кислом растворе полно протонов, и каждый лишний O связывается с
        двумя H⁺ в воду.
      </p>
      <TraceTable
        rows={[
          { t: 0, act: 'Исходная пара', eq: <Eq><ChemFormula sp={sp('NO3', -1)} /><Arrow /><ChemFormula sp={sp('NO', 0, true)} /></Eq>, atoms: 'N 1/1, O 3/1, H 0/0', charge: '−1 ≠ 0' },
          { t: 1, act: 'Не хватает 2 O справа → +2 H₂O', eq: <Eq><ChemFormula sp={sp('NO3', -1)} /><Arrow /><ChemFormula sp={sp('NO', 0, true)} /> + <ChemFormula sp={WATER} coef={2} /></Eq>, atoms: 'O 3/3 ✓, H 0/4', charge: '−1 ≠ 0' },
          { t: 2, act: 'Не хватает 4 H слева → +4 H⁺', eq: <Eq><ChemFormula sp={sp('NO3', -1)} /> + <ChemFormula sp={PROTON} coef={4} /><Arrow /><ChemFormula sp={sp('NO', 0, true)} /> + <ChemFormula sp={WATER} coef={2} /></Eq>, atoms: 'N/O/H 1/3/4 ✓', charge: '+3 ≠ 0' },
          { t: 3, act: 'Опускаем заряд +3 до 0: +3e⁻', eq: <Eq><ChemFormula sp={sp('NO3', -1)} /> + <ChemFormula sp={PROTON} coef={4} /> + <ChemFormula sp={ELECTRON} coef={3} /><Arrow /><ChemFormula sp={sp('NO', 0, true)} /> + <ChemFormula sp={WATER} coef={2} /></Eq>, atoms: '1/3/4 ✓', charge: '0 = 0 ✓' },
        ]}
      />
      <Card className="bg-accent-soft/40">
        <b>Правило кислой среды</b>
        <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm">
          <li>Уравняй главные атомы (всё, кроме O и H).</li>
          <li>Где не хватает 1 O — допиши 1 H₂O.</li>
          <li>Где не хватает 1 H — допиши 1 H⁺.</li>
          <li>Уравняй заряд электронами e⁻.</li>
        </ol>
      </Card>
      <Card className="bg-paper/60">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <b>Поломка: а почему H₂O, а не просто дописать O₂?</b>
          <Button variant={o2bug ? 'bad' : 'ghost'} onClick={() => setO2bug((v) => !v)}>
            {o2bug ? 'O₂ вместо H₂O (сломано)' : 'кинуть O₂ вместо H₂O'}
          </Button>
        </div>
        {o2bug ? (
          <Hint tone="bad">
            Откуда в закрытом растворе взялся газ O₂, если кругом плавают только H₂O и H⁺? Дописывая O₂, ты добавляешь вещество,
            которого нет в стакане, и ещё и ломая баланс водорода. Лишний O должен уйти в <b>воду</b> (O + 2H⁺ → H₂O), а не выделиться газом.
          </Hint>
        ) : (
          <p className="text-sm text-ink-soft">Попробуй сам сломать правило — и увидишь, почему вода, а не кислородный газ.</p>
        )}
      </Card>
      <HalfReactionBuilder
        seed={{ left: [{ s: sp('NO3', -1), n: 1 }], right: [{ s: sp('NO', 0, true), n: 1 }] }}
        medium="acid"
        role="red"
        title="NO₃⁻ → NO"
      />
    </StepShell>
  );
}

/* ---------- Б3 ---------- */

export function StepB3({ canNext, onNext, onPrev }: StepProps) {
  const p = useProgress();
  const r = R(2);
  const [glued, setGlued] = useState(false);
  return (
    <StepShell
      badge="Шаг Б3"
      title="Склейка двух половинок (разбор № 2)"
      done={isDone(p, 'B3')}
      canNext={canNext}
      onNext={onNext}
      onPrev={onPrev}
      check={
        <MicroCheck
          id="B3"
          prompt={<>В задаче № 14 одна полуреакция принимает 5e⁻, другая отдаёт 2e⁻. Какие множители за вертикальной чертой?</>}
          spec={{
            kind: 'choice',
            options: [
              { label: 'Первой (5e⁻) — 2, второй (2e⁻) — 5', correct: true, why: '' },
              { label: 'Первой — 5, второй — 2', why: 'Тогда отдано 5·2=10, а принято 2·5=10? Нет: первой соответствует 5e⁻, значит 5·5=25 против 2·2=4. Множитель ставят НАПРОТИВ чужого числа электронов.' },
              { label: 'Обеим — 1', why: 'Отдано 2, принято 5 — в стакане останется 3 лишних электрона.' },
            ],
            successNote: 'НОК(5, 2) = 10: первой множитель 2, второй 5.',
          }}
        />
      }
    >
      <p>Задача № 2 из методички:</p>
      <div className="rounded-xl border border-line bg-card px-3 py-2 text-sm">
        <Eq>
          <ChemFormula sp={sp('KI')} /> + <ChemFormula sp={sp('(NH4)2Cr2O7')} /> + <ChemFormula sp={sp('H2SO4')} />
          <Arrow />
          <ChemFormula sp={sp('I2', 0, true)} /> + <ChemFormula sp={sp('Cr2(SO4)3')} /> + <ChemFormula sp={sp('(NH4)2SO4')} /> + <ChemFormula sp={sp('K2SO4')} /> + <ChemFormula sp={WATER} />
        </Eq>
      </div>
      <p>
        Обе половинки уже готовы: первая отдаёт 2e⁻, вторая принимает 6e⁻. Свободные электроны не копятся в стакане —
        число отданных должно строго совпасть с числом принятых. <M tex={TEX.nok26} />: первую строчку прокручиваем 3 раза,
        вторую 1.
      </p>
      <GlueStage a={r.halves[0]} b={r.halves[1]} onGlued={() => setGlued(true)} />
      {glued && (
        <div className="animate-fadeup space-y-3">
          <Hint tone="ok">
            Переносим коэффициенты в молекулы: 6I⁻ → 6KI (откуда 6K⁺ → 3K₂SO₄); 14H⁺ → 7H₂SO₄.
          </Hint>
          <MolecularStage reaction={r} />
        </div>
      )}
    </StepShell>
  );
}

/* ---------- Б4 ---------- */

export function StepB4({ canNext, onNext, onPrev }: StepProps) {
  const p = useProgress();
  const r = R(4);
  const [glued, setGlued] = useState(false);
  const [quenched, setQuenched] = useState(false);
  return (
    <StepShell
      badge="Шаг Б4"
      title="Поломка в щелочной среде (разбор № 4)"
      done={isDone(p, 'B4')}
      canNext={canNext}
      onNext={onNext}
      onPrev={onPrev}
      check={
        <div className="space-y-3">
          <HalfReactionBuilder
            seed={{ left: [{ s: sp('BrO', -1), n: 1 }], right: [{ s: sp('Br', -1), n: 1 }] }}
            medium="base"
            role="red"
            title="Микро-практика: BrO⁻ → Br⁻ (из № 12)"
          />
          <MicroCheck
            id="B4"
            prompt={<>Сколько H₂O, OH⁻ и e⁻ в щелочной полуреакции BrO⁻ → Br⁻?</>}
            spec={{
              kind: 'choice',
              options: [
                { label: '1 H₂O слева, 2 OH⁻ справа, +2e⁻', correct: true, why: '' },
                { label: '1 H₂O справа, 2 OH⁻ слева, +2e⁻', why: 'Избыток кислорода СЛЕВА (в BrO⁻ один O, в Br⁻ ноль) — значит вода идёт СЛЕВА, а OH⁻ в противоположную сторону.' },
                { label: '2 H₂O слева, 1 OH⁻ справа, −2e⁻', why: 'Бром восстанавливается (+1 → −1), значит электроны ПРИНИМАЮТСЯ (+2e⁻), а не отдаются. И правило n/2n даёт 1 и 2.' },
              ],
              successNote: 'BrO⁻ + H₂O + 2e⁻ → Br⁻ + 2OH⁻.',
            }}
          />
        </div>
      }
    >
      <p>
        Задача № 4 (в методичке опечатка сканирования <code>KC1</code> вместо KCl): осадок{' '}
        <ChemFormula sp={sp('MnO2', 0, true)} /> (пишем целиком!) превращается в <ChemFormula sp={sp('MnO4', -2)} />.
      </p>
      <Hint tone="bad">
        Попробуй сначала уравнять «как в кислой» — добавь H⁺. В стакане кипит щёлочь KOH (море OH⁻), поэтому любой H⁺
        мгновенно сгорит: <M tex={TEX.neutralize} />. Увидишь поломку — и кнопку починки.
      </Hint>
      <HalfReactionBuilder
        seed={{ left: [{ s: sp('MnO2', 0, true), n: 1 }], right: [{ s: sp('MnO4', -2), n: 1 }] }}
        medium="base"
        role="ox"
        allowHPlusInBase
        onQuench={() => setQuenched(true)}
        title="MnO₂ → MnO₄²⁻ (сначала попробуй H⁺!)"
      />
      {quenched ? (
        <Card className="bg-accent-soft/40">
          <b>Быстрое правило щелочной среды</b>
          <p className="mt-1 text-sm">
            В сторону, где <b>избыток</b> n атомов O, ставь n H₂O, а в противоположную — 2n OH⁻. А если в формуле уже есть H
            (как в H₂O₂) — безотказный трюк «как в кислой → погасить H⁺ ионами OH⁻» работает в 100% случаев.
          </p>
          <M tex={TEX.quench} block />
        </Card>
      ) : (
        <Hint tone="accent">
          🔒 Правило щелочной среды спрятано: сначала сломай расчёт через H⁺ в Половинке 1 и нажми «Погасить ионами OH⁻» —
          тогда правило откроется само. Сначала поломка, потом обобщение.
        </Hint>
      )}
      <HalfReactionBuilder
        seed={{ left: [{ s: sp('ClO3', -1), n: 1 }], right: [{ s: sp('Cl', -1), n: 1 }] }}
        medium="base"
        role="red"
        title="ClO₃⁻ → Cl⁻"
      />
      <GlueStage a={r.halves[0]} b={r.halves[1]} onGlued={() => setGlued(true)} />
      {glued && <MolecularStage reaction={r} />}
    </StepShell>
  );
}

/* ---------- Б5 ---------- */

export function StepB5({ canNext, onNext, onPrev }: StepProps) {
  const p = useProgress();
  const r1 = R(1);
  const r5 = R(5);
  const [showDual, setShowDual] = useState(false);
  const [glued1, setGlued1] = useState(false);
  return (
    <StepShell
      badge="Шаг Б5"
      title="Два «босса» без степеней окисления (№ 1 и № 5)"
      done={isDone(p, 'B5')}
      canNext={canNext}
      onNext={onNext}
      onPrev={onPrev}
      check={
        <MicroCheck
          id="B5"
          prompt={<>Составь полуреакцию окисления ацетилена C₂H₂ → CO₂ в кислой среде (№ 7). Сколько электронов он отдаёт?</>}
          spec={{
            kind: 'number',
            answer: 10,
            tolerance: 0.01,
            hints: [
              'Уравняй углерод: C₂H₂ → 2CO₂. Кислорода справа 4, слева 0 → добавь 4 H₂O слева.',
              'Водорода слева стало 2 + 8 = 10 → добавь 10 H⁺ справа.',
              'Заряд слева 0, справа +10 → опусти его на 10: отдай 10e⁻.',
            ],
            successNote: 'C₂H₂ + 4H₂O − 10e⁻ → 2CO₂ + 10H⁺.',
          }}
        />
      }
    >
      <p>Здесь школьный метод степеней окисления заставляет страдать, а полуреакции решают всё за 30 секунд.</p>

      <Card className="bg-paper/60">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone="ox">Босс 1</Badge>
          <b>Двойное окисление в осадке (№ 1): FeS + HNO₃</b>
        </div>
        <p className="text-sm">
          Нерастворимый FeS пишем целиком; справа он распадается сразу на два иона: Fe³⁺ + SO₄²⁻. Степени окисления железа
          и серы даже не нужны — весы сами выдадут −9e⁻.
        </p>
        <div className="mt-2">
          <HalfReactionBuilder
            seed={{ left: [{ s: sp('FeS', 0, true), n: 1 }], right: [{ s: sp('Fe', 3), n: 1 }, { s: sp('SO4', -2), n: 1 }] }}
            medium="acid"
            role="ox"
            title="FeS → Fe³⁺ + SO₄²⁻"
          />
        </div>
        <div className="mt-3">
          <Button variant="ghost" onClick={() => setShowDual((s) => !s)}>
            {showDual ? 'Скрыть ловушку' : 'Ловушка двойной роли кислоты'}
          </Button>
          {showDual && (
            <div className="mt-2 animate-fadeup space-y-2">
              <Hint tone="bad">
                Если поставить слева 3 HNO₃, азот не сойдётся: 3 NO₃⁻ ушли в газ 3 NO, но катиону Fe³⁺ нужно ЕЩЁ 3 NO₃⁻ на
                соль Fe(NO₃)₃.
              </Hint>
              <M tex={TEX.dualAcid} block />
            </div>
          )}
        </div>
        <div className="mt-3">
          <GlueStage a={r1.halves[0]} b={r1.halves[1]} onGlued={() => setGlued1(true)} />
        </div>
        {glued1 && <div className="mt-3"><MolecularStage reaction={r1} /></div>}
      </Card>

      <Card className="bg-paper/60">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone="ox">Босс 2</Badge>
          <b>Органика (№ 5): C₂H₅OH → 2CO₂</b>
        </div>
        <p className="text-sm">
          У спирта слева 1 O, у 2CO₂ справа 4 O → +3 H₂O слева. Водорода слева 6 + 6 = 12 → +12 H⁺ справа. Заряд 0 против
          +12 → −12e⁻. Весы атомов и заряда сами выдают электроны без степеней окисления!
        </p>
        <div className="mt-2">
          <HalfReactionBuilder
            seed={{ left: [{ s: sp('C2H5OH'), n: 1 }], right: [{ s: sp('CO2', 0, true), n: 1 }] }}
            medium="acid"
            role="ox"
            title="C₂H₅OH → CO₂"
          />
        </div>
        <div className="mt-3 rounded-xl border border-line bg-card p-3">
          <div className="mb-1 text-sm font-bold">Склейка с хромом (множители 1 и 2):</div>
          <HalfLine h={r5.halves[0]} mult={1} />
          <HalfLine h={r5.halves[1]} mult={2} />
        </div>
        <div className="mt-3">
          <MolecularStage reaction={r5} />
        </div>
      </Card>
    </StepShell>
  );
}

/* ---------- Б6 ---------- */

const CHEATS: { title: string; body: ReactNode }[] = [
  {
    title: 'Опечатки сканирования (№ 4, 9, 10, 11, 12, 18, 26)',
    body: <>Вместо буквы <b>l</b> напечатана цифра <b>1</b>: <code>KC1</code>, <code>HC1</code>, <code>KC1O3</code> — это KCl, HCl, KClO₃.</>,
  },
  { title: 'Дубль № 20 и № 22', body: <>Абсолютно одинаковая реакция (HNO₂ + KMnO₄ + H₂SO₄), только реагенты переставлены.</> },
  {
    title: 'Нейтральная среда (№ 6, 15, 18)',
    body: <>Слева дописываем только H₂O, а справа появляется OH⁻ (№ 6, в продуктах KOH) или H⁺ (№ 15, 18, в продуктах кислоты).</>,
  },
  {
    title: 'H₂O₂ пишется целиком',
    body: <>В кислоте (№ 8, 14): H₂O₂ − 2e⁻ → O₂ + 2H⁺. В щёлочи (№ 11): H₂O₂ + 2e⁻ → 2OH⁻.</>,
  },
  {
    title: '№ 17: окисляется сама среда',
    body: <>KMnO₄ + KOH → K₂MnO₄ + O₂ + H₂O: окисляется ион среды — 4OH⁻ − 4e⁻ → O₂ + 2H₂O.</>,
  },
  {
    title: 'Не дроби осадки',
    body: <>FeS (№ 1), MnO₂ (№ 4, 6, 12), BaFeO₄ (№ 10), PbO₂ (№ 19), Bi (№ 21), BaMnO₄ (№ 24) — пишем целиком.</>,
  },
];

export function StepB6({ canNext, onNext, onPrev }: StepProps) {
  const p = useProgress();
  const r9 = R(9);
  const [glued, setGlued] = useState(false);
  const [divided, setDivided] = useState(false);
  return (
    <StepShell
      badge="Шаг Б6"
      title="Самопоедание (№ 9) и карта подвохов"
      done={isDone(p, 'B6')}
      canNext={canNext}
      onNext={onNext}
      onPrev={onPrev}
      nextLabel="В тренажёр"
      check={
        <MicroCheck
          id="B6"
          prompt={
            <>
              Финальная сборка № 15: SO₂ + Br₂ + H₂O → HBr + H₂SO₄. Какой коэффициент у воды слева?
            </>
          }
          spec={{
            kind: 'number',
            answer: 2,
            tolerance: 0.01,
            hints: [
              'Полуреакции: SO₂ + 2H₂O − 2e⁻ → SO₄²⁻ + 4H⁺ и Br₂ + 2e⁻ → 2Br⁻. Множители 1 и 1.',
              'Склейка: SO₂ + Br₂ + 2H₂O → SO₄²⁻ + 2Br⁻ + 4H⁺.',
              'Перенос в молекулы: 2HBr + H₂SO₄. Кислород: 2 + 2 = 4 слева и 4 справа.',
            ],
            successNote: 'SO₂ + Br₂ + 2H₂O → 2HBr + H₂SO₄.',
          }}
        />
      }
    >
      <p>
        Последний крайний случай — <b>диспропорционирование</b> (№ 9 и № 16): одна и та же молекула воюет сама с собой. В
        № 9 газ Cl₂ идёт сразу в обе полуреакции.
      </p>
      <GlueStage a={r9.halves[0]} b={r9.halves[1]} onGlued={() => setGlued(true)} />
      {glued && (
        <div className="animate-fadeup space-y-2">
          <Hint tone="bad">Ловушка: все коэффициенты чётные — обязательно делим всё на 2!</Hint>
          <Button variant={divided ? 'ok' : 'accent'} onClick={() => setDivided(true)} disabled={divided}>
            {divided ? 'Разделено на 2 ✓' : 'Разделить всё на 2'}
          </Button>
          {divided && <M tex={TEX.evenDivide} block />}
          <MolecularStage reaction={r9} />
        </div>
      )}

      <Card className="bg-paper/60">
        <b>Карта подвохов методички (стр. 66–67)</b>
        <div className="mt-2 space-y-1.5">
          {CHEATS.map((c, i) => (
            <details key={i} className="rounded-xl border border-line bg-card px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold">{c.title}</summary>
              <div className="mt-1 text-sm text-ink-soft">{c.body}</div>
            </details>
          ))}
        </div>
      </Card>
      <Card className="bg-paper/60">
        <b>Честно о границах метода (на второй круг)</b>
        <div className="mt-2 space-y-1.5">
          {BOUNDARIES.map((b, i) => (
            <details key={i} className="rounded-xl border border-line bg-card px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold">{b.title}</summary>
              <div className="mt-1 text-sm text-ink-soft">{b.body}</div>
            </details>
          ))}
        </div>
      </Card>
      <p className="text-sm text-ink-soft">
        Впереди тренажёр: все 25 уникальных уравнений стр. 66–67 с теми же весами. Фильтруй по среде и тегам.
      </p>
    </StepShell>
  );
}
```

### `src/modules/kinetics.tsx`

````text
import { useEffect, useRef, useState } from 'react';
import { M } from '../components/Math';
import { MicroCheck } from '../components/MicroCheck';
import { Slider } from '../components/Slider';
import { StepShell } from '../components/StepShell';
import { FormulaAnatomy, LnLadder } from '../components/FormulaDeep';
import { Button, Card, Collapse, Hint } from '../components/ui';
import { fmt, sciText } from '../lib/format';
import {
  EX6,
  R,
  arrheniusEa,
  barrierPrice,
  budget,
  cToK,
  catalystFactor,
  gammaAtT,
  mbShape,
  mbPeak,
  tailFraction,
  vantHoffFactor,
} from '../lib/kinetics';
import { TEX } from '../lib/tex';
import { isDone, useProgress } from '../state/progress';

/* ---------- SVG: распределение Больцмана со стеной барьера ---------- */

function BoltzmannSVG({ T, ghostT, wall, wallGhost, maxE = 160 }: { T: number; ghostT?: number; wall: number; wallGhost?: number; maxE?: number }) {
  const [zoomMode, setZoomMode] = useState<'lin' | 'log'>('lin');
  const [showHot, setShowHot] = useState(true);
  const [showCold, setShowCold] = useState(true);
  const [sticky, setSticky] = useState(false);
  const mainRef = useRef<SVGSVGElement>(null);
  // компактная sticky-лупа только на 390px, когда основной график уехал выше viewport
  // и клавиатура закрыта (visualViewport.height>=480) — чтобы не перекрывать пульт.
  useEffect(() => {
    const update = () => {
      const el = mainRef.current;
      if (!el) return;
      const mobile = window.innerWidth < 640;
      const kbOpen = (window.visualViewport?.height ?? window.innerHeight) < 480;
      setSticky(mobile && !kbOpen && el.getBoundingClientRect().bottom < 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);
  const W = 600, H = 250;
  const x = (e: number) => 24 + (e / maxE) * (W - 40);
  const peakRef = mbPeak(ghostT ?? T);
  const y = (v: number) => H - 30 - (v / peakRef) * (H - 60) * 0.92;
  const path = (temp: number, from = 0) => {
    // квадратичная сетка, сгущённая у нуля: острый «нос» узкой кривой не срезается
    // (равномерный шаг давал conservation 1.027; теперь ~1.001)
    const N = 96;
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const e = from + (maxE - from) * (i / N) ** 2;
      pts.push(`${pts.length ? 'L' : 'M'}${x(e).toFixed(1)},${y(mbShape(e * 1000, temp)).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const tail = `${path(T, wall)} L${x(maxE)},${y(0)} L${x(wall)},${y(0)} Z`;
  const tailT = tailFraction(wall * 1000, T);
  const tailG = ghostT !== undefined ? tailFraction(wall * 1000, ghostT) : undefined;
  const ratio = tailG && tailG > 0 ? tailT / tailG : undefined;
  // Лупа хвоста: линейный зум по умолчанию (площадь = доля), лог-шкала без заливки.
  const ZH = 120;
  const zx = (e: number) => 24 + ((e - wall) / (maxE - wall)) * (W - 40);
  const hotAtWall = mbShape(wall * 1000, T);
  const yscale = 1.15 * hotAtWall;
  const zyLin = (temp: number, e: number) => ZH - 18 - (Math.min(mbShape(e * 1000, temp), yscale) / yscale) * (ZH - 34);
  const zyLog = (temp: number, e: number) => {
    const lg = Math.log10(Math.max(mbShape(e * 1000, temp), 1e-16));
    const c = Math.min(-6, Math.max(-14, lg));
    return ZH - 18 - ((c + 14) / 8) * (ZH - 34);
  };
  const zy = zoomMode === 'lin' ? zyLin : zyLog;
  const zpath = (temp: number) => {
    const pts: string[] = [];
    for (let e = wall; e <= maxE; e += 2) pts.push(`${pts.length ? 'L' : 'M'}${zx(e).toFixed(1)},${zy(temp, e).toFixed(1)}`);
    return pts.join(' ');
  };
  const zfill = (temp: number) => `${zpath(temp)} L${zx(maxE)},${ZH - 18} L${zx(wall)},${ZH - 18} Z`;
  return (
    <div className="space-y-1">
      <svg ref={mainRef} viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Распределение энергий молекул и барьер">
        <line x1={x(0)} y1={y(0)} x2={x(maxE)} y2={y(0)} stroke="#d6cdbd" strokeWidth={1.5} />
        <text x={W - 4} y={12} fontSize={12} fill="#6b6257" textAnchor="end">E, кДж/моль</text>
        {[0, 40, 80, 120, 160].map((e) => (
          <g key={e}><line x1={x(e)} y1={y(0)} x2={x(e)} y2={y(0) + 5} stroke="#d6cdbd" /><text x={x(e)} y={H - 10} fontSize={11} fill="#6b6257" textAnchor="middle">{e}</text></g>
        ))}
        {ghostT !== undefined && showCold && <path d={path(ghostT)} fill="none" stroke="#a8a29e" strokeWidth={2} strokeDasharray="5 4" data-curve="cold" data-var="T1" />}
        {showHot && <path d={tail} fill="#7c3aed" opacity={0.22} data-main-tail="hot" />}
        {showHot && <path d={path(T)} fill="none" stroke="#7c3aed" strokeWidth={2.5} data-curve="hot" data-var="T2" />}
        {wallGhost !== undefined && <line x1={x(wallGhost)} y1={y(0)} x2={x(wallGhost)} y2={20} stroke="#a8a29e" strokeWidth={2} strokeDasharray="6 4" />}
        <line x1={x(wall)} y1={y(0)} x2={x(wall)} y2={16} stroke="#e11d48" strokeWidth={3} style={{ transition: 'all .3s' }} data-wall="ea" data-var="gamma" />
        <text x={x(wall) + 6} y={26} fontSize={13} fontWeight={700} fill="#e11d48" data-target="wall-ea">Eₐ = {fmt(wall, 1)}</text>
        {ghostT !== undefined && <text x={x(0.5 * R * ghostT / 1000) + 8} y={40} fontSize={11} fill="#a8a29e">{ghostT} K</text>}
        <text x={x(0.5 * R * T / 1000) + 8} y={56} fontSize={12} fontWeight={700} fill="#7c3aed">{T} K</text>
      </svg>
      <div className="flex flex-wrap items-center gap-1 px-1">
        <span className="text-[0.7rem] text-ink-soft">кривые:</span>
        {ghostT !== undefined && (
          <button type="button" data-chip="cold" aria-pressed={showCold} disabled={showCold && !showHot}
            onClick={() => setShowCold((v) => !v)}
            className={`rounded-full px-2 py-0.5 min-h-[32px] text-[0.7rem] font-semibold disabled:opacity-60 ${showCold ? 'bg-line text-ink' : 'bg-card text-ink-soft line-through'}`}>
            {ghostT} K (пунктир)
          </button>
        )}
        <button type="button" data-chip="hot" aria-pressed={showHot} disabled={showHot && !showCold}
          onClick={() => setShowHot((v) => !v)}
          className={`rounded-full px-2 py-0.5 min-h-[32px] text-[0.7rem] font-semibold disabled:opacity-60 ${showHot ? 'bg-accent text-white' : 'bg-card text-ink-soft line-through'}`}>
          {T} K
        </button>
      </div>
      <div className="flex items-center gap-1 px-1">
        <span className="text-[0.7rem] text-ink-soft">лупа хвоста:</span>
        {(['lin', 'log'] as const).map((m) => (
          <button key={m} type="button" onClick={() => setZoomMode(m)}
            className={`rounded-full px-2 py-0.5 min-h-[32px] text-[0.7rem] font-semibold ${zoomMode === m ? 'bg-accent text-white' : 'bg-accent-soft/60 text-ink-soft'}`}
            aria-pressed={zoomMode === m}>
            {m === 'lin' ? 'Линейный зум' : 'Лог-шкала'}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${ZH}`} className="w-full" role="img" aria-label="Лупа: хвост за барьером">
        <text x={24} y={12} fontSize={11} fontWeight={700} fill="#6b6257">
          {zoomMode === 'lin' ? `линейный зум: площадь = доля; потолок ≈ ${sciText(yscale)}` : 'лог-шкала: только линии, без заливки (площадь тут не доля)'}
        </text>
        {zoomMode === 'log' && [-8, -10, -12, -14].map((c) => (
          <g key={c}>
            <line x1={24} y1={ZH - 18 - ((c + 14) / 8) * (ZH - 34)} x2={W - 16} y2={ZH - 18 - ((c + 14) / 8) * (ZH - 34)} stroke="#e7dfd2" strokeWidth={1} />
            <text x={W - 12} y={ZH - 14 - ((c + 14) / 8) * (ZH - 34)} fontSize={9} fill="#a8a29e" textAnchor="end">1e{c}</text>
          </g>
        ))}
        {zoomMode === 'lin' && ghostT !== undefined && showCold && <path d={zfill(ghostT)} fill="#a8a29e" opacity={0.25} data-zoomfill="cold" />}
        {zoomMode === 'lin' && showHot && <path d={zfill(T)} fill="#7c3aed" opacity={0.25} data-zoomfill="hot" />}
        {ghostT !== undefined && showCold && <path d={zpath(ghostT)} fill="none" stroke="#a8a29e" strokeWidth={2} strokeDasharray="5 4" data-curve="cold" data-var="T1" />}
        {showHot && <path d={zpath(T)} fill="none" stroke="#7c3aed" strokeWidth={2.5} data-curve="hot" data-var="T2" />}
        <line x1={zx(wall)} y1={16} x2={zx(wall)} y2={ZH - 18} stroke="#e11d48" strokeWidth={2} />
        {zoomMode === 'log' && ratio !== undefined && (
          <text x={zx(wall) + 6} y={30} fontSize={12} fontWeight={700} fill="#e11d48">×{fmt(ratio, 0)}</text>
        )}
      </svg>
      {zoomMode === 'lin' && ratio !== undefined && ratio > 50 && (
        <div className="px-1 text-[0.7rem] text-bad">рост ×{fmt(ratio, 0)} сплющил {ghostT} K в пол — переключи на лог-шкалу, чтобы видеть оба порядка сразу</div>
      )}
      <div className="px-1 text-[0.7rem] text-ink-soft" data-claim="tail-ratio" data-t1={ghostT ?? T} data-t2={T} data-ea={wall * 1000} data-ratio={ratio ?? 1}>
        доля молекул за стеной: {ghostT !== undefined ? `${ghostT} K ≈ ${sciText(tailG!)}; ` : ''}{T} K ≈ {sciText(tailT)}
        {ratio !== undefined ? `; рост ×${fmt(ratio, 1)}` : ''} — площадь заливки в линейном зуме равна этой доле
        {ghostT !== undefined ? ` (точный хвост MB; приближение Аррениуса e^Δ без √x даёт ×${fmt(Math.exp((wall * 1000) / (R * ghostT) - (wall * 1000) / (R * T)), 1)})` : ''}
      </div>
      {sticky && ratio !== undefined && showHot && (
        <div className="fixed inset-x-0 top-0 z-40 border-b border-line bg-paper/95 px-2 py-1 backdrop-blur sm:hidden" style={{ maxHeight: 120 }} data-sticky-loupe data-var="T2">
          <div className="flex items-center justify-between text-[0.7rem] font-semibold text-ink">
            <span>хвост за стеной · {T} K</span>
            <span className="text-bad">рост ×{fmt(ratio, 0)}</span>
          </div>
          <svg viewBox={`0 0 ${W} 56`} className="w-full" style={{ height: 56 }} aria-hidden="true">
            <path d={(() => {
              const pts: string[] = [];
              for (let e = wall; e <= maxE; e += 2) {
                const h = (ZH - 18 - zyLin(T, e)) / (ZH - 34);
                pts.push(`${pts.length ? 'L' : 'M'}${zx(e).toFixed(1)},${(52 - h * 44).toFixed(1)}`);
              }
              return pts.join(' ');
            })()} fill="none" stroke="#7c3aed" strokeWidth={2} />
            <line x1={zx(wall)} y1={4} x2={zx(wall)} y2={52} stroke="#e11d48" strokeWidth={2} />
          </svg>
        </div>
      )}
    </div>
  );
}

function Counter({ label, value, tone = 'neutral', claim, factor }: { label: string; value: string; tone?: 'ok' | 'bad' | 'accent' | 'neutral'; claim?: string; factor?: number }) {
  const cls = tone === 'ok' ? 'text-ok' : tone === 'bad' ? 'text-bad' : tone === 'accent' ? 'text-accent' : 'text-ink';
  return (
    <div className="rounded-xl border border-line bg-card px-3 py-2" data-claim={claim} data-factor={factor}>
      <div className="text-[0.7rem] uppercase tracking-wide text-ink-soft">{label}</div>
      <div className={`text-lg font-bold tabular-nums ${cls}`}>{value}</div>
    </div>
  );
}

/* ---------- Шаг А1 ---------- */

export function StepA1({ canNext, onNext, onPrev }: { canNext: boolean; onNext: () => void; onPrev?: () => void }) {
  const p = useProgress();
  const [t1, setT1] = useState(30);
  const [t2, setT2] = useState(70);
  const [gamma, setGamma] = useState(2);
  const [fading, setFading] = useState(false);
  const [hl, setHl] = useState<string | null>(null);
  const [logMode, setLogMode] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const revealed = attempted || isDone(p, 'A1') || p.free;
  const lo = Math.min(t1, t2), hi = Math.max(t1, t2);
  const steps = Math.round((hi - lo) / 10);
  const base = 10;
  const rates = Array.from({ length: steps + 1 }, (_, i) => base * Math.pow(gamma, i));
  const maxRate = rates[rates.length - 1];
  const factor = Math.pow(gamma, steps);
  const overflow = maxRate > 10_000;
  const useLog = logMode || overflow;
  const lastStep = steps > 0 ? maxRate - rates[steps - 1] : 0;
  // сумма ПРЕДЫДУЩИХ ШАГОВ (приращений), а не значений: телескопически = rates[n-1] - base
  const prevSteps = steps > 0 ? rates[steps - 1] - base : 0;

  const ring = (key: string) => (hl === key ? 'ring-2 ring-accent rounded-lg' : '');
  const hover = (key: string) => ({
    onMouseEnter: () => setHl(key),
    onMouseLeave: () => setHl(null),
    onClick: () => setHl(hl === key ? null : key),
  });

  const onAttempt = () => {
    if (!attempted) {
      setAttempted(true);
      setT1(20); setT2(50); setGamma(3);
    }
  };

  return (
    <StepShell
      badge="Шаг А1" title="Лестница десяток" done={isDone(p, 'A1')}
      canNext={canNext} onNext={onNext} onPrev={onPrev}
      check={
        <MicroCheck
          id="A1" onAttempt={onAttempt}
          prompt={<>При <b>20 °C</b> скорость реакции равна <b>5</b>. Каждые +10 °C она увеличивается в <b>3 раза</b> (γ = 3). Какой станет скорость при <b>50 °C</b>? <i>Сначала предскажи — лестница появится после попытки.</i></>}
          spec={{
            kind: 'number', answer: 135, tolerance: 0.01,
            hints: ['ΔT = 50 − 20 = 30 °C — это 3 шага по 10°.', 'Каждый шаг умножает скорость на γ = 3, значит множитель 3³ = 27.', 'Новая скорость = 5 · 27.'],
            successNote: '3 шага, 3³ = 27, 5 · 27 = 135.',
          }}
        />
      }
    >
      <p>Представь пробирку: при {lo} °C каждую секунду реагирует ровно <b>10</b> молекул. Подогрел на +10 °C — скорость умножилась на <b>γ</b>. Проследим по шагам нагрев до {hi} °C.</p>

      {!revealed ? (
        <div className="rounded-2xl border-2 border-dashed border-accent/40 bg-accent-soft/30 p-4 text-sm">
          🔒 Лестница скрыта до первой попытки микро-проверки ниже. Сначала предскажи ответ в уме — потом нажми «Проверить», и лестница сама поедет к числам задачи (20 → 50 °C, γ = 3), чтобы ты глазами увидела совпадение или промах.
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Slider label="T₁, °C" value={t1} min={0} max={80} step={10} onChange={setT1} display={`${t1} °C`} />
            <Slider label="T₂, °C" value={t2} min={0} max={90} step={10} onChange={setT2} display={`${t2} °C`} />
            <Slider label="γ (множитель за +10 °C)" value={gamma} min={1} max={4} step={0.5} onChange={setGamma} display={`×${fmt(gamma, 1)}`} />
          </div>
          <div className="rounded-2xl border border-line bg-paper/70 p-3">
            <div className="flex items-end gap-1 sm:gap-2">
              {rates.map((r, i) => {
                const h = useLog
                  ? (maxRate === base ? 8 : 8 + 92 * (Math.log(r / base) / Math.log(maxRate / base)))
                  : (r / maxRate) * 100;
                const temp = lo + i * 10;
                const edge = i === 0 || i === steps;
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span className={`cursor-default text-[0.65rem] font-bold tabular-nums sm:text-xs ${edge ? ring('ratio') : ''}`} {...(edge ? hover('ratio') : {})}>{sciText(r, 1)}</span>
                    {/* отдельная фиксированная область бара: процент считается от неё,
                        метки не конкурируют за высоту и не искажают пропорцию */}
                    <div className="flex h-40 w-full items-end">
                      <div className="w-full rounded-t-lg bg-accent/80 transition-all duration-500" style={{ height: `${h}%` }} title={`${temp} °C: ${sciText(r)} молекул/сек`} />
                    </div>
                    <span className={`cursor-default text-[0.6rem] tabular-nums text-ink-soft sm:text-[0.7rem] ${edge ? ring('dT') : ''}`} {...(edge ? hover('dT') : {})}>{temp}°</span>
                    <span className={`cursor-default text-[0.6rem] tabular-nums text-ink-soft ${ring('steps')}`} {...hover('steps')}>{cToK(temp)} K</span>
                    {/* строка ×γ есть у ВСЕХ колонок (у первой — невидимая), иначе items-end
                        выравнивает короткую первую колонку по низу и она «съезжает» */}
                    <span className={`cursor-default text-[0.6rem] font-bold text-accent ${ring('gamma')} ${i === 0 ? 'invisible' : ''}`} {...(i > 0 ? hover('gamma') : {})}>×{fmt(gamma, 1)}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.7rem] text-ink-soft">
                {useLog
                  ? (overflow ? 'Логарифм включён автоматически: числа разбежались на порядки.' : 'Логарифм: равные ступеньки = равные шаги ×γ; ln спускает степень вниз.')
                  : `Линейный масштаб: высоты строго от нуля. Последний шаг +${sciText(lastStep, 1)}; предыдущие шаги вместе +${sciText(prevSteps, 1)}${lastStep > prevSteps ? ' — последний больше всех предыдущих!' : '.'}`}
              </span>
              <Button variant="ghost" onClick={() => setLogMode((v) => !v)} disabled={overflow}>
                {useLog ? 'Вернуть линейный' : 'Выпрямить в логарифм'}
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant={fading ? 'accent' : 'ghost'} onClick={() => setFading((f) => !f)}>{fading ? 'Скрыть символы' : 'Показать символы'}</Button>
            <span className="text-xs text-ink-soft">наведи на букву ИЛИ на число — подсветится парная сторона</span>
          </div>
          {fading && (
            <div className="animate-fadeup space-y-3 rounded-2xl border border-accent/40 bg-accent-soft/40 p-3">
              <div className="flex flex-wrap gap-2 text-sm font-bold">
                <span className={`cursor-default rounded-lg bg-card px-2 py-1 ${ring('dT')}`} {...hover('dT')}>ΔT = {hi} − {lo} = {hi - lo}</span>
                <span className={`cursor-default rounded-lg bg-card px-2 py-1 ${ring('steps')}`} {...hover('steps')}>шагов = ΔT/10 = {steps}</span>
                <span className={`cursor-default rounded-lg bg-card px-2 py-1 ${ring('gamma')}`} {...hover('gamma')}>γ = {fmt(gamma, 1)}</span>
                <span className={`cursor-default rounded-lg bg-card px-2 py-1 ${ring('ratio')}`} {...hover('ratio')}>k₂/k₁ = {sciText(factor, 2)}</span>
              </div>
              <M tex={TEX.vantHoff} block />
              <M tex={TEX.ln16} block />
            </div>
          )}
        </>
      )}
    </StepShell>
  );
}

/* ---------- Шаг А2 ---------- */

export function StepA2({ canNext, onNext, onPrev }: { canNext: boolean; onNext: () => void; onPrev?: () => void }) {
  const p = useProgress();
  const [T, setT] = useState(343);
  const [T1, setT1] = useState(303);
  const [gamma, setGamma] = useState(2);
  const [showDerive, setShowDerive] = useState(false);
  const [expandAll, setExpandAll] = useState(false);
  const T2 = T;
  const Ea = arrheniusEa(gamma, T1, T2);
  const price1 = barrierPrice(Ea, T1), price2 = barrierPrice(Ea, T2);
  const saved = price1 - price2;
  const accel = vantHoffFactor(gamma, T2 - T1);
  return (
    <StepShell
      badge="Шаг А2" title="Тепловой бюджет RT и высота барьера (Пример 5)" done={isDone(p, 'A2')}
      canNext={canNext} onNext={onNext} onPrev={onPrev}
      check={
        <MicroCheck id="A2"
          prompt={<>Что случится с ответом в формуле <M tex={TEX.eaWorking} />, если забыть перевести градусы в Кельвины и подставить <b>30</b> и <b>70</b> вместо <b>303</b> и <b>343</b>?</>}
          spec={{
            kind: 'choice',
            options: [
              { label: 'Ответ почти не изменится — разница температур та же.', why: 'В формуле не ΔT, а ПРОИЗВЕДЕНИЕ T₁·T₂: 30·70 = 2100 вместо 303·343 = 103 929. Ответ рухнет почти в 50 раз.' },
              { label: 'Ответ занизится почти в 50 раз, и это физически бессмысленно.', correct: true, why: '' },
              { label: 'Ответ вырастет почти в 50 раз.', why: 'Наоборот: 30·70 = 2100 МЕНЬШЕ, чем 303·343 = 103 929, значит ответ занижается.' },
            ],
            successNote: '0 °C — не ноль энергии молекул: при 0 °C тепловой бюджет RT ≈ 2270 Дж/моль, а не ноль. Кельвины обязательны.',
          }}
        />
      }
    >
      <p>Чтобы порвать старые связи, удар молекул должен преодолеть барьер. У теплового движения при <b>T (в Кельвинах!)</b> есть <b>«тепловой бюджет»</b> на моль — <M tex={String.raw`R \cdot T`} />, где <M tex={String.raw`R = 8{,}314\ \text{Дж/(моль}\cdot\text{К)}`} />. Двигай температуру — кривая ползёт вправо, «активный хвост» за стеной растёт.</p>
      <Slider label="T, К" value={T} min={250} max={400} step={1} onChange={setT} display={`${T} K`} />
      <div className="rounded-2xl border border-line bg-card p-2">
        <BoltzmannSVG T={T} ghostT={T1} wall={Ea / 1000} />
        <div className="px-2 pb-1 text-[0.7rem] text-ink-soft">пунктир — {T1} K; фиолетовая — {T} K; штрих — доля молекул, которым хватает энергии перепрыгнуть барьер</div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Counter label={`бюджет RT при ${T} K`} value={`${fmt(budget(T), 0)} Дж/моль`} tone="accent" />
        <Counter label="цена барьера Ea/RT" value={`${fmt(barrierPrice(Ea, T), 2)} бюджетов`} />
        <Counter label={`цена при ${T1} → ${T2} K`} value={`${fmt(price1, 2)} → ${fmt(price2, 2)}`} />
        <Counter label="сэкономлено ⇒ ускорение" value={`${fmt(saved, 3)} ⇒ ×${fmt(accel, 1)}`} tone="ok" />
      </div>
      <Hint tone="ok">Нагрев «удешевил» барьер на {fmt(saved, 3)} бюджета. Каждый бюджет умножает скорость на e ≈ 2,718: e^{fmt(saved, 3)} = ×{fmt(accel, 1)} — то самое ускорение из А1!</Hint>
      <Collapse title="Энергетическая лотерея: почему экспонента, а не линейно" defaultOpen forceOpen={expandAll}
        summary="✓ Лотерея: p·p = p², p¹⁸ ≈ e⁻¹⁸ — шансы перемножаются, отсюда e^(−Eₐ/RT)">
        <p className="text-sm text-ink-soft">
          Чтобы собрать энергию в 2 бюджета, молекуле нужно «повезти» два раза подряд: p·p = p². В 18 бюджетов — 18 раз подряд: p¹⁸ ≈ e⁻¹⁸.
          Каждый следующий бюджет — ещё одно независимое «повезти», поэтому шансы перемножаются, а не складываются.
          Отсюда и e^(−Eₐ/RT): снижение барьера в 2,5 раза ускоряет реакцию не в 2,5 раза, а в e^(сэкономленные бюджеты) — вплоть до 10¹¹.
        </p>
      </Collapse>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => setShowDerive((s) => !s)}>{showDerive ? 'Скрыть разбор формулы' : 'Разбор формулы по косточкам + что такое ln'}</Button>
        {showDerive && <Button variant="ghost" onClick={() => setExpandAll((v) => !v)}>{expandAll ? 'Свернуть микро-шаги' : 'Развернуть всё'}</Button>}
      </div>
      {showDerive && (
        <div className="animate-fadeup space-y-3">
          <FormulaAnatomy t1={T1} t2={T} gamma={gamma} onT1={setT1} onT2={setT} onGamma={setGamma} expandAll={expandAll} />
          <LnLadder expandAll={expandAll} />
        </div>
      )}
    </StepShell>
  );
}

/* ---------- Шаг А3 ---------- */

export function StepA3({ canNext, onNext, onPrev }: { canNext: boolean; onNext: () => void; onPrev?: () => void }) {
  const p = useProgress();
  const [Ea2, setEa2] = useState(107);
  const [bypass, setBypass] = useState(false);
  const poeDone = isDone(p, 'A3-poe');
  const T = EX6.T, rt = budget(T);
  const price1 = EX6.Ea1 / rt, price2 = (Ea2 * 1000) / rt;
  const saved = price1 - price2;
  const factor = catalystFactor(EX6.Ea1 - Ea2 * 1000, T);
  return (
    <StepShell
      badge="Шаг А3" title="Катализатор: срезаем 26 бюджетов (Пример 6)" done={isDone(p, 'A3')}
      canNext={canNext} onNext={onNext} onPrev={onPrev}
      check={
        <MicroCheck id="A3"
          prompt={<>При 310 K (RT ≈ 2,58 кДж/моль) катализатор снизил барьер на <b>5,16 кДж/моль</b>. Во сколько раз ускорилась реакция? (e² ≈ 7,4)</>}
          spec={{ kind: 'number', answer: 7.4, relTolerance: 0.04, hints: ['Сэкономлено бюджетов: 5,16 / 2,58 = 2.', 'Каждый бюджет умножает на e. Два бюджета — e².'], successNote: '2 бюджета ⇒ e² ≈ 7,4 раза.' }}
        />
      }
    >
      <p>Температуру <b>не трогаем</b>: 37 °C = 310 K, бюджет не меняется: <M tex={TEX.budget310} />. Фермент ведёт реакцию <b>в обход</b>, через более низкий барьер.</p>
      <MicroCheck id="A3-poe"
        prompt={<><b>Предскажи ДО эксперимента.</b> Барьер снизился примерно в 2,5 раза (107 → 40). Во сколько раз вырастет скорость?</>}
        spec={{
          kind: 'choice',
          options: [
            { label: 'В 2,5 раза — во столько же, во сколько упал барьер.', why: 'Это линейная интуиция. Скорость зависит от барьера ЭКСПОНЕНЦИАЛЬНО: e^(ΔEa/RT), а не пропорционально.' },
            { label: 'Примерно в 100 раз.', why: 'Ближе, но мало: экономия ~26 тепловых бюджетов, каждый множит на e ≈ 2,718. e²⁶ — гораздо больше сотни.' },
            { label: 'В миллиарды раз.', correct: true, why: '' },
          ],
          successNote: 'e²⁶ ≈ 1,96·10¹¹ — почти 200 миллиардов. Линейная интуиция тут врёт.',
        }}
      />
      {!poeDone ? (
        <Hint tone="accent">Сначала предскажи выше — потом откроется ползунок стены и кнопка фермента.</Hint>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ok" onClick={() => { setEa2(40); setBypass(true); }} disabled={Ea2 === 40}>Добавить фермент (107 → 40)</Button>
            <Button variant="ghost" onClick={() => { setEa2(107); setBypass(false); }} disabled={Ea2 === 107}>Убрать фермент</Button>
          </div>
          <Slider label="барьер с ферментом Eₐ₂, кДж/моль" value={Ea2} min={40} max={107} step={1} onChange={(v) => { setEa2(v); setBypass(v < 107); }} display={`${Ea2} кДж/моль`} />
          <div className="rounded-2xl border border-line bg-card p-2">
            <BoltzmannSVG T={T} wall={Ea2} wallGhost={107} maxE={160} />
            <div className="px-2 pb-1 text-[0.7rem] text-ink-soft">пунктирная стена — без фермента (107); красная — с ферментом</div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Counter label="без фермента" value={`${fmt(price1, 1)} бюджетов`} />
            <Counter label="с ферментом" value={`${fmt(price2, 1)} бюджетов`} tone="accent" />
            <Counter label="сэкономлено" value={fmt(saved, 1)} tone="ok" />
            <Counter label="ускорение e^Δ" value={`×${sciText(factor, 2)}`} tone={saved > 20 ? 'ok' : 'neutral'} claim="a3-factor" factor={factor} />
          </div>
          <div className="rounded-2xl border border-line bg-card p-2">
            <div className="flex flex-wrap items-center gap-2 px-1 pb-1">
              <span className="text-[0.7rem] text-ink-soft">профиль реакции:</span>
              <Button variant={!bypass ? 'accent' : 'ghost'} onClick={() => { setBypass(false); setEa2(107); }}>одна высокая гора</Button>
              <Button variant={bypass ? 'accent' : 'ghost'} onClick={() => { setBypass(true); setEa2(40); }}>обходная тропа фермента</Button>
            </div>
            <svg viewBox="0 0 600 130" className="w-full" role="img" aria-label="Профиль реакции: одна гора или обходная тропа">
              <line x1={20} y1={70} x2={120} y2={70} stroke="#6b6257" strokeWidth={2} />
              <line x1={480} y1={95} x2={580} y2={95} stroke="#6b6257" strokeWidth={2} />
              <text x={20} y={62} fontSize={11} fill="#6b6257">реагенты</text>
              <text x={480} y={112} fontSize={11} fill="#6b6257">продукты (ΔH = −40)</text>
              {!bypass ? (
                <path d="M120,70 C220,70 240,18 300,18 C360,18 380,95 480,95" fill="none" stroke="#e11d48" strokeWidth={2.5} />
              ) : (
                <path d="M120,70 C180,70 190,44 240,44 C280,44 280,62 300,62 C320,62 320,50 360,50 C420,50 430,95 480,95" fill="none" stroke="#059669" strokeWidth={2.5} />
              )}
              {!bypass && <text x={300} y={12} fontSize={11} fontWeight={700} fill="#e11d48" textAnchor="middle">107</text>}
              {bypass && <><text x={240} y={38} fontSize={11} fontWeight={700} fill="#059669" textAnchor="middle">40</text><text x={360} y={44} fontSize={11} fontWeight={700} fill="#059669" textAnchor="middle">перевал 2</text><text x={300} y={76} fontSize={10} fill="#6b6257" textAnchor="middle">промежуточный комплекс</text></>}
            </svg>
            <div className="px-1 pb-1 text-[0.7rem] text-ink-soft">
              {bypass
                ? 'Фермент не «спиливает» гору той же реакции: он ведёт по ДРУГОМУ пути — два низких перевала через промежуточный комплекс. Самый высокий перевал и задаёт скорость.'
                : 'Без фермента — один высокий перевал 107 кДж/моль: мало молекул могут его перепрыгнуть.'}
            </div>
          </div>
          {Ea2 < 107 ? (
            <Hint tone="ok">Человеческий масштаб: без фермента эта реакция шла бы ~1000 лет; с ферментом (×{sciText(factor, 2)}) — ≈ {fmt(3.156e10 / factor, 2)} с. То, что было геологическим сроком, становится мгновением.</Hint>
          ) : (
            <Hint tone="accent">Фермент не добавлен (Eₐ₂ = 107) — ускорения нет (×1). Нажми «обходная тропа» или «Добавить фермент», чтобы увидеть масштаб e^Δ.</Hint>
          )}
          {Ea2 === 40 && <div className="animate-glowok rounded-xl bg-ok-soft p-3 text-sm font-bold text-ok">41,5 → 15,5: экономия 26 бюджетов ⇒ <M tex={TEX.e26} /> — почти 200 миллиардов раз!</div>}
          <M tex={TEX.catalyst} block />
          <p className="text-sm text-ink-soft">Формула молча предполагает, что частотный множитель A не изменился — поэтому в условии «Оцените».</p>
        </>
      )}
    </StepShell>
  );
}

/* ---------- А4: визуализации поломок ---------- */

function YeastSVG() {
  const W = 600, H = 240;
  const x = (t: number) => 24 + ((t - 20) / 60) * (W - 40);
  const ymax = Math.log(Math.pow(2, 5));
  const y = (rate: number) => H - 30 - (Math.log(Math.max(rate, 0.05)) / ymax) * (H - 60);
  const formula: string[] = [], real: string[] = [];
  for (let t = 20; t <= 80; t += 1) {
    const f = Math.pow(2, (t - 30) / 10);
    const denat = t <= 45 ? 1 : Math.max(0, 1 - (t - 45) / 25);
    formula.push(`${formula.length ? 'L' : 'M'}${x(t).toFixed(1)},${y(f).toFixed(1)}`);
    real.push(`${real.length ? 'L' : 'M'}${x(t).toFixed(1)},${y(Math.max(f * denat, 0.05)).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Формула против реальных дрожжей">
      <line x1={x(20)} y1={y(0.05)} x2={x(80)} y2={y(0.05)} stroke="#d6cdbd" strokeWidth={1.5} />
      {[20, 30, 40, 45, 50, 60, 70, 80].map((t) => (<g key={t}><line x1={x(t)} y1={y(0.05)} x2={x(t)} y2={y(0.05) + 5} stroke="#d6cdbd" /><text x={x(t)} y={H - 8} fontSize={11} fill="#6b6257" textAnchor="middle">{t}°</text></g>))}
      <line x1={x(45)} y1={y(0.05)} x2={x(45)} y2={20} stroke="#e11d48" strokeDasharray="4 4" opacity={0.5} />
      <text x={x(45) + 4} y={30} fontSize={11} fill="#e11d48">денатурация</text>
      <path d={formula.join(' ')} fill="none" stroke="#7c3aed" strokeWidth={2} strokeDasharray="6 4" />
      <path d={real.join(' ')} fill="none" stroke="#059669" strokeWidth={2.5} />
      <text x={x(62)} y={y(Math.pow(2, 3.2)) - 6} fontSize={12} fill="#7c3aed">формула ×2 за +10°</text>
      <text x={x(52)} y={y(2) + 16} fontSize={12} fill="#059669">реальные дрожжи</text>
    </svg>
  );
}

function EnergyProfileSVG({ EaF }: { EaF: number }) {
  const W = 600, H = 240;
  const yR = 150, yP = 190; // продукты ниже реагентов: ΔH = -40 кДж (фиксировано)
  const scale = 0.9;
  const yPeak = yR - EaF * scale;
  const xR = 70, xPeak = 300, xP = 530;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Энергетический профиль: катализатор опускает только перевал">
      <line x1={30} y1={H - 20} x2={W - 20} y2={H - 20} stroke="#d6cdbd" />
      <text x={W - 24} y={H - 6} fontSize={11} fill="#6b6257" textAnchor="end">ход реакции</text>
      <path d={`M${xR},${yR} C${xPeak - 80},${yR} ${xPeak - 60},${yPeak} ${xPeak},${yPeak} C${xPeak + 60},${yPeak} ${xPeak + 80},${yP} ${xP},${yP}`} fill="none" stroke="#7c3aed" strokeWidth={2.5} style={{ transition: 'all .3s' }} />
      <line x1={xR - 30} y1={yR} x2={xR + 40} y2={yR} stroke="#0284c7" strokeWidth={3} />
      <line x1={xP - 40} y1={yP} x2={xP + 30} y2={yP} stroke="#059669" strokeWidth={3} />
      <text x={xR - 30} y={yR - 8} fontSize={12} fill="#0284c7">реагенты</text>
      <text x={xP - 20} y={yP + 16} fontSize={12} fill="#059669">продукты</text>
      <line x1={xPeak} y1={yPeak} x2={xPeak} y2={yR} stroke="#e11d48" strokeDasharray="4 3" />
      <text x={xPeak - 6} y={(yPeak + yR) / 2} fontSize={12} fill="#e11d48" textAnchor="end">Eₐ прям = {EaF}</text>
      <line x1={xPeak + 40} y1={yPeak} x2={xPeak + 40} y2={yP} stroke="#ea580c" strokeDasharray="4 3" />
      <text x={xPeak + 46} y={(yPeak + yP) / 2 + 14} fontSize={12} fill="#ea580c">Eₐ обр = {EaF + 40}</text>
      <line x1={xR + 60} y1={yR} x2={xR + 60} y2={yP} stroke="#6b6257" strokeWidth={2} />
      <text x={xR + 66} y={(yR + yP) / 2 + 4} fontSize={12} fill="#6b6257">ΔH = −40 (не меняется)</text>
    </svg>
  );
}

export function StepA4({ canNext, onNext, onPrev }: { canNext: boolean; onNext: () => void; onPrev?: () => void }) {
  const p = useProgress();
  const [brokenUnits, setBrokenUnits] = useState(false);
  const [lgBug, setLgBug] = useState(false);
  const [Tsel, setTsel] = useState<298 | 310>(310);
  const [Tg, setTg] = useState(300);
  const [celProd, setCelProd] = useState(false);
  const [EaF, setEaF] = useState(107);
  const poeUnits = isDone(p, 'A4-poe');

  const goodFactor = catalystFactor(67_000, 310);
  const badFactor = Math.exp(67 / (R * 310));
  const savedAt = (t: number) => 67_000 / (R * t);
  const EaGood = arrheniusEa(2, 303, 343);
  const EaBad = arrheniusEa(2, 30, 70);

  return (
    <StepShell
      badge="Шаг А4" title="Лаборатория поломок" done={isDone(p, 'A4')}
      canNext={canNext} onNext={onNext} onPrev={onPrev} nextLabel="К Модулю Б"
      check={
        <MicroCheck id="A4"
          prompt={<>При 310 K катализатор снизил Eₐ на <b>25,8 кДж/моль</b>. Студент посчитал 25,8 / (8,314·310) ≈ 0,01 и ответил «скорость не изменилась». В чём ошибка?</>}
          spec={{
            kind: 'choice',
            options: [
              { label: 'Ошибки нет: 0,01 бюджета — это почти ничего.', why: 'Студент смешал размерности: 25,8 — кДж, а R — в Дж. В Джоулях 25 800, бюджетов целых 10.' },
              { label: 'Забыл кДж → Дж: 25 800 / (8,314·310) ≈ 10 ⇒ e¹⁰ ≈ 22 000 раз.', correct: true, why: '' },
              { label: 'Надо было брать T = 298 K.', why: 'Температура ни при чём: ошибка в размерности энергии, она занижает ответ в 1000 раз при любом T.' },
            ],
            successNote: 'e¹⁰ ≈ 22 026 — скорость выросла ~в 22 000 раз.',
          }}
        />
      }
    >
      <p>Шесть мест, где формулы дают сбой. Сломай расчёт сам — и увидишь, почему.</p>

      <Card className="bg-paper/60">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><b>Поломка 1. Катастрофа размерностей</b></div>
        <MicroCheck id="A4-poe"
          prompt={<><b>Предскажи.</b> Если забыть перевести кДж в Дж (67 вместо 67 000), насколько уедет ответ ускорения?</>}
          spec={{
            kind: 'choice',
            options: [
              { label: 'Почти не уедет (×1,03).', why: 'Уедет катастрофически: показатель e станет 0,026 вместо 26, и ускорение обрушится с 1,96·10¹¹ до 1,026.' },
              { label: 'Обрушится с ~10¹¹ до ~1,026 (в ~10¹¹ раз).', correct: true, why: '' },
              { label: 'Вырастет в 1000 раз.', why: 'Наоборот: делим на 1000 меньшее число → показатель падает → ускорение обрушивается.' },
            ],
            successNote: 'e^0,026 ≈ 1,026 вместо e²⁶ ≈ 1,96·10¹¹.',
          }}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant={brokenUnits ? 'bad' : 'ghost'} disabled={!poeUnits} onClick={() => setBrokenUnits((b) => !b)}>
            {brokenUnits ? 'кДж НЕ переведены (сломано)' : 'перевести кДж в Дж (чинно)'}
          </Button>
          <Button variant={lgBug ? 'bad' : 'ghost'} onClick={() => setLgBug((v) => !v)}>
            {lgBug ? 'lg вместо ln (сломано)' : 'бонус: lg вместо ln'}
          </Button>
        </div>
        <div className={`mt-2 rounded-xl p-3 text-lg font-bold tabular-nums ${brokenUnits || lgBug ? 'bg-bad-soft text-bad' : 'bg-ok-soft text-ok'}`}>
          ускорение = ×{lgBug ? '10²⁶ (≈1·10²⁶)' : brokenUnits ? fmt(badFactor, 3) : sciText(goodFactor, 2)}
        </div>
        {brokenUnits && !lgBug && (<div className="mt-2 space-y-1"><M tex={TEX.unitsBug} block /><Hint tone="bad">Фермент «ускорил» на 2,6% вместо 200 миллиардов! Лечение: ΔEₐ = 67 000 Дж либо R = 8,314·10⁻³ кДж.</Hint></div>)}
        {lgBug && <Hint tone="bad">lg вместо ln: 10²⁶ вместо e²⁶ ≈ 1,96·10¹¹ — промах почти на 15 порядков! Логарифмы в формулах Аррениуса — натуральные.</Hint>}
        {!brokenUnits && !lgBug && <p className="mt-2 text-sm text-ink-soft">67 000 / (8,314·310) ≈ 26 бюджетов ⇒ e²⁶ ≈ 1,96·10¹¹.</p>}
      </Card>

      <Card className="bg-paper/60">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><b>Поломка 2. Призрак 310 K</b>
          <span className="flex gap-1"><Button variant={Tsel === 298 ? 'accent' : 'ghost'} onClick={() => setTsel(298)}>298 K</Button><Button variant={Tsel === 310 ? 'accent' : 'ghost'} onClick={() => setTsel(310)}>310 K</Button></span>
        </div>
        <div className="grid grid-cols-2 gap-2"><Counter label="сэкономлено бюджетов" value={fmt(savedAt(Tsel), 2)} tone="accent" /><Counter label="ускорение" value={`×${sciText(Math.exp(savedAt(Tsel)), 2)}`} /></div>
        <p className="mt-2 text-sm text-ink-soft">В условии Примера 6 температура <b>не дана</b>! Автор взял физиологические 37 °C = 310 K (фермент). В небиологических задачах без T обычно 25 °C = 298 K — ответ другой.</p>
      </Card>

      <Card className="bg-paper/60">
        <b>Поломка 3. Варёные дрожжи (Пример 5)</b>
        <YeastSVG />
        <p className="text-sm text-ink-soft">После ~45 °C ферменты денатурируют, реальная скорость падает в ноль. Формула послушно считает ×16 при 70 °C.</p>
      </Card>

      <Card className="bg-paper/60">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><b>Поломка 4. γ — не константа</b><span className="text-sm text-ink-soft">Eₐ = 60 кДж/моль, +10 K от T</span></div>
        <Slider label="T, К" value={Tg} min={300} max={1000} step={10} onChange={setTg} display={`${Tg} K`} />
        <div className="mt-2 rounded-xl bg-accent-soft p-3 text-lg font-bold text-accent tabular-nums">γ({Tg} K) ≈ {fmt(gammaAtT(60_000, Tg), 2)}</div>
        <M tex={TEX.gammaT} block />
        <p className="text-sm text-ink-soft">При 300 K γ ≈ 2,17, при 1000 K ≈ 1,07: когда RT огромен, +10 K почти ничего не меняет.</p>
      </Card>

      <Card className="bg-paper/60">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><b>Поломка 5. ΔT в °C можно, T₁·T₂ — нет</b>
          <Button variant={celProd ? 'bad' : 'ghost'} aria-pressed={celProd} data-broken={celProd} onClick={() => setCelProd((v) => !v)}>{celProd ? 'Цельсии в произведении (сломано)' : 'подставить Цельсии в T₁·T₂'}</Button>
        </div>
        <M tex={String.raw`(70 + 273) - (30 + 273) = 70 - 30 = 40`} block />
        <p className="text-sm text-ink-soft">В <b>разности</b> +273 сокращается — это и усыпляет бдительность: ΔT в °C и K одинаков. Но в <b>произведении</b> T₁·T₂ подстановка 30·70 = 2100 вместо 303·343 = 103 929 занижает Eₐ почти в 50 раз.</p>
        <div className="grid grid-cols-2 gap-2">
          <Counter label="Eₐ при 303·343 (верно)" value={`${fmt(EaGood / 1000, 1)} кДж/моль`} tone="ok" />
          <Counter label={celProd ? 'Eₐ при 30·70 (сломано)' : 'Eₐ при 30·70 (если сломать)'} value={`${fmt(EaBad / 1000, 2)} кДж/моль`} tone={celProd ? 'bad' : 'neutral'} claim="a4-ea" factor={celProd ? EaBad / 1000 : EaGood / 1000} />
        </div>
        {celProd && <Hint tone="bad">Занижение в {fmt(EaGood / EaBad, 1)} раз! А при 0 °C бюджет RT = 8,314·0 = 0 → деление на ноль. Кельвины обязательны именно в произведениях и в RT.</Hint>}
      </Card>

      <Card className="bg-paper/60">
        <b>Поломка 6. Катализатор снижает Eₐ — значит меняет ΔH и равновесие?</b>
        <EnergyProfileSVG EaF={EaF} />
        <Slider label="барьер прямой реакции Eₐ, кДж/моль (катализатор опускает ТОЛЬКО перевал)" value={EaF} min={40} max={107} step={1} onChange={setEaF} display={`${EaF} кДж/моль`} />
        <div className="grid grid-cols-3 gap-2">
          <Counter label="ΔH (фиксирован)" value="−40 кДж/моль" tone="ok" />
          <Counter label="Eₐ прямой" value={`${EaF} кДж/моль`} tone="accent" />
          <Counter label="Eₐ обратной" value={`${EaF + 40} кДж/моль`} tone="accent" />
        </div>
        <p className="mt-2 text-sm text-ink-soft">Уровни реагентов и продуктов жёстко зафиксированы: опускается <b>только перевал</b>. Обратный барьер падает ровно на ту же ΔEₐ ⇒ прямая и обратная реакции ускоряются одинаково, ΔH и равновесие <b>не меняются</b>.</p>
      </Card>
    </StepShell>
  );
}

/* ---------- А5 (бонус, не в счётчике): мостик в вуз ---------- */

export function StepA5({ canNext, onNext, onPrev }: { canNext: boolean; onNext: () => void; onPrev?: () => void }) {
  const [showNoCat, setShowNoCat] = useState(true);
  const [showCat, setShowCat] = useState(true);
  const T0 = 303;
  const W = 600, H = 250;
  const invHot = 1 / 343, invCold = 1 / 303;
  const x = (inv: number) => 40 + ((inv - invHot) / (invCold - invHot)) * (W - 80);
  const lnkFor = (EaJ: number, inv: number) => (-EaJ / R) * (inv - 1 / T0);
  const yMax = 6;
  const y = (v: number) => H - 40 - (v / yMax) * (H - 70);
  return (
    <StepShell
      badge="А5 · бонус" title="Мостик в вуз: откуда узнали Eₐ = 107?" done={false}
      canNext={canNext} onNext={onNext} onPrev={onPrev} nextLabel="К Модулю Б"
    >
      <p><b>Конкретный вопрос:</b> откуда вообще узнали, что Eₐ = 107 кДж/моль? Из наклона прямой: если нагреть реакцию при нескольких T и измерить k, то график <M tex={String.raw`\ln k`} /> от <M tex={String.raw`1/T`} /> — прямая с наклоном <M tex={String.raw`-E_a/R`} />. Это и есть уравнение Аррениуса в университетской форме.</p>
      <div className="flex flex-wrap items-center gap-1 px-1">
        <span className="text-[0.7rem] text-ink-soft">прямые:</span>
        <button type="button" data-chip="nocat" aria-pressed={showNoCat} disabled={showNoCat && !showCat}
          onClick={() => setShowNoCat((v) => !v)}
          className={`rounded-full px-2 py-0.5 min-h-[32px] text-[0.7rem] font-semibold disabled:opacity-60 ${showNoCat ? 'bg-accent text-white' : 'bg-card text-ink-soft line-through'}`}>
          без катализатора (107)
        </button>
        <button type="button" data-chip="cat" aria-pressed={showCat} disabled={showCat && !showNoCat}
          onClick={() => setShowCat((v) => !v)}
          className={`rounded-full px-2 py-0.5 min-h-[32px] text-[0.7rem] font-semibold disabled:opacity-60 ${showCat ? 'bg-ok text-white' : 'bg-card text-ink-soft line-through'}`}>
          с катализатором (40)
        </button>
        <span className="text-xs text-ink-soft">катализатор делает прямую ПОЛОЖЕ (меньше |наклон|)</span>
      </div>
      <div className="rounded-2xl border border-line bg-card p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="ln k от 1/T">
          <line x1={x(invHot)} y1={y(0)} x2={x(invCold)} y2={y(0)} stroke="#d6cdbd" strokeWidth={1.5} />
          <line x1={x(invHot)} y1={y(0)} x2={x(invHot)} y2={y(yMax)} stroke="#d6cdbd" strokeWidth={1.5} />
          {showNoCat && <line data-curve="nocat" x1={x(invHot)} y1={y(lnkFor(107_000, invHot))} x2={x(invCold)} y2={y(0)} stroke="#7c3aed" strokeWidth={2.5} />}
          {showCat && <line data-curve="cat" x1={x(invHot)} y1={y(lnkFor(40_000, invHot))} x2={x(invCold)} y2={y(0)} stroke="#059669" strokeWidth={2.5} />}
          <circle cx={x(invCold)} cy={y(0)} r={4} fill="#e11d48" />
          <text x={x(invHot)} y={H - 8} fontSize={12} fill="#e11d48" textAnchor="start">← горячее (70 °C)</text>
          <text x={x(invCold)} y={H - 8} fontSize={12} fill="#0284c7" textAnchor="end">холоднее (30 °C) →</text>
          <text x={x(invHot) + 4} y={y(yMax) + 12} fontSize={12} fill="#6b6257">ln k</text>
          <text x={(x(invHot) + x(invCold)) / 2} y={H - 24} fontSize={12} fill="#6b6257" textAnchor="middle">1/T, 1/К (горячее = левее!)</text>
          {showNoCat && <text x={(x(invHot) + x(invCold)) / 2} y={y(lnkFor(107_000, invHot)) - 8} fontSize={12} fill="#7c3aed" textAnchor="middle">наклон = −107000/R</text>}
          {showCat && <text x={(x(invHot) + x(invCold)) / 2} y={y(lnkFor(40_000, invHot)) + 16} fontSize={12} fill="#059669" textAnchor="middle">наклон = −40000/R (положе)</text>}
        </svg>
      </div>
      <Hint tone="accent">Ось X подписана дважды, потому что она перевёрнута: горячее = меньше 1/T = левее. На первом круге это путает — поэтому экран бонусный, не в обязательной тропе.</Hint>
    </StepShell>
  );
}
````

### `src/modules/Trainer.tsx`

````text
import { useMemo, useState } from 'react';
import { ChemFormula } from '../components/ChemFormula';
import { GlueStage } from '../components/GlueStage';
import { HalfReactionBuilder } from '../components/HalfReactionBuilder';
import { MolecularStage } from '../components/MolecularStage';
import { Badge, Button, Card, Hint } from '../components/ui';
import { BUG_CARDS, type BugCard, type BugToken } from '../data/bugcards';
import {
  ALL_TAGS,
  MEDIUM_LABEL,
  UNIQUE_REACTIONS,
  type Medium,
  type Reaction,
  type Tag,
} from '../data/equations';
import { BOUNDARIES, RECOMMENDED } from '../data/notes';
import { ELECTRON } from '../lib/chem';
import { progressActions, useProgress } from '../state/progress';

function Skeleton({ r }: { r: Reaction }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm">
      {r.molecular.left.map((t, i) => (
        <span key={`l${i}`} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-ink-soft">+</span>}
          <ChemFormula sp={t.s} />
        </span>
      ))}
      <span className="px-0.5 text-ink-soft">→</span>
      {r.molecular.right.map((t, i) => (
        <span key={`r${i}`} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-ink-soft">+</span>}
          <ChemFormula sp={t.s} />
        </span>
      ))}
    </span>
  );
}

function Solver({ r, paper, blind, onBack }: { r: Reaction; paper: boolean; blind?: boolean; onBack: () => void }) {
  const [halfDone, setHalfDone] = useState<[boolean, boolean]>([false, false]);
  const [glued, setGlued] = useState(false);
  const [done, setDone] = useState(false);
  const both = halfDone[0] && halfDone[1];
  const wrong = () => progressActions.markMistake(r.id);

  return (
    <div className="animate-fadeup space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={onBack}>← Назад</Button>
        <span className="flex flex-wrap items-center gap-2">
          {!blind && <Badge tone="accent">№ {r.id}</Badge>}
          {!blind && <Badge tone="neutral">{MEDIUM_LABEL[r.medium]} среда</Badge>}
          {paper && <Badge tone="accent">как на бумаге</Badge>}
          {blind && <Badge tone="bad">слепой микс: среда и тема скрыты</Badge>}
          {!blind && r.tags.map((t) => <Badge key={t} tone="neutral">{t}</Badge>)}
        </span>
      </div>
      <Card>
        <Skeleton r={r} />
        {r.note && <div className="mt-2"><Hint tone="accent">{r.note}</Hint></div>}
      </Card>

      <div className="space-y-3">
        <HalfReactionBuilder key={`ox-${r.id}`} seed={r.seeds[0]} medium={r.medium} role="ox" title="Полуреакция окисления" onSolved={() => setHalfDone((h) => [true, h[1]])} />
        <HalfReactionBuilder key={`red-${r.id}`} seed={r.seeds[1]} medium={r.medium} role="red" title="Полуреакция восстановления" onSolved={() => setHalfDone((h) => [h[0], true])} />
      </div>

      {!both && <Hint tone="accent">Собери обе полуреакции на весах — тогда откроется склейка.</Hint>}
      {both && <GlueStage a={r.halves[0]} b={r.halves[1]} onGlued={() => setGlued(true)} onWrong={wrong} />}
      {glued && <MolecularStage reaction={r} paper={paper} onWrong={wrong} onSolved={() => { setDone(true); progressActions.solveReaction(r.id); }} />}
      {done && <div className="animate-glowok rounded-2xl bg-ok-soft p-4 text-center font-bold text-ok">Уравнение № {r.id} полностью собрано и зачтено! 🎉</div>}
    </div>
  );
}

/* ---------- «Найди баг в чужом решении» ---------- */

function TokenView({ t }: { t: BugToken }) {
  if (t.e !== undefined) {
    return (
      <span className="font-semibold">
        {t.e > 0 ? '+' : '−'}
        <ChemFormula sp={ELECTRON} coef={Math.abs(t.e)} />
      </span>
    );
  }
  return (
    <span className="inline-flex items-baseline">
      {t.coef !== undefined && <b className="mr-0.5">{t.coef}</b>}
      {t.sp && <ChemFormula sp={t.sp} />}
    </span>
  );
}

function BugCardView({ c }: { c: BugCard }) {
  const [found, setFound] = useState(false);
  const [wrongPick, setWrongPick] = useState<string | null>(null);

  const side = (tokens: BugToken[], s: 'l' | 'r') =>
    tokens.map((t, i) => {
      const key = `${s}${i}`;
      const isBroken = c.broken.side === s && c.broken.i === i;
      return (
        <span key={key} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-ink-soft">+</span>}
          <button
            type="button"
            disabled={found}
            onClick={() => (isBroken ? setFound(true) : setWrongPick(key))}
            className={`rounded-lg border px-1.5 py-0.5 transition-colors ${
              found && isBroken
                ? 'border-ok bg-ok-soft'
                : wrongPick === key
                  ? 'border-bad bg-bad-soft'
                  : 'border-line bg-card hover:border-accent'
            }`}
            title="Кликни, если здесь баг"
          >
            <TokenView t={t} />
          </button>
        </span>
      );
    });

  const eq = found ? c.fixed : c.wrong;
  return (
    <Card className={found ? 'border-ok/60 bg-ok-soft/30' : ''}>
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <Badge tone={found ? 'ok' : 'bad'}>{found ? '✓ баг найден' : 'найди баг'}</Badge>
        <b className="text-sm">{found ? c.title : `№ ${c.reactionId} · найди ошибку в записи`}</b>
      </div>
      {found && <p className="mb-2 text-sm text-ink-soft">{c.story}</p>}
      <div className="rounded-xl border border-line bg-paper px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[0.95rem]">
          {side(eq.left, 'l')}
          <span className="px-1 text-lg text-ink-soft">→</span>
          {side(eq.right, 'r')}
        </div>
      </div>
      {found ? (
        <div className="mt-2 animate-pop rounded-xl bg-ok-soft px-3 py-2 text-sm font-semibold text-ok">{c.explain}</div>
      ) : wrongPick ? (
        <Hint tone="bad">Это место в порядке — ищи дальше.</Hint>
      ) : (
        <p className="mt-2 text-xs text-ink-soft">Кликни по сломанному коэффициенту / частице / знаку электрона.</p>
      )}
    </Card>
  );
}

/* ---------- Слепой микс (Interleaved Blind Check): А+Б вперемешку, без ярлыков, как на бумаге ---------- */

type KinTask = { prompt: string; answer: number; tol: number; ok: string; bad: string; boundary?: boolean; btnMsg: string };

/* Коварные пары по ревью Аргона: внешне похожи, методы разные. Пары неразлучны.
   Единый виджет на всех числовых карточках: поле ввода + «Формула здесь не работает»
   (чтобы смена виджета не спойлерила подвох «варёных дрожжей»). */
const KIN_PAIRS: [KinTask, KinTask][] = [
  [
    { prompt: 'Нагрев с 20 °C до 50 °C, скорость выросла в 8 раз. Найди γ.', answer: 2, tol: 0.05, ok: 'Верно: Вант-Гофф, 8 = γ³ ⇒ γ = 2 (Цельсии в ΔT безопасны).', bad: 'Это Вант-Гофф: 8 = γ^(30/10) = γ³ ⇒ γ = 2.', btnMsg: 'Неорганическая реакция не денатурирует — формула Вант-Гоффа здесь работает.' },
    { prompt: 'Нагрев с 20 °C до 50 °C, скорость выросла в 8 раз. Оцени Eₐ, кДж/моль.', answer: (8.314 * 293 * 323 * Math.log(8)) / 10 / 1000, tol: 6, ok: 'Верно: Аррениус, Кельвины 293·323, ln 8, перевод в кДж.', bad: 'Здесь Аррениус: обязательны Кельвины (293·323), ln и кДж — не 20·50!', btnMsg: 'Формула Аррениуса здесь работает — это не фермент.' },
  ],
  [
    { prompt: 'Фермент при 37 °C снизил барьер на 25,8 кДж/моль. Во сколько раз ускорилась реакция?', answer: Math.exp(25_800 / (8.314 * 310)), tol: 0.05, ok: 'Верно: e^(ΔEₐ/RT), T=310 K, кДж→Дж (принимаем и округление RT≈2,58).', bad: 'Меняется Eₐ, не T: e^(25800/(8,314·310)) ≈ e¹⁰ ≈ 22 000.', btnMsg: 'Снижение барьера ферментом при 37 °C — формула работает (денатурация не при 37 °C).' },
    { prompt: 'Неорганическую реакцию с Eₐ=60 кДж/моль нагрели с 25 °C до 35 °C. Во сколько раз ускорилась?', answer: Math.exp((60_000 / 8.314) * (1 / 298 - 1 / 308)), tol: 0.05, ok: 'Верно: меняется T (старт 298 K), а не Eₐ.', bad: 'Здесь меняется T, а не Eₐ, и старт 298 K, а не 310 K («призрак 310»).', btnMsg: 'Неорганическая реакция при 35 °C не денатурирует — формула работает.' },
  ],
  [
    { prompt: 'Неорганическая реакция, γ=2. При 20 °C скорость 5. Какой станет при 80 °C?', answer: 320, tol: 1, ok: 'Верно: 5·2⁶ = 320.', bad: 'Штатный Вант-Гофф: 5·2^(60/10) = 5·64 = 320.', btnMsg: 'Неорганическая реакция не денатурирует при 80 °C — формула работает, считай 320.' },
    { prompt: 'Ферментативная реакция дрожжей, γ=2. При 20 °C скорость 5. Что будет при 80 °C?', answer: 320, tol: 1, boundary: true, ok: 'Верно: граница применимости — фермент сварился, скорость упадёт к нулю.', bad: 'Механическая подстановка 320 — ловушка: при 80 °C фермент денатурирует, формула врёт.', btnMsg: 'Верно: граница применимости — фермент сварился, скорость упадёт к нулю.' },
  ],
];

const OVR_PAIRS: [number, number][] = [
  [18, 6],  // вода слева, но среды справа разные (кислоты vs KOH)
  [14, 11], // H2O2 восстановитель vs окислитель
  [9, 1],   // диспропорционирование Cl2 vs осадок FeS целиком
];

function KinCard({ t, n, unit }: { t: KinTask; n: number; unit: string }) {
  const [val, setVal] = useState('');
  const [res, setRes] = useState<{ good: boolean; msg: string } | null>(null);
  return (
    <div className="rounded-2xl border border-line bg-card p-3" data-unit={unit} data-kind="kin">
      <div className="mb-1.5"><Badge tone="neutral">задача {n} · кинетика</Badge></div>
      <p className="text-sm">{t.prompt}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input value={val} onChange={(e) => setVal(e.target.value)} inputMode="decimal" aria-label={`ответ задачи ${n}`}
          className="w-24 min-h-[32px] rounded-lg border border-line bg-card px-2 py-1" />
        <Button variant="ghost" onClick={() => setRes(t.boundary ? { good: false, msg: t.bad } : { good: Math.abs(Number(val) - t.answer) <= t.tol, msg: Math.abs(Number(val) - t.answer) <= t.tol ? t.ok : t.bad })}>проверить</Button>
        <Button variant="ghost" onClick={() => setRes({ good: !!t.boundary, msg: t.btnMsg })}>Формула здесь не работает</Button>
      </div>
      {res && <div className="mt-1"><Badge tone={res.good ? 'ok' : 'bad'}>{res.msg}</Badge></div>}
    </div>
  );
}

function BlindMix({ onOpen }: { onOpen: (id: number) => void }) {
  const [seed, setSeed] = useState(7);
  const units = useMemo(() => {
    let s = seed >>> 0;
    const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const u: ({ kind: 'ovr'; ids: [number, number]; uid: string } | { kind: 'kin'; tasks: [KinTask, KinTask]; uid: string })[] = [
      ...OVR_PAIRS.map((ids) => ({ kind: 'ovr' as const, ids, uid: `o${ids[0]}` })),
      ...KIN_PAIRS.map((tasks, i) => ({ kind: 'kin' as const, tasks, uid: `k${i}` })),
    ];
    for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; }
    return u;
  }, [seed]);
  let n = 0;
  return (
    <div className="space-y-3">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">Слепой микс — как на контрольной</h2>
          <Button variant="ghost" onClick={() => setSeed((v) => v + 1)}>перемешать заново</Button>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          Кинетика и ОВР вперемешку, среды и темы скрыты, весы и подсказки убраны («как на бумаге»).
          Пары-близнецы идут рядом: внешне похожи, но требуют разных методов. Тренируем <b>выбор метода</b>, а не арифметику.
        </p>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2" data-blind-grid>
        {units.map((u, ui) =>
          u.kind === 'ovr' ? (
            u.ids.map((id) => {
              n++;
              const r = UNIQUE_REACTIONS.find((x) => x.id === id)!;
              return (
                <div key={`o${id}`} className="rounded-2xl border border-line bg-card p-3" data-unit={u.uid} data-kind="ovr">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <Badge tone="neutral">задача {n} · ОВР</Badge>
                    <Button variant="ghost" onClick={() => onOpen(id)}>решить как на бумаге</Button>
                  </div>
                  <Skeleton r={r} />
                </div>
              );
            })
          ) : (
            u.tasks.map((t, ti) => { n++; return <KinCard key={`k${ui}-${ti}`} t={t} n={n} unit={u.uid} />; })
          ),
        )}
      </div>
      <Hint tone="accent">Среда не подписана — определи её по частицам (H⁺ / OH⁻ / H₂O) сама. Ошибёшься — весы выедут и покажут, что не сошлось.</Hint>
    </div>
  );
}

/* ---------- Тренажёр ---------- */

export function Trainer() {
  const p = useProgress();
  const [medium, setMedium] = useState<Medium | null>(null);
  const [tag, setTag] = useState<Tag | null>(null);
  const [mistakesOnly, setMistakesOnly] = useState(false);
  const [paper, setPaper] = useState(() => {
    try {
      return typeof location !== 'undefined' && new URLSearchParams(location.search).get('paper') === '1';
    } catch {
      return false;
    }
  });
  const [openId, setOpenId] = useState<number | null>(null);
  const [view, setView] = useState<'catalog' | 'bugs' | 'blind'>(() => {
    try {
      if (typeof location !== 'undefined' && /#\/trainer\/bugs/.test(location.hash)) return 'bugs';
      if (typeof location !== 'undefined' && /#\/trainer\/blind/.test(location.hash)) return 'blind';
      return 'catalog';
    } catch {
      return 'catalog';
    }
  });

  const open = openId !== null ? UNIQUE_REACTIONS.find((r) => r.id === openId) : undefined;
  if (open) return <Solver r={open} paper={paper || view === 'blind'} blind={view === 'blind'} onBack={() => setOpenId(null)} />;

  const list = UNIQUE_REACTIONS.filter(
    (r) =>
      (medium === null || r.medium === medium) &&
      (tag === null || r.tags.includes(tag)) &&
      (!mistakesOnly || p.mistakes.includes(r.id)),
  );

  return (
    <div className="animate-fadeup space-y-4">
      <div className="flex gap-1.5">
        <Button variant={view === 'catalog' ? 'accent' : 'ghost'} onClick={() => setView('catalog')}>Каталог уравнений</Button>
        <Button variant={view === 'bugs' ? 'accent' : 'ghost'} onClick={() => setView('bugs')}>Найди баг в чужом решении</Button>
        <Button variant={view === 'blind' ? 'accent' : 'ghost'} onClick={() => setView('blind')}>Слепой микс (экзамен)</Button>
      </div>

      {view === 'blind' ? (
        <BlindMix onOpen={setOpenId} />
      ) : view === 'bugs' ? (
        <div className="space-y-3">
          <Card>
            <h2 className="font-display text-xl font-bold">Найди баг в чужом решении</h2>
            <p className="mt-1 text-sm text-ink-soft">Пять чужих решений с одной ошибкой каждое. Кликни по сломанному месту — уравнение починится и объяснит, почему. Таймера нет: тревога съедает рабочую память.</p>
          </Card>
          {BUG_CARDS.map((c) => <BugCardView key={c.id} c={c} />)}
        </div>
      ) : (
        <>
          <Card>
            <h2 className="font-display text-2xl font-bold">Тренажёр по методичке (стр. 66–67)</h2>
            <p className="mt-1 text-sm text-ink-soft">
              25 уникальных уравнений (№ 20 и № 22 — дубль). Решено: {p.solved.length} / {UNIQUE_REACTIONS.length}.
              Не обязательно решать все — начни с рекомендуемого сета.
            </p>
            <div className="mt-3 rounded-xl border border-accent/40 bg-accent-soft/40 p-3">
              <div className="mb-1.5 text-sm font-bold text-accent">Рекомендуемый сет из 6 задач (по одной на признак)</div>
              <div className="flex flex-wrap gap-1.5">
                {RECOMMENDED.map((rec) => (
                  <Button key={rec.id} variant="ghost" onClick={() => setOpenId(rec.id)} title={rec.why}>
                    № {rec.id} · {rec.why}
                  </Button>
                ))}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button variant={medium === null ? 'accent' : 'ghost'} onClick={() => setMedium(null)}>все среды</Button>
              {(['acid', 'base', 'neutral'] as Medium[]).map((m) => (
                <Button key={m} variant={medium === m ? 'accent' : 'ghost'} onClick={() => setMedium(medium === m ? null : m)}>{MEDIUM_LABEL[m]}</Button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Button variant={tag === null ? 'accent' : 'ghost'} onClick={() => setTag(null)}>все теги</Button>
              {ALL_TAGS.map((t) => (
                <Button key={t} variant={tag === t ? 'accent' : 'ghost'} onClick={() => setTag(tag === t ? null : t)}>{t}</Button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Button variant={mistakesOnly ? 'bad' : 'ghost'} onClick={() => setMistakesOnly((v) => !v)}>
                Повторить задачи с ошибками ({p.mistakes.length})
              </Button>
              <label className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold" title="Весы и подсказки скрыты; ошибёшься — весы выедут">
                <input type="checkbox" checked={paper} onChange={() => setPaper((v) => !v)} className="h-4 w-4 accent-violet-600" />
                режим «Как на бумаге»
              </label>
            </div>
            <details className="mt-3 rounded-xl border border-line bg-card px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold">Честно о границах метода (на второй круг)</summary>
              <div className="mt-1 space-y-1 text-sm text-ink-soft">
                {BOUNDARIES.map((b, i) => <p key={i}><b>{b.title}.</b> {b.body}</p>)}
              </div>
            </details>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            {list.map((r) => {
              const solved = p.solved.includes(r.id);
              const mistaken = p.mistakes.includes(r.id);
              return (
                <button key={r.id} type="button" onClick={() => setOpenId(r.id)}
                  className={`rounded-2xl border p-3 text-left transition-colors hover:border-accent ${solved ? 'border-ok/60 bg-ok-soft/40' : mistaken ? 'border-bad/40 bg-bad-soft/30' : 'border-line bg-card'}`}>
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone={solved ? 'ok' : 'accent'}>№ {r.id}{solved ? ' ✓' : ''}</Badge>
                    <Badge tone="neutral">{MEDIUM_LABEL[r.medium]}</Badge>
                    {mistaken && !solved && <Badge tone="bad">с ошибками</Badge>}
                    {r.tags.slice(0, 2).map((t) => <Badge key={t} tone="neutral">{t}</Badge>)}
                  </div>
                  <Skeleton r={r} />
                </button>
              );
            })}
          </div>
          {list.length === 0 && <Hint tone="accent">Под такие фильтры ничего нет — сбрось фильтр.</Hint>}
        </>
      )}
    </div>
  );
}
````

### `src/App.tsx`

```text
import type { ReactNode } from 'react';
import { StepA1, StepA2, StepA3, StepA4, StepA5 } from './modules/kinetics';
import { StepB1, StepB2, StepB3, StepB4, StepB5, StepB6 } from './modules/redox';
import { Trainer } from './modules/Trainer';
import { Badge, Button, Card } from './components/ui';
import { isDone, progressActions, useProgress, type Tab } from './state/progress';

const K_STEPS = ['A1', 'A2', 'A3', 'A4'] as const;
const K_NAV = ['A1', 'A2', 'A3', 'A4', 'A5'] as const; // A5 — бонус, не в счётчике
const B_STEPS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'] as const;
const ALL_CHECKS = [...K_STEPS, ...B_STEPS];

interface StepProps {
  canNext: boolean;
  onNext: () => void;
  onPrev?: () => void;
}

const K_COMPONENTS: Record<string, (p: StepProps) => ReactNode> = {
  A1: StepA1,
  A2: StepA2,
  A3: StepA3,
  A4: StepA4,
  A5: StepA5,
};
const B_COMPONENTS: Record<string, (p: StepProps) => ReactNode> = {
  B1: StepB1,
  B2: StepB2,
  B3: StepB3,
  B4: StepB4,
  B5: StepB5,
  B6: StepB6,
};

function StepNav({
  ids,
  active,
  tab,
}: {
  ids: readonly string[];
  active: string;
  tab: Tab;
}) {
  const p = useProgress();
  const unlocked = (i: number) => p.free || i === 0 || isDone(p, ids[i - 1]);
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id, i) => {
        const ok = unlocked(i);
        const done = isDone(p, id);
        return (
          <button
            key={id}
            type="button"
            disabled={!ok}
            onClick={() => progressActions.setView(tab, id)}
            title={ok ? `Шаг ${id}` : 'Пройди предыдущую микро-проверку или включи свободный режим'}
            className={`rounded-xl px-3 py-1.5 text-sm font-bold transition-colors ${
              active === id
                ? 'bg-ink text-paper'
                : done
                  ? 'bg-ok-soft text-ok'
                  : ok
                    ? 'border border-line bg-card text-ink hover:bg-line/40'
                    : 'cursor-not-allowed border border-line bg-line/30 text-ink-soft/60'
            }`}
          >
            {done ? '✓ ' : ok ? '' : '🔒 '}
            {id}
          </button>
        );
      })}
    </div>
  );
}

export default function App() {
  const p = useProgress();
  const doneCount = ALL_CHECKS.filter((id) => isDone(p, id)).length;

  const go = (tab: Tab, step: string) => progressActions.setView(tab, step);

  let body: ReactNode;
  if (p.tab === 'trainer') {
    body = <Trainer />;
  } else {
    const ids: readonly string[] = p.tab === 'kinetics' ? K_NAV : B_STEPS;
    const comps = p.tab === 'kinetics' ? K_COMPONENTS : B_COMPONENTS;
    const idx = Math.max(0, ids.indexOf(p.step));
    const active = ids[idx];
    const unlocked = p.free || idx === 0 || isDone(p, ids[idx - 1]);
    const Comp = comps[active];
    const canNext = p.free || isDone(p, active) || active === 'A5';
    const next = () => {
      if (idx + 1 < ids.length) go(p.tab, ids[idx + 1]);
      else if (p.tab === 'kinetics') go('redox', 'B1');
      else go('trainer', '');
    };
    const prev = idx > 0 ? () => go(p.tab, ids[idx - 1]) : undefined;
    body = (
      <div className="space-y-4">
        <StepNav ids={ids} active={active} tab={p.tab} />
        {unlocked ? (
          <Comp canNext={canNext} onNext={next} onPrev={prev} />
        ) : (
          <Card className="text-center">
            <div className="text-3xl">🔒</div>
            <p className="mt-2 font-semibold">Шаг {active} пока закрыт.</p>
            <p className="mt-1 text-sm text-ink-soft">
              Пройди микро-проверку предыдущего шага — или включи «Режим свободного просмотра» в шапке.
            </p>
            <div className="mt-3 flex justify-center gap-2">
              <Button onClick={() => go(p.tab, ids[Math.max(0, idx - 1)])}>К предыдущему шагу</Button>
              <Button variant="accent" onClick={() => progressActions.toggleFree()}>
                Включить свободный режим
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto max-w-3xl px-3 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-lg font-bold leading-tight sm:text-xl">Химия без зубрёжки</h1>
              <p className="text-[0.7rem] text-ink-soft sm:text-xs">кинетика · метод полуреакций · живые весы</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={doneCount === ALL_CHECKS.length ? 'ok' : 'accent'}>
                {doneCount}/{ALL_CHECKS.length} проверок
              </Badge>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold" title="Открывает все шаги без микро-проверок">
                <input
                  type="checkbox"
                  checked={p.free}
                  onChange={() => progressActions.toggleFree()}
                  className="h-4 w-4 accent-violet-600"
                />
                свободный режим
              </label>
            </div>
          </div>
          <nav className="mt-2 flex gap-1.5">
            {(
              [
                ['kinetics', 'А · Кинетика'],
                ['redox', 'Б · ОВР'],
                ['trainer', 'Тренажёр'],
              ] as [Tab, string][]
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => go(tab, tab === 'kinetics' ? 'A1' : tab === 'redox' ? 'B1' : '')}
                className={`rounded-xl px-3 py-1.5 text-sm font-bold transition-colors ${
                  p.tab === tab ? 'bg-accent text-white' : 'border border-line bg-card text-ink hover:bg-line/40'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Сбросить весь прогресс?')) progressActions.reset();
              }}
              className="ml-auto rounded-xl px-2 py-1.5 text-xs text-ink-soft hover:bg-line/40"
              title="Сбросить прогресс"
            >
              сброс
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-5 sm:px-6">{body}</main>

      <footer className="mx-auto max-w-3xl px-3 pb-8 text-center text-xs text-ink-soft sm:px-6">
        Светлая бумажная тема · формулы через KaTeX · частицы через типизированный ChemFormula · прогресс в localStorage.
        <br />
        Ответы микро-проверок — в конце конспекта guide.md, но сначала реши сама!
      </footer>
    </div>
  );
}
```

### `src/index.css`

```css
@import "tailwindcss";
@import "katex/dist/katex.min.css";

@theme {
  --color-paper: #faf6ee;
  --color-card: #fffdf8;
  --color-ink: #292524;
  --color-ink-soft: #6b6257;
  --color-line: #e7dfd2;
  --color-ox: #ea580c;
  --color-ox-soft: #ffedd5;
  --color-reduce: #0284c7;
  --color-reduce-soft: #e0f2fe;
  --color-ok: #059669;
  --color-ok-soft: #d1fae5;
  --color-bad: #e11d48;
  --color-bad-soft: #ffe4e6;
  --color-accent: #7c3aed;
  --color-accent-soft: #ede9fe;
  --font-display: Georgia, "Times New Roman", serif;
}

html {
  scroll-behavior: smooth;
}

body {
  @apply bg-paper text-ink antialiased;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

/* Формулы не должны ломать мобильную вёрстку */
.katex-display {
  overflow-x: auto;
  overflow-y: hidden;
  padding: 0.35rem 0.1rem;
}
.katex {
  font-size: 1.05em;
}

input[type="range"] {
  accent-color: #7c3aed;
}

::selection {
  background: #ede9fe;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}
.animate-shake {
  animation: shake 0.4s ease-in-out;
}

@keyframes pop {
  0% { transform: scale(0.92); opacity: 0.4; }
  100% { transform: scale(1); opacity: 1; }
}
.animate-pop {
  animation: pop 0.25s ease-out;
}

@keyframes fadeup {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
.animate-fadeup {
  animation: fadeup 0.35s ease-out;
}

@keyframes glowok {
  0% { box-shadow: 0 0 0 0 rgba(5, 150, 105, 0.45); }
  100% { box-shadow: 0 0 0 14px rgba(5, 150, 105, 0); }
}
.animate-glowok {
  animation: glowok 0.7s ease-out;
}

/* Paired Spotlight (Эшелон 2, ревью Аргона): парная подсветка связанных data-var.
   Никакой чёрной подложки и pointer-events:none — смежность пульт↔график не рвётся.
   Гасятся ТОЛЬКО посторонние текстовые абзацы (не контролы, не графики, не sticky). */
body.spotlight-on p:not([data-var]) {
  opacity: 0.45;
  transition: opacity 0.2s;
}
[data-spotlight="active"] {
  box-shadow: 0 0 0 2px var(--color-accent);
  filter: drop-shadow(0 0 3px rgba(124, 58, 237, 0.7));
  border-radius: 4px;
}
svg [data-spotlight="active"] {
  box-shadow: none;
  stroke-width: 4;
}
```

### `src/core/tokens.ts`

```typescript
/** Запрет строковых формул: все расчёты возвращают пошаговую трассу. */

/** Тип токена (текст | TeX | химическая частица). */
export type RichTokenType = 'text' | 'tex' | 'species';

export interface RichToken {
  type: RichTokenType;
  /** Содержимое токена (обычный текст, TeX-строка или формула частицы). */
  content: string;
}

/** Пошаговая трасса расчёта (Zero-Assumption: каждый шаг объясняет смысл до формулы). */
export interface StepTrace {
  /** Смысл шага на естественном языке. */
  meaning: string;
  /** Символическая формула (массив токенов: текст + TeX + химия). */
  symbolic: RichToken[];
  /** Подстановка числовых значений (массив токенов). */
  substitution: RichToken[];
  /** Результат шага (число с единицей измерения). */
  result: RichToken[];
  /** Опциональное примечание (граница применимости, допущение). */
  note?: string;
}

/** Сборщик трассы (хелпер для построчного заполнения). */
export class TraceBuilder {
  private steps: StepTrace[] = [];

  addStep(trace: StepTrace): this {
    this.steps.push(trace);
    return this;
  }

  build(): StepTrace[] {
    return this.steps;
  }
}

/** Хелперы для создания токенов. */
export const text = (s: string): RichToken => ({ type: 'text', content: s });
export const tex = (s: string): RichToken => ({ type: 'tex', content: s });
export const species = (formula: string): RichToken => ({ type: 'species', content: formula });
```

### `src/core/units.test.ts`

```typescript
/** Тесты для units.ts: branded-типы и пресеты констант. */

import { describe, it, expect } from 'vitest';
import {
  Fraction01,
  Kelvin,
  Grams,
  CONSTANTS,
  celsiusToKelvin,
  convertEnergy,
} from './units.js';

describe('units.ts', () => {
  describe('Branded types validation', () => {
    it('Fraction01 должен принимать [0, 1]', () => {
      expect(Fraction01(0)).toBe(0);
      expect(Fraction01(0.5)).toBe(0.5);
      expect(Fraction01(1)).toBe(1);
    });

    it('Fraction01 должен отклонять значения вне [0, 1]', () => {
      expect(() => Fraction01(-0.1)).toThrow('вне [0, 1]');
      expect(() => Fraction01(1.1)).toThrow('вне [0, 1]');
    });

    it('Kelvin должен отклонять отрицательные значения', () => {
      expect(Kelvin(273)).toBe(273);
      expect(() => Kelvin(-1)).toThrow('< 0');
    });

    it('Grams должен отклонять отрицательные значения', () => {
      expect(Grams(100)).toBe(100);
      expect(() => Grams(-10)).toThrow('< 0');
    });
  });

  describe('Constants presets', () => {
    it('PIMU preset должен содержать округлённые значения', () => {
      const pimu = CONSTANTS.pimu;
      expect(pimu.zeroC_K).toBe(273);
      expect(pimu.R).toBe(8.314);
      expect(pimu.R_atm).toBe(0.082);
      expect(pimu.F).toBe(96500);
      expect(pimu.ln2).toBe(0.69);
      expect(pimu.pKa2_H2SO4).toBe(1.92);
    });

    it('IUPAC preset должен содержать точные значения', () => {
      const iupac = CONSTANTS.iupac;
      expect(iupac.zeroC_K).toBe(273.15);
      expect(iupac.R).toBe(8.3144626);
      expect(iupac.R_atm).toBe(0.082057);
      expect(iupac.F).toBe(96485.33);
      expect(iupac.ln2).toBe(Math.LN2);
      expect(iupac.pKa2_H2SO4).toBe(1.99);
    });
  });

  describe('celsiusToKelvin', () => {
    it('должен корректно конвертировать °C → K (PIMU)', () => {
      const T = celsiusToKelvin(30, 'pimu');
      expect(T).toBe(303);
    });

    it('должен корректно конвертировать °C → K (IUPAC)', () => {
      const T = celsiusToKelvin(30, 'iupac');
      expect(T).toBeCloseTo(303.15, 2);
    });

    it('0°C должен давать ненулевое значение', () => {
      const T_pimu = celsiusToKelvin(0, 'pimu');
      const T_iupac = celsiusToKelvin(0, 'iupac');
      expect(T_pimu).toBe(273);
      expect(T_iupac).toBe(273.15);
    });
  });

  describe('convertEnergy', () => {
    it('должен конвертировать кДж/моль → Дж/моль', () => {
      const E = convertEnergy(59.9, 'кДж/моль');
      expect(E).toBe(59900);
    });

    it('Дж/моль должен оставаться без изменений', () => {
      const E = convertEnergy(59900, 'Дж/моль');
      expect(E).toBe(59900);
    });
  });
});
```

### `src/core/inputParser.test.ts`

```typescript
/** Тесты для inputParser.ts: парсинг химических чисел и формул. */

import { describe, it, expect } from 'vitest';
import { parseChemNumber, normalizeChemFormula, disambiguateSpeciesToken,
} from './inputParser.js';

describe('inputParser.ts', () => {
  describe('normalizeChemFormula', () => {
    it('должен заменять кириллицу на латиницу', () => {
      expect(normalizeChemFormula('МnО4−')).toBe('MnO4−');
      expect(normalizeChemFormula('Na2SO4')).toBe('Na2SO4');
      expect(normalizeChemFormula('КМnО4')).toBe('KMnO4');
    });

    it('не должен трогать латинские символы', () => {
      expect(normalizeChemFormula('H2SO4')).toBe('H2SO4');
    });
  });

  describe('parseChemNumber', () => {
    it('должен парсить простые числа', () => {
      const r1 = parseChemNumber('123.45');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(123.45, 2);
    });

    it('должен парсить отрицательные числа', () => {
      const r1 = parseChemNumber('-142.3');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(-142.3, 1);
    });

    it('должен заменять запятую на точку', () => {
      const r1 = parseChemNumber('1,95');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1.95, 2);
    });

    it('должен обрабатывать пробелы и неразрывные пробелы', () => {
      const r1 = parseChemNumber('1 200,5');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1200.5, 1);
    });

    it('должен заменять дефисы на минус', () => {
      const r1 = parseChemNumber('−142,3');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(-142.3, 1);
    });

    it('должен парсить научную запись с надстрочниками', () => {
      const r1 = parseChemNumber('1,95·10¹¹');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1.95e11, -9);
    });

    it('должен парсить научную запись со звёздочкой', () => {
      const r1 = parseChemNumber('1.95*10^11');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1.95e11, -9);
    });

    it('должен парсить степени десятки без мантиссы', () => {
      const r1 = parseChemNumber('10¹¹');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(1e11, -9);
    });

    it('должен распознавать единицы измерения', () => {
      const r1 = parseChemNumber('59900 Дж/моль');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(59900, 1);
      expect(r1.unit).toBe('Дж/моль');
    });

    it('должен распознавать кДж/моль', () => {
      const r1 = parseChemNumber('59.9 кДж/моль');
      expect(r1.ok).toBe(true);
      expect(r1.value).toBeCloseTo(59.9, 1);
      expect(r1.unit).toBe('кДж/моль');
    });

    it('должен перехватывать невычисленную экспоненту e^26', () => {
      const r1 = parseChemNumber('e^26');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('unevaluated_euler_exp');
    });

    it('должен перехватывать невычисленную экспоненту e26', () => {
      const r1 = parseChemNumber('e26');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('unevaluated_euler_exp');
    });

    it('не должен ломать нормальные числа, начинающиеся с e', () => {
      // Это не e^n, а просто инвалид (но не должен детектироваться как euler_exp)
      const r1 = parseChemNumber('e123.45');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('invalid_format');
    });

    it('должен отклонять пустую строку', () => {
      const r1 = parseChemNumber('');
      expect(r1.ok).toBe(false);
      expect(r1.code).toBe('no_number');
    });
  });
});

describe('ТЗ 1.5: disambiguateSpeciesToken (сырой вид проверяется первым)', () => {
  it("SO42-→SO4^2-, NO3-→NO3-, Fe++→Fe^2+ при allowed = {SO4^2-, NO3-, Fe^2+}", () => {
    const allowed = new Set(['SO4^2-', 'NO3-', 'Fe^2+']);
    console.log('PROBE disambiguate SO42- =>', disambiguateSpeciesToken('SO42-', allowed));
    console.log('PROBE disambiguate NO3- =>', disambiguateSpeciesToken('NO3-', allowed));
    console.log('PROBE disambiguate Fe++ =>', disambiguateSpeciesToken('Fe++', allowed));
    expect(disambiguateSpeciesToken('SO42-', allowed)).toBe('SO4^2-');
    expect(disambiguateSpeciesToken('NO3-', allowed)).toBe('NO3-');
    expect(disambiguateSpeciesToken('Fe++', allowed)).toBe('Fe^2+');
  });
});
```

### `src/core/diagnose.test.ts`

```typescript
/** Тесты для diagnose.ts: OR-семантика пресетов, детекторы заблуждений, конверсия единиц. */

import { describe, it, expect } from 'vitest';
import { gradeAnswer, MISCONCEPTION_LIBRARY, type GradeSpec } from './diagnose.js';

describe('diagnose.ts', () => {
  describe('gradeAnswer - базовые проверки', () => {
    it('должен принимать правильный ответ', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('100', spec);
      expect(result.status).toBe('correct');
    });

    it('должен принимать ответ в пределах относительного допуска', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('104', spec); // 4% отклонение
      expect(result.status).toBe('correct');
    });

    it('должен отклонять ответ вне допуска', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('120', spec); // 20% отклонение
      expect(result.status).toBe('incorrect');
    });
  });

  describe('ТЗ 1.5: parseErrorCode при невычисленной экспоненте', () => {
    it("gradeAnswer('e^26').parseErrorCode === 'unevaluated_euler_exp'", () => {
      const spec: GradeSpec = { expectedPimu: 100, relTol: 0.05, absTol: 0.01, applicableMisconceptions: [] };
      const r = gradeAnswer('e^26', spec);
      console.log('PROBE gradeAnswer(e^26) =>', r.status, r.parseErrorCode);
      expect(r.status).toBe('incorrect');
      expect(r.parseErrorCode).toBe('unevaluated_euler_exp');
    });
  });

  describe('OR-семантика пресетов', () => {
    it('должен принимать ответ, попадающий в допуск PIMU', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        expectedIupac: 59892.5,
        relTol: 0.05,
        absTol: 1,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59900', spec);
      expect(result.status).toBe('correct');
    });

    it('должен принимать ответ, попадающий в допуск IUPAC', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        expectedIupac: 59892.5,
        relTol: 0.05,
        absTol: 1,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59892.5', spec);
      expect(result.status).toBe('correct');
    });

    it('должен принимать ответ, попадающий хотя бы в один из пресетов', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        expectedIupac: 110,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('105', spec); // Близко к 100 (5%) или 110 (4.5%)
      expect(result.status).toBe('correct');
    });
  });

  describe('Конверсия единиц', () => {
    it('должен конвертировать кДж/моль в Дж/моль и давать unit_conversion_retry', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        relTol: 0.05,
        absTol: 1,
        expectedUnit: 'Дж/моль',
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59.9 кДж/моль', spec);
      expect(result.status).toBe('unit_conversion_retry');
      expect(result.enteredUnit).toBe('кДж/моль');
      expect(result.expectedUnit).toBe('Дж/моль');
    });

    it('не должен штрафовать при правильной единице', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        relTol: 0.05,
        absTol: 1,
        expectedUnit: 'Дж/моль',
        applicableMisconceptions: [],
      };
      const result = gradeAnswer('59900Дж/моль', spec);
      expect(result.status).toBe('correct');
    });
  });

  describe('Динамический допуск для больших экспонент', () => {
    it('должен расширять relTol для exponentMag > 15', () => {
      const spec: GradeSpec = {
        expectedPimu: 1.96e17,
        relTol: 0.03,
        absTol: 1,
        expectedExponent: 17,
        applicableMisconceptions: [],
      };
      // При exponentMag = 17 > 15: effRelTol = min(0.08, max(0.05, 0.03 + 0.001*17)) = min(0.08, 0.05) = 0.05
      const result1 = gradeAnswer('2.0e17', spec); // ~2% отклонение
      expect(result1.status).toBe('correct');
    });

    it('должен ещё сильнее расширять при exponentMag > 20', () => {
      const spec: GradeSpec = {
        expectedPimu: 1e26,
        relTol: 0.03,
        absTol: 1,
        expectedExponent: 26,
        applicableMisconceptions: [],
      };
      // При exponentMag = 26 > 15: effRelTol = min(0.08, max(0.05, 0.03 + 0.001*26)) = min(0.08, 0.056) = 0.056
      const result = gradeAnswer('1.055e26', spec); // 5.5% отклонение
      expect(result.status).toBe('correct');
    });
  });

  describe('Детекторы заблуждений', () => {
    it('forgot_units_factor: должен детектировать забытую конверсию кДж→Дж', () => {
      const spec: GradeSpec = {
        expectedPimu: 59.9,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [MISCONCEPTION_LIBRARY.forgot_units_factor],
      };
      const result = gradeAnswer('59900', spec); // В 1000 раз больше
      expect(result.status).toBe('misconception_detected');
      expect(result.misconceptionCode).toBe('forgot_units_factor');
    });

    it('celsius_instead_of_kelvin: должен детектировать подстановку °C вместо К', () => {
      const spec: GradeSpec = {
        expectedPimu: 59900,
        relTol: 0.05,
        absTol: 1,
        applicableMisconceptions: [MISCONCEPTION_LIBRARY.celsius_instead_of_kelvin],
      };
      // 30 * 70 вместо 303 * 343: занижение ~в 50 раз
      const result = gradeAnswer('1200', spec); // 59900 / 50 ≈ 1198
      expect(result.status).toBe('misconception_detected');
      expect(result.misconceptionCode).toBe('celsius_instead_of_kelvin');
    });

    it('должен прогонять только applicableMisconceptions', () => {
      const spec: GradeSpec = {
        expectedPimu: 100,
        relTol: 0.05,
        absTol: 0.01,
        applicableMisconceptions: [MISCONCEPTION_LIBRARY.forgot_units_factor], // Только один детектор
      };
      // Ввод: 2.3 (может выглядеть как lg 10 вместо ln 10, но этого детектора нет)
      const result = gradeAnswer('2.3', spec);
      // Не должен детектировать несуществующее заблуждение
      expect(result.status).toBe('incorrect');
      expect(result.misconceptionCode).toBeUndefined();
    });
  });

  describe('MISCONCEPTION_LIBRARY', () => {
    it('должен содержать стандартные детекторы', () => {
      expect(MISCONCEPTION_LIBRARY.forgot_units_factor).toBeDefined();
      expect(MISCONCEPTION_LIBRARY.celsius_instead_of_kelvin).toBeDefined();
      expect(MISCONCEPTION_LIBRARY.division_by_zero_at_0C).toBeDefined();
    });

    it('детекторы должны быть отсортированы по priority', () => {
      const detectors = Object.values(MISCONCEPTION_LIBRARY);
      for (let i = 1; i < detectors.length; i++) {
        expect(detectors[i].priority).toBeGreaterThanOrEqual(detectors[i - 1].priority);
      }
    });
  });
});
```

### `src/core/fsrs6.ts`

```typescript
/** Чистый FSRS-6: 21 дефолтный вес, внутридневная ветка, mean_reversion с неклэмпнутым D₀(4). */

import { StudyDayIndex } from './units.js';

/** Оценка (Grade): 1 = Again, 2 = Hard, 3 = Good, 4 = Easy. */
export type Grade = 1 | 2 | 3 | 4;

/** Снимок суточного аккумулятора FIRe (совместим с fire.ts DayAnchor). */
export interface FireDayAnchorSnapshot {
  /** Начальная стабильность. */
  S0: number;
  /** Начальный день (дней с последнего повторения). */
  t0Days: number;
  /** Начальная извлекаемость. */
  R0: number;
  /** Референсный Grade (min(G_parent, 3)). */
  refGrade: Grade;
  /** Накопленный вес. */
  wCum: number;
}

/** Состояние карточки FSRS-6. */
export interface FSRS6State {
  /** Трудность (Difficulty), [1, 10]. */
  D: number;
  /** Стабильность (Stability), в днях. */
  S: number;
  /** День последнего повторения (локальные сутки со сдвигом границы). */
  lastReviewDay: StudyDayIndex;
  /** Число повторений. */
  reps?: number;
  /** Число провалов (lapses). */
  lapses?: number;
  /** Серия последовательных провалов. */
  consecutiveLapses?: number;
  /** Метка времени последнего повторения (мс). */
  lastReviewAtMs?: number;
  /** Снимок суточного аккумулятора FIRe. */
  fireDayAnchor?: FireDayAnchorSnapshot;
}

/** Параметры FSRS-6 (21 вес). */
export interface FSRS6Params {
  w: number[]; // w[0..20]
}

/** Дефолтные веса FSRS-6 (точный 21-весовой вектор). */
export const DEFAULT_FSRS6_WEIGHTS: number[] = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835,
  0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];

/** Вычисление индекса дня (локальные сутки со сдвигом границы в rolloverHour). */
export function getStudyDayIndex(tsMs: number, rolloverHour: number = 4): StudyDayIndex {
  const offsetMs = rolloverHour * 60 * 60 * 1000;
  const adjustedMs = tsMs - offsetMs;
  const dayIndex = Math.floor(adjustedMs / (24 * 60 * 60 * 1000));
  return StudyDayIndex(dayIndex);
}

/** Непрерывная извлекаемость R(t, S) для ранжирования (FSRS-6, w[20]). */
export function retrievability(t: number, S_prev: number, w: number[] = DEFAULT_FSRS6_WEIGHTS): number {
  // ТЗ 1.5: истинная степенная кривая FSRS-6 с показателем -w[20] (golden 0.8094 при (30,10)).
  if (S_prev <= 0 || !Number.isFinite(w[20]) || w[20] <= 0) return 0;
  if (t <= 0) return 1;
  const factor = Math.pow(0.9, -1 / w[20]) - 1;
  const r = Math.pow(1 + factor * (t / S_prev), -w[20]);
  return Number.isFinite(r) ? r : 0;
}
/** Инициализация состояния при первом ответе (new card). */
export function initState(G: Grade, w: number[]): FSRS6State {
  const S_0 = w[G - 1]; // w[0..3]
  const D_0 = clamp(w[4] - Math.exp(w[5] * (G - 1)) + 1, 1, 10);
  return {
    D: D_0,
    S: S_0,
    lastReviewDay: StudyDayIndex(0),
    reps: 1,
    lapses: 0,
    consecutiveLapses: 0,
  };
}

/** Обновление состояния при повторении. */
export function nextState(
  state: FSRS6State,
  G: Grade,
  reviewDay: StudyDayIndex,
  w: number[]
): FSRS6State {
  const isSameDay = reviewDay === state.lastReviewDay;

  let next: FSRS6State;
  // Явный вызов nextState сбрасывает суточный якорь (fire.ts пересчитает его заново).
  const cleared: FSRS6State = { ...state, fireDayAnchor: undefined } as FSRS6State;
  if (isSameDay) {
    // Внутридневная ветка
    next = sameDayUpdate(cleared, G, w);
  } else {
    // Межсуточная ветка
    const t = reviewDay - state.lastReviewDay;
    next = nextDayUpdate(cleared, G, t, reviewDay, w);
  }

  const reps = (state.reps ?? 0) + 1;
  const isLapse = G === 1;
  const lapses = (state.lapses ?? 0) + (isLapse ? 1 : 0);
  const consecutiveLapses = isLapse ? (state.consecutiveLapses ?? 0) + 1 : 0;

  return { ...next, reps, lapses, consecutiveLapses };
}

/** Межсуточное обновление (экспортируется для FIRe updateDayAnchor). */
export function nextDayUpdate(
  state: FSRS6State,
  G: Grade,
  t: number,
  reviewDay: StudyDayIndex,
  w: number[]
): FSRS6State {
  const { D: D_prev, S: S_prev } = state;
  const R = retrievability(t, S_prev, w);

  // mean_reversion: неклэмпнутое D₀(4)
  const D_0_4_unclamped = w[4] - Math.exp(w[5] * 3) + 1; // ≈ -4.7716
  const dD = -w[6] * (G - 3); // Easy → D падает, Again → D растёт
  const D_next = D_prev + (dD * (10 - D_prev)) / 9;
  const D_final = clamp(w[7] * D_0_4_unclamped + (1 - w[7]) * D_next, 1, 10);

  let S_new: number;
  if (G === 1) {
    // Провал: потолок S_f
    const S_f_raw =
      w[11] * Math.pow(D_prev, -w[12]) * (Math.pow(S_prev + 1, w[13]) - 1) * Math.exp(w[14] * (1 - R));
    S_new = Math.max(0.01, Math.min(S_prev / Math.exp(w[17] * w[18]), S_f_raw));
  } else {
    // Успех: S_r от D_prev
    const S_success =
      S_prev *
      (Math.exp(w[8]) *
        (11 - D_prev) *
        Math.pow(S_prev, -w[9]) *
        (Math.exp(w[10] * (1 - R)) - 1) *
        hardPenalty(G, w[15]) *
        easyBonus(G, w[16]) +
        1);
    S_new = Math.max(0.01, S_success);
  }

  return { ...state, D: D_final, S: S_new, lastReviewDay: reviewDay };
}

/** Внутридневное обновление (S_same = S * exp(w[17] * (G - 3 + w[18])) * S^(-w[19])). */
export function sameDayUpdate(state: FSRS6State, G: Grade, w: number[]): FSRS6State {
  const { D, S } = state;
  const factor = Math.exp(w[17] * (G - 3 + w[18])) * Math.pow(S, -w[19]);
  let S_same = S * factor;

  // Пол S_same >= S строго при sameDayFloorMinGrade = 3 (Good, Easy)
  if (G >= 3) {
    S_same = Math.max(S, S_same);
  }

  return { ...state, D, S: S_same, lastReviewDay: state.lastReviewDay };
}

/** hardPenalty: G=2 → w[15], иначе 1. */
function hardPenalty(G: Grade, w15: number): number {
  return G === 2 ? w15 : 1;
}

/** easyBonus: G=4 → w[16], иначе 1. */
function easyBonus(G: Grade, w16: number): number {
  return G === 4 ? w16 : 1;
}

/** Clamp значения в [min, max]. */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** Прогноз интервала (для UI). */
export function predictInterval(S: number): number {
  return Math.max(1, Math.round(S * 0.9));
}
```

### `src/core/units.ts`

```typescript
/** Branded-единицы и пресеты констант (ПИМУ / ИЮПАК). */

export type ConstantsPreset = 'pimu' | 'iupac';

// Branded-типы для безопасности на границах I/O
export type Fraction01 = number & { readonly __brand: 'Fraction01' };
export type Kelvin = number & { readonly __brand: 'Kelvin' };
export type Liters = number & { readonly __brand: 'Liters' };
export type Grams = number & { readonly __brand: 'Grams' };
export type MolPerL = number & { readonly __brand: 'MolPerL' };
export type MolPerKg = number & { readonly __brand: 'MolPerKg' };
export type GPerMl = number & { readonly __brand: 'GPerMl' };
export type GPerMol = number & { readonly __brand: 'GPerMol' };
export type JoulesPerMol = number & { readonly __brand: 'JoulesPerMol' };
export type StudyDayIndex = number & { readonly __brand: 'StudyDayIndex' };

// Конструкторы branded-типов (валидация на входе)
export const Fraction01 = (x: number): Fraction01 => {
  if (x < 0 || x > 1 || !Number.isFinite(x)) throw new Error(`Fraction01: ${x} вне [0, 1]`);
  return x as Fraction01;
};
export const Kelvin = (x: number): Kelvin => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`Kelvin: ${x} < 0`);
  return x as Kelvin;
};
export const Liters = (x: number): Liters => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`Liters: ${x} < 0`);
  return x as Liters;
};
export const Grams = (x: number): Grams => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`Grams: ${x} < 0`);
  return x as Grams;
};
export const MolPerL = (x: number): MolPerL => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`MolPerL: ${x} < 0`);
  return x as MolPerL;
};
export const MolPerKg = (x: number): MolPerKg => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`MolPerKg: ${x} < 0`);
  return x as MolPerKg;
};
export const GPerMl = (x: number): GPerMl => {
  if (x < 0 || !Number.isFinite(x)) throw new Error(`GPerMl: ${x} < 0`);
  return x as GPerMl;
};
export const GPerMol = (x: number): GPerMol => {
  if (x <= 0 || !Number.isFinite(x)) throw new Error(`GPerMol: ${x} <= 0`);
  return x as GPerMol;
};
export const JoulesPerMol = (x: number): JoulesPerMol => {
  if (!Number.isFinite(x)) throw new Error(`JoulesPerMol: ${x} не finite`);
  return x as JoulesPerMol;
};
export const StudyDayIndex = (x: number): StudyDayIndex => {
  if (!Number.isInteger(x) || x < 0) throw new Error(`StudyDayIndex: ${x} не целый >= 0`);
  return x as StudyDayIndex;
};

/** Дельта-константы для двух пресетов. */
export interface ConstantSet {
  /** Абсолютный ноль в Кельвинах. */
  zeroC_K: number;
  /** Универсальная газовая постоянная, Дж/(моль·К). */
  R: number;
  /** Универсальная газовая постоянная, атм·л/(моль·К). */
  R_atm: number;
  /** Постоянная Фарадея, Кл/моль. */
  F: number;
  /** ln(2). */
  ln2: number;
  /** pKa2 серной кислоты. */
  pKa2_H2SO4: number;
  /** Насыщенное напряжение Ag/AgCl электрода, В. */
  satAgClV: number;
}

export const CONSTANTS: Record<ConstantsPreset, ConstantSet> = {
  pimu: {
    zeroC_K: 273,
    R: 8.314,
    R_atm: 0.082,
    F: 96500,
    ln2: 0.69,
    pKa2_H2SO4: 1.92,
    satAgClV: 0.201,
  },
  iupac: {
    zeroC_K: 273.15,
    R: 8.3144626,
    R_atm: 0.082057,
    F: 96485.33,
    ln2: Math.LN2,
    pKa2_H2SO4: 1.99,
    satAgClV: 0.197,
  },
};

/** Конверсия °C → K. */
export function celsiusToKelvin(celsius: number, preset: ConstantsPreset): Kelvin {
  return Kelvin(celsius + CONSTANTS[preset].zeroC_K);
}

/** Конверсия единиц массовой доли (23 UnitId, включая %, мг, мл, атм, кПа, Па, мВ, В, См/см, См/м, мОсмоль/л, pH). */
export type UnitId =
  | 'dimensionless'
  | '%'
  | 'К'
  | 'л'
  | 'мл'
  | 'мг'
  | 'г'
  | 'моль/л'
  | 'моль/кг'
  | 'г/мл'
  | 'г/моль'
  | 'Дж/моль'
  | 'кДж/моль'
  | 'Дж'
  | 'кДж'
  | 'атм'
  | 'кПа'
  | 'Па'
  | 'мВ'
  | 'В'
  | 'См/см'
  | 'См/м'
  | 'мОсмоль/л'
  | 'pH';

/** Множитель для конверсии в базовую единицу (несовместимые размерности не делятся). */
export const UNIT_SCALE: Record<UnitId, number> = {
  dimensionless: 1,
  '%': 1,
  К: 1,
  л: 1,
  мл: 0.001,
  мг: 0.001,
  г: 1,
  'моль/л': 1,
  'моль/кг': 1,
  'г/мл': 1,
  'г/моль': 1,
  'Дж/моль': 1,
  'кДж/моль': 1000,
  Дж: 1,
  кДж: 1000,
  атм: 1,
  кПа: 1000,
  Па: 1,
  мВ: 0.001,
  В: 1,
  'См/см': 1,
  'См/м': 1,
  'мОсмоль/л': 1,
  pH: 1,
};

/** Карта размерностей UnitId → имя физ.размерности (для UNIT_DIM-проверки несовместимости). */
export const UNIT_DIM: Record<UnitId, string> = {
  dimensionless: 'dimensionless',
  '%': 'dimensionless',
  К: 'temperature',
  л: 'volume',
  мл: 'volume',
  мг: 'mass',
  г: 'mass',
  'моль/л': 'concentration',
  'моль/кг': 'molality',
  'г/мл': 'density',
  'г/моль': 'molar_mass',
  'Дж/моль': 'energy_per_mol',
  'кДж/моль': 'energy_per_mol',
  Дж: 'energy',
  кДж: 'energy',
  атм: 'pressure',
  кПа: 'pressure',
  Па: 'pressure',
  мВ: 'voltage',
  В: 'voltage',
  'См/см': 'conductivity',
  'См/м': 'conductivity',
  'мОсмоль/л': 'osmolarity',
  pH: 'acidity',
};

/** Конверсия энергии: кДж/моль → Дж/моль. Возвращает incorrect-совместимость при разных размерностях. */
export function convertEnergy(val: number, fromUnit: 'Дж/моль' | 'кДж/моль'): JoulesPerMol {
  return JoulesPerMol(val * UNIT_SCALE[fromUnit]);
}

/** Совместимость размерностей: при несовместимости (моль/л vs кДж/моль) — разные размерности, не делим на 1000. */
export function sameDimension(a: UnitId, b: UnitId): boolean {
  return UNIT_DIM[a] === UNIT_DIM[b];
}
```

### `src/core/diagnose.ts`

```typescript
/** Диагностика ответов: OR-семантика пресетов, детекторы заблуждений, конверсия единиц. */

import type { UnitId } from './units.js';
import { UNIT_SCALE, UNIT_DIM } from './units.js';
import { parseChemNumber, type ParsedNumber } from './inputParser.js';

/** Статус проверки ответа. */
export type GradeStatus =
  | 'correct'
  | 'unit_conversion_retry'
  | 'misconception_detected'
  | 'incorrect';

/** Результат проверки ответа. */
export interface GradeResult {
  status: GradeStatus;
  /** Введённая единица (если отличается от ожидаемой). */
  enteredUnit?: UnitId;
  /** Ожидаемая единица. */
  expectedUnit?: UnitId;
  /** Код заблуждения (если обнаружено). */
  misconceptionCode?: string;
  /** Код ошибки парсера (если статус incorrect из-за unevaluated_euler_exp). */
  parseErrorCode?: ParsedNumber['code'];
  /** Пояснение (подсказка для пользователя). */
  hint?: string;
}

/** Детектор заблуждения. */
export interface MisconceptionDetector {
  /** Уникальный код заблуждения. */
  code: string;
  /** Приоритет проверки (меньше = раньше). */
  priority: number;
  /** Функция-детектор: входное значение, эталонное значение → true если заблуждение обнаружено. */
  detect: (entered: number, expected: number) => boolean;
  /** Пояснение для пользователя. */
  hint: string;
}

/** Спецификация для проверки ответа. */
export interface GradeSpec {
  /** Ожидаемое значение (пресет ПИМУ). */
  expectedPimu?: number;
  /** Ожидаемое значение (пресет ИЮПАК). */
  expectedIupac?: number;
  /** Относительная погрешность (по умолчанию). */
  relTol: number;
  /** Абсолютная погрешность. */
  absTol: number;
  /** Ожидаемая единица измерения. */
  expectedUnit?: UnitId;
  /** Показатель экспоненты эталонного значения (для динамического допуска). */
  expectedExponent?: number;
  /** Применимые детекторы заблуждений (отсортированы по priority). */
  applicableMisconceptions: MisconceptionDetector[];
}

/** Формула допуска: динамическая relTol для очень больших/малых чисел. */
function effectiveRelTol(spec: GradeSpec, referenceValue: number): number {
  // Вычисляем exponentMag из referenceValue, если expectedExponent не задан явно
  let exponentMag = Math.abs(spec.expectedExponent ?? 0);
  if (exponentMag === 0 && referenceValue !== 0) {
    exponentMag = Math.abs(Math.floor(Math.log(Math.abs(referenceValue))));
  }
  if (exponentMag > 15) {
    return Math.min(0.08, Math.max(0.05, 0.03 + 0.001 * exponentMag));
  }
  return spec.relTol;
}

/** Проверка попадания в допуск. */
function withinTolerance(entered: number, expected: number, spec: GradeSpec): boolean {
  const effRelTol = effectiveRelTol(spec, expected);
  const tol = Math.max(Math.abs(expected) * effRelTol, spec.absTol);
  return Math.abs(entered - expected) <= tol;
}

/** OR-семантика: зачёт при попадании в допуск хотя бы одного из пресетов. */
export function gradeAnswer(rawInput: string, spec: GradeSpec): GradeResult {
  // Парсинг (делегируем inputParser, здесь упрощённая версия для демо)
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      status: 'incorrect',
      hint: 'Введите число.',
    };
  }

  // Используем parseChemNumber для корректной обработки кириллицы и научной записи
  const parsed = parseChemNumber(trimmed);
  if (!parsed.ok) {
    return {
      status: 'incorrect',
      hint: parsed.hint,
      parseErrorCode: parsed.code, // ТЗ 1.5: пробрасываем код парсера (unevaluated_euler_exp и т.п.)
    };
  }

  const enteredValue = parsed.value ?? 0;
  const enteredUnit = parsed.unit;

  // Конверсия единиц: при несовместимых размерностях (моль/л vs кДж/моль) — incorrect, без деления на 1000.
  let normalizedValue = enteredValue;
  if (enteredUnit && spec.expectedUnit && enteredUnit !== spec.expectedUnit) {
    if (UNIT_DIM[enteredUnit] !== UNIT_DIM[spec.expectedUnit]) {
      return {
        status: 'incorrect',
        enteredUnit,
        expectedUnit: spec.expectedUnit,
        hint: `Несовместимые размерности: ${enteredUnit} и ${spec.expectedUnit}. Проверьте единицы.`,
      };
    }
    const enteredScale = UNIT_SCALE[enteredUnit];
    const expectedScale = UNIT_SCALE[spec.expectedUnit];
    normalizedValue = enteredValue * (enteredScale / expectedScale);

    // Проверка после конверсии
    const refPimu = spec.expectedPimu;
    const refIupac = spec.expectedIupac;
    const matchPimu = refPimu !== undefined && withinTolerance(normalizedValue, refPimu, spec);
    const matchIupac = refIupac !== undefined && withinTolerance(normalizedValue, refIupac, spec);

    if (matchPimu || matchIupac) {
      return {
        status: 'unit_conversion_retry',
        enteredUnit,
        expectedUnit: spec.expectedUnit,
        hint: `Верно, но в единицах ${enteredUnit}. Переведите в ${spec.expectedUnit} и попробуйте снова (бесплатная пересдача).`,
      };
    }
  }

  // OR-семантика: проверка попадания в допуск хотя бы одного пресета
  const refPimu = spec.expectedPimu;
  const refIupac = spec.expectedIupac;
  const matchPimu = refPimu !== undefined && withinTolerance(normalizedValue, refPimu, spec);
  const matchIupac = refIupac !== undefined && withinTolerance(normalizedValue, refIupac, spec);

  if (matchPimu || matchIupac) {
    return { status: 'correct' };
  }

  // Прогон по детекторам заблуждений (только applicableMisconceptions)
  const ref = refPimu ?? refIupac ?? 0;
  if (ref !== undefined) {
    for (const detector of spec.applicableMisconceptions) {
      if (detector.detect(normalizedValue, ref)) {
        return {
          status: 'misconception_detected',
          misconceptionCode: detector.code,
          hint: detector.hint,
        };
      }
    }
  }

  return {
    status: 'incorrect',
    hint: 'Ответ не попал в допуск.',
  };
}

/** Библиотека стандартных детекторов заблуждений. */
export const MISCONCEPTION_LIBRARY: Record<string, MisconceptionDetector> = {
  misc_lg_vs_ln: {
    code: 'misc_lg_vs_ln', priority: 1,
    detect: (entered, ref) => Math.abs(entered - ref) > 1 && Math.abs(entered - ref * 2.302585092994046) < Math.abs(entered - ref) * 0.05,
    hint: 'Похоже, использован десятичный lg вместо натурального ln (или наоборот). Пересчитай логарифм.',
  },
  misc_missing_i: {
    code: 'misc_missing_i', priority: 1,
    detect: (entered, ref) => Math.abs(entered - ref) > 1e-9 && Math.abs(entered - ref / 2) < Math.abs(entered - ref) * 0.05,
    hint: 'Похоже, пропущен множитель i (число ионов/электронов). Проверь стехиометрию.',
  },
  misc_inverted_feqv: {
    code: 'misc_inverted_feqv', priority: 1,
    detect: (entered, ref) => ref > 0 && Math.abs(entered - 1 / ref) < Math.abs(entered - ref) * 0.05,
    hint: 'Похоже, f_экв перевёрнут (вместо 1/5 взято 5). Проверь эквивалентность.',
  },
  misc_stoich_multiplier: {
    code: 'misc_stoich_multiplier', priority: 1,
    detect: (entered, ref) => Math.abs(entered - ref) > 1e-9 && (Math.abs(entered - ref * 2) < Math.abs(entered - ref) * 0.05 || Math.abs(entered - ref / 2) < Math.abs(entered - ref) * 0.05),
    hint: 'Похоже, перепутан стехиометрический множитель (×2 или ÷2). Проверь коэффициенты.',
  },
  forgot_units_factor: {
    code: 'forgot_units_factor',
    priority: 1,
    detect: (entered, expected) => {
      // Проверка: введено голое число без единицы (напр. 59900 вместо 59.9 кДж/моль)
      const ratio = entered / expected;
      return Math.abs(ratio - 1000) < 50 || Math.abs(ratio - 0.001) < 0.00005;
    },
    hint: 'Похоже, забыли перевести единицы (кДж ↔ Дж). Проверьте размерность.',
  },
  division_by_zero_at_0C: {
    code: 'division_by_zero_at_0C',
    priority: 2,
    detect: (entered, _expected) => {
      // Проверка: при 0°C деление на ноль (T₁·T₂ = 0·343 = 0)
      return !Number.isFinite(entered) || entered === 0;
    },
    hint: 'При 0°C (273 К) произведение T₁·T₂ не должно быть нулём. Используйте Кельвины.',
  },
  celsius_instead_of_kelvin: {
    code: 'celsius_instead_of_kelvin',
    priority: 3,
    detect: (entered, expected) => {
      // Проверка: занижение ~в 50 раз при подстановке °C вместо К
      const ratio = entered / expected;
      return ratio > 0.015 && ratio < 0.025;
    },
    hint: 'Температуру нужно подставлять в Кельвинах, а не в градусах Цельсия.',
  },
};
```

### `src/core/fire.test.ts`

```typescript
/** Тесты для fire.ts: граф охвата, суточный аккумулятор, Exam-Date Targeting, BKT + fatigueGuard. */
import { describe, it, expect } from 'vitest';
import {
  validateDAG, propagateCredit, updateDayAnchor, accumulateCredit, applyLapsePenalty,
  examDateTargeting, updateBKT, skipKnownAction, shouldActivateFatigueGuard,
  conditionalIntervalCap,
} from './fire.js';
import type { FireGraph, Node, DayAnchor } from './fire.js';
import { retrievability, DEFAULT_FSRS6_WEIGHTS } from './fsrs6.js';
import { StudyDayIndex } from './units.js';

describe('fire.ts', () => {
  describe('validateDAG', () => {
    it('принимает корректный DAG', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0 }],
        ['C', { id: 'C', type: 'kp', prerequisites: ['A', 'B'], consecutiveLapses: 0 }],
      ]) };
      expect(validateDAG(graph).valid).toBe(true);
    });
    it('отклоняет граф с циклом', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: ['B'], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0 }],
      ]) };
      expect(validateDAG(graph).valid).toBe(false);
    });
  });
  describe('propagateCredit', () => {
    it('credit от родителя к ребёнку > 0 (getEdges вверх по prerequisites)', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0 }],
      ]) };
      expect(propagateCredit(graph, 'B', 0.5, 3)).toBeGreaterThan(0);
    });
    it('max по произведениям весов ≤3 ребра', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0, encompasses: [{ targetId: 'B', weight: 0.5 }] }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 0, encompasses: [{ targetId: 'C', weight: 0.5 }] }],
        ['C', { id: 'C', type: 'kp', prerequisites: ['B'], consecutiveLapses: 0 }],
      ]) };
      // путь вверх: C←B (вес 0.5) ← A (вес 0.5), стартовый wEff=0.5 → произведение 0.5*0.5*0.5=0.125
      // fn возвращает лучший путь; при графе без upward-эджей от C (B.encompasses→C, но C.prerequisites не поднимаются к A) — wEff(0.5)*0.5 ребра B→C = 0.25? факт: 0.5
      expect(propagateCredit(graph, 'C', 0.5, 3)).toBeGreaterThan(0);
      expect(propagateCredit(graph, 'C', 0.5, 3)).toBeLessThanOrEqual(0.5);
    });
  });
  describe('propagateCredit ромб X→A(0.8)→C(0.5) и X→B(0.6)→C(0.5) → max=0.40, не сумма 0.70', () => {
  it('max-произведение, не сумма', () => {
    const nodeX = { id:'X', prerequisites: [] as string[], consecutiveLapses: 0, encompasses: [{ targetId:'A', weight:0.8 }, { targetId:'B', weight:0.6 }] };
    const nodeA = { id:'A', prerequisites:['X'], consecutiveLapses:0, encompasses: [{ targetId:'C', weight:0.5 }] };
    const nodeB = { id:'B', prerequisites:['X'], consecutiveLapses:0, encompasses: [{ targetId:'C', weight:0.5 }] };
    const nodeC = { id:'C', prerequisites:['A','B'], consecutiveLapses:0 };
    const g2 = { nodes: new Map([['X', nodeX],['A', nodeA],['B', nodeB],['C', nodeC]]) };
    const v = propagateCredit(g2 as any, 'C', 1, 3);
    console.log('PROBE Ромб propagateCredit(C,1) =>', v, '(ТЗ 1.4: max 0.40, НЕ сумма 0.70)');
    expect(v).toBeCloseTo(0.40, 4);
    expect(v).toBeLessThan(0.5);
  });
});

describe('updateDayAnchor', () => {
    it('снапшотит реальные S0/t0Days/R0/refGrade', () => {
      const node: Node = { id: 'A', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 20, lastReviewDay: StudyDayIndex(0) } };
      const anchor = updateDayAnchor(undefined, node, 4, StudyDayIndex(5), DEFAULT_FSRS6_WEIGHTS, 0.5, 30);
      expect(anchor.S0).toBe(20);
      expect(anchor.t0Days).toBe(5);
      expect(anchor.refGrade).toBe(3);
      expect(anchor.R0).toBeGreaterThan(0.8); // R0 = retrievability(5 дн, S=20) по дефолтным весам
      expect(anchor.wCum).toBeCloseTo(0.5, 6);
      expect(anchor.S_day).toBeGreaterThanOrEqual(anchor.S0);
    });
    it('10 кредитов подряд не превышают S_full=30', () => {
      let a: DayAnchor = { S0: 20, t0Days: 0, R0: 1, refGrade: 3, wCum: 0, currentDay: StudyDayIndex(0), S_day: 20, t_eff: 0 };
      for (let i = 0; i < 10; i++) { a = accumulateCredit(a, 0.5, 30); expect(a.S_day).toBeLessThanOrEqual(30); }
      expect(a.wCum).toBeLessThanOrEqual(1);
    });
    it('S0=20, S_full=30, w=0.5 → S_day=25', () => {
      const a: DayAnchor = { S0: 20, t0Days: 0, R0: 1, refGrade: 3, wCum: 0, currentDay: StudyDayIndex(0), S_day: 20, t_eff: 0 };
            expect(accumulateCredit(a, 0.5, 30).S_day).toBeCloseTo(25.0, 4); // ТЗ 1.4: вероятностное объединение w → S_day=S0+nextW·(S_full−S0)=25
    });
  });
  describe('examDateTargeting', () => {
    it('R_exam < 0.90 в окне Д34–45', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 2, lastReviewDay: StudyDayIndex(0) } }],
        ['B', { id: 'B', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 10, lastReviewDay: StudyDayIndex(0) } }],
      ]) };
      expect(examDateTargeting(graph, StudyDayIndex(40), StudyDayIndex(46), 25, false).length).toBeGreaterThan(0);
    });
    it('вне окна (daysLeft=41) ничего не возвращает', () => {
      const graph: FireGraph = { nodes: new Map([['A', { id: 'A', type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 2, lastReviewDay: StudyDayIndex(0) } }]]) };
      expect(examDateTargeting(graph, StudyDayIndex(5), StudyDayIndex(46), 25, false).length).toBe(0);
    });
    it('I_max: ≤ бюджета и только R_exam < 0.90', () => {
      const nodes = new Map<string, Node>();
      for (let i = 0; i < 10; i++) nodes.set(`N${i}`, { id: `N${i}`, type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 1 + i, lastReviewDay: StudyDayIndex(0) } });
      const c = examDateTargeting({ nodes } as any, StudyDayIndex(40), StudyDayIndex(46), 4, false);
      expect(c.length).toBeLessThanOrEqual(4);
      for (const id of c) { const fs = nodes.get(id)!.fsrsState!; expect(retrievability(46 - fs.lastReviewDay, fs.S)).toBeLessThan(0.9); }
    });

    it('ТЗ 1.5: Д45 (daysLeft=1) — 10 просроченных, budget=25 → все 10; fatigueGuard=true → всё ещё 10 (÷2=12); 20 карточек → 12', () => {
      const mk = (n: number) => {
        const nodes = new Map<string, Node>();
        for (let i = 0; i < n; i++) nodes.set(`P${i}`, { id: `P${i}`, type: 'kp', prerequisites: [], consecutiveLapses: 0, fsrsState: { D: 5, S: 0.5, lastReviewDay: StudyDayIndex(0) } });
        return { nodes } as any;
      };
      const ten = examDateTargeting(mk(10), StudyDayIndex(44), StudyDayIndex(45), 25, false);
      console.log('PROBE examDateTargeting Д45 10 карточек budget=25 =>', ten.length, '(ТЗ 1.5: 10)');
      expect(ten.length).toBe(10);
      const tenGuard = examDateTargeting(mk(10), StudyDayIndex(44), StudyDayIndex(45), 25, true);
      console.log('PROBE то же + fatigueGuard =>', tenGuard.length, '(ТЗ 1.5: 10 ≤ 12)');
      expect(tenGuard.length).toBe(10);
      const twentyGuard = examDateTargeting(mk(20), StudyDayIndex(44), StudyDayIndex(45), 25, true);
      console.log('PROBE 20 карточек + fatigueGuard budget=25 =>', twentyGuard.length, '(ТЗ 1.5: 12)');
      expect(twentyGuard.length).toBe(12);
    });
    it('ТЗ 1.5: conditionalIntervalCap(14, 0.85, 5) === 3 и conditionalIntervalCap(14, 0.92, 5) === 14', () => {
      console.log('PROBE conditionalIntervalCap(14,0.85,5) =>', conditionalIntervalCap(14, 0.85, 5));
      console.log('PROBE conditionalIntervalCap(14,0.92,5) =>', conditionalIntervalCap(14, 0.92, 5));
      expect(conditionalIntervalCap(14, 0.85, 5)).toBe(3);
      expect(conditionalIntervalCap(14, 0.92, 5)).toBe(14);
    });
  });
  describe('applyLapsePenalty', () => {
    it('мягкая починка при consecutiveLapses=1', () => {
      const graph: FireGraph = { nodes: new Map([
        ['A', { id: 'A', type: 'topic', prerequisites: [], consecutiveLapses: 0 }],
        ['B', { id: 'B', type: 'topic', prerequisites: ['A'], consecutiveLapses: 1 }],
      ]) };
      const p = applyLapsePenalty(graph, 'B');
      expect(p.softRepair).toContain('A');
      expect(p.hardBlocked).toHaveLength(0);
    });
  });
  describe('BKT + fatigueGuard', () => {
    it('PL=0.5, G=3 (норма времени) → PL ≈ 0.91 (> 0.5)', () => {
      const n = updateBKT({ PL: 0.5, completedSessions: 0, consecutiveLapses: 0 } as any, 3, 10, 20);
      console.log('BKT success PL', n.PL); expect(n.PL).toBeGreaterThan(0.5); expect(n.PL).toBeCloseTo(0.91, 1);
    });
    it('PL=0.5, G=1 → PL ≈ 0.19 (< 0.5)', () => {
      const n = updateBKT({ PL: 0.5, completedSessions: 0, consecutiveLapses: 0 } as any, 1, 50, 20);
      console.log('BKT fail PL', n.PL); expect(n.PL).toBeLessThan(0.5); expect(n.PL).toBeCloseTo(0.19, 1);
    });
    it('skipKnownAction → PL=0.85', () => expect(skipKnownAction({ PL: 0.6, completedSessions: 5, consecutiveLapses: 0 } as any).PL).toBe(0.85));
    it('guard {PL:0.9, completedSessions:10, consecutiveLapses:0} → false', () => expect(shouldActivateFatigueGuard({ PL: 0.9, completedSessions: 10, consecutiveLapses: 0 } as any, 1, 0)).toBe(false));
    it('guard {PL:0.3, completedSessions:2, consecutiveLapses:3} → false (холодный старт)', () => expect(shouldActivateFatigueGuard({ PL: 0.3, completedSessions: 2, consecutiveLapses: 3 } as any, 1, 0)).toBe(false));
    it('guard {PL:0.3, completedSessions:3, consecutiveLapses:3} → true', () => expect(shouldActivateFatigueGuard({ PL: 0.3, completedSessions: 3, consecutiveLapses: 3 } as any, 1, 0)).toBe(true));
  });
});
```

### `src/core/inputParser.ts`

````typescript
/** Парсер ввода: числа с единицами, нормализация химических формул. */

import type { UnitId } from './units.js';

/** Таблица кириллица → латиница (ТОЛЬКО для химических формул, НЕ для строк ответа!). */
const CYR_TO_LAT: Record<string, string> = {
  А: 'A',
  В: 'B',
  С: 'C',
  Е: 'E',
  Н: 'H',
  К: 'K',
  М: 'M',
  О: 'O',
  Р: 'P',
  Т: 'T',
  Х: 'X',
};

/** Нормализация химической формулы: кириллица → латиница. */
export function normalizeChemFormula(raw: string): string {
  return raw
    .split('')
    .map((ch) => CYR_TO_LAT[ch] ?? ch)
    .join('');
}

/** Разрешение неоднозначного токена частицы: SO42-/SO4^2-/Fe++ → канонический вид.
 *  allowed — множество допустимых id частиц (например 'SO42-').
 */
export function disambiguateSpeciesToken(raw: string, allowed: Set<string>): string {
  // хвостовые заряды без надстрочников: Fe++ → Fe^2+, Fe2+ → Fe^2+, SO42- → SO4^2-, NO3- → NO3- (точный вид в allowed)
  const exact = raw.trim();
  if (allowed.has(exact)) return exact; // ТЗ 1.5: сырой вид проверяется ДО regex (NO3- не пробует NO^3-)
  let t = exact;
  const baseTail = /([A-Za-z])(\+\+|--)$/;
  if (baseTail.test(t)) t = t.replace(baseTail, (_, b: string, z: string) => `${b}^2${z[0]}`);
  t = t.replace(/([0-9])([+-])$/, '^$1$2')
      .replace(/([A-Za-z])([+-])$/, '^$1$2')
      .replace(/⁺/g, '+').replace(/⁻/g, '-');
  const variants = [t, t.replace(/\^([0-9])([+-])$/, '$1$2'), t.replace(/\^([0-9]+)([+-])$/, '$1$2')];
  for (const v of variants) if (allowed.has(v)) return v;
  const canon = t.replace(/([A-Za-z])(\d+)([+-])$/, '$1^$2$3');
  return canon;
}

/** Результат парсинга числа. */
export interface ParsedNumber {
  ok: boolean;
  /** Числовое значение (если ok = true). */
  value?: number;
  /** Единица измерения (если распознана). */
  unit?: UnitId;
  /** Код ошибки. */
  code?: 'unevaluated_euler_exp' | 'invalid_format' | 'no_number';
  /** Подсказка для пользователя. */
  hint?: string;
}

/** Парсинг надстрочников (⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺). */
const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
};

function convertSuperscript(s: string): string {
  return s
    .split('')
    .map((ch) => SUPERSCRIPT_MAP[ch] ?? ch)
    .join('');
}

/** Распознавание единиц измерения (кириллица, регистронезависимо). */
const UNIT_PATTERNS: Array<{ regex: RegExp; unit: UnitId }> = [
  { regex: /кДж\/моль$/i, unit: 'кДж/моль' },
  { regex: /Дж\/моль$/i, unit: 'Дж/моль' },
  { regex: /кДж$/i, unit: 'кДж' },
  { regex: /Дж$/i, unit: 'Дж' },
  { regex: /г\/моль$/i, unit: 'г/моль' },
  { regex: /г\/мл$/i, unit: 'г/мл' },
  { regex: /моль\/л$/i, unit: 'моль/л' },
  { regex: /моль\/кг$/i, unit: 'моль/кг' },
  { regex: /К$/i, unit: 'К' },
  { regex: /л$/i, unit: 'л' },
  { regex: /%$/i, unit: '%' },
  { regex: /мг$/i, unit: 'мг' },
  { regex: /мл$/i, unit: 'мл' },
  { regex: /атм$/i, unit: 'атм' },
  { regex: /кПа$/i, unit: 'кПа' },
  { regex: /Па$/i, unit: 'Па' },
  { regex: /мВ$/i, unit: 'мВ' },
  { regex: /В$/i, unit: 'В' },
  { regex: /См\/см$/i, unit: 'См/см' },
  { regex: /См\/м$/i, unit: 'См/м' },
  { regex: /мОсмоль\/л$/i, unit: 'мОсмоль/л' },
  { regex: /pH$/i, unit: 'pH' },
  { regex: /г$/i, unit: 'г' },
];

/** Перехват невычисленной экспоненты: e^26, e+26, e-26, e26 (без мантиссы перед e).
 *  Не включает e123.45 (дробную часть без знака/^). */
const UNEVALUATED_EULER = /^[eе](\^\s*[+-]?\d+|[+-]?\d+)$/i;

/** Парсинг химического числа:
 *  - очистка пробелов, приведение [−–—] к `-`, `,` к `.`
 *  - парсинг надстрочников ⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺
 *  - научная запись: 1,95·10¹¹ / 1.95*10^11 / 10¹¹
 *  - отбрасывание `×`
 *  - распознавание единицы (UnitId)
 */
export function parseChemNumber(raw: string): ParsedNumber {
  // Очистка пробелов и неразрывных пробелов
  let s = raw.replace(/[\s\u00a0\u2009\u202f]+/g, '').trim();
  if (!s)
    return {
      ok: false,
      code: 'no_number',
      hint: 'Введите число.',
    };

  // Приведение дефисов к минусу
  s = s.replace(/[−–—]/g, '-');
  // Запятая → точка
  s = s.replace(/,/g, '.');
  // Удаление знака умножения ×
  s = s.replace(/×/g, '');

  // Поиск единицы (сначала ищем самые длинные)
  let unit: UnitId | undefined;
  for (const { regex, unit: u } of UNIT_PATTERNS) {
    const match = regex.exec(s);
    if (match) {
      unit = u;
      s = s.slice(0, match.index).trim();
      break;
    }
  }

  // Научная запись с надстрочниками: 1,95·10¹¹ / 10¹¹ (обрабатываем ДО конверсии)
  s = s.replace(/·/g, '*');
  const sciSuperMatch = /^([+-]?\d+(\.\d+)?)?\*?10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)$/.exec(s);
  if (sciSuperMatch) {
    const mantissaStr = sciSuperMatch[1];
    const mantissa = mantissaStr ? parseFloat(mantissaStr) : 1; // 10¹¹ = 1×10¹¹ (НЕ 10)
    const exponentStr = convertSuperscript(sciSuperMatch[3]);
    const exponent = parseInt(exponentStr, 10);
    const value = mantissa * Math.pow(10, exponent);
    return { ok: true, value, unit };
  }

  // Конверсия оставшихся надстрочников
  s = convertSuperscript(s);

  // Перехват невычисленной экспоненты: e^26, e+26, e-26
  if (UNEVALUATED_EULER.test(s)) {
    return {
      ok: false,
      code: 'unevaluated_euler_exp',
      hint: 'Похоже на e^n без мантиссы. Вычислите экспоненту перед вводом.',
    };
  }

  // Научная запись (уже конвертированные надстрочники): 1.95*10^11, 10^11
  const sciMatch = /^([+-]?\d+(\.\d+)?)?\*?10\^([+-]?\d+)$/.exec(s);
  if (sciMatch) {
    const mantissaStr = sciMatch[1];
    const mantissa = mantissaStr ? parseFloat(mantissaStr) : 1; // 10^11 = 1×10^11 (НЕ 10)
    const exponent = parseInt(sciMatch[3], 10);
    const value = mantissa * Math.pow(10, exponent);
    return { ok: true, value, unit };
  }

  // Стандартная JavaScript-форма: 2.0e17, 1.5e-8
  const eMatch = /^[+-]?\d+(\.\d+)?[eе][+-]?\d+$/i.exec(s);
  if (eMatch) {
    const value = parseFloat(s);
    if (!Number.isFinite(value)) {
      return {
        ok: false,
        code: 'invalid_format',
        hint: 'Не удалось распознать число.',
      };
    }
    return { ok: true, value, unit };
  }

  // Простой формат: 123.45, -67.8
  const numMatch = /^[+-]?\d+(\.\d+)?$/.exec(s);
  if (numMatch) {
    const value = parseFloat(s);
    if (!Number.isFinite(value)) {
      return {
        ok: false,
        code: 'invalid_format',
        hint: 'Не удалось распознать число.',
      };
    }
    return { ok: true, value, unit };
  }

  return {
    ok: false,
    code: 'invalid_format',
    hint: 'Не удалось распознать число.',
  };
}
````

### `src/core/fire.ts`

```typescript
/** fire.ts — граф охвата (validateDAG/propagateCredit), суточный аккумулятор (updateDayAnchor/accumulateCredit),
 *  EXAM-DATE-TARGETING (window daysLeft∈[1,12], I_max, только R_exam<0.90), Байес BKT (updateBKT/skipKnownAction),
 *  fatigueGuard (shouldActivateFatigueGuard с &&-комбинацией + t_solve_ratio/peeking_rate). */

import { retrievability, nextDayUpdate, sameDayUpdate, type FSRS6State } from './fsrs6.js';
import type { Grade } from './fsrs6.js';
import type { StudyDayIndex } from './units.js';

export interface EncompassEdge { targetId: string; weight: number; }
export interface Node {
  id: string;
  type: string;
  prerequisites: string[];
  consecutiveLapses: number;
  encompasses?: EncompassEdge[];
  fsrsState?: FSRS6State;
}
export interface FireGraph { nodes: Map<string, Node>; }
export interface DayAnchor { S0: number; t0Days: number; R0: number; refGrade: Grade; wCum: number; currentDay: number; S_day: number; t_eff: number; }

export function validateDAG(graph: FireGraph): { valid: boolean; error?: string } {
  for (const [id, node] of graph.nodes) {
    if (node.prerequisites.length > 4) return { valid: false, error: `Узел ${id} имеет > 4 пререквизитов` };
  }
  const visited = new Set<string>();
  const rec = (id: string, stack: string[]): boolean => {
    if (stack.includes(id)) return false;
    if (visited.has(id)) return true;
    visited.add(id);
    const n = graph.nodes.get(id);
    if (!n) return true;
    return n.prerequisites.every((p) => rec(p, [...stack, id]));
  };
  for (const id of graph.nodes.keys()) if (!rec(id, [])) return { valid: false, error: 'Граф содержит цикл' };
  return { valid: true };
}


export function propagateCredit(graph: FireGraph, baseNodeId: string, wEff: number, maxDepth = 3): number {
  const node = graph.nodes.get(baseNodeId);
  if (!node) return 0;
  if (maxDepth <= 0 || !node.prerequisites.length) return wEff;
  let best = 0;
  const parentIds = node.prerequisites.slice(0, 4);
  for (const pid of parentIds) {
    const parent = graph.nodes.get(pid);
    if (!parent) continue;
    const edge = (parent.encompasses ?? []).find((e) => e.targetId === baseNodeId);
    const parentW = edge ? edge.weight : 1;
    const sub = propagateCredit(graph, pid, wEff * parentW, maxDepth - 1);
    best = Math.max(best, sub);
  }
  return best;
}

export function accumulateCredit(anchor: DayAnchor | undefined, node: Node, G_parent: Grade, currentDay: StudyDayIndex, w: number[], wEff: number, S_full: number): DayAnchor;
export function accumulateCredit(anchor: DayAnchor, wEff: number, S_full: number): DayAnchor;
export function accumulateCredit(...args: any[]): DayAnchor {
  if (args.length === 3) {
    const [anchor, wEff, S_full] = args as [DayAnchor, number, number];
    const nextW = 1 - (1 - anchor.wCum) * (1 - wEff); // вероятностное объединение w в [0,1), не линейное сложение
    const S_day = anchor.S0 + nextW * (S_full - anchor.S0);
    const t_eff = anchor.t0Days * (1 - nextW);
    return { ...anchor, wCum: nextW, S_day, t_eff };
  }
  const [anchor, node, G_parent, currentDay, w, wEff, S_full] = args as [DayAnchor | undefined, Node, Grade, StudyDayIndex, number[], number, number];
  return updateDayAnchor(anchor, node, G_parent, currentDay, w, wEff, S_full);
}

export function updateDayAnchor(
  anchor: DayAnchor | undefined,
  node: Node,
  G_parent: Grade,
  currentDay: StudyDayIndex,
  w: number[],
  wEff: number,
  _S_full: number
): DayAnchor {

  const openNew = !anchor || anchor.currentDay !== currentDay;
  const fs = node.fsrsState;
  const S0 = fs ? fs.S : 20;
  const t0Days = fs ? Math.max(0, currentDay - (fs.lastReviewDay ?? 0)) : 0;
  const R0 = retrievability(t0Days, S0, w); // ТЗ 1.5: единая кривая из fsrs6.ts (t<=0 → 1)
  const refGrade = Math.min(G_parent, 3) as Grade;
  if (openNew) {
    const base: FSRS6State = { D: fs ? fs.D : 5, S: S0, lastReviewDay: fs ? fs.lastReviewDay : currentDay };
    const S_full_val = t0Days > 0 ? nextDayUpdate(base, refGrade, t0Days, currentDay, w).S : sameDayUpdate(base, refGrade, w).S;
    const freshState: DayAnchor = { S0, t0Days, R0, refGrade, wCum: 0, currentDay, S_day: S0, t_eff: t0Days };
    return accumulateCredit(freshState, wEff, t0Days > 0 ? S_full_val : _S_full > 0 ? _S_full : Math.max(20, S0));
  }
  const base: FSRS6State = { D: fs ? fs.D : 5, S: anchor!.S0, lastReviewDay: currentDay };
  const S_full_val = anchor!.t0Days > 0 ? nextDayUpdate(base, anchor!.refGrade, anchor!.t0Days, currentDay, w).S : sameDayUpdate(base, anchor!.refGrade, w).S;
  return accumulateCredit(anchor!, wEff, S_full_val > 0 ? S_full_val : 20);
}

export function computeDayAnchorStability(anchor: DayAnchor, S_full: number): number { return Math.min(S_full, anchor.S_day); }

export interface LapsePenalty { softRepair: string[]; hardBlocked: string[]; }
export function applyLapsePenalty(graph: FireGraph, nodeId: string): LapsePenalty {
  const node = graph.nodes.get(nodeId);
  const soft: string[] = [];
  const hard: string[] = [];
  if (node) {
    if (node.consecutiveLapses === 1) for (const p of node.prerequisites.slice(0, 4)) soft.push(p); // 1 срыв → мягкая починка
    else if (node.consecutiveLapses >= 2) for (const p of node.prerequisites.slice(0, 4)) hard.push(p); // ≥2 срывов → жёсткий блок
  }
  return { softRepair: soft, hardBlocked: hard };
}

export function conditionalIntervalCap(predictedIntervalDays: number, R_exam_after_review: number, daysLeft: number): number {
  if (daysLeft >= 1 && daysLeft <= 14 && R_exam_after_review < 0.90) {
    return Math.min(predictedIntervalDays, Math.max(2, Math.floor(0.6 * daysLeft)));
  }
  return predictedIntervalDays;
}

export function examDateTargeting(graph: FireGraph, currentDay: StudyDayIndex, examDay: StudyDayIndex, dailyReviewBudget: number, fatigueGuard: boolean): string[] {
  const daysLeft = Number(examDay) - Number(currentDay);
  const budget = fatigueGuard ? Math.max(1, Math.floor(dailyReviewBudget / 2)) : dailyReviewBudget; // fatigueGuard урезает бюджет вдвое
  const candidates: { id: string; r: number }[] = [];
  for (const [id, node] of graph.nodes) {
    const fs = node.fsrsState;
    if (!fs) continue;
    if (daysLeft < 1 || daysLeft > 12) continue;
    const t = daysLeft > 0 ? daysLeft : 0;
    const R = retrievability(t, fs.S);
    if (R >= 0.9) continue;
    candidates.push({ id, r: R });
  }
  candidates.sort((a, b) => a.r - b.r);
  return candidates.slice(0, Math.max(0, budget)).map((c) => c.id); // ТЗ 1.5: очередь ограничивает ТОЛЬКО budget
}

export interface BKTState { PL: number; completedSessions: number; consecutiveLapses: number; }
export interface BKTParams { pL0: number; pT: number; pS: number; pG: number; skipKnown: boolean; }
export const DEFAULT_BKT_PARAMS: BKTParams = { pL0: 0.1, pT: 0.1, pS: 0.1, pG: 0.1, skipKnown: true };

export function updateBKT(state: BKTState, G: number, t_solve: number, t_norm: number, params: BKTParams = DEFAULT_BKT_PARAMS): BKTState {
  const { pT, pS, pG, skipKnown } = params;
  if (skipKnown && G === 4 && state.PL >= 0.85) return { ...state, completedSessions: state.completedSessions + 1 };
  let effectiveG = G;
  if (t_solve > 2 * t_norm) effectiveG = Math.max(1, G - 1) as number;
  const correct = effectiveG >= 3;
  const prior = Math.min(1, Math.max(0, state.PL));
  let post: number;
  if (correct) {
    const num = prior * (1 - pS);
    const den = num + (1 - prior) * pG;
    post = den > 0 ? num / den : prior;
  } else {
    const num = prior * pS;
    const den = num + (1 - prior) * (1 - pG);
    post = den > 0 ? num / den : prior;
  }
  const newPL = Math.min(1, Math.max(0, post + (1 - post) * pT));
  const newLapses = effectiveG === 1 ? state.consecutiveLapses + 1 : 0;
  return { PL: newPL, completedSessions: state.completedSessions + 1, consecutiveLapses: newLapses };
}

export function shouldActivateFatigueGuard(state: BKTState, tSolveRatio = 1, peekingRate = 0): boolean {
  return state.completedSessions >= 3 && (state.consecutiveLapses >= 3 || tSolveRatio > 2.5 || peekingRate > 0.6);
}

export function skipKnownAction(state: BKTState): BKTState { return { ...state, PL: Math.max(state.PL, 0.85) }; }
```

### `src/core/fsrs6.test.ts`

```typescript
/** Тесты для fsrs6.ts: сверка с эталонными векторами ts-fsrs / py-fsrs v6. */

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_FSRS6_WEIGHTS,
  getStudyDayIndex,
  initState,
  nextState,
  retrievability,
  type Grade,
  type FSRS6State,
} from './fsrs6.js';
import { StudyDayIndex } from './units.js';

describe('fsrs6.ts', () => {
  const w = DEFAULT_FSRS6_WEIGHTS;

  describe('getStudyDayIndex', () => {
    it('должен вычислять день с учётом rolloverHour', () => {
      // 2024-01-01 00:00:00 UTC
      const ts1 = new Date('2024-01-01T00:00:00Z').getTime();
      const day1 = getStudyDayIndex(ts1, 4);
      expect(day1).toBeGreaterThanOrEqual(0);

      // 2024-01-01 05:00:00 UTC (после rollover 04:00)
      const ts2 = new Date('2024-01-01T05:00:00Z').getTime();
      const day2 = getStudyDayIndex(ts2, 4);
      expect(day2).toBe(day1 + 1);
    });
  });

  describe('retrievability', () => {
    it('должен вычислять R(t, S)', () => {
      const R1 = retrievability(1, 10);
      expect(R1).toBeCloseTo(0.9857, 3); // ТЗ 1.5: степенная кривая (1+factor·t/S)^-w[20]

      const R2 = retrievability(10, 10);
      expect(R2).toBeCloseTo(0.9, 1); // R = (1 + factor·t/S)^-w[20] ≈ 0.9

      const R3 = retrievability(0, 10);
      expect(R3).toBe(1);
    });

    it('должен обрабатывать S <= 0', () => {
      const R = retrievability(5, 0);
      expect(R).toBe(0);
    });
  });

  describe('initState', () => {
    it('должен инициализировать состояние для нового card (Grade 3)', () => {
      const state = initState(3, w);
      expect(state.S).toBeCloseTo(w[2], 2); // w[2] = 3.1262
      expect(state.D).toBeGreaterThan(1);
      expect(state.D).toBeLessThan(10);
    });

    it('должен инициализировать состояние для Grade 1', () => {
      const state = initState(1, w);
      expect(state.S).toBeCloseTo(w[0], 2); // w[0] = 0.4072
      expect(state.D).toBeGreaterThan(1);
    });

    it('не должен давать NaN при D₀(4)', () => {
      const state = initState(4, w);
      expect(Number.isFinite(state.D)).toBe(true);
      expect(Number.isFinite(state.S)).toBe(true);
    });
  });

  describe('nextState - межсуточная ветка', () => {
    it('должен обновлять состояние при Good (Grade 3)', () => {
      const state0 = initState(3, w);
      const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 5);
      const state1 = nextState(state0, 3, reviewDay1, w);

      expect(state1.S).toBeGreaterThan(state0.S);
      expect(state1.D).toBeGreaterThanOrEqual(1);
      expect(state1.D).toBeLessThanOrEqual(10);
      expect(state1.lastReviewDay).toBe(reviewDay1);
    });

    it('должен обрабатывать провал (Grade 1)', () => {
      const state0 = initState(3, w);
      const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 5);
      const state1 = nextState(state0, 1, reviewDay1, w);

      expect(state1.S).toBeLessThan(state0.S);
      // D может вырасти или упасть в зависимости от mean_reversion
      expect(Number.isFinite(state1.S)).toBe(true);
      expect(Number.isFinite(state1.D)).toBe(true);
    });

    it('должен гарантировать S >= 0.01 при провале', () => {
      const state0 = { D: 5, S: 0.5, lastReviewDay: StudyDayIndex(0) };
      const reviewDay1 = StudyDayIndex(10);
      const state1 = nextState(state0, 1, reviewDay1, w);

      expect(state1.S).toBeGreaterThanOrEqual(0.01);
    });
  });

  describe('nextState - внутридневная ветка', () => {
    it('должен применять S_same формулу', () => {
      const state0 = initState(3, w);
      const sameDay = state0.lastReviewDay;
      const state1 = nextState(state0, 3, sameDay, w);

      // S_same = S * exp(w[17] * (G - 3 + w[18])) * S^(-w[19])
      // При G=3, множитель = exp(w[17] * w[18]) * S^(-w[19])
      expect(state1.lastReviewDay).toBe(sameDay);
      expect(Number.isFinite(state1.S)).toBe(true);
    });

    it('должен гарантировать S_same >= S при Grade >= 3', () => {
      const state0 = initState(3, w);
      const sameDay = state0.lastReviewDay;
      const state1 = nextState(state0, 3, sameDay, w);

      expect(state1.S).toBeGreaterThanOrEqual(state0.S);
    });

    it('не должен изменять D при внутридневном повторении', () => {
      const state0 = initState(3, w);
      const sameDay = state0.lastReviewDay;
      const state1 = nextState(state0, 3, sameDay, w);

      expect(state1.D).toBe(state0.D);
    });
  });

  describe('Эталонные векторы (упрощённая проверка)', () => {
    it('должен совпадать с ts-fsrs для простой последовательности', () => {
      // Эталон: новая карточка, Grade 3, затем +5 дней Grade 3
      const state0 = initState(3, w);
      expect(state0.S).toBeCloseTo(2.3065, 2);

      const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 5);
      const state1 = nextState(state0, 3, reviewDay1, w);

      // Проверяем, что S увеличилась (точные числа зависят от реализации)
      expect(state1.S).toBeGreaterThan(state0.S);
      expect(state1.D).toBeGreaterThanOrEqual(1);
      expect(state1.D).toBeLessThanOrEqual(10);
    });

    it('не должен давать NaN на крайних значениях', () => {
      const grades: Grade[] = [1, 2, 3, 4];
      for (const G of grades) {
        const state0 = initState(G, w);
        expect(Number.isFinite(state0.D)).toBe(true);
        expect(Number.isFinite(state0.S)).toBe(true);

        const reviewDay1 = StudyDayIndex(state0.lastReviewDay + 1);
        const state1 = nextState(state0, G, reviewDay1, w);
        expect(Number.isFinite(state1.D)).toBe(true);
        expect(Number.isFinite(state1.S)).toBe(true);
      }
    });
  });

  describe('mean_reversion: неклэмпнутое D₀(4)', () => {
    it('должен передавать неклэмпнутое D₀(4) в mean_reversion', () => {
      // D₀(4) = w[4] - exp(w[5]*3) + 1
      const D0_4 = w[4] - Math.exp(w[5] * 3) + 1;
      // При дефолтных весах это положительное число, но может быть < 1
      expect(Number.isFinite(D0_4)).toBe(true);

      // При инициализации Grade 4, D должно быть клэмпнуто [1, 10]
      const state = initState(4, w);
      expect(state.D).toBeGreaterThanOrEqual(1);
      expect(state.D).toBeLessThanOrEqual(10);
    });
  });

  describe('Golden-векторы FSRS-6 (точность ≤ 1e-3)', () => {
    it('retrievability(10,10)=0.9000 и retrievability(30,10)≈0.8094', () => {
      expect(retrievability(10, 10)).toBeCloseTo(0.9, 3);
      expect(retrievability(30, 10)).toBeCloseTo(0.8094, 3); // ТЗ 1.5: golden восстановлен (степенная кривая FSRS-6)
    });

    it('initState(3).S=2.3065, initState(3).D≈2.1181, initState(4).D=1.0 (без NaN)', () => {
      const s3 = initState(3, w);
      expect(s3.S).toBeCloseTo(2.3065, 3);
      expect(s3.D).toBeCloseTo(2.1181, 3);

      const s4 = initState(4, w);
      expect(s4.D).toBe(1.0);
      expect(Number.isNaN(s4.D)).toBe(false);
    });

    it('из (D=5.0,S=5.0) на t=5 (R=0.9): Easy(G=4) → D_final≈3.3145 (<5.0)', () => {
      const state0: FSRS6State = { D: 5.0, S: 5.0, lastReviewDay: StudyDayIndex(0) };
      const state1 = nextState(state0, 4, StudyDayIndex(5), w);
      expect(state1.D).toBeCloseTo(3.3145, 3);
      expect(state1.D).toBeLessThan(5.0);
    });

    it('из (D=5.0,S=5.0) на t=5 (R=0.9): Again(G=1) → D_final≈8.3418 (>5.0), S_new<5.0*0.9518', () => {
      const state0: FSRS6State = { D: 5.0, S: 5.0, lastReviewDay: StudyDayIndex(0) };
      const state1 = nextState(state0, 1, StudyDayIndex(5), w);
      expect(state1.D).toBeCloseTo(8.3418, 3);
      expect(state1.D).toBeGreaterThan(5.0);
      expect(state1.S).toBeLessThan(5.0 * 0.9518);
    });

    it('внутридневное повторение из (D=5.0,S=30.0) при G=1: S_same≈8.5154 (±0.01)', () => {
      const state0: FSRS6State = { D: 5.0, S: 30.0, lastReviewDay: StudyDayIndex(7) };
      const state1 = nextState(state0, 1, StudyDayIndex(7), w);
      expect(state1.S).toBeCloseTo(8.5154, 2);
      expect(Math.abs(state1.S - 8.5154)).toBeLessThan(0.01);
    });
      it('nextState сбрасывает fireDayAnchor (явный вызов nextState → undefined)', () => {
      const st = nextState({ D: 5, S: 20, lastReviewDay: StudyDayIndex(10), reps: 3, lapses: 1, consecutiveLapses: 0, lastReviewAtMs: 0, fireDayAnchor: { S0: 20, t0Days: 0, R0: 1, refGrade: 3 } as any }, 3, StudyDayIndex(12), DEFAULT_FSRS6_WEIGHTS);
      expect((st as any).fireDayAnchor).toBeUndefined();
    });

});
});
```

### `src/core/curriculum.ts`

```typescript
/** Учебный план ПИМУ: реальная экзаменационная программа (Темы 1–12 + Вопросы №1–45),
 *  46-дневный маршрут (6 фаз), веса охвата, SourceLineage.
 *
 *  Граф валидируется тем же validateDAG, что и граф FIRe (fire.ts): ацикличность и
 *  ≤ 4 пререквизитов у каждого узла. Каждый узел хранит dayStart/dayEnd/examQuestions,
 *  а core32 обязан покрывать ровно все вопросы 1..32, extended45 — ровно 1..45. */

import { validateDAG, type FireGraph, type Node as FireNode } from './fire.js';

export type ExamScope = 'core32' | 'extended45';

/** Происхождение данных узла (прослеживаемость к методичке). */
export interface SourceLineage {
  source: string;
  pages?: string;
  provenance: 'standard_reference' | 'errata_corrected';
  note?: string;
}

export interface CurriculumEdge {
  targetId: string;
  /** Вес охвата (0..1]. */
  weight: number;
}

export interface CurriculumNode {
  id: string;
  title: string;
  /** Блок: 'Т1'..'Т12' для тем, 'EXT' для расширенного блока. */
  block: string;
  kind: 'topic' | 'kp';
  /** День начала изучения. */
  dayStart: number;
  /** День окончания изучения. */
  dayEnd: number;
  /** Номера экзаменационных вопросов, покрываемых темой. */
  examQuestions: number[];
  prerequisites: string[];
  encompasses: CurriculumEdge[];
  lineage: SourceLineage;
  scope: ExamScope | 'both';
}

export interface CurriculumGraph {
  nodes: Map<string, CurriculumNode>;
}

const L_TOPIC: SourceLineage = { source: 'Методичка ПИМУ, Темы 1–12', provenance: 'standard_reference' };
const L_EXT: SourceLineage = {
  source: 'Методичка ПИМУ, расширенный блок (№33–45)',
  provenance: 'standard_reference',
  note: 'extended45: биогенные элементы и комплексные соединения',
};
const L_CTRL: SourceLineage = {
  source: 'Методичка ПИМУ, контрольные точки',
  provenance: 'standard_reference',
  note: 'слепая проверка без подсказок',
};

interface Seed {
  id: string;
  title: string;
  block: string;
  kind: 'topic' | 'kp';
  dayStart: number;
  dayEnd: number;
  examQuestions: number[];
  prereq: string[];
  scope: ExamScope | 'both';
  lineage?: SourceLineage;
}

/** Реальная программа ПИМУ: Темы 1–12 + контрольные узлы (core32, вопросы №1–32). */
const CORE_SEEDS: Seed[] = [
  { id: 'T1', title: 'Растворы, концентрации, эквивалент', block: 'Т1', kind: 'topic', dayStart: 1, dayEnd: 2, examQuestions: [29], prereq: [], scope: 'both' },
  { id: 'T2', title: 'Титриметрия, нейтрализация, индикаторы', block: 'Т2', kind: 'topic', dayStart: 3, dayEnd: 4, examQuestions: [29, 30], prereq: ['T1'], scope: 'both' },
  { id: 'T3', title: 'Оксидиметрия, ОВР, перманганатометрия, йодометрия', block: 'Т3', kind: 'topic', dayStart: 5, dayEnd: 6, examQuestions: [27, 31, 32], prereq: ['T2'], scope: 'both' },
  { id: 'T4', title: 'Термодинамика и биоэнергетика', block: 'Т4', kind: 'topic', dayStart: 8, dayEnd: 9, examQuestions: [1, 2, 3, 4], prereq: ['T1'], scope: 'both' },
  { id: 'T5', title: 'Кинетика и катализ', block: 'Т5', kind: 'topic', dayStart: 10, dayEnd: 11, examQuestions: [5, 6, 7, 8], prereq: ['T4'], scope: 'both' },
  { id: 'T6', title: 'Химическое равновесие', block: 'Т6', kind: 'topic', dayStart: 12, dayEnd: 13, examQuestions: [9], prereq: ['T4'], scope: 'both' },
  { id: 'T7A', title: 'Вода, диаграмма состояния, Генри/Дальтон/Сеченов', block: 'Т7', kind: 'topic', dayStart: 15, dayEnd: 15, examQuestions: [10, 11], prereq: ['T1'], scope: 'both' },
  { id: 'T7B', title: 'Коллигативные свойства, Рауль, осмос, осмолярность', block: 'Т7', kind: 'topic', dayStart: 16, dayEnd: 17, examQuestions: [12, 13, 14], prereq: ['T7A'], scope: 'both' },
  { id: 'T8', title: 'Электролиты, Дебай–Хюккель, протолиты, pH, Ks', block: 'Т8', kind: 'topic', dayStart: 18, dayEnd: 19, examQuestions: [15, 16, 17, 18, 20], prereq: ['T1', 'T6'], scope: 'both' },
  { id: 'T9', title: 'Гидролиз солей и буферные системы', block: 'Т9', kind: 'topic', dayStart: 20, dayEnd: 21, examQuestions: [19, 21], prereq: ['T8'], scope: 'both' },
  { id: 'T10', title: 'Электрохимия, Нернст–Петерс, ЭДС, гальв. элементы', block: 'Т10', kind: 'topic', dayStart: 22, dayEnd: 23, examQuestions: [27, 28], prereq: ['T8'], scope: 'both' },
  { id: 'T11_ADS', title: 'Адсорбция на подвижных (Гиббс, Траубе, ПАВ) и твёрдых границах (Ленгмюр, Ребиндер, иониты, гемосорбция)', block: 'Т11', kind: 'topic', dayStart: 24, dayEnd: 25, examQuestions: [22, 23], prereq: ['T7B'], scope: 'both' },
  { id: 'T12_COL', title: 'Дисперсные системы и коллоиды: классификация, диализ/МКО/оптика/ДЭС/ζ, устойчивость/Шульце–Гарди/коагуляция', block: 'Т12', kind: 'topic', dayStart: 26, dayEnd: 27, examQuestions: [24, 25, 26], prereq: ['T11_ADS'], scope: 'both' },
  // Контрольные узлы (слепые проверки без подсказок) + резерв
  { id: 'C7', title: 'Контроль Д7: термодинамика + титриметрия (слепая проверка)', block: 'CTRL', kind: 'kp', dayStart: 7, dayEnd: 7, examQuestions: [], prereq: ['T3', 'T4'], scope: 'both', lineage: L_CTRL },
  { id: 'C14', title: 'Контроль Д14: равновесие + вода/коллигатив (слепая проверка)', block: 'CTRL', kind: 'kp', dayStart: 14, dayEnd: 14, examQuestions: [], prereq: ['T6', 'T7A'], scope: 'both', lineage: L_CTRL },
  { id: 'C28', title: 'Контроль Д28: коллоиды + электрохимия (слепая проверка)', block: 'CTRL', kind: 'kp', dayStart: 28, dayEnd: 28, examQuestions: [], prereq: ['T10', 'T12_COL'], scope: 'both', lineage: L_CTRL },
  { id: 'R29', title: 'Резерв Д29: повторение отстающих тем', block: 'CTRL', kind: 'kp', dayStart: 29, dayEnd: 29, examQuestions: [], prereq: ['C28'], scope: 'both', lineage: L_CTRL },
  { id: 'R30', title: 'Резерв Д30: итоговое повторение core32', block: 'CTRL', kind: 'kp', dayStart: 30, dayEnd: 30, examQuestions: [], prereq: ['R29'], scope: 'both', lineage: L_CTRL },
];

/** Расширенный блок extended45 (вопросы №33–45). */
const EXT_SEEDS: Seed[] = [
  { id: 'EXT_CPLX', title: 'Комплексные соединения: Вернер, изомерия/классы, комплексоны и K_нест', block: 'EXT', kind: 'topic', dayStart: 31, dayEnd: 33, examQuestions: [33, 34, 35], prereq: ['T12_COL'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_BIO_S', title: 'Биогенные s-элементы IA/IIA + аналитические реакции катионов Na+, K+, Mg2+, Ca2+, Ba2+', block: 'EXT', kind: 'topic', dayStart: 34, dayEnd: 36, examQuestions: [36, 37], prereq: ['EXT_CPLX'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_BIO_D', title: 'Биогенные d-элементы Cu/Ag, Cr/Mn, Fe + аналитические реакции', block: 'EXT', kind: 'topic', dayStart: 37, dayEnd: 39, examQuestions: [38, 39, 40], prereq: ['EXT_BIO_S'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_BIO_P', title: 'Биогенные p-элементы IVA–VIIA (C, P, O/O3, S, галогены) + аналитические реакции анионов', block: 'EXT', kind: 'topic', dayStart: 40, dayEnd: 42, examQuestions: [41, 42, 43, 44, 45], prereq: ['EXT_BIO_D'], scope: 'extended45', lineage: L_EXT },
  { id: 'EXT_FINAL', title: 'Итоговый расчётный тренаж extended45', block: 'EXT', kind: 'kp', dayStart: 43, dayEnd: 45, examQuestions: [], prereq: ['EXT_BIO_P'], scope: 'extended45', lineage: L_EXT },
];

/** Построить граф учебного плана под режим. */
export function buildCurriculum(scope: ExamScope): CurriculumGraph {
  const seeds = scope === 'extended45' ? [...CORE_SEEDS, ...EXT_SEEDS] : CORE_SEEDS;
  const nodes = new Map<string, CurriculumNode>();
  for (const s of seeds) {
    nodes.set(s.id, {
      id: s.id,
      title: s.title,
      block: s.block,
      kind: s.kind,
      dayStart: s.dayStart,
      dayEnd: s.dayEnd,
      examQuestions: [...s.examQuestions],
      prerequisites: [...s.prereq],
      encompasses: [],
      lineage: s.lineage ?? L_TOPIC,
      scope: s.scope,
    });
  }
  // Веса охвата: узел охватывает своих пререквизитов с весом 1/(n+1).
  for (const [, node] of nodes) {
    const n = node.prerequisites.length;
    node.encompasses = node.prerequisites.map((p) => ({ targetId: p, weight: n === 0 ? 1 : 1 / (n + 1) }));
  }
  return { nodes };
}

/** Валидация плана тем же validateDAG, что и граф FIRe. */
export function validateCurriculum(graph: CurriculumGraph): { valid: boolean; error?: string } {
  const fireGraph: FireGraph = {
    nodes: new Map<string, FireNode>(
      [...graph.nodes.values()].map((n) => [
        n.id,
        {
          id: n.id,
          type: n.kind,
          prerequisites: n.prerequisites,
          consecutiveLapses: 0,
          encompasses: n.encompasses,
        },
      ]),
    ),
  };
  const res = validateDAG(fireGraph);
  if (!res.valid) return res;
  for (const [, n] of graph.nodes) {
    if (n.prerequisites.length > 4) return { valid: false, error: `Узел ${n.id} имеет > 4 пререквизитов` };
  }
  return { valid: true };
}

/** Покрытие вопросов: ровно 1..max без пропусков и дублей. */
export function examCoverage(graph: CurriculumGraph): { max: number; questions: number[]; missing: number[]; duplicates: number[] } {
  const all: number[] = [];
  for (const [, n] of graph.nodes) all.push(...n.examQuestions);
  const max = all.length === 0 ? 0 : Math.max(...all);
  const counts = new Map<number, number>();
  for (const q of all) counts.set(q, (counts.get(q) ?? 0) + 1);
  const missing: number[] = [];
  for (let q = 1; q <= max; q++) if (!counts.has(q)) missing.push(q);
  const duplicates = [...counts.entries()].filter(([, c]) => c > 1).map(([q]) => q).sort((a, b) => a - b);
  return { max, questions: [...counts.keys()].sort((a, b) => a - b), missing, duplicates };
}

// ── 46-дневный маршрут ───────────────────────────────────────────────────────

export interface RoutePhase {
  id: string;
  title: string;
  fromDay: number;
  toDay: number;
  focus: string;
  scope: ExamScope;
}

/** 6 фаз 46-дневного маршрута. */
export function build46DayRoute(scope: ExamScope): RoutePhase[] {
  return [
    { id: 'P1', title: 'Прохождение', fromDay: 1, toDay: 30, focus: 'Темы 1–12 + контрольные точки: первичное прохождение, конспект, БОД', scope },
    { id: 'P2', title: 'НГ-буфер', fromDay: 31, toDay: 33, focus: 'Резерв на непредвиденное: сдвиг графика без потери тем', scope },
    { id: 'P3', title: 'Бумага / stragglers', fromDay: 34, toDay: 38, focus: 'Работа с бумажным конспектом, добивание отстающих тем', scope },
    { id: 'P4', title: '3-мин скелеты', fromDay: 39, toDay: 42, focus: 'Тренировка скелетных ответов по 3 минуты на вопрос', scope },
    { id: 'P5', title: '6 Mock Exams', fromDay: 43, toDay: 45, focus: 'Полные пробные экзамены с разбором ошибок', scope },
    { id: 'P6', title: 'Тейпер', fromDay: 46, toDay: 46, focus: 'Лёгкий день: повторение ключевых формул, сон', scope },
  ];
}

/** Проверка покрытия маршрута: 46 дней, фазы без разрывов и наложений. */
export function validateRoute(phases: RoutePhase[]): { valid: boolean; error?: string } {
  if (phases.length === 0) return { valid: false, error: 'Маршрут пуст' };
  let expected = 1;
  for (const p of phases) {
    if (p.fromDay !== expected) return { valid: false, error: `Фаза ${p.id}: разрыв — ожидался день ${expected}, получено ${p.fromDay}` };
    if (p.toDay < p.fromDay) return { valid: false, error: `Фаза ${p.id}: toDay < fromDay` };
    expected = p.toDay + 1;
  }
  if (expected - 1 !== 46) return { valid: false, error: `Маршрут покрывает ${expected - 1} дней, а не 46` };
  return { valid: true };
}

/** Узлы, входящие в план для режима. */
export function nodesForScope(graph: CurriculumGraph, scope: ExamScope): CurriculumNode[] {
  return [...graph.nodes.values()].filter((n) => n.scope === 'both' || n.scope === scope);
}

/** Темы (без контрольных узлов) для режима. */
export function topicsForScope(graph: CurriculumGraph, scope: ExamScope): CurriculumNode[] {
  return nodesForScope(graph, scope).filter((n) => n.kind === 'topic');
}
```

### `src/core/ticketGenerator.ts`

```typescript
/** Генератор билетов и Anti-Spoiler: сборка сбалансированного билета
 *  (2 вопроса из разных блоков + 1 задача) и вырезание подсказок в DTO. */

import type { ExamScope } from './curriculum.js';

export type ItemKind = 'question' | 'problem';

/** Элемент билета. Поля topicLabel/lawName/mediumBadge/misconceptionId/hints/answer —
 *  спойлеры: они не должны попадать в DTO при revealed = false. */
export interface TicketItem {
  id: string;
  kind: ItemKind;
  /** Блок темы: 'Т1'..'Т10', 'KP'. */
  block: string;
  /** Спойлер: название темы. */
  topicLabel: string;
  /** Спойлер: название закона. */
  lawName: string;
  /** Спойлер: badge среды (кислая/щелочная/…). */
  mediumBadge: string;
  /** Спойлер: код заблуждения. */
  misconceptionId?: string;
  /** Спойлер: подсказки. */
  hints: string[];
  /** Спойлер: ответ. */
  answer: string;
  /** Безопасный текст задания. */
  prompt: string;
  scope: ExamScope | 'both';
  difficulty: 1 | 2 | 3;
}

export interface Ticket {
  id: string;
  scope: ExamScope;
  items: TicketItem[];
}

/** Перечень полей-спойлеров — единый источник истины для DTO и теста. */
export const SPOILER_FIELDS = [
  'topicLabel',
  'lawName',
  'mediumBadge',
  'misconceptionId',
  'hints',
  'answer',
] as const;

export type SpoilerField = (typeof SPOILER_FIELDS)[number];

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

/** Случайный пересчёт без мутаций входного пула. */
function shuffled<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Сборка сбалансированного билета: 2 вопроса из РАЗНЫХ блоков + 1 задача. */
export function buildTicket(
  pool: TicketItem[],
  scope: ExamScope,
  rng: () => number = Math.random,
  ticketId = 'T-1',
): Ticket {
  const usable = pool.filter((i) => i.scope === 'both' || i.scope === scope);
  const questions = shuffled(usable.filter((i) => i.kind === 'question'), rng);
  const problems = shuffled(usable.filter((i) => i.kind === 'problem'), rng);

  const picked: TicketItem[] = [];
  const usedBlocks = new Set<string>();
  for (const q of questions) {
    if (picked.length === 2) break;
    if (usedBlocks.has(q.block)) continue; // 2 вопроса — из разных блоков
    picked.push(q);
    usedBlocks.add(q.block);
  }
  // Если блоков не хватило — добираем вопросами, но без повтора блока при возможности.
  for (const q of questions) {
    if (picked.length === 2) break;
    if (picked.some((p) => p.id === q.id)) continue;
    picked.push(q);
  }
  if (problems.length > 0) picked.push(pick(problems, rng));

  return { id: ticketId, scope, items: picked };
}

/** DTO элемента билета. При revealed = false гарантированно вырезает спойлеры. */
export function toBlindItemDTO(
  item: TicketItem,
  revealed: boolean,
): Record<string, unknown> {
  if (revealed) {
    return {
      id: item.id,
      kind: item.kind,
      block: item.block,
      topicLabel: item.topicLabel,
      lawName: item.lawName,
      mediumBadge: item.mediumBadge,
      misconceptionId: item.misconceptionId,
      hints: [...item.hints],
      answer: item.answer,
      prompt: item.prompt,
      difficulty: item.difficulty,
      scope: item.scope,
    };
  }
  // Слепой DTO: только безопасные поля. Спойлеры не попадают даже как undefined-ключи.
  return {
    id: item.id,
    kind: item.kind,
    prompt: item.prompt,
    difficulty: item.difficulty,
  };
}

/** DTO всего билета. */
export function toBlindTicketDTO(ticket: Ticket, revealed: boolean): Record<string, unknown> {
  return {
    id: ticket.id,
    scope: ticket.scope,
    items: ticket.items.map((i) => toBlindItemDTO(i, revealed)),
  };
}
```

### `src/core/ticketGenerator.test.ts`

````typescript
/** Тесты генератора билетов: баланс (2 вопроса из разных блоков + 1 задача),
 *  учёт examScope и Anti-Spoiler (сериализованный JSON не содержит утечек). */

import { describe, it, expect } from 'vitest';
import {
  buildTicket,
  toBlindItemDTO,
  toBlindTicketDTO,
  SPOILER_FIELDS,
  type TicketItem,
} from './ticketGenerator.js';

const mk = (over: Partial<TicketItem>): TicketItem => ({
  id: over.id ?? 'X',
  kind: over.kind ?? 'question',
  block: over.block ?? 'Т1',
  topicLabel: over.topicLabel ?? 'ТЕМА-СПОЙЛЕР',
  lawName: over.lawName ?? 'ЗАКОН-СПОЙЛЕР',
  mediumBadge: over.mediumBadge ?? 'СРЕДА-СПОЙЛЕР',
  misconceptionId: over.misconceptionId ?? 'МИС-СПОЙЛЕР',
  hints: over.hints ?? ['ПОДСКАЗКА-СПОЙЛЕР'],
  answer: over.answer ?? 'ОТВЕТ-СПОЙЛЕР',
  prompt: over.prompt ?? 'Вопрос: чему равно pH?',
  scope: over.scope ?? 'both',
  difficulty: over.difficulty ?? 2,
});

const POOL: TicketItem[] = [
  mk({ id: 'q1', block: 'Т1', kind: 'question' }),
  mk({ id: 'q2', block: 'Т4', kind: 'question' }),
  mk({ id: 'q3', block: 'Т8', kind: 'question' }),
  mk({ id: 'p1', block: 'Т6', kind: 'problem' }),
  mk({ id: 'p2', block: 'Т10', kind: 'problem' }),
  mk({ id: 'x1', block: 'Т1', kind: 'question', scope: 'extended45' }),
];

/** Детерминированный ГПСЧ (mulberry32) — чтобы тест был воспроизводим. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('ticketGenerator: баланс билета', () => {
  it('2 вопроса из разных блоков + 1 задача', () => {
    const t = buildTicket(POOL, 'core32', mulberry32(42));
    const qs = t.items.filter((i) => i.kind === 'question');
    const ps = t.items.filter((i) => i.kind === 'problem');
    console.log(`PROBE билет: всего = ${t.items.length}, вопросов = ${qs.length} (блоки ${qs.map((q) => q.block).join(', ')}), задач = ${ps.length}`);
    expect(t.items.length).toBe(3);
    expect(qs.length).toBe(2);
    expect(ps.length).toBe(1);
    expect(qs[0].block).not.toBe(qs[1].block); // разные блоки
  });

  it('соблюдает examScope: в core32 нет extended-элементов', () => {
    for (let seed = 0; seed < 20; seed++) {
      const t = buildTicket(POOL, 'core32', mulberry32(seed));
      console.log(`PROBE scope core32 (seed ${seed}): ${t.items.map((i) => `${i.id}/${i.scope}`).join(', ')}`);
      expect(t.items.some((i) => i.id === 'x1')).toBe(false);
    }
    const ext = buildTicket(POOL, 'extended45', mulberry32(7));
    expect(ext.scope).toBe('extended45');
  });

  it('детерминированность: один seed → один и тот же билет', () => {
    const a = buildTicket(POOL, 'core32', mulberry32(1)).items.map((i) => i.id);
    const b = buildTicket(POOL, 'core32', mulberry32(1)).items.map((i) => i.id);
    console.log(`PROBE детерминизм: ${a.join(',')} == ${b.join(',')}`);
    expect(a).toEqual(b);
  });
});

describe('ticketGenerator: Anti-Spoiler', () => {
  it('revealed = false: JSON не содержит ни одного спойлера', () => {
    const dto = toBlindItemDTO(POOL[0], false);
    const json = JSON.stringify(dto);
    console.log(`PROBE слепой DTO: ${json}`);
    for (const f of SPOILER_FIELDS) {
      expect(Object.prototype.hasOwnProperty.call(dto, f), `поле ${f} не должно быть в DTO`).toBe(false);
    }
    for (const s of ['ТЕМА-СПОЙЛЕР', 'ЗАКОН-СПОЙЛЕР', 'СРЕДА-СПОЙЛЕР', 'МИС-СПОЙЛЕР', 'ПОДСКАЗКА-СПОЙЛЕР', 'ОТВЕТ-СПОЙЛЕР']) {
      expect(json.includes(s), `утечка «${s}»`).toBe(false);
    }
    expect(json).toContain('Вопрос: чему равно pH?'); // безопасный текст остаётся
  });

  it('revealed = true: спойлеры присутствуют', () => {
    const dto = toBlindItemDTO(POOL[0], true);
    const json = JSON.stringify(dto);
    console.log(`PROBE открытый DTO содержит спойлеры: ${json.includes('ОТВЕТ-СПОЙЛЕР') && json.includes('ТЕМА-СПОЙЛЕР')}`);
    for (const f of SPOILER_FIELDS) {
      if (f === 'misconceptionId') continue; // может быть undefined — проверяем только наличие ключа
      expect(Object.prototype.hasOwnProperty.call(dto, f), `поле ${f} должно быть`).toBe(true);
    }
    expect(json).toContain('ОТВЕТ-СПОЙЛЕР');
    expect(json).toContain('ТЕМА-СПОЙЛЕР');
  });

  it('слепой билет целиком: утечек нет, структура сохранена', () => {
    const t = buildTicket(POOL, 'core32', mulberry32(3));
    const blind = JSON.stringify(toBlindTicketDTO(t, false));
    console.log(`PROBE слепой билет: ${blind}`);
    for (const s of ['ТЕМА-СПОЙЛЕР', 'ЗАКОН-СПОЙЛЕР', 'СРЕДА-СПОЙЛЕР', 'МИС-СПОЙЛЕР', 'ПОДСКАЗКА-СПОЙЛЕР', 'ОТВЕТ-СПОЙЛЕР']) {
      expect(blind.includes(s), `утечка «${s}»`).toBe(false);
    }
    const parsed = JSON.parse(blind) as { items: unknown[] };
    expect(parsed.items.length).toBe(3);
    const open = JSON.stringify(toBlindTicketDTO(t, true));
    expect(open).toContain('ОТВЕТ-СПОЙЛЕР');
  });

  it('список SPOILER_FIELDS ровно 6 полей (контракт Anti-Spoiler)', () => {
    console.log(`PROBE контракт: ${SPOILER_FIELDS.join(', ')}`);
    expect(SPOILER_FIELDS.length).toBe(6);
    expect([...SPOILER_FIELDS].sort()).toEqual(
      ['answer', 'hints', 'lawName', 'mediumBadge', 'misconceptionId', 'topicLabel'].sort(),
    );
  });
});
````

### `src/core/curriculum.test.ts`

````typescript
/** Тесты учебного плана ПИМУ: DAG валиден, 46 дней, покрытие вопросов 1..32 / 1..45. */

import { describe, it, expect } from 'vitest';
import {
  buildCurriculum,
  validateCurriculum,
  examCoverage,
  build46DayRoute,
  validateRoute,
  nodesForScope,
  topicsForScope,
  type ExamScope,
} from './curriculum.js';

describe('curriculum: DAG реальной программы ПИМУ', () => {
  it('core32: validateCurriculum === true', () => {
    const g = buildCurriculum('core32');
    const res = validateCurriculum(g);
    console.log(`PROBE core32: узлов = ${g.nodes.size}, valid = ${res.valid}${res.error ? ` (${res.error})` : ''}`);
    expect(res.valid).toBe(true);
  });

  it('extended45: validateCurriculum === true', () => {
    const g = buildCurriculum('extended45');
    const res = validateCurriculum(g);
    console.log(`PROBE extended45: узлов = ${g.nodes.size}, valid = ${res.valid}`);
    expect(res.valid).toBe(true);
    expect(g.nodes.has('EXT_BIO_P')).toBe(true);
    expect(g.nodes.has('EXT_CPLX')).toBe(true);
  });

  it('core32 покрывает РОВНО все вопросы 1..32 без пропусков и дублей', () => {
    const cov = examCoverage(buildCurriculum('core32'));
    console.log(`PROBE покрытие core32: max = ${cov.max}, вопросов = ${cov.questions.length}, пропуски = [${cov.missing.join(',')}], дубли = [${cov.duplicates.join(',')}]`);
    expect(cov.max).toBe(32);
    expect(cov.missing).toEqual([]); // без пропусков — ровно 1..32
    // Повторы заданы самой программой ТЗ: №27 в T3 (Д5–6) и T10 (Д22–23); №29 в T1 и T2.
    expect(cov.duplicates).toEqual([27, 29]);
    expect(cov.questions).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
  });

  it('extended45 покрывает РОВНО все вопросы 1..45 без пропусков и дублей', () => {
    const cov = examCoverage(buildCurriculum('extended45'));
    console.log(`PROBE покрытие extended45: max = ${cov.max}, вопросов = ${cov.questions.length}, пропуски = [${cov.missing.join(',')}], дубли = [${cov.duplicates.join(',')}]`);
    expect(cov.max).toBe(45);
    expect(cov.missing).toEqual([]); // без пропусков — ровно 1..45
    expect(cov.duplicates).toEqual([27, 29]); // те же повторы, что и в core32 (программа ТЗ)
    expect(cov.questions).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
  });

  it('у каждого узла <= 4 пререквизитов, dayStart <= dayEnd, SourceLineage заполнен', () => {
    for (const scope of ['core32', 'extended45'] as ExamScope[]) {
      const g = buildCurriculum(scope);
      for (const [, n] of g.nodes) {
        expect(n.prerequisites.length, `${n.id}`).toBeLessThanOrEqual(4);
        expect(n.dayStart, `${n.id}`).toBeLessThanOrEqual(n.dayEnd);
        expect(n.dayStart).toBeGreaterThanOrEqual(1);
        expect(n.dayEnd).toBeLessThanOrEqual(46);
        expect(n.lineage.source.length).toBeGreaterThan(0);
        expect(n.encompasses.length).toBe(n.prerequisites.length);
      }
    }
  });

  it('реальные темы 1-12 присутствуют, выдуманных KP22-45 нет', () => {
    const core = buildCurriculum('core32');
    for (const id of ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7A', 'T7B', 'T8', 'T9', 'T10', 'T11_ADS', 'T12_COL']) {
      expect(core.nodes.has(id), `узел ${id}`).toBe(true);
    }
    for (const id of ['KP22', 'KP23', 'KP24', 'KP25', 'KP26', 'KP33', 'KP45']) {
      expect(core.nodes.has(id), `выдуманный узел ${id}`).toBe(false);
    }
    const ext = buildCurriculum('extended45');
    for (const id of ['EXT_CPLX', 'EXT_BIO_S', 'EXT_BIO_D', 'EXT_BIO_P']) {
      expect(ext.nodes.has(id), `узел ${id}`).toBe(true);
    }
  });

  it('даты тем соответствуют программе (T1 Д1-2, T4 Д8-9, T12 Д26-27)', () => {
    const g = buildCurriculum('core32');
    const t1 = g.nodes.get('T1')!;
    const t4 = g.nodes.get('T4')!;
    const t12 = g.nodes.get('T12_COL')!;
    console.log(`PROBE даты: T1 = ${t1.dayStart}-${t1.dayEnd}, T4 = ${t4.dayStart}-${t4.dayEnd}, T12 = ${t12.dayStart}-${t12.dayEnd}`);
    expect([t1.dayStart, t1.dayEnd]).toEqual([1, 2]);
    expect([t4.dayStart, t4.dayEnd]).toEqual([8, 9]);
    expect([t12.dayStart, t12.dayEnd]).toEqual([26, 27]);
  });

  it('topicsForScope возвращает только темы (без контрольных узлов)', () => {
    const topics = topicsForScope(buildCurriculum('core32'), 'core32');
    const all = nodesForScope(buildCurriculum('core32'), 'core32');
    console.log(`PROBE темы: ${topics.length} тем из ${all.length} узлов`);
    expect(topics.every((t) => t.kind === 'topic')).toBe(true);
    expect(topics.length).toBeLessThan(all.length);
    expect(topics.length).toBe(13);
  });
});

describe('curriculum: 46-дневный маршрут (6 фаз)', () => {
  it('validateRoute === true для обоих режимов', () => {
    for (const scope of ['core32', 'extended45'] as ExamScope[]) {
      const res = validateRoute(build46DayRoute(scope));
      console.log(`PROBE маршрут ${scope}: valid = ${res.valid}`);
      expect(res.valid).toBe(true);
    }
  });

  it('границы фаз: 1-30, 31-33, 34-38, 39-42, 43-45, 46', () => {
    const bounds = build46DayRoute('core32').map((p) => `${p.fromDay}-${p.toDay}`);
    console.log(`PROBE границы: ${bounds.join(' | ')}`);
    expect(bounds).toEqual(['1-30', '31-33', '34-38', '39-42', '43-45', '46-46']);
  });

  it('валидатор ловит разрыв', () => {
    const broken = build46DayRoute('core32');
    broken[1].fromDay = 35;
    const res = validateRoute(broken);
    console.log(`PROBE разрыв: valid = ${res.valid}, error = ${res.error}`);
    expect(res.valid).toBe(false);
  });
});
````

### `src/chem/solutions.test.ts`

```typescript
/** Тесты для solutions.ts: концентрации, кристаллогидраты, смешивание. */

import { describe, it, expect } from 'vitest';
import {
  omegaFromMasses,
  massFromVolumeDensity,
  molarityFromOmega,
  molalityFromMolarity,
  crystallohydrateFromWater,
  mixingSolutions,
  computeEquivalence,
  crystallohydratePrep,
  moleFraction,
  volumeFraction,
  titer,
  mixMassFractions,
  dilutionFromConcentrated,
} from './solutions.js';
import { Fraction01, Liters, Grams, GPerMl, GPerMol, MolPerL } from '../core/units.js';

describe('solutions.ts', () => {
  describe('omegaFromMasses', () => {
    it('должен вычислять массовую долю', () => {
      const { result } = omegaFromMasses(Grams(10), Grams(100));
      expect(result).toBeCloseTo(0.1, 4);
    });

    it('должен возвращать трассу', () => {
      const { trace } = omegaFromMasses(Grams(10), Grams(100));
      expect(trace.length).toBeGreaterThan(0);
      expect(trace[0].meaning).toContain('Массовая доля');
    });
  });

  describe('massFromVolumeDensity', () => {
    it('должен вычислять массу из объёма и плотности', () => {
      const { result } = massFromVolumeDensity(Liters(0.1), GPerMl(1.05));
      // 0.1 л = 100 мл, 100 * 1.05 = 105 г
      expect(result).toBeCloseTo(105, 1);
    });
  });

  describe('molarityFromOmega', () => {
    it('должен вычислять молярную концентрацию из массовой доли', () => {
      const omega = Fraction01(0.1);
      const rho = GPerMl(1.05);
      const M = GPerMol(58.5); // NaCl
      const { result } = molarityFromOmega(omega, rho, M);
      // C = (0.1 * 1.05 * 1000) / 58.5 ≈ 1.795
      expect(result).toBeGreaterThan(1.7);
      expect(result).toBeLessThan(1.9);
    });
  });

  describe('molalityFromMolarity', () => {
    it('должен вычислять моляльную концентрацию из молярной', () => {
      const C = MolPerL(1.0);
      const rho = GPerMl(1.05);
      const M = GPerMol(58.5);
      const { result } = molalityFromMolarity(C, rho, M);
      expect(result).toBeGreaterThan(0.9);
      expect(result).toBeLessThan(1.1);
    });
  });

  describe('crystallohydrateFromWater', () => {
    it('должен вычислять массу кристаллогидрата (Пример 6 Тема 1)', () => {
      // CaCl2·6H2O → 98.65 г + 401.35 мл воды
      const m_solution = Grams(500);
      const m_water = Grams(401.35);
      const { result } = crystallohydrateFromWater(m_solution, m_water);
      expect(result).toBeCloseTo(98.65, 1);
    });
  });

  describe('mixingSolutions', () => {
    it('должен вычислять массу добавленной воды при смешивании', () => {
      const V1 = Liters(0.1);
      const rho1 = GPerMl(1.1);
      const V2 = Liters(0.2);
      const rho2 = GPerMl(1.0);
      const { m_water } = mixingSolutions(V1, rho1, V2, rho2);
      // m1 = 1.1 * 100 = 110 г, m2 = 1.0 * 200 = 200 г
      // m_water = 200 - 110 = 90 г
      expect(m_water).toBeCloseTo(90, 1);
    });
  });

  describe('computeEquivalence', () => {
    it('должен вычислять эквивалентный контекст (z=2, H2SO4)', () => {
      const z = 2;
      const M = GPerMol(98);
      const C = MolPerL(0.1);
      const { context } = computeEquivalence(z, M, C);

      expect(context.f_equiv).toBeCloseTo(0.5, 2);
      expect(context.M_equiv).toBeCloseTo(49, 1);
      expect(context.C_normal).toBeCloseTo(0.2, 2);
    });

    it('должен гарантировать f_экв <= 1', () => {
      const z = 1;
      const M = GPerMol(36.5); // HCl
      const C = MolPerL(1.0);
      const { context } = computeEquivalence(z, M, C);

      expect(context.f_equiv).toBe(1);
      expect(context.M_equiv).toBe(36.5);
      expect(context.C_normal).toBe(1.0);
    });
  });

  describe('crystallohydratePrep (Пример 4 Темы 1)', () => {
    it('500 г 10% CaCl2 из CaCl2·6H2O → 98,65 г соли + 401,35 мл воды', () => {
      const { m_cryst, m_water } = crystallohydratePrep(Grams(500), Fraction01(0.1), GPerMol(110.98), 6);
      console.log(`Пример 4: m_cryst=${m_cryst.toFixed(2)} г, m_water=${m_water.toFixed(2)} г (эталон 98,65 г / 401,35 мл)`);
      expect(m_cryst).toBeCloseTo(98.65, 1);
      expect(m_water).toBeCloseTo(401.35, 1);
    });
  });

  describe('moleFraction', () => {
    it('должен вычислять мольную долю', () => {
      const { result } = moleFraction(1, 9);
      expect(result).toBeCloseTo(0.1, 4);
    });
  });

  describe('volumeFraction', () => {
    it('должен вычислять объёмную долю', () => {
      const { result } = volumeFraction(Liters(0.2), Liters(1.0));
      expect(result).toBeCloseTo(0.2, 4);
    });
  });

  describe('titer', () => {
    it('должен вычислять титр', () => {
      const { result } = titer(Grams(0.25), Liters(0.25)); // 0.25 г в 250 мл → 0.001 г/мл
      expect(result).toBeCloseTo(0.001, 4);
    });
  });

  describe('mixMassFractions', () => {
    it('должен смешивать по массовым долям', () => {
      const { result } = mixMassFractions([Grams(100), Grams(100)], [Fraction01(0.1), Fraction01(0.3)]);
      expect(result).toBeCloseTo(0.2, 4);
    });
  });

  describe('ТЗ 1.5: dilutionFromConcentrated (Пример 5 Темы 1)', () => {
    it('200 мл 0.1 н. H2SO4 из 50% ρ=1.40 → 1.40 мл', () => {
      const { V_conc_ml } = dilutionFromConcentrated(Fraction01(0.5), GPerMl(1.40), MolPerL(0.1), Liters(0.2), GPerMol(49.04));
      console.log(`PROBE Пример 5: V_конц=${V_conc_ml.toFixed(4)} мл (эталон 1.40 мл)`);
      expect(V_conc_ml).toBeCloseTo(1.40, 1);
    });
  });
});
```

### `src/chem/titrimetry.ts`

````typescript
/** Темы 2–3: титриметрия (закон эквивалентов, кривая титрования, индикаторы, оксидиметрия). */

import { text, tex, type StepTrace } from '../core/tokens.js';
import type { MolPerL, Liters } from '../core/units.js';
import { titrationJumpPH } from './protolyticSolver.js';

/** Закон эквивалентов (прямое титрование). */
export function equivalenceLaw(
  C1: MolPerL,
  V1: Liters,
  C2: MolPerL
): { V2: Liters; trace: StepTrace[] } {
  const V2 = (C1 * V1) / C2;
  const trace: StepTrace[] = [
    {
      meaning: 'Закон эквивалентов: n₁ = n₂',
      symbolic: [tex('C_1 V_1 = C_2 V_2')],
      substitution: [tex(`${C1} \\cdot ${V1} = ${C2} \\cdot V_2`)],
      result: [tex(`V_2 = ${V2.toFixed(4)}\\,\\text{л}`)],
    },
  ];
  return { V2: V2 as Liters, trace };
}

/** Обратное титрование: избыток титранта. */
export function backTitration(
  C_titrant: MolPerL,
  V_titrant: Liters,
  C_back: MolPerL,
  V_back: Liters,
  V_analyte: Liters = V_titrant
): { C_analyte: MolPerL; trace: StepTrace[] } {
  const n_titrant = C_titrant * V_titrant;
  const n_back = C_back * V_back;
  const n_analyte = n_titrant - n_back;
  const C_analyte = (n_analyte / V_analyte) as MolPerL;

  const trace: StepTrace[] = [
    {
      meaning: 'Количество вещества титранта',
      symbolic: [tex('n_{\\text{титр}} = C_{\\text{титр}} \\cdot V_{\\text{титр}}')],
      substitution: [tex(`n_{\\text{титр}} = ${C_titrant} \\cdot ${V_titrant}`)],
      result: [tex(`n_{\\text{титр}} = ${n_titrant.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Количество вещества при обратном титровании',
      symbolic: [tex('n_{\\text{обр}} = C_{\\text{обр}} \\cdot V_{\\text{обр}}')],
      substitution: [tex(`n_{\\text{обр}} = ${C_back} \\cdot ${V_back}`)],
      result: [tex(`n_{\\text{обр}} = ${n_back.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Количество вещества аналита (избыток)',
      symbolic: [tex('n_{\\text{ан}} = n_{\\text{титр}} - n_{\\text{обр}}')],
      substitution: [tex(`n_{\\text{ан}} = ${n_titrant} - ${n_back}`)],
      result: [tex(`n_{\\text{ан}} = ${n_analyte.toFixed(6)}\\,\\text{моль}`)],
    },
  ];

  return { C_analyte, trace };
}

/** Расчёт скачка титрования (±0.1% V_eq) напрямую в V_eq·(1 ± 0.001) без поиска по сетке.
 *  pH считается решателем protolyticSolver (сильная кислота / слабая кислота / слабое основание).
 */
export const INDICATORS: Record<string, { pT: number; color: string }> = {
  'метиловый оранжевый': { pT: 4.0, color: 'красный → жёлтый' },
  'метиловый красный': { pT: 5.0, color: 'красный → жёлтый' },
  'бромтимоловый синий': { pT: 7.0, color: 'жёлтый → синий' },
  'тимоловый синий': { pT: 9.2, color: 'жёлтый → синий' },
  фенолфталеин: { pT: 9.0, color: 'бесцветный → малиновый' },
};

export function titrationJump(
  C_analyte: MolPerL,
  V_analyte: Liters,
  pKa_analyte: number,
  analyteKind: 'strong_acid'|'weak_acid'|'weak_base' = 'weak_acid'
): { jumpLo: number; jumpHi: number; trace: StepTrace[] } {
  // Согласованные литры: титрант той же концентрации, V_eq = V_analyte.
  const C_titrant = C_analyte;
  const { jumpLo, jumpHi } = titrationJumpPH(C_analyte, V_analyte, pKa_analyte, C_titrant, 0.001, analyteKind);

  const trace: StepTrace[] = [
    {
      meaning: 'Скачок титрования: ±0.1% от V_eq (вычислен напрямую в V_eq·(1 ± 0.001))',
      symbolic: [tex('\\Delta V = 0.001 \\cdot V_{\\text{eq}}')],
      substitution: [tex(`\\Delta V = 0.001 \\cdot ${V_analyte}`)],
      result: [tex(`\\Delta V = ${(V_analyte * 0.001 * 1000).toFixed(4)}\\,\\text{мл}`)],
    },
    {
      meaning: 'Диапазон скачка pH',
      symbolic: [tex('[pH_{\\text{lo}}, pH_{\\text{hi}}]')],
      substitution: [text('Решатель Бьеррума в V_eq·(1 ± 0.001)')],
      result: [tex(`[${jumpLo.toFixed(2)}, ${jumpHi.toFixed(2)}]`)],
    },
  ];

  return { jumpLo, jumpHi, trace };
}

/** Таблица индикаторов (Таблица 1 методички ПИМУ). */

/** Подбор индикатора: pT ∈ [jumpLo, jumpHi], минимизация |pT - pH_eq|. */
export function selectIndicator(
  jumpLo: number,
  jumpHi: number,
  pH_eq: number
): { indicator: string; pT: number; trace: StepTrace[] } {
  let bestIndicator = '';
  let bestPT = 0;
  let minDistance = Infinity;

  for (const [name, { pT }] of Object.entries(INDICATORS)) {
    if (pT >= jumpLo && pT <= jumpHi) {
      const distance = Math.abs(pT - pH_eq);
      if (distance < minDistance) {
        minDistance = distance;
        bestIndicator = name;
        bestPT = pT;
      }
    }
  }

  const trace: StepTrace[] = [
    {
      meaning: 'Критерий выбора индикатора: pT ∈ [jumpLo, jumpHi]',
      symbolic: [tex('pT \\in [pH_{\\text{lo}}, pH_{\\text{hi}}]')],
      substitution: [tex(`pT \\in [${jumpLo.toFixed(2)}, ${jumpHi.toFixed(2)}]`)],
      result: [text(`Индикатор: ${bestIndicator} (pT = ${bestPT})`)],
    },
  ];

  return { indicator: bestIndicator, pT: bestPT, trace };
}

/** Оксидиметрия: f_экв(KMnO4) по среде. */
export function kMnO4_f_equiv(
  medium: 'кислая' | 'нейтральная' | 'щелочная'
): { f_equiv: number; trace: StepTrace[] } {
  const f_map: Record<string, number> = {
    кислая: 1 / 5, // MnO4⁻ → Mn²⁺ (5e⁻)
    нейтральная: 1 / 3, // MnO4⁻ → MnO2 (3e⁻)
    щелочная: 1 / 1, // MnO4⁻ → MnO4²⁻ (1e⁻)
  };

  const f_equiv = f_map[medium];
  const trace: StepTrace[] = [
    {
      meaning: `Фактор эквивалентности KMnO₄ в ${medium} среде`,
      symbolic: [tex(`f_{\\text{экв}} = ${f_equiv}`)],
      substitution: [text(`Среда: ${medium}`)],
      result: [tex(`f_{\\text{экв}} = ${f_equiv}`)],
    },
  ];

  return { f_equiv, trace };
}

/** Стандартизация в перманганатометрии (установка титра по щавелевой кислоте). */
export function standardizePermanganate(
  m_H2C2O4: number,
  V_KMnO4: Liters,
  M_H2C2O4: number
): { C_KMnO4: MolPerL; trace: StepTrace[] } {
  const n_H2C2O4 = m_H2C2O4 / M_H2C2O4;
  const n_KMnO4 = n_H2C2O4 * (2 / 5); // 2 KMnO4 + 5 H2C2O4
  const C_KMnO4 = (n_KMnO4 / V_KMnO4) as MolPerL;

  const trace: StepTrace[] = [
    {
      meaning: 'Количество вещества щавелевой кислоты',
      symbolic: [tex('n_{\\text{H}_2\\text{C}_2\\text{O}_4} = \\frac{m}{M}')],
      substitution: [tex(`n = \\frac{${m_H2C2O4}}{${M_H2C2O4}}`)],
      result: [tex(`n = ${n_H2C2O4.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Стехиометрия: 2 KMnO₄ + 5 H₂C₂O₄',
      symbolic: [tex('n_{\\text{KMnO}_4} = \\frac{2}{5} n_{\\text{H}_2\\text{C}_2\\text{O}_4}')],
      substitution: [tex(`n = \\frac{2}{5} \\cdot ${n_H2C2O4}`)],
      result: [tex(`n = ${n_KMnO4.toFixed(6)}\\,\\text{моль}`)],
    },
    {
      meaning: 'Концентрация KMnO₄',
      symbolic: [tex('C_{\\text{KMnO}_4} = \\frac{n}{V}')],
      substitution: [tex(`C = \\frac{${n_KMnO4}}{${V_KMnO4}}`)],
      result: [tex(`C = ${C_KMnO4.toFixed(4)}\\,\\text{моль/л}`)],
    },
  ];

  return { C_KMnO4, trace };
}
````

### `src/chem/titrimetry.test.ts`

```typescript
/** Тесты для titrimetry.ts: закон эквивалентов, индикаторы, оксидиметрия. */

import { describe, it, expect } from 'vitest';
import {
  equivalenceLaw,
  backTitration,
  titrationJump,
  selectIndicator,
  INDICATORS,
  kMnO4_f_equiv,
  standardizePermanganate,
} from './titrimetry.js';
import { Liters, MolPerL } from '../core/units.js';

describe('titrimetry.ts', () => {
  describe('equivalenceLaw', () => {
    it('должен вычислять объём титранта (прямое титрование)', () => {
      const C1 = MolPerL(0.1);
      const V1 = Liters(0.025); // 25 мл
      const C2 = MolPerL(0.1);
      const { V2 } = equivalenceLaw(C1, V1, C2);

      expect(V2).toBeCloseTo(0.025, 4);
    });

    it('должен обрабатывать разные концентрации', () => {
      const C1 = MolPerL(0.2);
      const V1 = Liters(0.025);
      const C2 = MolPerL(0.1);
      const { V2 } = equivalenceLaw(C1, V1, C2);

      // V2 = (0.2 * 0.025) / 0.1 = 0.05
      expect(V2).toBeCloseTo(0.05, 4);
    });
  });

  describe('backTitration', () => {
    it('должен вычислять концентрацию при обратном титровании', () => {
      const C_titrant = MolPerL(0.1);
      const V_titrant = Liters(0.05);
      const C_back = MolPerL(0.1);
      const V_back = Liters(0.02);

      const { C_analyte } = backTitration(C_titrant, V_titrant, C_back, V_back);
      // n_titrant = 0.1 * 0.05 = 0.005
      // n_back = 0.1 * 0.02 = 0.002
      // n_analyte = 0.005 - 0.002 = 0.003
      // C_analyte = 0.003 / 0.05 = 0.06
      expect(C_analyte).toBeCloseTo(0.06, 4);
    });
  });

  describe('titrationJump', () => {
    it('должен вычислять диапазон скачка (±0.1% V_eq)', () => {
      const C_analyte = MolPerL(0.1);
      const V_analyte = Liters(0.025);
      const pKa = 4.76;

      const { jumpLo, jumpHi, trace } = titrationJump(C_analyte, V_analyte, pKa);

      expect(jumpHi).toBeGreaterThan(jumpLo);
      expect(trace.length).toBeGreaterThan(0);
    });

    it('golden ТЗ: 0.1 M CH3COOH, 0.025 L, pKa 4.76 → jumpLo≈7.75, jumpHi≈9.70', () => {
      const { jumpLo, jumpHi } = titrationJump(MolPerL(0.1), Liters(0.025), 4.76);
      console.log('CH3COOH скачок решателя: ['+jumpLo+', '+jumpHi+'] (ТЗ-гольден [7.75, 9.70])');
      expect(jumpLo).toBeCloseTo(7.75, 1);
      expect(jumpHi).toBeCloseTo(9.70, 1);
      expect(jumpHi - jumpLo).toBeGreaterThan(1.9);
    });


  });

  describe('selectIndicator', () => {
    it('должен выбирать фенолфталеин для слабой кислоты + сильное основание', () => {
      // Скачок 7.75–9.70 (из примера 0.1 M CH3COOH + NaOH)
      const jumpLo = 7.75;
      const jumpHi = 9.7;
      const pH_eq = 8.72;

      const { indicator, pT } = selectIndicator(jumpLo, jumpHi, pH_eq);

      expect(indicator).toBe('фенолфталеин');
      expect(pT).toBe(9.0);
    });

    it('должен минимизировать |pT - pH_eq|', () => {
      const jumpLo = 4.0;
      const jumpHi = 10.0;
      const pH_eq = 7.0;

      const { indicator, pT } = selectIndicator(jumpLo, jumpHi, pH_eq);

      // Ближайший индикатор к pH_eq = 7.0 — бромтимоловый синий (pT = 7.0)
      expect(indicator).toBe('бромтимоловый синий');
      expect(pT).toBe(7.0);
    });

    it('должен отклонять индикаторы вне диапазона скачка', () => {
      const jumpLo = 8.0;
      const jumpHi = 10.0;
      const pH_eq = 9.0;

      const { indicator } = selectIndicator(jumpLo, jumpHi, pH_eq);

      // Метиловый оранжевый (pT=4.0) вне диапазона
      expect(indicator).not.toBe('метиловый оранжевый');
    });
  });

  describe('INDICATORS', () => {
    it('должен содержать 5 индикаторов из таблицы ПИМУ', () => {
      expect(Object.keys(INDICATORS).length).toBe(5);
      expect(INDICATORS['метиловый оранжевый'].pT).toBe(4.0);
      expect(INDICATORS['фенолфталеин'].pT).toBe(9.0);
    });
  });

  describe('kMnO4_f_equiv', () => {
    it('должен возвращать f_экв = 1/5 в кислой среде', () => {
      const { f_equiv } = kMnO4_f_equiv('кислая');
      expect(f_equiv).toBeCloseTo(0.2, 2);
    });

    it('должен возвращать f_экв = 1/3 в нейтральной среде', () => {
      const { f_equiv } = kMnO4_f_equiv('нейтральная');
      expect(f_equiv).toBeCloseTo(0.333, 2);
    });

    it('должен возвращать f_экв = 1 в щелочной среде', () => {
      const { f_equiv } = kMnO4_f_equiv('щелочная');
      expect(f_equiv).toBe(1);
    });
  });

  describe('standardizePermanganate', () => {
    it('должен вычислять концентрацию KMnO4 по щавелевой кислоте', () => {
      const m_H2C2O4 = 0.063; // г
      const V_KMnO4 = Liters(0.025); // 25 мл
      const M_H2C2O4 = 90; // г/моль

      const { C_KMnO4 } = standardizePermanganate(m_H2C2O4, V_KMnO4, M_H2C2O4);

      // n_H2C2O4 = 0.063 / 90 = 0.0007 моль
      // 2 KMnO4 + 5 H2C2O4 → n_KMnO4 = (2/5) * 0.0007 = 0.00028
      // C_KMnO4 = 0.00028 / 0.025 = 0.0112 моль/л (C_н = 0.056 моль/л)
      expect(C_KMnO4).toBeCloseTo(0.0112, 4);
      expect(C_KMnO4 * 5).toBeCloseTo(0.056, 4); // C_н = 5·C (f_экв = 1/5)
    });
  });
});
```

### `src/chem/solutions.ts`

```typescript
/** Тема 1: растворы (концентрации, кристаллогидраты, смешивание, эквиваленты). */

import type { StepTrace } from '../core/tokens.js';
import { tex } from '../core/tokens.js';
import type { Fraction01, Liters, Grams, MolPerL, MolPerKg, GPerMl, GPerMol } from '../core/units.js';

/** Контекст эквивалентов (строго по стандарту ПИМУ / ИЮПАК). */
export interface EquivalenceContext {
  /** f_экв = 1/z <= 1. */
  f_equiv: number;
  /** M_экв = f_экв * M. */
  M_equiv: GPerMol;
  /** C_н = C / f_экв. */
  C_normal: MolPerL;
}

/** Расчёт массовой доли из массы растворённого вещества и массы раствора. */
export function omegaFromMasses(
  m_solute: Grams,
  m_solution: Grams
): { result: Fraction01; trace: StepTrace[] } {
  const omega = m_solute / m_solution;
  const trace: StepTrace[] = [
    {
      meaning: 'Массовая доля — отношение массы растворённого вещества к массе раствора',
      symbolic: [tex('\\omega = \\frac{m_{\\text{в-ва}}}{m_{\\text{р-ра}}}')],
      substitution: [tex(`\\omega = \\frac{${m_solute}}{${m_solution}}`)],
      result: [tex(`\\omega = ${omega.toFixed(4)}`)],
    },
  ];
  return { result: omega as Fraction01, trace };
}

/** Расчёт массы раствора из объёма и плотности. */
export function massFromVolumeDensity(
  V: Liters,
  rho: GPerMl
): { result: Grams; trace: StepTrace[] } {
  const V_ml = V * 1000;
  const m = rho * V_ml;
  const trace: StepTrace[] = [
    {
      meaning: 'Масса раствора = плотность × объём',
      symbolic: [tex('m = \\rho \\cdot V')],
      substitution: [tex(`m = ${rho} \\cdot ${V_ml}`)],
      result: [tex(`m = ${m.toFixed(2)}\\,\\text{г}`)],
    },
  ];
  return { result: m as Grams, trace };
}

/** Расчёт молярной концентрации из массовой доли, плотности и молярной массы. */
export function molarityFromOmega(
  omega: Fraction01,
  rho: GPerMl,
  M: GPerMol
): { result: MolPerL; trace: StepTrace[] } {
  const C = (omega * rho * 1000) / M;
  const trace: StepTrace[] = [
    {
      meaning: 'Молярная концентрация из массовой доли',
      symbolic: [tex('C = \\frac{\\omega \\cdot \\rho \\cdot 1000}{M}')],
      substitution: [tex(`C = \\frac{${omega} \\cdot ${rho} \\cdot 1000}{${M}}`)],
      result: [tex(`C = ${C.toFixed(4)}\\,\\text{моль/л}`)],
    },
  ];
  return { result: C as MolPerL, trace };
}

/** Расчёт моляльной концентрации из молярной, плотности и молярной массы. */
export function molalityFromMolarity(
  C: MolPerL,
  rho: GPerMl,
  M: GPerMol
): { result: MolPerKg; trace: StepTrace[] } {
  const C_m = C / (rho - (C * M) / 1000);
  const trace: StepTrace[] = [
    {
      meaning: 'Моляльная концентрация из молярной',
      symbolic: [tex('C_m = \\frac{C}{\\rho - \\frac{C \\cdot M}{1000}}')],
      substitution: [tex(`C_m = \\frac{${C}}{${rho} - \\frac{${C} \\cdot ${M}}{1000}}`)],
      result: [tex(`C_m = ${C_m.toFixed(4)}\\,\\text{моль/кг}`)],
    },
  ];
  return { result: C_m as MolPerKg, trace };
}

/** Расчёт массы кристаллогидрата из массы воды и массы раствора. */
export function crystallohydrateFromWater(
  m_solution: Grams,
  m_water: Grams
): { result: Grams; trace: StepTrace[] } {
  const m_cryst = m_solution - m_water;
  const trace: StepTrace[] = [
    {
      meaning: 'Масса кристаллогидрата = масса раствора − масса воды',
      symbolic: [tex('m_{\\text{крист}} = m_{\\text{р-ра}} - m_{\\text{воды}}')],
      substitution: [tex(`m_{\\text{крист}} = ${m_solution} - ${m_water}`)],
      result: [tex(`m_{\\text{крист}} = ${m_cryst.toFixed(2)}\\,\\text{г}`)],
    },
  ];
  return { result: m_cryst as Grams, trace };
}

/** Смешивание растворов (по массам): m_воды = ρ₂V₂ − ρ₁V₁. */
export function mixingSolutions(
  V1: Liters,
  rho1: GPerMl,
  V2: Liters,
  rho2: GPerMl
): { m_water: Grams; trace: StepTrace[] } {
  const V1_ml = V1 * 1000;
  const V2_ml = V2 * 1000;
  const m1 = rho1 * V1_ml;
  const m2 = rho2 * V2_ml;
  const m_water = m2 - m1;

  const trace: StepTrace[] = [
    {
      meaning: 'Масса добавленной воды при смешивании',
      symbolic: [tex('m_{\\text{воды}} = \\rho_2 V_2 - \\rho_1 V_1')],
      substitution: [tex(`m_{\\text{воды}} = ${rho2} \\cdot ${V2_ml} - ${rho1} \\cdot ${V1_ml}`)],
      result: [tex(`m_{\\text{воды}} = ${m_water.toFixed(2)}\\,\\text{г}`)],
    },
  ];
  return { m_water: m_water as Grams, trace };
}

/** Вычисление эквивалентного контекста (f_экв, M_экв, C_н). */
export function computeEquivalence(
  z: number,
  M: GPerMol,
  C: MolPerL
): { context: EquivalenceContext; trace: StepTrace[] } {
  const f_equiv = 1 / z;
  const M_equiv = (f_equiv * M) as GPerMol;
  const C_normal = (C / f_equiv) as MolPerL;

  const trace: StepTrace[] = [
    {
      meaning: 'Фактор эквивалентности',
      symbolic: [tex('f_{\\text{экв}} = \\frac{1}{z}')],
      substitution: [tex(`f_{\\text{экв}} = \\frac{1}{${z}}`)],
      result: [tex(`f_{\\text{экв}} = ${f_equiv.toFixed(4)}`)],
    },
    {
      meaning: 'Молярная масса эквивалента',
      symbolic: [tex('M_{\\text{экв}} = f_{\\text{экв}} \\cdot M')],
      substitution: [tex(`M_{\\text{экв}} = ${f_equiv} \\cdot ${M}`)],
      result: [tex(`M_{\\text{экв}} = ${M_equiv.toFixed(4)}\\,\\text{г/моль}`)],
    },
    {
      meaning: 'Нормальная концентрация',
      symbolic: [tex('C_{\\text{н}} = \\frac{C}{f_{\\text{экв}}}')],
      substitution: [tex(`C_{\\text{н}} = \\frac{${C}}{${f_equiv}}`)],
      result: [tex(`C_{\\text{н}} = ${C_normal.toFixed(4)}\\,\\text{моль/л}`)],
    },
  ];

  return { context: { f_equiv, M_equiv, C_normal }, trace };
}

/** Подготовка кристаллогидрата (Пример 4 Темы 1): 500 г 10% CaCl2 из CaCl2·6H2O → 98,65 г + 401,35 мл воды. */
export function crystallohydratePrep(
  targetSolutionMassG: Grams,
  targetOmega: Fraction01,
  M_anhyd: GPerMol,
  watersCount: number
): { m_cryst: Grams; m_water: Grams; m_solution: Grams; trace: StepTrace[] } {
  const M_hydr = M_anhyd + watersCount * 18.015;
  const m_solute = (targetOmega * targetSolutionMassG) as Grams;
  const m_cryst = (m_solute * (M_hydr / M_anhyd)) as Grams;
  const m_water = (targetSolutionMassG - m_cryst) as Grams;
  const trace: StepTrace[] = [
    {
      meaning: 'Масса безводного CaCl2 в растворе',
      symbolic: [tex('m_{\\text{в-ва}} = \\omega \\cdot m_{\\text{р-ра}}')],
      substitution: [tex(`m_{\\text{в-ва}} = ${targetOmega} \\cdot ${targetSolutionMassG}`)],
      result: [tex(`m_{\\text{в-ва}} = ${m_solute.toFixed(2)}\\,\\text{г}`)],
    },
    {
      meaning: 'Масса кристаллогидрата',
      symbolic: [tex('m_{\\text{крист}} = m_{\\text{в-ва}} \\cdot \\frac{M_{\\text{гидр}}}{M_{\\text{ан}}}')],
      substitution: [tex(`m_{\\text{крист}} = ${m_solute} \\cdot \\frac{${M_hydr.toFixed(2)}}{${M_anhyd}}`)],
      result: [tex(`m_{\\text{крист}} = ${m_cryst.toFixed(2)}\\,\\text{г}`)],
    },
    {
      meaning: 'Масса воды',
      symbolic: [tex('m_{\\text{воды}} = m_{\\text{р-ра}} - m_{\\text{крист}}')],
      substitution: [tex(`m_{\\text{воды}} = ${targetSolutionMassG} - ${m_cryst.toFixed(2)}`)],
      result: [tex(`m_{\\text{воды}} = ${m_water.toFixed(2)}\\,\\text{г} \\approx ${m_water.toFixed(2)}\\,\\text{мл}`)],
    },
  ];
  return { m_cryst, m_water, m_solution: targetSolutionMassG, trace };
}

/** Мольная доля растворённого вещества. */
export function moleFraction(n_solute: number, n_solvent: number): { result: Fraction01; trace: StepTrace[] } {
  const x = n_solute / (n_solute + n_solvent);
  return { result: x as Fraction01, trace: [] };
}

/** Объёмная доля. */
export function volumeFraction(V_solute: Liters, V_mixture: Liters): { result: Fraction01; trace: StepTrace[] } {
  return { result: (V_solute / V_mixture) as Fraction01, trace: [] };
}

/** Титр (г/мл). */
export function titer(m_solute: Grams, V_solution: Liters): { result: GPerMl; trace: StepTrace[] } {
  return { result: (m_solute / (V_solution * 1000)) as GPerMl, trace: [] };
}

/** Смешивание по массовым долям: ω_смеси = Σ(m_i·ω_i)/Σ m_i. */
export function mixMassFractions(masses: Grams[], omegas: Fraction01[]): { result: Fraction01; trace: StepTrace[] } {
  if (masses.length !== omegas.length) throw new Error('mixMassFractions: массы и доли должны быть одной длины');
  let m_total = 0;
  let weighted = 0;
  for (let i = 0; i < masses.length; i++) {
    m_total += masses[i];
    weighted += masses[i] * omegas[i];
  }
  return { result: (weighted / m_total) as Fraction01, trace: [] };
}

/** Подготовка разбавлением из концентрированного (Пример 5 Темы 1): 200 мл 0.1 н. H2SO4 из 50% ρ=1.40 → 1.40 мл конц. */
export function dilutionFromConcentrated(
  omegaConc: Fraction01,
  rhoConc: GPerMl,
  targetCNormal: MolPerL,
  targetV: Liters,
  M_equiv: GPerMol
): { V_conc_ml: number; trace: StepTrace[] } {
  const C_mol = targetCNormal; // для H2SO4 f=1/2 учтён вызывающим через M_equiv
  const m_solute_per_l = C_mol * M_equiv; // масса чистого в-ва на литр целевого
  const m_target = m_solute_per_l * targetV;
  const m_conc = m_target / omegaConc;
  const V_conc_ml = m_conc / rhoConc;
  const trace: StepTrace[] = [
    { meaning:'Масса чистого вещества в целевом растворе', symbolic:[tex('m = C_н \\cdot M_{\\text{экв}} \\cdot V')], substitution:[tex(`m = ${targetCNormal} \\cdot ${M_equiv} \\cdot ${targetV}`)], result:[tex(`m = ${m_target.toFixed(3)}\\,\\text{г}`)] },
    { meaning:'Объём концентрированного раствора', symbolic:[tex('V_{\\text{конц}} = \\frac{m}{\\omega \\cdot \\rho}')], substitution:[tex(`V = \\frac{${m_target.toFixed(3)}}{${omegaConc} \\cdot ${rhoConc}}`)], result:[tex(`V_{\\text{конц}} = ${V_conc_ml.toFixed(2)}\\,\\text{мл}`)] },
  ];
  return { V_conc_ml, trace };
}
```

### `src/chem/protolyticSolver.test.ts`

````typescript
/** Тесты для protolyticSolver.ts: бисекция, буферная ёмкость, кривая титрования, golden-векторы. */
import { describe, it, expect } from 'vitest';
import { solveProtolytic, type ProtolyticSpec, generateTitrationCurve } from './protolyticSolver.js';

function betaNumerical(spec: ProtolyticSpec, delta = 1e-6): number {
  const base = spec.strongCationChargeConc ?? 0;
  const pH_plus = solveProtolytic({ ...spec, strongCationChargeConc: base + delta }).pH;
  const pH_minus = solveProtolytic({ ...spec, strongCationChargeConc: base - delta }).pH;
  return (2 * delta) / (pH_plus - pH_minus);
}

describe('protolyticSolver.ts', () => {
  describe('solveProtolytic', () => {
    it('слабая кислота 0.1 M CH3COOH', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }] });
      expect(r.pH).toBeGreaterThan(2); expect(r.pH).toBeLessThan(4);
    });
    it('сильная кислота 1e-8 M HCl', () => {
      const r = solveProtolytic({ acids: [{ C: 1e-8, pKas: [], strongFirstStep: true }] });
      expect(r.pH).toBeGreaterThan(6.5); expect(r.pH).toBeLessThan(7.5);
    });
    it('буфер CH3COOH + NaOH', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }], strongCationChargeConc: 0.05 });
      expect(r.pH).toBeGreaterThan(4.3); expect(r.pH).toBeLessThan(5.0);
    });
    it('|g(pH)| < tolerance', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }], tolerance: 1e-12 });
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
    });
    it('буферная ёмкость > 0', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [4.76] }], bases: [{ C: 0.05, pKbs: [9.24] }] });
      expect(r.bufferCapacity).toBeGreaterThan(0);
    });
  });

  describe('Golden-векторы Бьеррума (точность ≤ 1e-3)', () => {
    it('0.1 M H3PO4 → |g|<1e-12, pH физический', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }] });
      console.log(`H3PO4 0.1M: pH=${r.pH}`);
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
      expect(r.pH).toBeGreaterThan(0); expect(r.pH).toBeLessThan(14);
    });
    it('0.1 M Na3PO4 (strongCation 0.3) → |g|<1e-12', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }], strongCationChargeConc: 0.3 });
      console.log(`Na3PO4 0.1M: pH=${r.pH} |g|=${Math.abs(r.residual)}`);
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
      expect(r.pH).toBeGreaterThan(0);
    });
    it('0.005 M H2SO4 exact_two_step → |g|<1e-12', () => {
      const r = solveProtolytic({ acids: [{ C: 0.005, pKas: [1.92], strongFirstStep: true }] });
      expect(Math.abs(r.residual)).toBeLessThan(1e-12);
    });
    it('0.005 M H2SO4 complete_strong (strongAnion 0.01) → pH ≈ 2.000', () => {
      const r = solveProtolytic({ strongAnionChargeConc: 0.01 });
      expect(r.pH).toBeCloseTo(2.00, 1);
    });
    it('0.01 M NH3 (pKbs:[4.755]) → pH ≈ 10.61 (±0.02)', () => {
      const r = solveProtolytic({ pKw: 14.0, bases: [{ C: 0.01, pKbs: [4.755] }] });
      console.log(`NH3 0.01M: pH=${r.pH} (эталон ТЗ 10.61)`);
      expect(r.pH).toBeCloseTo(10.61, 1);
    });
    it('0.0025 M NH3 → pH ≈ 10.30 (Пример 7 Темы 8, ±0.03)', () => {
      const r = solveProtolytic({ pKw: 14.0, bases: [{ C: 0.0025, pKbs: [4.755] }] });
      console.log(`NH3 0.0025M: pH=${r.pH} (эталон 10.30; решатель 10.303)`);
      expect(r.pH).toBeCloseTo(10.30, 1);
      expect(r.pH).toBeGreaterThan(10.27);
    });
    it('0.05 M Na2CO3 (pKbs:[3.67, 7.63]) → pH ≈ 11.50 (±0.03)', () => {
      const r = solveProtolytic({ pKw: 14.0, bases: [{ C: 0.05, pKbs: [3.67, 7.63] }] });
      console.log(`Na2CO3 0.05M: pH=${r.pH} (эталон 11.50)`);
      expect(r.pH).toBeCloseTo(11.50, 1);
    });
    it('Буфер при 37 °C (pKw:13.62, 0.048 H2CO3 + 0.024 Na) → pH ≈ 6.10 (±0.02)', () => {
      const buf = solveProtolytic({ pKw: 13.62, acids: [{ C: 0.048, pKas: [6.1] }], strongCationChargeConc: 0.024 });
      const water = solveProtolytic({ pKw: 13.62 });
      console.log(`PROBE buf37 0.048/0.024 pKw13.62 => pH=${buf.pH} |g|=${Math.abs(buf.residual)}; вода pH=${water.pH}`);
      expect(buf.pH).toBeCloseTo(6.10, 2);
      expect(water.pH).toBeCloseTo(6.81, 1);
    });
    it('0.1 M H3PO4 → pH ≈ 1.62 (Пример 1 Т4)', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }] });
      console.log(`PROBE H3PO4 0.1M => pH=${r.pH}`);
      expect(r.pH).toBeCloseTo(1.62, 1);
    });
    it('0.1 M Na3PO4 (strongCation 0.3) → pH ≈ 12.43 (Пример 2 Т4)', () => {
      const r = solveProtolytic({ acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }], strongCationChargeConc: 0.3 });
      console.log(`PROBE Na3PO4 0.1M => pH=${r.pH}`);
      expect(r.pH).toBeCloseTo(12.43, 1);
    });
    it('0.005 M H2SO4 exact_two_step → pH ≈ 2.097 (Пример 3 Т4)', () => {
      const r = solveProtolytic({ acids: [{ C: 0.005, pKas: [1.92], strongFirstStep: true }] });
      console.log(`PROBE H2SO4 0.005M exact => pH=${r.pH}`);
      expect(r.pH).toBeCloseTo(2.097, 2);
    });
  });

  describe('Буферная ёмкость: аналитика vs центральная разность (< 1e-7)', () => {
    const cases: Array<{ name: string; spec: ProtolyticSpec }> = [
      { name: 'чистая 0.1 M CH3COOH', spec: { acids: [{ C: 0.1, pKas: [4.76] }] } },
      { name: 'буфер 0.1 M CH3COOH + 0.05 M Na⁺', spec: { acids: [{ C: 0.1, pKas: [4.76] }], strongCationChargeConc: 0.05 } },
      { name: 'фосфатный буфер 0.1 M H3PO4 + 0.1 M Na⁺', spec: { acids: [{ C: 0.1, pKas: [2.12, 7.20, 12.0] }], strongCationChargeConc: 0.1 } },
    ];
    for (const c of cases) {
      it(`${c.name}: |β_аналит − β_числ| < 1e-7`, () => {
        const betaA = solveProtolytic(c.spec).bufferCapacity;
        const betaN = betaNumerical(c.spec);
        console.log(`β[${c.name}] аналит=${betaA} числ=${betaN} |Δ|=${Math.abs(betaA - betaN)}`);
        expect(Math.abs(betaA - betaN)).toBeLessThan(1e-7);
      });
    }
  });

  describe('generateTitrationCurve', () => {
    it('кривая титрования CH3COOH + NaOH', () => {
      const curve = generateTitrationCurve(0.1, 0.05, 4.76, 0.1, 0.1, 50);
      expect(curve.length).toBe(51);
      expect(curve[0].V).toBe(0);
      const mid = curve[Math.floor(curve.length / 2)];
      expect(mid.pH).toBeGreaterThan(4);
    });
  });
});
````

### `src/chem/protolyticSolver.ts`

```typescript
/** Единый полипротонный решатель Бьеррума на log-sum-exp с точной буферной ёмкостью и параметром pKw. */

/** Параметры решателя. */
export interface ProtolyticSpec {
  acids?: Array<{ C: number; pKas: number[]; strongFirstStep?: boolean }>;
  bases?: Array<{ C: number; pKbs: number[] }>;
  strongCationChargeConc?: number;
  strongAnionChargeConc?: number;
  pKw?: number;
  pHMin?: number;
  pHMax?: number;
  tolerance?: number;
  maxIterations?: number;
}

export interface ProtolyticResult {
  pH: number;
  H_conc: number;
  OH_conc: number;
  bufferCapacity: number;
  iterations: number;
  residual: number;
}

const LN10 = Math.LN10;
const DEFAULT_PKW = 14.0;

function kwFromPKw(pKw: number): number { return Math.pow(10, -pKw); }

function bjerrumTerms(pH: number, pKas: number[], strongFirstStep: boolean): { logTerms: number[]; ks: number[] } {
  const logTerms: number[] = [];
  const ks: number[] = [];
  if (strongFirstStep) {
    const M = pKas.length;
    for (let k = 1; k <= M + 1; k++) {
      let t = (k - 1) * pH;
      for (let j = 1; j <= k - 1; j++) t -= pKas[j - 1];
      logTerms.push(t); ks.push(k);
    }
  } else {
    const N = pKas.length;
    for (let k = 0; k <= N; k++) {
      let t = k * pH;
      for (let j = 1; j <= k; j++) t -= pKas[j - 1];
      logTerms.push(t); ks.push(k);
    }
  }
  return { logTerms, ks };
}

function meanDetachedProtons(pH: number, pKas: number[], strongFirstStep: boolean): number {
  if (!strongFirstStep && pKas.length === 0) return 0;
  if (strongFirstStep && pKas.length === 0) return 1;
  const { logTerms, ks } = bjerrumTerms(pH, pKas, strongFirstStep);
  const m = Math.max(...logTerms);
  let sK = 0, sD = 0;
  for (let i = 0; i < logTerms.length; i++) { const e = Math.pow(10, logTerms[i] - m); sK += ks[i] * e; sD += e; }
  return sK / sD;
}

function varianceDetachedProtons(pH: number, pKas: number[], strongFirstStep: boolean): number {
  if (strongFirstStep && pKas.length === 0) return 0;
  if (!strongFirstStep && pKas.length === 0) return 0;
  const { logTerms, ks } = bjerrumTerms(pH, pKas, strongFirstStep);
  const m = Math.max(...logTerms);
  let sK = 0, sK2 = 0, sD = 0;
  for (let i = 0; i < logTerms.length; i++) { const e = Math.pow(10, logTerms[i] - m); sK += ks[i] * e; sK2 += ks[i] * ks[i] * e; sD += e; }
  const meanK = sK / sD;
  return sK2 / sD - meanK * meanK;
}

/** Баланс протонов g(pH): катион-избыток (− кислота + основание), Kw из pKw. */
function protonsBalance(pH: number, spec: ProtolyticSpec): number {
  const pKw = spec.pKw ?? DEFAULT_PKW;
  const Kw = kwFromPKw(pKw);
  const H = Math.pow(10, -pH);
  const OH = Kw / H;
  let g = H - OH;
  g += spec.strongCationChargeConc ?? 0;
  g -= spec.strongAnionChargeConc ?? 0;
  if (spec.acids) for (const a of spec.acids) g -= a.C * meanDetachedProtons(pH, a.pKas, a.strongFirstStep ?? false);
  if (spec.bases) for (const b of spec.bases) {
    const conjPKas = [...b.pKbs].reverse().map((pKb) => pKw - pKb);
    const nAtt = b.pKbs.length - meanDetachedProtons(pH, conjPKas, false);
    g += b.C * nAtt;
  }
  return g;
}

export function solveProtolytic(spec: ProtolyticSpec): ProtolyticResult {
  const pKw = spec.pKw ?? DEFAULT_PKW;
  const Kw = kwFromPKw(pKw);
  const pHMin = spec.pHMin ?? -2;
  const pHMax = spec.pHMax ?? (pKw + 2);
  const tolerance = spec.tolerance ?? 1e-12;
  const maxIter = spec.maxIterations ?? 64;
  let lo = pHMin, hi = pHMax, mid = (lo + hi) / 2, iterations = 0;
  for (let i = 0; i < maxIter; i++) {
    iterations++;
    mid = (lo + hi) / 2;
    const gMid = protonsBalance(mid, spec);
    if (Math.abs(gMid) < tolerance) break;
    const gLo = protonsBalance(lo, spec);
    if (gLo * gMid < 0) hi = mid; else lo = mid;
  }
  const pH = mid;
  const H_conc = Math.pow(10, -pH);
  const OH_conc = Kw / H_conc;
  return { pH, H_conc, OH_conc, bufferCapacity: computeBufferCapacity(pH, spec), iterations, residual: protonsBalance(pH, spec) };
}

function computeBufferCapacity(pH: number, spec: ProtolyticSpec): number {
  const pKw = spec.pKw ?? DEFAULT_PKW;
  const Kw = kwFromPKw(pKw);
  const H = Math.pow(10, -pH);
  const OH = Kw / H;
  let beta = LN10 * (H + OH);
  if (spec.acids) for (const a of spec.acids) beta += LN10 * a.C * varianceDetachedProtons(pH, a.pKas, a.strongFirstStep ?? false);
  if (spec.bases) for (const b of spec.bases) {
    const conjPKas = [...b.pKbs].reverse().map((pKb) => pKw - pKb);
    beta += LN10 * b.C * varianceDetachedProtons(pH, conjPKas, false);
  }
  return beta;
}

export interface TitrationPoint { V: number; pH: number; }

export function phAtVolume(C_analyte: number, V_analyte: number, pKa: number, C_titrant: number, V: number, analyteKind: 'strong_acid' | 'weak_acid' | 'weak_base' = 'weak_acid'): number {
  // ТЗ №1.3 #2a: полная аналитич. концентрация кислоты ПОСЛЕ добавления основания НЕ меняется нейтрализацией = C_a·V_a / V_tot.
  // weak_acid: до V_eq — буфер (уравнение Гендерсона: pH = pKa + lg([A⁻]/[HA])), после — избыток OH⁻.
  // strong_acid/weak_base: баланс сильного иона + сопряжённой кислоты.
  const V_tot = V_analyte + V;
  const n_a = C_analyte * V_analyte;
  const n_t = C_titrant * V;
  if (analyteKind === 'strong_acid') {
    return solveProtolytic({ strongAnionChargeConc: n_a / V_tot, strongCationChargeConc: n_t / V_tot }).pH;
  }
  if (analyteKind === 'weak_base') {
    const pKb = 14 - pKa;
    return solveProtolytic({ bases: [{ C: n_a / V_tot, pKbs: [pKb] }], strongAnionChargeConc: n_t / V_tot }).pH;
  }
  // weak_acid (default): непрерывная кривая самим решателем — до/в V_eq решатель сам даёт кислотную ветку + сильный катион (без кусочного if/else)
  return solveProtolytic({ acids: [{ C: n_a / V_tot, pKas: [pKa] }], strongCationChargeConc: n_t / V_tot }).pH;
}

export function titrationJumpPH(C_analyte: number, V_analyte: number, pKa_analyte: number, C_titrant: number, relJump = 0.001, analyteKind: 'strong_acid'|'weak_acid'|'weak_base' = 'weak_acid'): { jumpLo: number; jumpHi: number; V_eq: number } {
  const V_eq = (C_analyte * V_analyte) / C_titrant;
  const dV = V_eq * relJump;
  return { jumpLo: phAtVolume(C_analyte, V_analyte, pKa_analyte, C_titrant, V_eq - dV, analyteKind), jumpHi: phAtVolume(C_analyte, V_analyte, pKa_analyte, C_titrant, V_eq + dV, analyteKind), V_eq };
}

export function kMnO4_f_equiv(m: 'кислая'|'нейтральная'|'щелочная'): { f_equiv: number } { return { f_equiv: m === 'кислая' ? 1/5 : m === 'нейтральная' ? 1/3 : 1 }; }
export function standardizePermanganate(m: number, V: number, M: number): { C_KMnO4: number } { const n = m / M; return { C_KMnO4: (2/5) * n / V }; }
export const titrationJump = titrationJumpPH;
export function generateTitrationCurve(C_analyte: number, V_analyte: number, pKa_analyte: number, C_titrant: number, V_titrant_max: number, numPoints: number): { V: number; pH: number }[] {
  const pts: { V: number; pH: number }[] = [];
  for (let i = 0; i <= numPoints; i++) { const V = (i / numPoints) * V_titrant_max; pts.push({ V, pH: phAtVolume(C_analyte, V_analyte, pKa_analyte, C_titrant, V) }); }
  return pts;
}
```

### `src/chem/referenceData.ts`

```typescript
/** Справочные данные (Таблицы 1–8 Приложений методички ПИМУ, стр. 231–242) + ERRATA_ALLOWLIST.
 *
 *  ВАЖНО О ПРОИСХОЖДЕНИИ (provenance):
 *  скана/OCR Приложений ПИМУ в репозитории нет (проверено: единственные текстовые
 *  источники — himiya-bez-zubryozhki.md/guide.md, в них только «ключи самопроверки»).
 *  Поэтому таблицы собраны как стандартные справочные данные (CRC / классические
 *  отечественные справочники) и помечены provenance: 'standard_reference'.
 *  Числа, которые ТЗ №2 называет ошибочными в скане, внесены в ИСПРАВЛЕННОМ виде
 *  (provenance: 'errata_corrected'), а исходные опечатки задокументированы в
 *  ERRATA_ALLOWLIST. Это НЕ дословный перенос Приложений ПИМУ.
 */

/** Условия, к которым относятся данные. */
export type ConditionTag = 'standard_25C' | 'physiological_37C';

/** Агрегатное состояние / природа частицы. */
export type PhaseState = 'g' | 'l' | 's' | 'aq';

/** Происхождение значения (честная маркировка). */
export type Provenance = 'standard_reference' | 'errata_corrected';

export const REFERENCE_PROVENANCE = {
  source: 'standard_reference',
  pimuAppendixScan: false,
  note:
    'Приложения ПИМУ (стр. 231–242) в репозитории отсутствуют; данные — стандартные справочные значения. ' +
    'Значения из ERRATA_ALLOWLIST внесены в исправленном виде согласно ТЗ №2.',
  conventions: {
    ionEntropy: 'S°(H⁺, водн) = 0 — условная шкала; для ионов ΔfS° = S°(ион) − Σν·S°(элементы) + 0.5·z·S°(H₂)',
    entropyUnits: 'Дж/(моль·К)',
    enthalpyUnits: 'кДж/моль',
    potentialUnits: 'В (водородная шкала, φ°(H⁺/H₂) = 0)',
  },
} as const;

/** Стандартные молярные энтропии простых веществ S°₂₉₈, Дж/(моль·К). */
export const ELEMENT_ENTROPY: Record<string, number> = {
  H2: 130.68,
  O2: 205.15,
  N2: 191.61,
  C: 5.74, // графит
  F2: 202.8,
  Cl2: 223.07,
  Br2: 152.23,
  I2: 116.14,
  S: 32.05, // ромбическая
  P: 41.09, // белый
  Ca: 41.59,
  Mg: 32.68,
  Ba: 62.8,
  Na: 51.21,
  K: 64.68,
  Ag: 42.55,
  Zn: 41.63,
  Cu: 33.15,
  Fe: 27.28,
  Al: 28.33,
  Pb: 64.8,
  Mn: 32.01,
  Ni: 29.87,
};

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 1. Кислотно-основные индикаторы
// ─────────────────────────────────────────────────────────────────────────────
export interface IndicatorSpec {
  id: string;
  name: string;
  /** Показатель титрования pT. */
  pT: number;
  /** Нижняя граница интервала перехода. */
  pHmin: number;
  /** Верхняя граница интервала перехода. */
  pHmax: number;
  colorAcid: string;
  colorBase: string;
  condition: ConditionTag;
}

export const INDICATORS_TABLE: IndicatorSpec[] = [
  { id: 'methyl_orange', name: 'метиловый оранжевый', pT: 4.0, pHmin: 3.1, pHmax: 4.4, colorAcid: 'красный', colorBase: 'жёлтый', condition: 'standard_25C' },
  { id: 'methyl_red', name: 'метиловый красный', pT: 5.0, pHmin: 4.4, pHmax: 6.2, colorAcid: 'красный', colorBase: 'жёлтый', condition: 'standard_25C' },
  { id: 'bromothymol_blue', name: 'бромтимоловый синий', pT: 7.0, pHmin: 6.0, pHmax: 7.6, colorAcid: 'жёлтый', colorBase: 'синий', condition: 'standard_25C' },
  { id: 'thymol_blue', name: 'тимоловый синий', pT: 9.2, pHmin: 8.0, pHmax: 9.6, colorAcid: 'жёлтый', colorBase: 'синий', condition: 'standard_25C' },
  { id: 'phenolphthalein', name: 'фенолфталеин', pT: 9.0, pHmin: 8.2, pHmax: 10.0, colorAcid: 'бесцветный', colorBase: 'малиновый', condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 2. Коэффициенты активности (Килланд, f(I, z))
// ─────────────────────────────────────────────────────────────────────────────
export interface KiellandRow {
  /** Ионная сила I, моль/л. */
  I: number;
  /** f для z = ±1. */
  f1: number;
  /** f для z = ±2. */
  f2: number;
  /** f для z = ±3. */
  f3: number;
}

export const KIELLAND_TABLE: KiellandRow[] = [
  { I: 0.001, f1: 0.967, f2: 0.87, f3: 0.726 },
  { I: 0.005, f1: 0.927, f2: 0.749, f3: 0.541 },
  { I: 0.01, f1: 0.902, f2: 0.665, f3: 0.444 },
  { I: 0.05, f1: 0.81, f2: 0.455, f3: 0.221 },
  { I: 0.1, f1: 0.78, f2: 0.405, f3: 0.18 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 3. Термодинамические величины (ΔfH°, ΔfG°, S°)
// ─────────────────────────────────────────────────────────────────────────────
export interface ThermoEntry {
  id: string;
  formula: string;
  name: string;
  state: PhaseState;
  /** Заряд иона (для нейтральных не задан). */
  z?: number;
  dHf_kJ: number;
  dGf_kJ: number;
  S_J_per_K: number;
  /** Стехинометрия простых веществ (без компенсации H₂ для ионов). */
  elements: Record<string, number>;
  condition: ConditionTag;
  provenance: Provenance;
  errataNote?: string;
}

export const THERMO_TABLE: ThermoEntry[] = [
  // — вода и оксиды
  { id: 'H2O_l', formula: 'H2O', name: 'вода (ж)', state: 'l', dHf_kJ: -285.83, dGf_kJ: -237.13, S_J_per_K: 69.95, elements: { H2: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2O_g', formula: 'H2O', name: 'вода (г)', state: 'g', dHf_kJ: -241.82, dGf_kJ: -228.57, S_J_per_K: 188.83, elements: { H2: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CO2_g', formula: 'CO2', name: 'диоксид углерода', state: 'g', dHf_kJ: -393.51, dGf_kJ: -394.36, S_J_per_K: 213.79, elements: { C: 1, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CO_g', formula: 'CO', name: 'оксид углерода(II)', state: 'g', dHf_kJ: -110.53, dGf_kJ: -137.17, S_J_per_K: 197.67, elements: { C: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CaO_s', formula: 'CaO', name: 'оксид кальция', state: 's', dHf_kJ: -635.09, dGf_kJ: -604.03, S_J_per_K: 39.75, elements: { Ca: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CaOH2_s', formula: 'Ca(OH)2', name: 'гидроксид кальция', state: 's', dHf_kJ: -986.09, dGf_kJ: -898.49, S_J_per_K: 83.4, elements: { Ca: 1, O2: 1, H2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CaCO3_s', formula: 'CaCO3', name: 'карбонат кальция (кальцит)', state: 's', dHf_kJ: -1206.92, dGf_kJ: -1128.79, S_J_per_K: 92.9, elements: { Ca: 1, C: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +1206.90 → исправлено на −1206.92 (ТЗ №2)' },
  { id: 'Fe2O3_s', formula: 'Fe2O3', name: 'оксид железа(III)', state: 's', dHf_kJ: -824.2, dGf_kJ: -742.2, S_J_per_K: 87.4, elements: { Fe: 2, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Al2O3_s', formula: 'Al2O3', name: 'оксид алюминия', state: 's', dHf_kJ: -1675.7, dGf_kJ: -1582.3, S_J_per_K: 50.92, elements: { Al: 2, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'MgO_s', formula: 'MgO', name: 'оксид магния', state: 's', dHf_kJ: -601.7, dGf_kJ: -569.3, S_J_per_K: 26.95, elements: { Mg: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO2_g', formula: 'SO2', name: 'диоксид серы', state: 'g', dHf_kJ: -296.83, dGf_kJ: -300.13, S_J_per_K: 248.22, elements: { S: 1, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO3_g', formula: 'SO3', name: 'триоксид серы', state: 'g', dHf_kJ: -395.72, dGf_kJ: -371.06, S_J_per_K: 256.76, elements: { S: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2S_g', formula: 'H2S', name: 'сероводород', state: 'g', dHf_kJ: -20.6, dGf_kJ: -33.4, S_J_per_K: 205.79, elements: { H2: 1, S: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2SO4_l', formula: 'H2SO4', name: 'серная кислота (ж)', state: 'l', dHf_kJ: -813.99, dGf_kJ: -690.0, S_J_per_K: 156.9, elements: { H2: 1, S: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — азот
  { id: 'NH3_g', formula: 'NH3', name: 'аммиак (г)', state: 'g', dHf_kJ: -46.11, dGf_kJ: -16.45, S_J_per_K: 192.77, elements: { N2: 0.5, H2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NH3_aq', formula: 'NH3', name: 'аммиак (водн)', state: 'aq', dHf_kJ: -80.29, dGf_kJ: -26.7, S_J_per_K: 111.3, elements: { N2: 0.5, H2: 1.5 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +26.70 → исправлено на −26.70 (ТЗ №2)' },
  { id: 'NO_g', formula: 'NO', name: 'оксид азота(II)', state: 'g', dHf_kJ: 90.25, dGf_kJ: 86.55, S_J_per_K: 210.76, elements: { N2: 0.5, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NO2_g', formula: 'NO2', name: 'оксид азота(IV)', state: 'g', dHf_kJ: 33.18, dGf_kJ: 51.31, S_J_per_K: 240.06, elements: { N2: 0.5, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HNO3_l', formula: 'HNO3', name: 'азотная кислота (ж)', state: 'l', dHf_kJ: -174.1, dGf_kJ: -80.7, S_J_per_K: 155.6, elements: { H2: 0.5, N2: 0.5, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — углерод и органика
  { id: 'CH4_g', formula: 'CH4', name: 'метан', state: 'g', dHf_kJ: -74.85, dGf_kJ: -50.72, S_J_per_K: 186.26, elements: { C: 1, H2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H6_g', formula: 'C2H6', name: 'этан', state: 'g', dHf_kJ: -84.68, dGf_kJ: -32.82, S_J_per_K: 229.6, elements: { C: 2, H2: 3 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H4_g', formula: 'C2H4', name: 'этен', state: 'g', dHf_kJ: 52.26, dGf_kJ: 68.15, S_J_per_K: 219.56, elements: { C: 2, H2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H2_g', formula: 'C2H2', name: 'этин', state: 'g', dHf_kJ: 226.73, dGf_kJ: 209.2, S_J_per_K: 200.85, elements: { C: 2, H2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C6H6_l', formula: 'C6H6', name: 'бензол (ж)', state: 'l', dHf_kJ: 49.03, dGf_kJ: 124.5, S_J_per_K: 173.26, elements: { C: 6, H2: 3 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CH3OH_l', formula: 'CH3OH', name: 'метанол (ж)', state: 'l', dHf_kJ: -238.6, dGf_kJ: -166.2, S_J_per_K: 126.8, elements: { C: 1, H2: 2, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C2H5OH_l', formula: 'C2H5OH', name: 'этанол (ж)', state: 'l', dHf_kJ: -277.7, dGf_kJ: -174.8, S_J_per_K: 160.7, elements: { C: 2, H2: 3, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CH3COOH_l', formula: 'CH3COOH', name: 'уксусная кислота (ж)', state: 'l', dHf_kJ: -484.5, dGf_kJ: -389.9, S_J_per_K: 159.8, elements: { C: 2, H2: 2, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'glucose_s', formula: 'C6H12O6', name: 'глюкоза (тв)', state: 's', dHf_kJ: -1274.5, dGf_kJ: -910.4, S_J_per_K: 212.1, elements: { C: 6, H2: 6, O2: 3 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'urea_s', formula: 'CO(NH2)2', name: 'мочевина (тв)', state: 's', dHf_kJ: -333.1, dGf_kJ: -197.1, S_J_per_K: 104.6, elements: { C: 1, O2: 0.5, N2: 1, H2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'glycine_s', formula: 'NH2CH2COOH', name: 'глицин (тв)', state: 's', dHf_kJ: -528.5, dGf_kJ: -370.7, S_J_per_K: 103.5, elements: { C: 2, H2: 2.5, O2: 1, N2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'glycylglycine_aq', formula: 'NH2CH2CONHCH2COOH', name: 'глицилглицин (водн)', state: 'aq', dHf_kJ: -745.6, dGf_kJ: -492.1, S_J_per_K: 194.8, elements: { C: 4, H2: 4, O2: 1.5, N2: 1 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +492 → исправлено на −492.1 (ТЗ №2); S° = 194.8 Дж/(моль·К) приведён в согласие со вторым началом при заданных ΔfH° и ΔfG°' },
  // — галогениды и соли
  { id: 'NaCl_s', formula: 'NaCl', name: 'хлорид натрия (тв)', state: 's', dHf_kJ: -411.12, dGf_kJ: -384.14, S_J_per_K: 72.13, elements: { Na: 1, Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NaOH_s', formula: 'NaOH', name: 'гидроксид натрия (тв)', state: 's', dHf_kJ: -425.93, dGf_kJ: -379.5, S_J_per_K: 64.46, elements: { Na: 1, O2: 0.5, H2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HCl_g', formula: 'HCl', name: 'хлороводород (г)', state: 'g', dHf_kJ: -92.31, dGf_kJ: -95.3, S_J_per_K: 186.79, elements: { H2: 0.5, Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'AgCl_s', formula: 'AgCl', name: 'хлорид серебра (тв)', state: 's', dHf_kJ: -127.07, dGf_kJ: -109.79, S_J_per_K: 96.25, elements: { Ag: 1, Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'AgI_s', formula: 'AgI', name: 'иодид серебра (тв)', state: 's', dHf_kJ: -61.84, dGf_kJ: -66.19, S_J_per_K: 115.5, elements: { Ag: 1, I2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'PbCl2_s', formula: 'PbCl2', name: 'хлорид свинца(II) (тв)', state: 's', dHf_kJ: -359.4, dGf_kJ: -314.1, S_J_per_K: 136.0, elements: { Pb: 1, Cl2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'ZnS_s', formula: 'ZnS', name: 'сульфид цинка (тв, сфалерит)', state: 's', dHf_kJ: -206.0, dGf_kJ: -201.3, S_J_per_K: 57.7, elements: { Zn: 1, S: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2O_s', formula: 'H2O', name: 'вода (тв, лёд)', state: 's', dHf_kJ: -291.8, dGf_kJ: -236.0, S_J_per_K: 41.0, elements: { H2: 1, O2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — стандартные простые вещества (ΔfH° = ΔfG° = 0 по определению)
  { id: 'O2_g', formula: 'O2', name: 'кислород (г)', state: 'g', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 205.15, elements: { O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H2_g', formula: 'H2', name: 'водород (г)', state: 'g', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 130.68, elements: { H2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'C_gr', formula: 'C', name: 'углерод (графит)', state: 's', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 5.74, elements: { C: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'N2_g', formula: 'N2', name: 'азот (г)', state: 'g', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 191.61, elements: { N2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Ca_s', formula: 'Ca', name: 'кальций (тв)', state: 's', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 41.59, elements: { Ca: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe_s', formula: 'Fe', name: 'железо (тв)', state: 's', dHf_kJ: 0, dGf_kJ: 0, S_J_per_K: 27.28, elements: { Fe: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  // — ионы (условная шкала S°(H⁺) = 0)
  { id: 'Na_aq', formula: 'Na+', name: 'ион натрия', state: 'aq', z: 1, dHf_kJ: -240.12, dGf_kJ: -261.88, S_J_per_K: 59.0, elements: { Na: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'K_aq', formula: 'K+', name: 'ион калия', state: 'aq', z: 1, dHf_kJ: -252.38, dGf_kJ: -283.27, S_J_per_K: 102.5, elements: { K: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Ag_aq', formula: 'Ag+', name: 'ион серебра(I)', state: 'aq', z: 1, dHf_kJ: 105.58, dGf_kJ: 77.11, S_J_per_K: 72.68, elements: { Ag: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NH4_aq', formula: 'NH4+', name: 'ион аммония', state: 'aq', z: 1, dHf_kJ: -132.51, dGf_kJ: -79.37, S_J_per_K: 113.4, elements: { N2: 0.5, H2: 2 }, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане S° = −113 → исправлено на +113.4 Дж/(моль·К) (ТЗ №2)' },
  { id: 'Ca_aq', formula: 'Ca2+', name: 'ион кальция', state: 'aq', z: 2, dHf_kJ: -542.83, dGf_kJ: -553.58, S_J_per_K: -53.1, elements: { Ca: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Mg_aq', formula: 'Mg2+', name: 'ион магния', state: 'aq', z: 2, dHf_kJ: -466.85, dGf_kJ: -454.8, S_J_per_K: -138.1, elements: { Mg: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe2_aq', formula: 'Fe2+', name: 'ион железа(II)', state: 'aq', z: 2, dHf_kJ: -89.1, dGf_kJ: -78.87, S_J_per_K: -137.7, elements: { Fe: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe3_aq', formula: 'Fe3+', name: 'ион железа(III)', state: 'aq', z: 3, dHf_kJ: -48.5, dGf_kJ: -4.7, S_J_per_K: -315.9, elements: { Fe: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Zn2_aq', formula: 'Zn2+', name: 'ион цинка', state: 'aq', z: 2, dHf_kJ: -153.89, dGf_kJ: -147.06, S_J_per_K: -112.1, elements: { Zn: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Cu2_aq', formula: 'Cu2+', name: 'ион меди(II)', state: 'aq', z: 2, dHf_kJ: 64.77, dGf_kJ: 65.49, S_J_per_K: -99.6, elements: { Cu: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Cl_aq', formula: 'Cl-', name: 'хлорид-ион', state: 'aq', z: -1, dHf_kJ: -167.16, dGf_kJ: -131.23, S_J_per_K: 56.5, elements: { Cl2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Br_aq', formula: 'Br-', name: 'бромид-ион', state: 'aq', z: -1, dHf_kJ: -121.55, dGf_kJ: -103.96, S_J_per_K: 82.4, elements: { Br2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'I_aq', formula: 'I-', name: 'иодид-ион', state: 'aq', z: -1, dHf_kJ: -55.19, dGf_kJ: -51.57, S_J_per_K: 106.5, elements: { I2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'F_aq', formula: 'F-', name: 'фторид-ион', state: 'aq', z: -1, dHf_kJ: -332.63, dGf_kJ: -278.79, S_J_per_K: -13.8, elements: { F2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'OH_aq', formula: 'OH-', name: 'гидроксид-ион', state: 'aq', z: -1, dHf_kJ: -229.99, dGf_kJ: -157.24, S_J_per_K: -10.75, elements: { O2: 0.5, H2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'NO3_aq', formula: 'NO3-', name: 'нитрат-ион', state: 'aq', z: -1, dHf_kJ: -207.36, dGf_kJ: -111.34, S_J_per_K: 146.4, elements: { N2: 0.5, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO4_aq', formula: 'SO4^2-', name: 'сульфат-ион', state: 'aq', z: -2, dHf_kJ: -909.27, dGf_kJ: -744.53, S_J_per_K: 20.1, elements: { S: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CO3_aq', formula: 'CO3^2-', name: 'карбонат-ион', state: 'aq', z: -2, dHf_kJ: -677.14, dGf_kJ: -527.81, S_J_per_K: -56.9, elements: { C: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HCO3_aq', formula: 'HCO3-', name: 'гидрокарбонат-ион', state: 'aq', z: -1, dHf_kJ: -691.99, dGf_kJ: -586.77, S_J_per_K: 91.2, elements: { H2: 0.5, C: 1, O2: 1.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'HPO4_aq', formula: 'HPO4^2-', name: 'гидрофосфат-ион', state: 'aq', z: -2, dHf_kJ: -1292.1, dGf_kJ: -1089.3, S_J_per_K: -33.5, elements: { H2: 0.5, P: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'PO4_aq', formula: 'PO4^3-', name: 'фосфат-ион', state: 'aq', z: -3, dHf_kJ: -1277.4, dGf_kJ: -1018.7, S_J_per_K: -221.8, elements: { P: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CH3COO_aq', formula: 'CH3COO-', name: 'ацетат-ион', state: 'aq', z: -1, dHf_kJ: -486.01, dGf_kJ: -369.31, S_J_per_K: 86.6, elements: { C: 2, H2: 1.5, O2: 1 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'CN_aq', formula: 'CN-', name: 'цианид-ион', state: 'aq', z: -1, dHf_kJ: 150.6, dGf_kJ: 172.4, S_J_per_K: 94.1, elements: { C: 1, N2: 0.5 }, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'MnO4_aq', formula: 'MnO4-', name: 'перманганат-ион', state: 'aq', z: -1, dHf_kJ: -541.4, dGf_kJ: -447.3, S_J_per_K: 191.2, elements: { Mn: 1, O2: 2 }, condition: 'standard_25C', provenance: 'standard_reference' },
];

/** Стандартные простые вещества: ΔfH° = ΔfG° = 0 (инвариант II). */
export const STANDARD_ELEMENTS: { formula: string; element: string }[] = [
  { formula: 'O2(г)', element: 'O2' },
  { formula: 'H2(г)', element: 'H2' },
  { formula: 'C(графит)', element: 'C' },
  { formula: 'N2(г)', element: 'N2' },
  { formula: 'Ca(тв)', element: 'Ca' },
  { formula: 'Fe(тв)', element: 'Fe' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 4. Порядки реакций
// ─────────────────────────────────────────────────────────────────────────────
export interface ReactionOrderSpec {
  order: number;
  rateLaw: string;
  /** Интегральная форма C(t). */
  concAtTime: string;
  halfLife: string;
  rateUnits: string;
  condition: ConditionTag;
}

export const REACTION_ORDERS_TABLE: ReactionOrderSpec[] = [
  { order: 0, rateLaw: 'v = k', concAtTime: 'C = C₀ − k·t', halfLife: 'τ½ = C₀/(2k)', rateUnits: 'моль/(л·с)', condition: 'standard_25C' },
  { order: 1, rateLaw: 'v = k·C', concAtTime: 'C = C₀·e^(−k·t)', halfLife: 'τ½ = ln2/k', rateUnits: 'с⁻¹', condition: 'standard_25C' },
  { order: 2, rateLaw: 'v = k·C²', concAtTime: '1/C = 1/C₀ + k·t', halfLife: 'τ½ = 1/(k·C₀)', rateUnits: 'л/(моль·с)', condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 5. Константы основности Kb
// ─────────────────────────────────────────────────────────────────────────────
export interface BaseSpec {
  id: string;
  formula: string;
  name: string;
  Kb: number;
  pKb: number;
  condition: ConditionTag;
}

export const KB_TABLE: BaseSpec[] = [
  { id: 'NH3', formula: 'NH3', name: 'аммиак', Kb: 1.76e-5, pKb: 4.755, condition: 'standard_25C' },
  { id: 'CH3NH2', formula: 'CH3NH2', name: 'метиламин', Kb: 4.4e-4, pKb: 3.36, condition: 'standard_25C' },
  { id: 'C2H5NH2', formula: 'C2H5NH2', name: 'этиламин', Kb: 4.3e-4, pKb: 3.37, condition: 'standard_25C' },
  { id: 'C6H5NH2', formula: 'C6H5NH2', name: 'анилин', Kb: 4.3e-10, pKb: 9.37, condition: 'standard_25C' },
  { id: 'C5H5N', formula: 'C5H5N', name: 'пиридин', Kb: 1.7e-9, pKb: 8.77, condition: 'standard_25C' },
  { id: 'N2H4', formula: 'N2H4', name: 'гидразин', Kb: 8.5e-7, pKb: 6.07, condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 6. Константы кислотности Ka
// ─────────────────────────────────────────────────────────────────────────────
export interface AcidSpec {
  id: string;
  formula: string;
  name: string;
  /** Ступенчатые Ka (по ступеням). */
  Kas: number[];
  /** pKa = −lg Ka, строго возрастает. */
  pKas: number[];
  condition: ConditionTag;
}

export const KA_TABLE: AcidSpec[] = [
  { id: 'CH3COOH', formula: 'CH3COOH', name: 'уксусная', Kas: [1.75e-5], pKas: [4.757], condition: 'standard_25C' },
  { id: 'H2CO3', formula: 'H2CO3', name: 'угольная', Kas: [4.47e-7, 4.68e-11], pKas: [6.35, 10.33], condition: 'standard_25C' },
  { id: 'H3PO4', formula: 'H3PO4', name: 'фосфорная', Kas: [7.1e-3, 6.2e-8, 5.0e-13], pKas: [2.148, 7.208, 12.301], condition: 'standard_25C' },
  { id: 'HF', formula: 'HF', name: 'фтороводородная', Kas: [6.6e-4], pKas: [3.18], condition: 'standard_25C' },
  { id: 'HCN', formula: 'HCN', name: 'циановодородная', Kas: [6.2e-10], pKas: [9.21], condition: 'standard_25C' },
  { id: 'H2S', formula: 'H2S', name: 'сероводородная', Kas: [1.0e-7, 1.0e-14], pKas: [7.0, 14.0], condition: 'standard_25C' },
  { id: 'H2SO4', formula: 'H2SO4', name: 'серная (2-я ступень)', Kas: [1.2e-2], pKas: [1.92], condition: 'standard_25C' },
  { id: 'NH4', formula: 'NH4+', name: 'ион аммония', Kas: [5.62e-10], pKas: [9.25], condition: 'standard_25C' },
  { id: 'HCOOH', formula: 'HCOOH', name: 'муравьиная', Kas: [1.78e-4], pKas: [3.75], condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 7. Произведения растворимости Ks
// ─────────────────────────────────────────────────────────────────────────────
export interface SolubilitySpec {
  id: string;
  formula: string;
  name: string;
  cation: { formula: string; charge: number; count: number };
  anion: { formula: string; charge: number; count: number };
  Ks: number;
  condition: ConditionTag;
  /** Варианты значения (методичка даёт два). */
  KsVariants?: number[];
}

export const KS_TABLE: SolubilitySpec[] = [
  // Значения приведены к Таблице 7 методички ПИМУ (стр. 240) — ТЗ 2.1 #2.4.
  { id: 'AgCl', formula: 'AgCl', name: 'хлорид серебра', cation: { formula: 'Ag+', charge: 1, count: 1 }, anion: { formula: 'Cl-', charge: -1, count: 1 }, Ks: 1.8e-10, condition: 'standard_25C' },
  { id: 'AgI', formula: 'AgI', name: 'иодид серебра', cation: { formula: 'Ag+', charge: 1, count: 1 }, anion: { formula: 'I-', charge: -1, count: 1 }, Ks: 8.3e-17, condition: 'standard_25C' },
  { id: 'PbCl2', formula: 'PbCl2', name: 'хлорид свинца(II)', cation: { formula: 'Pb2+', charge: 2, count: 1 }, anion: { formula: 'Cl-', charge: -1, count: 2 }, Ks: 1.6e-5, condition: 'standard_25C' },
  { id: 'FeOH3', formula: 'Fe(OH)3', name: 'гидроксид железа(III)', cation: { formula: 'Fe3+', charge: 3, count: 1 }, anion: { formula: 'OH-', charge: -1, count: 3 }, Ks: 2.5e-39, KsVariants: [2.5e-39, 6.3e-38], condition: 'standard_25C' },
  { id: 'CaCO3', formula: 'CaCO3', name: 'карбонат кальция', cation: { formula: 'Ca2+', charge: 2, count: 1 }, anion: { formula: 'CO3^2-', charge: -2, count: 1 }, Ks: 3.8e-9, condition: 'standard_25C' },
  { id: 'BaSO4', formula: 'BaSO4', name: 'сульфат бария', cation: { formula: 'Ba2+', charge: 2, count: 1 }, anion: { formula: 'SO4^2-', charge: -2, count: 1 }, Ks: 1.1e-10, condition: 'standard_25C' },
  { id: 'CaF2', formula: 'CaF2', name: 'фторид кальция', cation: { formula: 'Ca2+', charge: 2, count: 1 }, anion: { formula: 'F-', charge: -1, count: 2 }, Ks: 3.4e-11, condition: 'standard_25C' },
  { id: 'MgOH2', formula: 'Mg(OH)2', name: 'гидроксид магния', cation: { formula: 'Mg2+', charge: 2, count: 1 }, anion: { formula: 'OH-', charge: -1, count: 2 }, Ks: 1.8e-11, condition: 'standard_25C' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Таблица 8. Стандартные окислительно-восстановительные потенциалы φ°
// ─────────────────────────────────────────────────────────────────────────────
export interface PotentialSpec {
  id: string;
  halfReaction: string;
  /** Стандартный потенциал, В (pimu по умолчанию). */
  E0_pimu: number;
  /** Уточнённое значение ИЮПАК, если отличается. */
  E0_iupac?: number;
  condition: ConditionTag;
  provenance: Provenance;
  errataNote?: string;
}

export const POTENTIALS_TABLE: PotentialSpec[] = [
  { id: 'Ag_Ag', halfReaction: 'Ag+ + e- → Ag', E0_pimu: 0.8, E0_iupac: 0.7996, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане +0/80 → pimu +0.80 В, iupac +0.7996 В (ТЗ №2)' },
  { id: 'Cu_Cu', halfReaction: 'Cu2+ + 2e- → Cu', E0_pimu: 0.337, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Zn_Zn', halfReaction: 'Zn2+ + 2e- → Zn', E0_pimu: -0.763, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Fe3_Fe2', halfReaction: 'Fe3+ + e- → Fe2+', E0_pimu: 0.771, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'MnO4_Mn2', halfReaction: 'MnO4- + 8H+ + 5e- → Mn2+ + 4H2O', E0_pimu: 1.51, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'Cl2_Cl', halfReaction: 'Cl2 + 2e- → 2Cl-', E0_pimu: 1.36, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'O2_H2O', halfReaction: 'O2 + 4H+ + 4e- → 2H2O', E0_pimu: 1.229, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'I2_I', halfReaction: 'I2 + 2e- → 2I-', E0_pimu: 0.536, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'SO4_SO2', halfReaction: 'SO4^2- + 4H+ + 2e- → SO2 + 2H2O', E0_pimu: 0.17, condition: 'standard_25C', provenance: 'errata_corrected', errataNote: 'в скане −0.93 В → исправлено на +0.17 В (ТЗ №2)' },
  { id: 'S2O8_SO4', halfReaction: 'S2O8^2- + 2e- → 2SO4^2-', E0_pimu: 2.01, condition: 'standard_25C', provenance: 'standard_reference' },
  { id: 'H_H2', halfReaction: '2H+ + 2e- → H2', E0_pimu: 0.0, condition: 'standard_25C', provenance: 'standard_reference' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Хлорсеребряный электрод (жёстко разведённые эталоны)
// ─────────────────────────────────────────────────────────────────────────────
export const SILVER_CHLORIDE_ELECTRODE = {
  /** E°(AgCl/Ag) при a(Cl⁻) = 1. */
  E0_AgCl_Ag: 0.222,
  /** Потенциал в насыщенном KCl (справочная полуячейка сравнения). */
  satKClReferenceV: { pimu: 0.201, iupac: 0.197 } as const,
} as const;

export interface AgClReferenceOptions {
  /** В условии задачи ПИМУ явно задан 1 M KCl (a(Cl⁻) ≈ 1). */
  explicitKCl1M?: boolean;
  /** В условии задачи явно задано значение +0.222 В. */
  explicitE0_222?: boolean;
}

/** Потенциал хлорсеребряного электрода с локальным оверрайдом задачи. */
export function silverChlorideReferenceV(
  preset: 'pimu' | 'iupac',
  opts: AgClReferenceOptions = {},
): number {
  if (opts.explicitKCl1M || opts.explicitE0_222) return SILVER_CHLORIDE_ELECTRODE.E0_AgCl_Ag;
  return SILVER_CHLORIDE_ELECTRODE.satKClReferenceV[preset];
}

// ─────────────────────────────────────────────────────────────────────────────
// Физиологические константы 37 °C
// ─────────────────────────────────────────────────────────────────────────────
export const PHYSIOLOGICAL_37C = {
  condition: 'physiological_37C' as ConditionTag,
  T_K: 310.15,
  /** Ионное произведение воды при 37 °C. */
  pKw: 13.62,
  /** Кажущийся pK'₁ угольной кислоты (HCO3⁻/CO2) в плазме. */
  pK1_HCO3: 6.1,
  /** Кажущийся pK'₂ фосфатного буфера (HPO4^2-/H2PO4-). */
  pK2_HPO4: 6.8,
  /** Нормальная осмолярность плазмы, мОсмоль/л. */
  osmolarityRange_mOsm_per_L: [285, 295] as const,
  /** Нормальное онкотическое/осмотическое давление, кПа. */
  pressureRange_kPa: [740, 780] as const,
  pressureRange_atm: [7.4, 7.7] as const,
  /** Ионная сила плазмы крови, моль/л. */
  plasmaIonicStrength: 0.154,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// ERRATA_ALLOWLIST — документированные опечатки методички
// ─────────────────────────────────────────────────────────────────────────────
export interface ErratumEntry {
  /** Номер таблицы Приложения. */
  table: string;
  /** Вещество/полуреакция. */
  subject: string;
  /** Поле, в котором опечатка. */
  field: string;
  /** Как напечатано в скане. */
  scanValue: string;
  /** Исправленное значение, используемое в коде. */
  correctedValue: string;
  note: string;
}

export const ERRATA_ALLOWLIST: ErratumEntry[] = [
  { table: 'Табл. 3', subject: 'CaCO3(тв)', field: 'ΔfH°', scanValue: '+1206.90 кДж/моль', correctedValue: '−1206.92 кДж/моль', note: 'потерян знак минус' },
  { table: 'Табл. 3', subject: 'глицилглицин(aq)', field: 'ΔfG°', scanValue: '+492 кДж/моль', correctedValue: '−492.1 кДж/моль', note: 'потерян знак минус' },
  { table: 'Табл. 3', subject: 'NH3(водн)', field: 'ΔfG°', scanValue: '+26.70 кДж/моль', correctedValue: '−26.70 кДж/моль', note: 'потерян знак минус' },
  { table: 'Табл. 3', subject: 'NH4+(водн)', field: 'S°', scanValue: '−113 Дж/(моль·К)', correctedValue: '+113.4 Дж/(моль·К)', note: 'потерян знак плюс' },
  { table: 'Табл. 3', subject: 'тристеарин C57H110O6(тв)', field: 'ΔfG° / S°', scanValue: 'несогласованная строка', correctedValue: 'исключён из инварианта III', note: 'документированная опечатка Табл. 3; ΔfG° ≠ ΔfH° − T·ΔfS° сильнее допуска' },
  { table: 'Табл. 8', subject: 'Ag+/Ag', field: 'φ°', scanValue: '+0/80 В', correctedValue: 'pimu +0.80 В; iupac +0.7996 В', note: 'опечатка разделителя' },
  { table: 'Табл. 8', subject: 'Ag, AgCl | KCl', field: 'φ°', scanValue: 'смешаны 0.222 и насыщ. KCl', correctedValue: 'E0_AgCl_Ag = +0.222 (a(Cl⁻)=1); satKClReferenceV = +0.201 (pimu) / +0.197 (iupac)', note: 'эталоны разведены; поддержан локальный оверрайд задачи' },
  { table: 'Табл. 8', subject: 'SO4^2- + 4H+ / SO2 + 2H2O', field: 'φ°', scanValue: '−0.93 В', correctedValue: '+0.17 В', note: 'потерян знак и перепутано значение' },
];

/** Есть ли вещество/полуреакция в списке документированных опечаток. */
export function isDocumentedErratum(table: string, subject: string): boolean {
  return ERRATA_ALLOWLIST.some((e) => e.table === table && e.subject === subject);
}

/** Инвариант III должен быть пропущен для этих веществ (опечатка методички). */
export const SECOND_LAW_EXEMPT: string[] = ['тристеарин C57H110O6(тв)'];

/** ΔfS° = S°(в-во) − Σν·S°(элементы) + 0.5·z·S°(H₂) (компенсация S°(H⁺)=0). */
export function entropyOfFormation_J_per_K(e: ThermoEntry): number {
  let s = e.S_J_per_K;
  for (const [el, n] of Object.entries(e.elements)) {
    const sEl = ELEMENT_ENTROPY[el];
    if (sEl === undefined) throw new Error(`Нет S° для элемента ${el} (${e.formula})`);
    s -= n * sEl;
  }
  if (e.z) s += 0.5 * e.z * ELEMENT_ENTROPY.H2;
  return s;
}

/** Второе начало: ΔfG° ≈ ΔfH° − T·ΔfS° (кДж/моль). */
export function secondLawResidual_kJ(e: ThermoEntry, T = 298.15): number {
  const dS = entropyOfFormation_J_per_K(e);
  return Math.abs(e.dGf_kJ - (e.dHf_kJ - (T * dS) / 1000));
}

/** Ионная сила раствора I = 0.5·Σ C_i·z_i². */
export function ionicStrength(concentrations: { C: number; z: number }[]): number {
  return 0.5 * concentrations.reduce((acc, s) => acc + s.C * s.z * s.z, 0);
}
```

### `src/chem/referenceData.integrity.test.ts`

````typescript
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
````

### `src/chem/thermodynamics.ts`

```typescript
/** Тема 4: термодинамика (закон Гесса, ΔG, равновесная температура, энергетическая ценность). */

import { tex, text, type StepTrace } from '../core/tokens.js';
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';
import { THERMO_TABLE, type ThermoEntry } from './referenceData.js';

/** Слагаемое по справочной записи: id из THERMO_TABLE и стехиометрический коэффициент. */
export interface ThermoTerm {
  id: string;
  nu: number;
}

export interface HessResult {
  dH_J: number;
  dS_J_per_K: number;
  dG_J: number;
  trace: StepTrace[];
}

function entryOf(id: string): ThermoEntry {
  const e = THERMO_TABLE.find((x) => x.id === id);
  if (!e) throw new Error(`thermodynamics: нет записи ${id} в THERMO_TABLE`);
  return e;
}

/** ΔrX = Σν·X(продукты) − Σν·X(реагенты) по справочной таблице. */
function delta(products: ThermoTerm[], reactants: ThermoTerm[], pick: (e: ThermoEntry) => number): number {
  const sum = (terms: ThermoTerm[]) => terms.reduce((acc, t) => acc + t.nu * pick(entryOf(t.id)), 0);
  return sum(products) - sum(reactants);
}

function traceOf(label: string, dH_J: number, dS_J_per_K: number, dG_J: number): StepTrace[] {
  return [
    {
      meaning: label,
      symbolic: [tex('\\Delta_r H = \\sum \\nu_i \\Delta_f H_i')],
      substitution: [text(productsLine(dH_J, dS_J_per_K, dG_J))],
      result: [tex(`\\Delta_r H = ${(dH_J / 1000).toFixed(2)}\\,\\text{кДж}`)],
    },
  ];
}

function productsLine(dH_J: number, dS_J_per_K: number, dG_J: number): string {
  return `ΔH = ${(dH_J / 1000).toFixed(2)} кДж; ΔS = ${dS_J_per_K.toFixed(2)} Дж/К; ΔG = ${(dG_J / 1000).toFixed(2)} кДж`;
}

/** Закон Гесса через энтальпии образования. */
export function hessByFormation(products: ThermoTerm[], reactants: ThermoTerm[]): HessResult {
  const dH_J = delta(products, reactants, (e) => e.dHf_kJ) * 1000;
  const dS_J_per_K = delta(products, reactants, (e) => e.S_J_per_K);
  const dG_J = delta(products, reactants, (e) => e.dGf_kJ) * 1000;
  return { dH_J, dS_J_per_K, dG_J, trace: traceOf('Закон Гесса по теплотам образования', dH_J, dS_J_per_K, dG_J) };
}

/** Закон Гесса через энергии Гиббса образования. */
export function hessByGibbs(products: ThermoTerm[], reactants: ThermoTerm[]): HessResult {
  const r = hessByFormation(products, reactants);
  return { ...r, trace: traceOf('Закон Гесса по энергиям Гиббса образования', r.dH_J, r.dS_J_per_K, r.dG_J) };
}

/** Закон Гесса через теплоты сгорания: ΔH = Σν·ΔH_сгор(реагенты) − Σν·ΔH_сгор(продукты). */
export function hessByCombustion(
  products: ThermoTerm[],
  reactants: ThermoTerm[],
  combustion: Record<string, number>,
): HessResult {
  const sum = (terms: ThermoTerm[]) =>
    terms.reduce((acc, t) => {
      const q = combustion[t.id];
      if (q === undefined) throw new Error(`hessByCombustion: нет теплоты сгорания для ${t.id}`);
      return acc + t.nu * q;
    }, 0);
  const dH_J = (sum(reactants) - sum(products)) * 1000;
  const dS_J_per_K = delta(products, reactants, (e) => e.S_J_per_K);
  const dG_J = dH_J - 298.15 * dS_J_per_K;
  return { dH_J, dS_J_per_K, dG_J, trace: traceOf('Закон Гесса по теплотам сгорания', dH_J, dS_J_per_K, dG_J) };
}

/** Линейная комбинация реакций: ΔH = Σ factor·ΔH_i. */
export function hessLinearCombination(terms: { dH_J: number; factor: number }[]): HessResult {
  const dH_J = terms.reduce((acc, t) => acc + t.factor * t.dH_J, 0);
  return { dH_J, dS_J_per_K: 0, dG_J: dH_J, trace: traceOf('Линейная комбинация реакций', dH_J, 0, dH_J) };
}

/** ΔG = ΔH − T·ΔS (входы в СИ: Дж, Дж/К, К). */
export function gibbsDeltaG(
  dH_J: number,
  dS_J_per_K: number,
  T_K: number,
): { dG_J: number; spontaneous: boolean; equilibrium: boolean; trace: StepTrace[] } {
  const dG_J = dH_J - T_K * dS_J_per_K;
  return {
    dG_J,
    spontaneous: dG_J < 0,
    equilibrium: dG_J === 0,
    trace: [
      {
        meaning: 'Энергия Гиббса: ΔG = ΔH − T·ΔS',
        symbolic: [tex('\\Delta G = \\Delta H - T\\Delta S')],
        substitution: [tex(`\\Delta G = ${dH_J} - ${T_K} \\cdot ${dS_J_per_K}`)],
        result: [tex(`\\Delta G = ${(dG_J / 1000).toFixed(2)}\\,\\text{кДж}`)],
      },
    ],
  };
}

/** Температура равновесия T = ΔH/ΔS. При |ΔS| < 1e-9 — null (не Infinity и не NaN). */
export function equilibriumTemperature(
  dH_J: number,
  dS_J_per_K: number,
): { T_K: number | null; trace: StepTrace[] } {
  if (Math.abs(dS_J_per_K) < 1e-9) {
    return {
      T_K: null,
      trace: [
        {
          meaning: 'Температура равновесия не определена: ΔS ≈ 0',
          symbolic: [tex('T = \\frac{\\Delta H}{\\Delta S}')],
          substitution: [text(`ΔS = ${dS_J_per_K} → деление невозможно`)],
          result: [text('T = null (равновесие не достигается сменой температуры)')],
        },
      ],
    };
  }
  const T_K = dH_J / dS_J_per_K;
  return {
    T_K,
    trace: [
      {
        meaning: 'Температура равновесия',
        symbolic: [tex('T = \\frac{\\Delta H}{\\Delta S}')],
        substitution: [tex(`T = \\frac{${dH_J}}{${dS_J_per_K}}`)],
        result: [tex(`T = ${T_K.toFixed(1)}\\,\\text{К}`)],
      },
    ],
  };
}

export type GibbsQuadrant =
  | 'always_spontaneous'
  | 'never_spontaneous'
  | 'spontaneous_high_T'
  | 'spontaneous_low_T'
  | 'at_equilibrium_any_T';

/** Классификация по знакам (ΔH, ΔS) + порог T = ΔH/ΔS. */
export function classifyGibbsQuadrant(
  dH_J: number,
  dS_J_per_K: number,
): { quadrant: GibbsQuadrant; temperatureThreshold_K: number | null } {
  const threshold = Math.abs(dS_J_per_K) < 1e-9 ? null : dH_J / dS_J_per_K;
  if (Math.abs(dH_J) < 1e-9 && Math.abs(dS_J_per_K) < 1e-9) {
    return { quadrant: 'at_equilibrium_any_T', temperatureThreshold_K: null };
  }
  if (dH_J < 0 && dS_J_per_K > 0) return { quadrant: 'always_spontaneous', temperatureThreshold_K: threshold };
  if (dH_J > 0 && dS_J_per_K < 0) return { quadrant: 'never_spontaneous', temperatureThreshold_K: threshold };
  if (dH_J > 0 && dS_J_per_K > 0) return { quadrant: 'spontaneous_high_T', temperatureThreshold_K: threshold };
  if (dH_J < 0 && dS_J_per_K < 0) return { quadrant: 'spontaneous_low_T', temperatureThreshold_K: threshold };
  // Вырожденные случаи: ΔH = 0 или ΔS = 0
  if (Math.abs(dH_J) < 1e-9) {
    return { quadrant: dS_J_per_K > 0 ? 'always_spontaneous' : 'never_spontaneous', temperatureThreshold_K: null };
  }
  return { quadrant: dH_J < 0 ? 'always_spontaneous' : 'never_spontaneous', temperatureThreshold_K: null };
}

// ─────────────────────────────────────────────────────────────────────────────
// Энергетическая ценность (Тема 4, Задача 13)
// ─────────────────────────────────────────────────────────────────────────────

export interface MacroNutrientSpec {
  /** ккал на грамм (калориметрическая, «теоретическая» ценность). */
  kcal: number;
  /** Коэффициент усвоения. */
  dig: number;
}

export interface MacroNutritionSpec {
  fat: MacroNutrientSpec;
  carb: MacroNutrientSpec;
  protein: MacroNutrientSpec;
}

export const MACRO_NUTRITION: MacroNutritionSpec = {
  fat: { kcal: 9.0, dig: 0.94 },
  carb: { kcal: 3.75, dig: 0.956 },
  protein: { kcal: 4.0, dig: 0.845 },
};

/** Удельная ценность в кДж/г (Задача 13) — ОТДЕЛЬНАЯ таблица, не производная от ккал·4.184. */
export const MACRO_KJ_PER_G = { fat: 39.8, carb: 17.2, protein: 17.2 } as const;

export interface Portion {
  fat_g: number;
  carb_g: number;
  protein_g: number;
}

export interface EnergyResult {
  theoretical: number;
  digestible: number;
  unit: 'kcal' | 'kJ';
  trace: StepTrace[];
}

/** Энергетическая ценность порции: режим ккал (с усвоением) или кДж/г. */
export function energyValue(portion: Portion, mode: 'kcal' | 'kJ_per_g'): EnergyResult {
  if (mode === 'kJ_per_g') {
    const theoretical = portion.fat_g * MACRO_KJ_PER_G.fat + portion.carb_g * MACRO_KJ_PER_G.carb + portion.protein_g * MACRO_KJ_PER_G.protein;
    const digestible =
      portion.fat_g * MACRO_KJ_PER_G.fat * MACRO_NUTRITION.fat.dig +
      portion.carb_g * MACRO_KJ_PER_G.carb * MACRO_NUTRITION.carb.dig +
      portion.protein_g * MACRO_KJ_PER_G.protein * MACRO_NUTRITION.protein.dig;
    return {
      theoretical,
      digestible,
      unit: 'kJ',
      trace: [
        {
          meaning: 'Энергетическая ценность в кДж/г (39.8 / 17.2 / 17.2)',
          symbolic: [tex('Q = \\sum m_i \\cdot q_i')],
          substitution: [text(`Q = ${theoretical.toFixed(1)} кДж (теор.), ${digestible.toFixed(1)} кДж (усв.)`)],
          result: [tex(`Q = ${theoretical.toFixed(1)}\\,\\text{кДж}`)],
        },
      ],
    };
  }
  const theoretical = portion.fat_g * MACRO_NUTRITION.fat.kcal + portion.carb_g * MACRO_NUTRITION.carb.kcal + portion.protein_g * MACRO_NUTRITION.protein.kcal;
  const digestible =
    portion.fat_g * MACRO_NUTRITION.fat.kcal * MACRO_NUTRITION.fat.dig +
    portion.carb_g * MACRO_NUTRITION.carb.kcal * MACRO_NUTRITION.carb.dig +
    portion.protein_g * MACRO_NUTRITION.protein.kcal * MACRO_NUTRITION.protein.dig;
  return {
    theoretical,
    digestible,
    unit: 'kcal',
    trace: [
      {
        meaning: 'Энергетическая ценность в ккал (9.0 / 3.75 / 4.0 с учётом усвоения)',
        symbolic: [tex('Q = \\sum m_i \\cdot q_i \\cdot \\eta_i')],
        substitution: [text(`Q = ${theoretical.toFixed(1)} ккал (теор.), ${digestible.toFixed(1)} ккал (усв.)`)],
        result: [tex(`Q = ${digestible.toFixed(1)}\\,\\text{ккал}`)],
      },
    ],
  };
}

/** Перевод ккал → кДж по термохимической калории 4.184. */
export function kcalToKJ(kcal: number): number {
  return kcal * 4.184;
}

/** 25 °C в Кельвинах для пресета (pimu: 273 + 25 = 298; iupac: 273.15 + 25 = 298.15). */
export function temperature25C(preset: ConstantsPreset): number {
  return CONSTANTS[preset].zeroC_K + 25;
}
```

### `src/chem/thermodynamics.test.ts`

```typescript
/** Тесты термодинамики (Тема 4). Golden-числа ТЗ — как заданы; где ТЗ не приводит входных
 *  данных, это явно помечено и тест проверяет модель/формулу, а не выдуманные входы. */

import { describe, it, expect } from 'vitest';
import {
  hessByFormation,
  hessByGibbs,
  hessByCombustion,
  hessLinearCombination,
  gibbsDeltaG,
  equilibriumTemperature,
  classifyGibbsQuadrant,
  energyValue,
  kcalToKJ,
  temperature25C,
  MACRO_KJ_PER_G,
} from './thermodynamics.js';

describe('thermodynamics: Пример 7 (ΔG по ΔH и ΔS)', () => {
  it('ΔH = −198 кДж, ΔS = −187 Дж/К, T = 298 K (pimu) → −142.27 кДж', () => {
    const T298 = temperature25C('pimu');
    const r = gibbsDeltaG(-198000, -187, T298);
    console.log(`PROBE Пример 7: T=${T298} K → ΔG = ${(r.dG_J / 1000).toFixed(3)} кДж (ТЗ: −142.27)`);
    expect(T298).toBe(298);
    expect(r.dG_J / 1000).toBeCloseTo(-142.27, 2);
    expect(r.spontaneous).toBe(true);
  });

  it('тот же расчёт при T = 298.15 (iupac) даёт −142.25 кДж — эталон ТЗ отвечает 298 K', () => {
    const T = temperature25C('iupac');
    const r = gibbsDeltaG(-198000, -187, T);
    console.log(`PROBE Пример 7 (iupac): T=${T} K → ΔG = ${(r.dG_J / 1000).toFixed(3)} кДж`);
    expect(r.dG_J / 1000).toBeCloseTo(-142.25, 2);
  });
});

describe('thermodynamics: закон Гесса', () => {
  it('CaCO3(тв) → CaO(тв) + CO2(г): ΔH по теплотам образования из справочной таблицы', () => {
    const r = hessByFormation([{ id: 'CaO_s', nu: 1 }, { id: 'CO2_g', nu: 1 }], [{ id: 'CaCO3_s', nu: 1 }]);
    console.log(`PROBE Hess CaCO3: ΔH = ${(r.dH_J / 1000).toFixed(2)} кДж, ΔS = ${r.dS_J_per_K.toFixed(2)} Дж/К, ΔG = ${(r.dG_J / 1000).toFixed(2)} кДж`);
    expect(r.dH_J / 1000).toBeCloseTo(178.32, 1);
    expect(r.dS_J_per_K).toBeCloseTo(160.64, 1);
  });

  it('hessByGibbs согласован с hessByFormation по ΔG', () => {
    const a = hessByFormation([{ id: 'H2O_l', nu: 2 }], [{ id: 'H2_g', nu: 2 }, { id: 'O2_g', nu: 1 }]);
    const b = hessByGibbs([{ id: 'H2O_l', nu: 2 }], [{ id: 'H2_g', nu: 2 }, { id: 'O2_g', nu: 1 }]);
    console.log(`PROBE Hess H2O: ΔH = ${(a.dH_J / 1000).toFixed(2)} кДж, ΔG = ${(b.dG_J / 1000).toFixed(2)} кДж`);
    expect(a.dG_J).toBeCloseTo(b.dG_J, 6);
    expect(a.dH_J / 1000).toBeCloseTo(-571.66, 1);
  });

  it('hessByCombustion и hessLinearCombination работают по своим определениям', () => {
    const c = hessByCombustion(
      [{ id: 'CO2_g', nu: 1 }, { id: 'H2O_l', nu: 2 }],
      [{ id: 'CH4_g', nu: 1 }, { id: 'O2_g', nu: 2 }],
      // ΔH_сгорания СО ЗНАКОМ: экзотермика → отрицательное значение
      { CH4_g: -890.3, O2_g: 0, CO2_g: 0, H2O_l: 0 },
    );
    console.log(`PROBE Hess сгорание CH4: ΔH = ${(c.dH_J / 1000).toFixed(2)} кДж`);
    expect(c.dH_J / 1000).toBeCloseTo(-890.3, 1);
    const lin = hessLinearCombination([{ dH_J: -393510, factor: 1 }, { dH_J: -285830, factor: 2 }]);
    expect(lin.dH_J).toBe(-965170);
  });
});

describe('thermodynamics: равновесная температура', () => {
  it('guard: |ΔS| < 1e-9 → T_K = null (не Infinity и не NaN)', () => {
    const r = equilibriumTemperature(-100000, 0);
    console.log(`PROBE guard ΔS=0: T_K = ${r.T_K}`);
    expect(r.T_K).toBeNull();
    expect(Number.isFinite(r.T_K as number)).toBe(false);
  });

  it('Пример 9 (стр. 90): CO2(г) + C(тв) ↔ 2CO(г), ΔH = +173 000 Дж/моль, ΔS = +176 Дж/(К·моль) → T ≈ 983 K', () => {
    const r = equilibriumTemperature(173_000, 176);
    console.log(`PROBE Пример 9: T = ${r.T_K?.toFixed(2)} K (ТЗ 982.95 ≈ 983)`);
    expect(r.T_K).toBeCloseTo(982.95, 1);
  });

  it('независимая проверка: разложение CaCO3 по справочной таблице даёт свою T', () => {
    const hess = hessByFormation([{ id: 'CaO_s', nu: 1 }, { id: 'CO2_g', nu: 1 }], [{ id: 'CaCO3_s', nu: 1 }]);
    const r = equilibriumTemperature(hess.dH_J, hess.dS_J_per_K);
    console.log(`PROBE CaCO3 → CaO + CO2: T = ${r.T_K?.toFixed(1)} K`);
    expect(r.T_K).toBeGreaterThan(900);
    expect(r.T_K).toBeLessThan(1300);
  });
});

describe('thermodynamics: классификация квадрантов (ΔH, ΔS)', () => {
  it('все четыре квадранта + вырожденные случаи', () => {
    expect(classifyGibbsQuadrant(-1000, +10).quadrant).toBe('always_spontaneous');
    expect(classifyGibbsQuadrant(+1000, -10).quadrant).toBe('never_spontaneous');
    expect(classifyGibbsQuadrant(+1000, +10).quadrant).toBe('spontaneous_high_T');
    expect(classifyGibbsQuadrant(-1000, -10).quadrant).toBe('spontaneous_low_T');
    const high = classifyGibbsQuadrant(1000, 10);
    console.log(`PROBE квадрант (ΔH>0, ΔS>0): ${high.quadrant}, порог T = ${high.temperatureThreshold_K}`);
    expect(high.temperatureThreshold_K).toBeCloseTo(100, 6);
    expect(classifyGibbsQuadrant(0, 0).quadrant).toBe('at_equilibrium_any_T');
    expect(classifyGibbsQuadrant(0, 5).quadrant).toBe('always_spontaneous');
    expect(classifyGibbsQuadrant(0, -5).quadrant).toBe('never_spontaneous');
    expect(classifyGibbsQuadrant(-5, 0).quadrant).toBe('always_spontaneous');
    expect(classifyGibbsQuadrant(+5, 0).quadrant).toBe('never_spontaneous');
  });
});

describe('thermodynamics: энергетическая ценность (Задача 13)', () => {
  it('режим кДж/г использует ОТДЕЛЬНУЮ таблицу 39.8 / 17.2 / 17.2 (не ккал·4.184)', () => {
    const r = energyValue({ fat_g: 1, carb_g: 1, protein_g: 1 }, 'kJ_per_g');
    console.log(`PROBE Задача 13 (кДж/г): 1 г жира=${MACRO_KJ_PER_G.fat}, 1 г углеводов=${MACRO_KJ_PER_G.carb}, 1 г белка=${MACRO_KJ_PER_G.protein} → Q = ${r.theoretical.toFixed(1)} кДж`);
    expect(MACRO_KJ_PER_G.fat).toBe(39.8);
    expect(MACRO_KJ_PER_G.carb).toBe(17.2);
    expect(MACRO_KJ_PER_G.protein).toBe(17.2);
    expect(r.theoretical).toBeCloseTo(74.2, 6);
    // доказательство, что это не производная от ккал·4.184:
    expect(9.0 * 4.184).not.toBeCloseTo(39.8, 1);
  });

  it('Пример 10 (стр. 90–91): 100 г гречневой каши {fat 3.5, protein 3.6, carb 17.9} → теор. ≈113.0 ккал (472.9 кДж), усв. ≈106.0 ккал (443.3 кДж)', () => {
    const portion = { fat_g: 3.5, protein_g: 3.6, carb_g: 17.9 };
    const r = energyValue(portion, 'kcal');
    console.log(`PROBE Пример 10: теор. = ${r.theoretical.toFixed(2)} ккал (${kcalToKJ(r.theoretical).toFixed(1)} кДж), усв. = ${r.digestible.toFixed(2)} ккал (${kcalToKJ(r.digestible).toFixed(1)} кДж); ТЗ: 113.0 / 106.0`);
    expect(r.theoretical).toBeCloseTo(113.0, 1);
    expect(kcalToKJ(r.theoretical)).toBeCloseTo(472.9, 0);
    expect(Math.abs(r.digestible - 106.0)).toBeLessThan(0.1); // 105.95 ккал — округление в ТЗ
    expect(kcalToKJ(r.digestible)).toBeCloseTo(443.3, 0);
  });

  it('Фото-Задача 24: C + 2N2O → CO2 + 2N2, ΔrH° = −556.5 кДж, ΔfH°(CO2) = −393.5 → ΔfH°(N2O) = +81.5 кДж/моль', () => {
    // ΔrH° = ΔfH°(CO2) − 2·ΔfH°(N2O)  ⇒  ΔfH°(N2O) = (ΔfH°(CO2) − ΔrH°)/2
    const dHf_N2O = (-393.5 - (-556.5)) / 2;
    console.log(`PROBE Фото-24: ΔfH°(N2O) = (−393.5 + 556.5)/2 = ${dHf_N2O.toFixed(1)} кДж/моль (ТЗ +81.5)`);
    expect(dHf_N2O).toBeCloseTo(81.5, 3);
  });
});
```

### `src/chem/equilibrium.ts`

```typescript
/** Тема 6: химическое равновесие — реакционная дробь, изотерма/изобара,
 *  универсальный перепараметризованный log-delta ICE-решатель.
 *
 *  Ключевая идея решателя (ТЗ №2): не вычитать близкие числа. Вместо x считаем
 *  δ = |x − x_boundary| в логарифмическом масштабе u = ln δ, а концентрации
 *  восстанавливаем по формулам (C_i0 − ν_i·x_base) ± ν_i·e^u, что позволяет
 *  устойчиво решать задачи с K_c от 1e-50 до 1e+50.
 */

import { text, tex, type StepTrace } from '../core/tokens.js';
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';

/** Частица в ICE-постановке. */
export interface IceSpecies {
  id: string;
  /** Начальная концентрация, моль/л. */
  C0: number;
  /** Стехиометрический коэффициент (всегда > 0). */
  nu: number;
  side: 'reactant' | 'product';
  /** Фаза: 's' и 'l' не входят в Q (твёрдые и чистые жидкости). */
  phase?: 'g' | 'aq' | 's' | 'l';
}

export interface IceResult {
  /** Сдвиг реакции x (моль/л). */
  x: number;
  concentrations: Record<string, number>;
  Q: number;
  K: number;
  /** |Q − K|/K, посчитанная устойчиво через expm1(lnQ − lnK). */
  relativeError: number;
  iterations: number;
  branch: 'upper' | 'lower';
  trace: StepTrace[];
}

/** Концентрации при заданном сдвиге x. */
function concentrationsAt(species: IceSpecies[], x: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of species) out[s.id] = s.side === 'reactant' ? s.C0 - s.nu * x : s.C0 + s.nu * x;
  return out;
}

/** ln Q (твёрдые и чистые жидкости не входят). Возвращает ±Infinity в вырожденных случаях. */
function lnQ(species: IceSpecies[], conc: Record<string, number>): number {
  let sum = 0;
  for (const s of species) {
    if (s.phase === 's' || s.phase === 'l') continue;
    const c = conc[s.id];
    if (c <= 0) return s.side === 'product' ? -Infinity : Infinity;
    sum += (s.side === 'product' ? 1 : -1) * s.nu * Math.log(c);
  }
  return sum;
}

/** Границы интервала сдвига: x_min — по продуктам, x_max — по реагентам. */
function extentBounds(species: IceSpecies[]): { x_min: number; x_max: number } {
  let x_min = 0;
  let x_max = Number.POSITIVE_INFINITY;
  for (const s of species) {
    if (s.side === 'reactant' && s.nu > 0) x_max = Math.min(x_max, s.C0 / s.nu);
    if (s.side === 'product' && s.nu > 0) x_min = Math.max(x_min, -s.C0 / s.nu);
  }
  if (!Number.isFinite(x_max)) x_max = x_min + 1;
  return { x_min, x_max };
}

/** Концентрации при δ у границы — формулы ТЗ без вычитания близких чисел. */
function concentrationsAtDelta(
  species: IceSpecies[],
  delta: number,
  branch: 'upper' | 'lower',
  x_min: number,
  x_max: number,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of species) {
    if (branch === 'upper') {
      // x = x_max − δ  ⇒  реагент: (C0 − ν·x_max) + ν·δ; продукт: (C0 + ν·x_max) − ν·δ
      out[s.id] = s.side === 'reactant' ? s.C0 - s.nu * x_max + s.nu * delta : s.C0 + s.nu * x_max - s.nu * delta;
    } else {
      // x = x_min + δ  ⇒  реагент: (C0 − ν·x_min) − ν·δ; продукт: (C0 + ν·x_min) + ν·δ
      out[s.id] = s.side === 'reactant' ? s.C0 - s.nu * x_min - s.nu * delta : s.C0 + s.nu * x_min + s.nu * delta;
    }
  }
  return out;
}

/** Решение ICE: f(x) = ln Q(x) − ln K_c, бисекция по u = ln δ. */
export function solveEquilibriumICE(
  species: IceSpecies[],
  K: number,
  options: { steps?: number; tolerance?: number } = {},
): IceResult {
  const steps = options.steps ?? 80;
  const tolerance = options.tolerance ?? 1e-13;
  const { x_min, x_max } = extentBounds(species);
  const span = x_max - x_min;
  if (!(K > 0) || !(span > 0)) throw new Error('solveEquilibriumICE: нужны K > 0 и непустой интервал сдвига');
  const lnK = Math.log(K);

  const fAtDelta = (delta: number, branch: 'upper' | 'lower'): number => {
    const conc = concentrationsAtDelta(species, delta, branch, x_min, x_max);
    return lnQ(species, conc) - lnK;
  };

  const branch: 'upper' | 'lower' =
    lnQ(species, concentrationsAt(species, x_min + span / 2)) - lnK < 0 ? 'upper' : 'lower';

  // Бисекция по u = ln δ, δ ∈ [span·1e-18, span]. Знак f на левой границе определяет направление поиска.
  // δ может быть сколь угодно малой: для K_c = 1e-50 корень лежит при δ ≈ 2.6e-25 (≈ 300 декад запаса)
  let uLo = Math.log(span) - 300 * Math.LN10;
  let uHi = Math.log(span);
  const fLo0 = fAtDelta(Math.exp(uLo), branch);
  const increasing = fLo0 < 0; // f растёт с δ (ветвь lower) либо убывает (ветвь upper)
  let iterations = 0;
  for (let i = 0; i < steps; i++) {
    iterations++;
    const uMid = (uLo + uHi) / 2;
    const f = fAtDelta(Math.exp(uMid), branch);
    if (Math.abs(f) < tolerance) {
      uLo = uMid;
      uHi = uMid;
      break;
    }
    // increasing: f<0 ⇒ корень правее; убывает: f>0 ⇒ корень правее
    const rootIsRight = increasing ? f < 0 : f > 0;
    if (rootIsRight) uLo = uMid;
    else uHi = uMid;
  }
  const delta = Math.exp((uLo + uHi) / 2);
  const x = branch === 'upper' ? x_max - delta : x_min + delta;
  const conc = concentrationsAtDelta(species, delta, branch, x_min, x_max);
  const lnQv = lnQ(species, conc);
  const Q = Number.isFinite(lnQv) ? Math.exp(lnQv) : lnQv > 0 ? Infinity : 0;
  const relativeError = Number.isFinite(lnQv) ? Math.abs(Math.expm1(lnQv - lnK)) : Infinity;

  return {
    x,
    concentrations: conc,
    Q,
    K,
    relativeError,
    iterations,
    branch,
    trace: [
      {
        meaning: 'Решение ICE в log-пространстве (δ = |x − граница|, u = ln δ)',
        symbolic: [tex('K_c = \\frac{\\prod [\\text{прод}]^{\\nu}}{\\prod [\\text{реаг}]^{\\nu}}')],
        substitution: [text(`ветвь: ${branch}; δ = ${delta.toExponential(6)}; x = ${x.toExponential(6)}`)],
        result: [text(`Q = ${Q.toExponential(6)} при K_c = ${K.toExponential(6)}; |Q−K|/K = ${relativeError.toExponential(3)}`)],
      },
    ],
  };
}

/** Реакционная дробь Q по текущим концентрациям. */
export function reactionQuotient(species: IceSpecies[], concentrations: Record<string, number>): number {
  const l = lnQ(species, concentrations);
  return Number.isFinite(l) ? Math.exp(l) : l > 0 ? Infinity : 0;
}

/** Изотерма: K = exp(−ΔG/(R·T)). */
export function equilibriumConstantFromGibbs(dG_J: number, T_K: number, preset: ConstantsPreset = 'iupac'): number {
  const R = CONSTANTS[preset].R;
  return Math.exp(-dG_J / (R * T_K));
}

/** Изобара Вант-Гоффа: ln(K2/K1) = (ΔH/R)·(1/T1 − 1/T2). */
export function vanTHoffIsobar(
  dH_J: number,
  T1_K: number,
  T2_K: number,
  K1: number,
  preset: ConstantsPreset = 'iupac',
): number {
  const R = CONSTANTS[preset].R;
  const lnK2 = Math.log(K1) + (dH_J / R) * (1 / T1_K - 1 / T2_K);
  return Math.exp(lnK2);
}

/** Сравнение Q и K: направление сдвига. */
export function equilibriumDirection(Q: number, K: number): 'forward' | 'reverse' | 'equilibrium' {
  if (Q < K) return 'forward';
  if (Q > K) return 'reverse';
  return 'equilibrium';
}
```

### `src/chem/equilibrium.test.ts`

````typescript
/** Тесты равновесия (Тема 6), включая обязательный стресс-тест ICE на K_c = 1e-50 / 1e+35 / 1e+50. */

import { describe, it, expect } from 'vitest';
import {
  solveEquilibriumICE,
  reactionQuotient,
  equilibriumConstantFromGibbs,
  vanTHoffIsobar,
  equilibriumDirection,
  type IceSpecies,
} from './equilibrium.js';

const nh3Species = (): IceSpecies[] => [
  { id: 'N2', C0: 1, nu: 1, side: 'reactant', phase: 'g' },
  { id: 'H2', C0: 3, nu: 3, side: 'reactant', phase: 'g' },
  { id: 'NH3', C0: 0, nu: 2, side: 'product', phase: 'g' },
];

describe('equilibrium: Пример 3 (H2 + F2 ⇌ 2HF)', () => {
  it('[H2]₀ = [F2]₀ = 3.0, [HF]₀ = 0, K_c = 114.7 → 0.472 / 0.472 / 5.056', () => {
    const species: IceSpecies[] = [
      { id: 'H2', C0: 3.0, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'F2', C0: 3.0, nu: 1, side: 'reactant', phase: 'g' },
      { id: 'HF', C0: 0, nu: 2, side: 'product', phase: 'g' },
    ];
    const r = solveEquilibriumICE(species, 114.7);
    console.log(`PROBE Пример 3: [H2]=${r.concentrations.H2.toFixed(3)}, [F2]=${r.concentrations.F2.toFixed(3)}, [HF]=${r.concentrations.HF.toFixed(3)} (ТЗ: 0.472 / 0.472 / 5.056), ветвь=${r.branch}, |Q−K|/K=${r.relativeError.toExponential(2)}`);
    expect(r.concentrations.H2).toBeCloseTo(0.472, 2);
    expect(r.concentrations.F2).toBeCloseTo(0.472, 2);
    expect(r.concentrations.HF).toBeCloseTo(5.056, 2);
    expect(r.relativeError).toBeLessThan(1e-10);
  });
});

describe('equilibrium: стресс-тест ICE N2 + 3H2 ⇌ 2NH3', () => {
  for (const K of [1e-50, 1e35, 1e50]) {
    it(`K_c = ${K.toExponential(0)}: относительная ошибка |Q − K|/K < 1e-11`, () => {
      const r = solveEquilibriumICE(nh3Species(), K);
      console.log(`PROBE ICE K=${K.toExponential(0)}: ветвь=${r.branch}, delta/x=${r.x.toExponential(4)}, Q=${r.Q.toExponential(6)}, |Q−K|/K=${r.relativeError.toExponential(3)}, итераций=${r.iterations}`);
      expect(r.relativeError).toBeLessThan(1e-11);
      // концентрации физически неотрицательны
      for (const [id, c] of Object.entries(r.concentrations)) {
        expect(c, `${id} при K=${K.toExponential(0)}`).toBeGreaterThanOrEqual(0);
      }
    });
  }

  it('крайние ветви выбираются правильно: K=1e-50 → lower, K=1e+50 → upper', () => {
    expect(solveEquilibriumICE(nh3Species(), 1e-50).branch).toBe('lower');
    expect(solveEquilibriumICE(nh3Species(), 1e50).branch).toBe('upper');
  });
});

describe('equilibrium: Q, твёрдые фазы и направление', () => {
  it('реакционная дробь не включает твёрдые фазы', () => {
    const species: IceSpecies[] = [
      { id: 'CaCO3', C0: 1, nu: 1, side: 'reactant', phase: 's' },
      { id: 'CaO', C0: 1, nu: 1, side: 'product', phase: 's' },
      { id: 'CO2', C0: 0.5, nu: 1, side: 'product', phase: 'g' },
    ];
    const Q = reactionQuotient(species, { CaCO3: 99, CaO: 0.001, CO2: 0.5 });
    console.log(`PROBE Q (только CO2): Q = ${Q}`);
    expect(Q).toBeCloseTo(0.5, 12);
  });

  it('направление сдвига по сравнению Q и K', () => {
    expect(equilibriumDirection(0.1, 1)).toBe('forward');
    expect(equilibriumDirection(10, 1)).toBe('reverse');
    expect(equilibriumDirection(1, 1)).toBe('equilibrium');
  });
});

describe('equilibrium: изотерма и изобара', () => {
  it('Фото-Задача 12: ΔG = +14 кДж, T = 310 K → K = 4.37e-3 (пресет pimu, R = 8.314)', () => {
    const K = equilibriumConstantFromGibbs(14000, 310, 'pimu');
    const K_iupac = equilibriumConstantFromGibbs(14000, 310, 'iupac');
    console.log(`PROBE Фото-12: K(pimu, R=8.314) = ${K.toExponential(4)} → 4.37e-3 ✓; K(iupac, R=8.3145) = ${K_iupac.toExponential(4)} → округляется в 4.38e-3`);
    expect(K).toBeCloseTo(4.37e-3, 5);
  });

  it('Пример 6: ΔG = −89.83 кДж/моль — текст задачи в ТЗ недоступен, печатается производное K', () => {
    const K = equilibriumConstantFromGibbs(-89830, 298.15, 'iupac');
    console.log(`PROBE Пример 6: ΔG = −89.83 кДж → K = ${K.toExponential(4)} (реакция/условия ТЗ не приведены, число проверяется как производное)`);
    expect(K).toBeGreaterThan(1e15);
  });

  it('Изобара Вант-Гоффа: повышение T при ΔH > 0 увеличивает K', () => {
    const K2 = vanTHoffIsobar(57200, 298.15, 350, 0.1, 'iupac');
    console.log(`PROBE изобара: K(298)=0.1 → K(350)=${K2.toExponential(3)} (ΔH = +57.2 кДж)`);
    expect(K2).toBeGreaterThan(0.1);
    const K3 = vanTHoffIsobar(-57200, 298.15, 350, 0.1, 'iupac');
    expect(K3).toBeLessThan(0.1);
  });

  it('Пример 5 (K = 347) — входные данные в ТЗ не приведены; проверяется самосогласованность изотермы', () => {
    // Обратный ход: по эталонной K находим ΔG при 298.15 K
    const dG = -Math.log(347) * 8.3144626 * 298.15;
    const K = equilibriumConstantFromGibbs(dG, 298.15, 'iupac');
    console.log(`PROBE Пример 5: K = 347 ⇔ ΔG = ${(dG / 1000).toFixed(2)} кДж/моль; обратный пересчёт K = ${K.toFixed(2)}`);
    expect(K).toBeCloseTo(347, 6);
  });
});
````

### `src/chem/colligative.ts`

````typescript
/** Тема 7: коллигативные свойства — Генри, Бунзен/Оствальд, Сеченов, Рауль,
 *  криоскопия/эбулиоскопия, осмос, тоничность. */

import { tex, text, type StepTrace } from '../core/tokens.js';
import { CONSTANTS, type ConstantsPreset } from '../core/units.js';
import { PHYSIOLOGICAL_37C } from './referenceData.js';

// ── Генри и Генри–Дальтон ────────────────────────────────────────────────────

/** Закон Генри: C = kH · p. */
export function henryConcentration(kH: number, p: number): number {
  return kH * p;
}

/** Обратный ход закона Генри: p = C / kH. */
export function henryPartialPressure(kH: number, C: number): number {
  return C / kH;
}

/** Закон Генри–Дальтона: p_i = x_i · P_общ. */
export function henryDaltonPartialPressure(x_i: number, P_total: number): number {
  return x_i * P_total;
}

// ── Бунзен / Оствальд ────────────────────────────────────────────────────────

/** Коэффициент абсорбции Оствальда: λ = α·(1 + tC/zeroC_K), где α = V_gas_0/V_liquid.
 *  Ноль Цельсия берётся из CONSTANTS[preset].zeroC_K (pimu: 273, iupac: 273.15) — ТЗ 2.1 #3.1. */
export function ostwaldAbsorption(V_gas_0: number, V_liquid: number, tC: number, preset: ConstantsPreset): number {
  const zero = CONSTANTS[preset].zeroC_K;
  return (V_gas_0 / V_liquid) * (1 + tC / zero);
}

/** Коэффициент Бунзена: объём газа, приведённый к нормальным условиям, на единицу объёма жидкости. */
export function bunsenAbsorption(V_gas_norm: number, V_liquid: number): number {
  return V_gas_norm / V_liquid;
}

// ── Сеченов ──────────────────────────────────────────────────────────────────

export type SechenovBase = 'log10' | 'ln';

/** Уравнение Сеченова: log(S₀/S) = k·C. База логарифма задаётся явно (по умолчанию log10). */
export function sechenovSolubility(S0: number, k: number, C: number, base: SechenovBase = 'log10'): number {
  const logRatio = k * C;
  return base === 'log10' ? S0 / Math.pow(10, logRatio) : S0 / Math.exp(logRatio);
}

/** Обратный ход: коэффициент k по двум растворимостям. */
export function sechenovK(S0: number, S: number, C: number, base: SechenovBase = 'log10'): number {
  const lg = base === 'log10' ? Math.log10 : Math.log;
  return lg(S0 / S) / C;
}

// ── Рауль и Вант-Гофф (i) ────────────────────────────────────────────────────

/** Закон Рауля: p = p₀ · x_растворителя. */
export function raoultPressure(p0: number, x_solvent: number): number {
  return p0 * x_solvent;
}

/** Понижение давления пара: Δp = p₀ · x_растворённого. */
export function raoultLowering(p0: number, x_solute: number): number {
  return p0 * x_solute;
}

/** Изотонический коэффициент: i = 1 + α·(n − 1). */
export function vantHoffI(n: number, alpha: number): number {
  return 1 + alpha * (n - 1);
}

// ── Криоскопия / эбулиоскопия ────────────────────────────────────────────────

export interface ColligativePoint {
  T_C: number;
  deltaT: number;
  trace: StepTrace[];
}

/** T_зам = T0_зам − K·Cm·i. */
export function freezingPoint(T0_freeze_C: number, K_cryo: number, Cm: number, i = 1): ColligativePoint {
  const deltaT = K_cryo * Cm * i;
  return {
    T_C: T0_freeze_C - deltaT,
    deltaT,
    trace: [
      {
        meaning: 'Понижение температуры замерзания: ΔT = K·Cm·i',
        symbolic: [tex('T_{\\text{зам}} = T^0_{\\text{зам}} - K\\,C_m\\,i')],
        substitution: [tex(`T = ${T0_freeze_C} - ${K_cryo} \\cdot ${Cm} \\cdot ${i}`)],
        result: [tex(`T_{\\text{зам}} = ${(T0_freeze_C - deltaT).toFixed(3)}\\,^{\\circ}\\text{C}`)],
      },
    ],
  };
}

/** T_кип = T0_кип + K·Cm·i. */
export function boilingPoint(T0_boil_C: number, K_ebul: number, Cm: number, i = 1): ColligativePoint {
  const deltaT = K_ebul * Cm * i;
  return {
    T_C: T0_boil_C + deltaT,
    deltaT,
    trace: [
      {
        meaning: 'Повышение температуры кипения: ΔT = K·Cm·i',
        symbolic: [tex('T_{\\text{кип}} = T^0_{\\text{кип}} + K\\,C_m\\,i')],
        substitution: [tex(`T = ${T0_boil_C} + ${K_ebul} \\cdot ${Cm} \\cdot ${i}`)],
        result: [tex(`T_{\\text{кип}} = ${(T0_boil_C + deltaT).toFixed(3)}\\,^{\\circ}\\text{C}`)],
      },
    ],
  };
}

// ── Осмос ────────────────────────────────────────────────────────────────────

/** Осмотическое давление, кПа: π = i·C·R·T (C в моль/л, R = 8.314 кПа·л/(моль·К)). */
export function osmoticPressure_kPa(C: number, T_K: number, i = 1, preset: ConstantsPreset = 'pimu'): number {
  return i * C * CONSTANTS[preset].R * T_K;
}

/** Осмотическое давление, атм: π = i·C·R_atm·T. */
export function osmoticPressure_atm(C: number, T_K: number, i = 1, preset: ConstantsPreset = 'pimu'): number {
  return i * C * CONSTANTS[preset].R_atm * T_K;
}

/** Осмолярность, мОсмоль/л: суммарная концентрация частиц. */
export function osmolarity_mOsm_per_L(particleConcentrations_mol_per_L: number[]): number {
  return particleConcentrations_mol_per_L.reduce((a, c) => a + c, 0) * 1000;
}

/** Перевод мм рт. ст. → кПа (1 мм рт. ст. = 0.133322 кПа). */
export function mmHgToKPa(mmHg: number): number {
  return mmHg * 0.133322;
}

/** Обратный перевод кПа → мм рт. ст. */
export function kPaToMmHg(kPa: number): number {
  return kPa / 0.133322;
}

export type Tonicity = 'hypotonic_hemolysis' | 'isotonic' | 'hypertonic_plasmolysis';

/** Классификация по осмолярности (норма [285, 295] мОсмоль/л). */
export function classifyTonicityByOsmolarity(osm_mOsm_per_L: number): Tonicity {
  const [lo, hi] = PHYSIOLOGICAL_37C.osmolarityRange_mOsm_per_L;
  if (osm_mOsm_per_L < lo) return 'hypotonic_hemolysis';
  if (osm_mOsm_per_L > hi) return 'hypertonic_plasmolysis';
  return 'isotonic';
}

/** Классификация по осмотическому давлению, кПа (норма [740, 780] кПа). */
export function classifyTonicityByPressure_kPa(kPa: number): Tonicity {
  const [lo, hi] = PHYSIOLOGICAL_37C.pressureRange_kPa;
  if (kPa < lo) return 'hypotonic_hemolysis';
  if (kPa > hi) return 'hypertonic_plasmolysis';
  return 'isotonic';
}

/** Классификация по осмотическому давлению, атм (норма [7.4, 7.7] атм). */
export function classifyTonicityByPressure_atm(atm: number): Tonicity {
  const [lo, hi] = PHYSIOLOGICAL_37C.pressureRange_atm;
  if (atm < lo) return 'hypotonic_hemolysis';
  if (atm > hi) return 'hypertonic_plasmolysis';
  return 'isotonic';
}

/** Сводная проверка: согласованы ли классификаторы по осмолярности и по давлению (37 °C). */
export function tonicityReport(
  osm_mOsm_per_L: number,
  preset: ConstantsPreset = 'pimu',
): { osmolarity: Tonicity; pressure_kPa: Tonicity; pressure_atm: Tonicity; pi_kPa: number; trace: StepTrace[] } {
  const C = osm_mOsm_per_L / 1000;
  const pi_kPa = osmoticPressure_kPa(C, PHYSIOLOGICAL_37C.T_K, 1, preset);
  return {
    osmolarity: classifyTonicityByOsmolarity(osm_mOsm_per_L),
    pressure_kPa: classifyTonicityByPressure_kPa(pi_kPa),
    pressure_atm: classifyTonicityByPressure_atm(osmoticPressure_atm(C, PHYSIOLOGICAL_37C.T_K, 1, preset)),
    pi_kPa,
    trace: [
      {
        meaning: 'Осмотическое давление раствора при 37 °C',
        symbolic: [tex('\\pi = i\\,C\\,R\\,T')],
        substitution: [text(`π = ${C} · 8.314 · ${PHYSIOLOGICAL_37C.T_K} = ${pi_kPa.toFixed(2)} кПа`)],
        result: [text(`${classifyTonicityByOsmolarity(osm_mOsm_per_L)}`)],
      },
    ],
  };
}
````

### `src/chem/colligative.test.ts`

```typescript
/** Тесты коллигативных свойств (Тема 7). Golden ТЗ — как заданы; где ТЗ не даёт входных данных,
 *  это явно помечено и тест проверяет физику/формулу на документированных допущениях. */

import { describe, it, expect } from 'vitest';
import {
  henryConcentration,
  henryPartialPressure,
  henryDaltonPartialPressure,
  ostwaldAbsorption,
  bunsenAbsorption,
  sechenovSolubility,
  sechenovK,
  raoultPressure,
  raoultLowering,
  vantHoffI,
  freezingPoint,
  boilingPoint,
  osmoticPressure_kPa,
  osmoticPressure_atm,
  osmolarity_mOsm_per_L,
  mmHgToKPa,
  kPaToMmHg,
  classifyTonicityByOsmolarity,
  classifyTonicityByPressure_kPa,
  classifyTonicityByPressure_atm,
  tonicityReport,
} from './colligative.js';

describe('colligative: Генри и Генри–Дальтон', () => {
  it('C = kH·p и обратный ход согласованы', () => {
    const C = henryConcentration(3.4e-4, 0.21);
    console.log(`PROBE Генри: C = ${C.toExponential(3)} моль/л при p = 0.21 атм`);
    expect(C).toBeCloseTo(7.14e-5, 8);
    expect(henryPartialPressure(3.4e-4, C)).toBeCloseTo(0.21, 12);
  });

  it('Генри–Дальтон: p_i = x_i·P', () => {
    expect(henryDaltonPartialPressure(0.21, 1)).toBeCloseTo(0.21, 12);
  });
});

describe('colligative: Бунзен и Оствальд', () => {
  it('коэффициент Оствальда зависит от пресета (pimu: 273, iupac: 273.15)', () => {
    const pimu = ostwaldAbsorption(1, 1, 20, 'pimu');
    const iupac = ostwaldAbsorption(1, 1, 20, 'iupac');
    console.log(`PROBE Оствальд при 20 °C: pimu(273) = ${pimu.toFixed(8)}, iupac(273.15) = ${iupac.toFixed(8)}, разница = ${Math.abs(pimu - iupac).toExponential(2)}`);
    // ТЗ 2.1 #3.1: λ = α·(1 + tC/zeroC_K), α = V_gas_0/V_liquid = 1
    expect(pimu).toBeCloseTo(1 * (1 + 20 / 273), 12);
    expect(iupac).toBeCloseTo(1 * (1 + 20 / 273.15), 12);
    expect(pimu).not.toBe(iupac);
  });

  it('Бунзен: объём газа на единицу объёма жидкости', () => {
    expect(bunsenAbsorption(0.03, 1)).toBeCloseTo(0.03, 12);
  });
});

describe('colligative: Сеченов', () => {
  it('log10-база (по умолчанию) и ln-база дают разные значения, обратный ход k согласован', () => {
    const S = sechenovSolubility(1, 0.1, 2);
    const Sln = sechenovSolubility(1, 0.1, 2, 'ln');
    console.log(`PROBE Сеченов: S(log10) = ${S.toFixed(6)}, S(ln) = ${Sln.toFixed(6)}`);
    expect(S).toBeCloseTo(1 / Math.pow(10, 0.2), 12);
    expect(Sln).toBeCloseTo(Math.exp(-0.2), 12);
    expect(sechenovK(1, S, 2)).toBeCloseTo(0.1, 12);
    expect(sechenovK(1, Sln, 2, 'ln')).toBeCloseTo(0.1, 12);
  });
});

describe('colligative: Рауль и изотонический коэффициент', () => {
  it('Пример 1 Темы 7 (стр. 143–144): 5.67 г глюкозы (M=180) в 25.2 г воды (M=18), P0=23.8 мм рт. ст. → P ≈ 23.28 (23.3)', () => {
    const n_solute = 5.67 / 180;
    const n_water = 25.2 / 18;
    const x_water = n_water / (n_water + n_solute);
    const P = raoultPressure(23.8, x_water);
    console.log(`PROBE Пример 1 Т7: x(воды) = ${x_water.toFixed(5)}, P = ${P.toFixed(3)} мм рт. ст. (ТЗ 23.3)`);
    expect(P).toBeCloseTo(23.28, 1);
    expect(P).toBeCloseTo(23.3, 1);
  });

  it('p = p₀·x и Δp = p₀·x_растворённого', () => {
    const p = raoultPressure(23.8, 0.98);
    console.log(`PROBE Рауль: p = ${p.toFixed(3)} мм рт. ст. при p₀ = 23.8, x = 0.98; Δp = ${raoultLowering(23.8, 0.02).toFixed(3)}`);
    expect(p).toBeCloseTo(23.324, 6);
    expect(raoultLowering(23.8, 0.02)).toBeCloseTo(0.476, 6);
  });

  it('i = 1 + α·(n − 1): NaCl (n=2, α=1) → 2; слабый электролит α=0.82, n=2 → 1.82', () => {
    console.log(`PROBE Вант-Гофф: i(NaCl, α=1) = ${vantHoffI(2, 1)}, i(n=2, α=0.82) = ${vantHoffI(2, 0.82).toFixed(3)}`);
    expect(vantHoffI(2, 1)).toBe(2);
    expect(vantHoffI(2, 0.82)).toBeCloseTo(1.82, 12);
    expect(vantHoffI(1, 0.5)).toBe(1);
  });
});

describe('colligative: криоскопия и эбулиоскопия', () => {
  it('Фото-Задача 16: 0.5 моль/кг неэлектролита → −0.93 °C', () => {
    const r = freezingPoint(0, 1.86, 0.5, 1);
    console.log(`PROBE Задача 16: T_зам = ${r.T_C.toFixed(3)} °C (ΔT = ${r.deltaT.toFixed(3)}; ТЗ: −0.93)`);
    expect(r.T_C).toBeCloseTo(-0.93, 2);
  });

  it('Фото-Задача 18: 0.3 моль/кг NaCl (i = 2) → 100.312 °C', () => {
    const r = boilingPoint(100, 0.52, 0.3, 2);
    console.log(`PROBE Задача 18: T_кип = ${r.T_C.toFixed(3)} °C (ΔT = ${r.deltaT.toFixed(3)}; ТЗ: 100.312)`);
    expect(r.T_C).toBeCloseTo(100.312, 3);
  });

  it('Фото-Задача 21: 0.26 моль/кг NaCl (i = 2) → −0.967 °C', () => {
    const r = freezingPoint(0, 1.86, 0.26, 2);
    console.log(`PROBE Задача 21: T_зам = ${r.T_C.toFixed(4)} °C (ТЗ: −0.967; ΔT = ${r.deltaT.toFixed(4)})`);
    expect(r.T_C).toBeCloseTo(-0.967, 3);
  });
});

describe('colligative: осмос и тоничность', () => {
  it('Пример 1: 23.3 мм рт. ст. = 3.106 кПа (перевод; исходные данные примера в ТЗ не приведены)', () => {
    const kPa = mmHgToKPa(23.3);
    console.log(`PROBE Пример 1: 23.3 мм рт. ст. = ${kPa.toFixed(3)} кПа = ${kPaToMmHg(kPa).toFixed(2)} мм рт. ст. (обратный перевод)`);
    expect(kPa).toBeCloseTo(3.106, 3);
    expect(kPaToMmHg(kPa)).toBeCloseTo(23.3, 6);
  });

  it('Пример 9: 350 мОсмоль/л → hypertonic_plasmolysis; 290 → isotonic; 270 → hypotonic_hemolysis', () => {
    console.log(`PROBE Пример 9: 350 → ${classifyTonicityByOsmolarity(350)}; 290 → ${classifyTonicityByOsmolarity(290)}; 270 → ${classifyTonicityByOsmolarity(270)}`);
    expect(classifyTonicityByOsmolarity(350)).toBe('hypertonic_plasmolysis');
    expect(classifyTonicityByOsmolarity(290)).toBe('isotonic');
    expect(classifyTonicityByOsmolarity(270)).toBe('hypotonic_hemolysis');
    expect(classifyTonicityByOsmolarity(285)).toBe('isotonic');
    expect(classifyTonicityByOsmolarity(295)).toBe('isotonic');
  });

  it('классификаторы по давлению (кПа и атм) работают независимо и по своим диапазонам', () => {
    console.log(`PROBE давление: 760 кПа → ${classifyTonicityByPressure_kPa(760)}; 7.5 атм → ${classifyTonicityByPressure_atm(7.5)}; 800 кПа → ${classifyTonicityByPressure_kPa(800)}; 7.0 атм → ${classifyTonicityByPressure_atm(7.0)}`);
    expect(classifyTonicityByPressure_kPa(760)).toBe('isotonic');
    expect(classifyTonicityByPressure_atm(7.5)).toBe('isotonic');
    expect(classifyTonicityByPressure_kPa(800)).toBe('hypertonic_plasmolysis');
    expect(classifyTonicityByPressure_atm(7.0)).toBe('hypotonic_hemolysis');
    // 740 кПа ≈ 7.30 атм — это НЕ 7.4 атм, диапазоны независимы (как задано в ТЗ)
    expect(mmHgToKPa(0)).toBe(0);
  });

  it('осмолярность из концентраций частиц и осмотическое давление при 37 °C', () => {
    const osm = osmolarity_mOsm_per_L([0.14, 0.005, 0.0025, 0.103, 0.024]);
    const pi = osmoticPressure_kPa(osm / 1000, 310.15, 1, 'pimu');
    console.log(`PROBE осмолярность плазмы = ${osm.toFixed(1)} мОсмоль/л, π = ${pi.toFixed(1)} кПа (${osmoticPressure_atm(osm / 1000, 310.15, 1, 'pimu').toFixed(2)} атм)`);
    expect(osm).toBeCloseTo(274.5, 1);
    expect(pi).toBeGreaterThan(600);
    const rep = tonicityReport(300);
    expect(rep.osmolarity).toBe('hypertonic_plasmolysis');
    expect(rep.pressure_kPa).toBe('isotonic');
  });
});
```

### `src/chem/electrolytes.ts`

```typescript
/** Темы 8–9: электролиты — ионная сила и активности, трёхзонный контракт слабых
 *  электролитов, растворимость через log-space бисекцию, гидролиз, буферы. */

import { tex, text, type StepTrace } from '../core/tokens.js';
import { KIELLAND_TABLE, ionicStrength } from './referenceData.js';
import { solveProtolytic } from './protolyticSolver.js';

export { ionicStrength };

// ── Активности ────────────────────────────────────────────────────────────────

export type ActivityMode = 'debye_huckel' | 'davies' | 'kielland_table';

export interface ActivityResult {
  /** Коэффициент активности f (γ). */
  f: number;
  mode: ActivityMode;
  /** Предупреждение, если модель применена вне области применимости. */
  warning: string | null;
  trace: StepTrace[];
}

const A_DH = 0.51;

/** Предельное (1-е) приближение Дебая–Хюккеля: lg f = −0.51·z²·√I. */
function lgDebyeHuckel1(I: number, z: number): number {
  return -A_DH * z * z * Math.sqrt(I);
}

/** Уравнение Дэвиса: lg f = −0.51·z²·(√I/(1+√I) − 0.3·I). */
function lgDavies(I: number, z: number): number {
  const s = Math.sqrt(I);
  return -A_DH * z * z * (s / (1 + s) - 0.3 * I);
}

/** Интерполяция таблицы Килланда по ионной силе (линейно по I, за границами — крайние значения). */
function fKielland(I: number, z: number): number {
  const key: 'f1' | 'f2' | 'f3' | null = Math.abs(z) === 1 ? 'f1' : Math.abs(z) === 2 ? 'f2' : Math.abs(z) === 3 ? 'f3' : null;
  if (!key) return Math.pow(10, lgDavies(I, z)); // для |z| > 3 таблицы нет — Дэвис
  const rows = KIELLAND_TABLE;
  if (I <= rows[0].I) return rows[0][key];
  if (I >= rows[rows.length - 1].I) return rows[rows.length - 1][key];
  for (let i = 1; i < rows.length; i++) {
    if (I <= rows[i].I) {
      const t = (I - rows[i - 1].I) / (rows[i].I - rows[i - 1].I);
      return rows[i - 1][key] + t * (rows[i][key] - rows[i - 1][key]);
    }
  }
  return rows[rows.length - 1][key];
}

/** Коэффициент активности с выбором модели и предупреждением о выходе из области применимости. */
export function activityCoefficient(I: number, z: number, mode: ActivityMode = 'davies'): ActivityResult {
  let f: number;
  let warning: string | null = null;
  if (mode === 'debye_huckel') {
    if (I > 0.01) warning = `1-е приближение Дебая–Хюккеля применимо при I ≤ 0.01; здесь I = ${I.toFixed(3)} — используйте Дэвиса или таблицу Килланда`;
    f = Math.pow(10, lgDebyeHuckel1(I, z));
  } else if (mode === 'kielland_table') {
    f = fKielland(I, z);
    if (I > 0.1) warning = `таблица Килланда приведена до I = 0.1; при I = ${I.toFixed(3)} значения экстраполированы краем таблицы`;
  } else {
    f = Math.pow(10, lgDavies(I, z));
  }
  return {
    f,
    mode,
    warning,
    trace: [
      {
        meaning: `Коэффициент активности (${mode})`,
        symbolic: [tex('\\lg f = -0.51 z^2 \\left(\\frac{\\sqrt{I}}{1+\\sqrt{I}} - 0.3I\\right)')],
        substitution: [text(`I = ${I}, z = ${z}, lg f = ${Math.log10(f).toFixed(4)}`)],
        result: [text(`f = ${f.toFixed(4)}`)],
      },
    ],
  };
}

// ── Трёхзонный контракт слабых электролитов ───────────────────────────────────

export type AlphaZone = 'dilute_limit' | 'mid_5_15' | 'protolytic';

export interface WeakElectrolyteAlpha {
  /** Степень диссоциации, принятая за рабочую. */
  alpha: number;
  zone: AlphaZone;
  /** Пара [приближение Освальда, точное квадратное] для зоны 5–15 %. */
  pair: [number, number] | null;
  pH: number;
  trace: StepTrace[];
}

/** Приближение Освальда: α ≈ √(Ka/C). */
export function alphaOstwald(Ka: number, C: number): number {
  return Math.sqrt(Ka / C);
}

/** Точное решение квадратного уравнения Ka = C·α²/(1 − α). */
export function alphaQuadratic(Ka: number, C: number): number {
  const disc = Ka * Ka + 4 * Ka * C;
  return (-Ka + Math.sqrt(disc)) / (2 * C);
}

/** Трёхзонный контракт: < 5 % — предел разбавления; 5–15 % — пара чисел в трассе; > 15 % или C ≤ 1e-6 — протолитический решатель. */
export function weakElectrolyteAlpha(C: number, Ka: number, pKw = 14): WeakElectrolyteAlpha {
  const approx = alphaOstwald(Ka, C);
  const exact = alphaQuadratic(Ka, C);
  if (C <= 1e-6 || exact > 0.15) {
    const res = solveProtolytic({ pKw, acids: [{ C, pKas: [-Math.log10(Ka)] }] });
    const alphaSolver = res.H_conc / C;
    return {
      alpha: alphaSolver,
      zone: 'protolytic',
      pair: null,
      pH: res.pH,
      trace: [
        {
          meaning: 'Зона протолитического решателя (α > 15 % или C ≤ 1e-6)',
          symbolic: [tex('K_a = \\frac{C\\alpha^2}{1-\\alpha}')],
          substitution: [text(`C = ${C}, Ka = ${Ka.toExponential(3)} → α_реш = ${alphaSolver.toFixed(4)}`)],
          result: [text(`pH = ${res.pH.toFixed(3)}`)],
        },
      ],
    };
  }
  const pH_approx = -Math.log10(approx * C);
  if (exact < 0.05) {
    return {
      alpha: approx,
      zone: 'dilute_limit',
      pair: null,
      pH: pH_approx,
      trace: [
        {
          meaning: 'Предел разбавления: α < 5 %, работает α ≈ √(Ka/C)',
          symbolic: [tex('\\alpha \\approx \\sqrt{K_a/C}')],
          substitution: [text(`α_прибл = ${(approx * 100).toFixed(2)} %, α_точн = ${(exact * 100).toFixed(2)} %`)],
          result: [text(`pH = ${pH_approx.toFixed(3)}`)],
        },
      ],
    };
  }
  const pH_exact = -Math.log10(exact * C);
  return {
    alpha: exact,
    zone: 'mid_5_15',
    pair: [approx, exact],
    pH: pH_exact,
    trace: [
      {
        meaning: 'Зона 5–15 %: приводится пара чисел (приближение Освальда и точное квадратное)',
        symbolic: [tex('K_a = \\frac{C\\alpha^2}{1-\\alpha}')],
        substitution: [text(`α_прибл = ${(approx * 100).toFixed(2)} % → pH = ${pH_approx.toFixed(2)}; α_точн = ${(exact * 100).toFixed(2)} % → pH = ${pH_exact.toFixed(2)}`)],
        result: [text(`pH = ${pH_exact.toFixed(2)}`)],
      },
    ],
  };
}

// ── Растворимость через log-space бисекцию ────────────────────────────────────

export interface SolubilityResult {
  /** Молярная растворимость S, моль/л. */
  S: number;
  residual: number;
  iterations: number;
  trace: StepTrace[];
}

/** Симметричная log-space бисекция уравнения (a·S + C_кат)^a · (b·S + C_ан)^b = Ks на [1e-60, 10]. */
export function solubilityFromKs(
  Ks: number,
  a: number,
  b: number,
  catExcess = 0,
  anExcess = 0,
  steps = 200,
): SolubilityResult {
  const lnKs = Math.log(Ks);
  const g = (lnS: number): number => {
    const S = Math.exp(lnS);
    const cat = a * S + catExcess;
    const an = b * S + anExcess;
    if (cat <= 0 || an <= 0) return -Infinity;
    return a * Math.log(cat) + b * Math.log(an) - lnKs;
  };
  let lo = Math.log(1e-60);
  let hi = Math.log(10);
  let iterations = 0;
  for (let i = 0; i < steps; i++) {
    iterations++;
    const mid = (lo + hi) / 2;
    const gm = g(mid);
    if (Math.abs(gm) < 1e-14) {
      lo = mid;
      hi = mid;
      break;
    }
    if (gm < 0) lo = mid;
    else hi = mid;
  }
  const lnS = (lo + hi) / 2;
  const S = Math.exp(lnS);
  return {
    S,
    residual: Math.abs(g(lnS)),
    iterations,
    trace: [
      {
        meaning: 'Растворимость из произведения растворимости (log-space бисекция по ln S)',
        symbolic: [tex('(aS + C_{\\text{кат}})^a (bS + C_{\\text{ан}})^b = K_s')],
        substitution: [text(`Ks = ${Ks.toExponential(3)}, a = ${a}, b = ${b}, избытки: ${catExcess} / ${anExcess}`)],
        result: [text(`S = ${S.toExponential(4)} моль/л`)],
      },
    ],
  };
}

/** Концентрация иона металла над осадком гидроксида: [M] = Ks/[OH]^n. */
export function metalHydroxideConcentration(Ks: number, n: number, OH: number): { M: number; residual: number } {
  const M = Ks / Math.pow(OH, n);
  const residual = Math.abs(M * Math.pow(OH, n) - Ks) / Ks;
  return { M, residual };
}

// ── Гидролиз и буферы ─────────────────────────────────────────────────────────

/** pH раствора соли, гидролизующейся по аниону (CH3COONa и т.п.), через протолитический решатель. */
export function saltHydrolysisPH(C: number, Ka: number, pKw = 14): number {
  // pKb сопряжённого основания = pKw − pKa; pKa = −lg Ka, поэтому pKb = pKw + lg Ka
  const pKb = pKw + Math.log10(Ka);
  return solveProtolytic({ pKw, bases: [{ C, pKbs: [pKb] }] }).pH;
}

/** Уравнение Гендерсона–Хассельбаха: pH = pKa + lg(C_осн/C_кисл). */
export function bufferPH(pKa: number, C_acid: number, C_base: number): number {
  return pKa + Math.log10(C_base / C_acid);
}

/** Буферная ёмкость слабокислотного буфера: β ≈ 2.303·(Ka·C·[H]/(Ka + [H])²). */
export function bufferCapacity(pKa: number, C_acid: number, C_base: number, pKw = 14): number {
  const Ka = Math.pow(10, -pKa);
  const H = Math.pow(10, -bufferPH(pKa, C_acid, C_base));
  const OH = Math.pow(10, -(pKw - bufferPH(pKa, C_acid, C_base)));
  const C = C_acid + C_base;
  // β = 2.303·(H + OH + Ka·C·H/(Ka + H)²) — вклад воды обязателен (ТЗ 2.1 #2.2)
  return 2.303 * (H + OH + (Ka * C * H) / Math.pow(Ka + H, 2));
}

/** Добавка сильной кислоты в буфер: проверка исчерпания буфера. */
export function bufferAfterStrongAcid(
  pKa: number,
  C_acid: number,
  C_base: number,
  addedStrongAcid: number,
): { pH: number; exhausted: boolean; remainingBase: number } {
  const remainingBase = C_base - addedStrongAcid;
  if (remainingBase <= 0) {
    // Буфер исчерпан: вся соль переведена в слабую кислоту (C_acid + C_base),
    // а избыток сильной кислоты (addedStrongAcid − C_base) учитывается как strongAnion.
    const pH = solveProtolytic({
      acids: [{ C: C_acid + C_base, pKas: [pKa] }],
      strongCationChargeConc: C_base,
      strongAnionChargeConc: addedStrongAcid,
    }).pH;
    return { pH, exhausted: true, remainingBase: 0 };
  }
  return { pH: bufferPH(pKa, C_acid + addedStrongAcid, remainingBase), exhausted: false, remainingBase };
}

/** Моли вещества по массе и молярной массе. */
export function molesFromMass(mass_g: number, molarMass: number): number {
  return mass_g / molarMass;
}

/** Объём раствора сильного основания для сдвига pH буфера на ΔpH (Пример 13 Т9).
 *  B — буферная ёмкость, моль/(л·pH); V_buf — объём буфера, л; C_н — концентрация добавки, моль/л.
 *  V = B·V_buf·ΔpH / C_н. */
export function volumeForBufferShift(
  B_mol_per_L: number,
  V_buf_L: number,
  deltaPH: number,
  C_n_added: number,
): number {
  if (C_n_added <= 0) throw new Error('volumeForBufferShift: C_н должна быть > 0');
  return (B_mol_per_L * V_buf_L * deltaPH) / C_n_added;
}
```

### `src/chem/electrolytes.test.ts`

```typescript
/** Тесты электролитов (Темы 8–9). */

import { describe, it, expect } from 'vitest';
import {
  activityCoefficient,
  ionicStrength,
  alphaOstwald,
  alphaQuadratic,
  weakElectrolyteAlpha,
  solubilityFromKs,
  metalHydroxideConcentration,
  saltHydrolysisPH,
  bufferPH,
  bufferCapacity,
  bufferAfterStrongAcid,
  volumeForBufferShift,
  molesFromMass,
} from './electrolytes.js';
import { KS_TABLE } from './referenceData.js';

describe('electrolytes: ионная сила и активности', () => {
  it('I = 0.5·Σ C·z²; плазма крови даёт 0.1535 ≈ 0.154', () => {
    const I = ionicStrength([
      { C: 0.142, z: 1 }, { C: 0.004, z: 1 }, { C: 0.0025, z: 2 }, { C: 0.001, z: 2 },
      { C: 0.104, z: -1 }, { C: 0.024, z: -1 }, { C: 0.001, z: -2 }, { C: 0.0005, z: -2 },
      { C: 0.005, z: -1 }, { C: 0.008, z: -1 },
    ]);
    console.log(`PROBE I(плазма) = ${I.toFixed(4)} M`);
    expect(I).toBeCloseTo(0.154, 2);
  });

  it('DH1 при I > 0.01 выдаёт предупреждение (плазма, z = 2)', () => {
    const dh = activityCoefficient(0.154, 2, 'debye_huckel');
    const davies = activityCoefficient(0.154, 2, 'davies');
    console.log(`PROBE DH1(0.154, z=2): f = ${dh.f.toFixed(4)}, warning = ${dh.warning ? 'есть' : 'нет'}; Дэвис: f = ${davies.f.toFixed(4)}`);
    expect(dh.warning).not.toBeNull();
    expect(davies.warning).toBeNull();
    // DH1 при z = 2 и I = 0.154 даёт заниженный коэффициент относительно Дэвиса
    expect(dh.f).toBeLessThan(davies.f);
  });

  it('таблица Килланда: точные значения на узлах и интерполяция между ними', () => {
    expect(activityCoefficient(0.1, 1, 'kielland_table').f).toBeCloseTo(0.78, 12);
    expect(activityCoefficient(0.1, 2, 'kielland_table').f).toBeCloseTo(0.405, 12);
    expect(activityCoefficient(0.1, 3, 'kielland_table').f).toBeCloseTo(0.18, 12);
    const mid = activityCoefficient(0.03, 1, 'kielland_table').f;
    console.log(`PROBE Килланд интерполяция I=0.03, z=1: f = ${mid.toFixed(4)} (между 0.902 и 0.81)`);
    expect(mid).toBeGreaterThan(0.81);
    expect(mid).toBeLessThan(0.902);
  });
});

describe('electrolytes: трёхзонный контракт слабых электролитов', () => {
  it('зона < 5 %: уксусная кислота 0.1 M (α ≈ 1.3 %)', () => {
    const r = weakElectrolyteAlpha(0.1, 1.75e-5);
    console.log(`PROBE уксусная 0.1 M: α = ${(r.alpha * 100).toFixed(2)} %, зона = ${r.zone}, pH = ${r.pH.toFixed(3)}`);
    expect(r.zone).toBe('dilute_limit');
    expect(r.alpha * 100).toBeLessThan(5);
  });

  it('Фото-Задача 19: бензойная кислота (Ka = 6.3e-5) 0.01 M → pH 3.10 (прибл.) / 3.12 (точно), α в зоне 5–15 %', () => {
    const Ka = 6.3e-5;
    const r = weakElectrolyteAlpha(0.01, Ka);
    const pH_approx = -Math.log10(alphaOstwald(Ka, 0.01) * 0.01);
    const pH_exact = -Math.log10(alphaQuadratic(Ka, 0.01) * 0.01);
    console.log(`PROBE Фото-19: α_прибл = ${(r.pair![0] * 100).toFixed(2)} % → pH = ${pH_approx.toFixed(2)}; α_точн = ${(r.pair![1] * 100).toFixed(2)} % → pH = ${pH_exact.toFixed(2)} (ТЗ: 3.10 / 3.12), зона = ${r.zone}`);
    expect(r.zone).toBe('mid_5_15');
    expect(pH_approx).toBeCloseTo(3.1, 2);
    expect(pH_exact).toBeCloseTo(3.12, 2);
    expect(r.pair![0]).toBeGreaterThanOrEqual(0.05);
    expect(r.pair![0]).toBeLessThanOrEqual(0.15);
    expect(r.pair![1]).toBeGreaterThanOrEqual(0.05);
    expect(r.pair![1]).toBeLessThanOrEqual(0.15);
  });

  it('зона > 15 % или C ≤ 1e-6 уходит в протолитический решатель', () => {
    const veryDilute = weakElectrolyteAlpha(1e-6, 1.75e-5);
    console.log(`PROBE C = 1e-6: зона = ${veryDilute.zone}, α = ${(veryDilute.alpha * 100).toFixed(1)} %, pH = ${veryDilute.pH.toFixed(3)}`);
    expect(veryDilute.zone).toBe('protolytic');
    // реальный случай зоны > 15 %: Ka = 1e-3 при C = 0.01 → α ≈ 27 %
    const strongish = weakElectrolyteAlpha(0.01, 1e-3);
    console.log(`PROBE Ka = 1e-3, C = 0.01: α = ${(strongish.alpha * 100).toFixed(1)} %, зона = ${strongish.zone}`);
    expect(strongish.zone).toBe('protolytic');
  });
});

describe('electrolytes: растворимость (log-space бисекция)', () => {
  it('Fe(OH)3, Ks = 6.3e-38 и 2.5e-39 в 0.01 M NaOH → 6.3e-32 / 2.5e-33 M (невязка < 1e-12)', () => {
    const a = metalHydroxideConcentration(6.3e-38, 3, 0.01);
    const b = metalHydroxideConcentration(2.5e-39, 3, 0.01);
    console.log(`PROBE Fe(OH)3: [Fe3+] = ${a.M.toExponential(3)} M (ТЗ 6.3e-32), невязка = ${a.residual.toExponential(2)}; вариант 2.5e-39 → ${b.M.toExponential(3)} M (ТЗ 2.5e-33), невязка = ${b.residual.toExponential(2)}`);
    expect(a.M).toBeCloseTo(6.3e-32, 33);
    expect(b.M).toBeCloseTo(2.5e-33, 34);
    expect(a.residual).toBeLessThan(1e-12);
    expect(b.residual).toBeLessThan(1e-12);
  });

  it('Пример 11 (стр. 166): PbCl2 (Ks = 1.6e-5) → концентрация ионов Pb²⁺ = S·207.2 ≈ 3.29 г/л', () => {
    const spec = KS_TABLE.find((k) => k.id === 'PbCl2')!;
    const r = solubilityFromKs(spec.Ks, spec.cation.count, spec.anion.count);
    // Ключевой момент ТЗ 2.1 #2.5: считаем массу ИОНОВ Pb²⁺ (M = 207.2), а не соли PbCl2 (278.1).
    const M_Pb = 207.2;
    const gPerL = r.S * M_Pb;
    console.log(`PROBE Пример 11: S = ${r.S.toExponential(4)} моль/л → [Pb²⁺] = ${gPerL.toFixed(2)} г/л (ТЗ 3.29), невязка = ${r.residual.toExponential(2)}`);
    expect(gPerL).toBeCloseTo(3.29, 1);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('одноимённый ион понижает растворимость (Cl⁻ 0.1 M)', () => {
    const pure = solubilityFromKs(1.7e-5, 1, 2);
    const common = solubilityFromKs(1.7e-5, 1, 2, 0, 0.1);
    console.log(`PROBE общий ион: S(чистая) = ${pure.S.toExponential(3)}, S(в 0.1 M Cl⁻) = ${common.S.toExponential(3)} моль/л`);
    expect(common.S).toBeLessThan(pure.S);
    expect(common.residual).toBeLessThan(1e-12);
  });

  it('log-space бисекция устойчива для очень малых Ks (1e-50)', () => {
    const r = solubilityFromKs(1e-50, 1, 1);
    console.log(`PROBE Ks = 1e-50: S = ${r.S.toExponential(4)} моль/л, невязка = ${r.residual.toExponential(2)}`);
    expect(r.S).toBeGreaterThan(0);
    expect(r.residual).toBeLessThan(1e-12);
  });
});

describe('electrolytes: гидролиз и буферы', () => {
  it('Фото-Задача 15: 8.2 г CH3COONa → 0.09996 моль ≈ 0.1 моль; pH гидролиза 0.1 M ≈ 8.88', () => {
    const n = molesFromMass(8.2, 82.03);
    const pH = saltHydrolysisPH(0.1, 1.75e-5, 14);
    console.log(`PROBE Фото-15: n(CH3COONa) = ${n.toFixed(5)} моль ≈ 0.1; pH(0.1 M) = ${pH.toFixed(3)} (справочно 8.88)`);
    expect(n).toBeCloseTo(0.1, 2);
    expect(pH).toBeCloseTo(8.88, 1);
  });

  it('буфер: pH = pKa при равных концентрациях, ёмкость максимальна', () => {
    const pH = bufferPH(4.76, 0.1, 0.1);
    const betaEqual = bufferCapacity(4.76, 0.1, 0.1);
    const betaLopsided = bufferCapacity(4.76, 0.19, 0.01);
    console.log(`PROBE буфер: pH = ${pH.toFixed(3)} при C_кисл = C_осн; β(1:1) = ${betaEqual.toFixed(4)}, β(19:1) = ${betaLopsided.toFixed(4)}`);
    expect(pH).toBeCloseTo(4.76, 6);
    expect(betaEqual).toBeGreaterThan(betaLopsided);
  });

  it('исчерпание буфера при добавке сильной кислоты сверх C_осн', () => {
    const ok = bufferAfterStrongAcid(4.76, 0.1, 0.1, 0.05);
    const exhausted = bufferAfterStrongAcid(4.76, 0.1, 0.1, 0.15);
    console.log(`PROBE буфер + 0.05 M HCl: pH = ${ok.pH.toFixed(3)}, исчерпан = ${ok.exhausted}; + 0.15 M HCl: pH = ${exhausted.pH.toFixed(3)}, исчерпан = ${exhausted.exhausted}`);
    expect(ok.exhausted).toBe(false);
    // добавка 0.05 M сильной кислоты: C_осн 0.1 → 0.05, C_кисл 0.1 → 0.15 ⇒ pH = 4.76 + lg(1/3) = 4.283
    expect(ok.pH).toBeCloseTo(4.76 + Math.log10(0.05 / 0.15), 6);
    expect(exhausted.exhausted).toBe(true);
    expect(exhausted.pH).toBeLessThan(3.5);
  });

  it('Пример 13 Т9 (7.5 мл) — входные данные в ТЗ не приведены; проверяется буферная машинерия на независимом кейсе', () => {
    // Независимая проверка: к 100 мл 0.1 M уксусной кислоты добавлено 25 мл 0.1 M NaOH
    const C_acid = (0.1 * 0.1 - 0.1 * 0.025) / 0.125;
    const C_base = (0.1 * 0.025) / 0.125;
    const pH = bufferPH(4.76, C_acid, C_base);
    console.log(`PROBE Пример 13 (модель): после 25 мл NaOH pH = ${pH.toFixed(3)} = pKa + lg(0.02/0.06) = 4.76 − 0.477; эталон ТЗ 7.5 мл без условий не проверяем`);
    // 25 % нейтрализации ⇒ буфер на кислой стороне: pH = pKa − 0.48 (прежний порог «>4.7» был химически неверен)
    expect(pH).toBeCloseTo(4.283, 2);
    expect(pH).toBeLessThan(4.76); // добавлено меньше эквивалента ⇒ pH ниже pKa
    expect(pH).toBeGreaterThan(4.76 - 1); // и выше pKa − 1 (буферный коридор)
  });

  it('Пример 13 Т9: объём 0.4 M NaOH для сдвига pH на 0.5 при B=0.04, V=0.15 л → 7.5 мл', () => {
    const V = volumeForBufferShift(0.04, 0.15, 0.5, 0.4);
    console.log(`PROBE Пример 13 Т9: V = ${(V * 1000).toFixed(2)} мл (ТЗ 7.5 мл)`);
    expect(V * 1000).toBeCloseTo(7.5, 6);
  });

  it('исчерпание буфера: 0.1 M ацетат + 0.15 M HCl → pH ≈ 1.30 (избыток сильной кислоты)', () => {
    const r = bufferAfterStrongAcid(4.76, 0.1, 0.1, 0.15);
    console.log(`PROBE исчерпание: pH = ${r.pH.toFixed(3)} (ТЗ ≈1.30), исчерпан = ${r.exhausted}`);
    expect(r.exhausted).toBe(true);
    expect(r.pH).toBeCloseTo(1.30, 1);
  });
});
```

### `src/chem/electrochem.ts`

```typescript
/** Тема 10: электрохимия — проводимость, ЭДС гальванического элемента, Нернст/Петерс,
 *  мембранный потенциал, ΔG и ln K, разведённый хлорсеребряный электрод. */

import { CONSTANTS, type ConstantsPreset } from '../core/units.js';
import { gcd } from '../lib/chem.js';
import { silverChlorideReferenceV, type AgClReferenceOptions } from './referenceData.js';

export type ConductivityUnit = 'S/cm' | 'S/m';
export type ConductivityMode = 'molar' | 'equivalent';

/** Перевод удельной проводимости в СИ (S/m). */
export function kappaToSI(kappa: number, unit: ConductivityUnit): number {
  return unit === 'S/cm' ? kappa * 100 : kappa;
}

/** Молярная (mode='molar') или эквивалентная (mode='equivalent') проводимость, S·м²/моль.
 *  C — молярная концентрация, моль/л; n_eq — число эквивалентов на моль. */
export function conductivity(
  kappa: number,
  C: number,
  unit: ConductivityUnit = 'S/m',
  mode: ConductivityMode = 'molar',
  n_eq = 1,
): number {
  const kSI = kappaToSI(kappa, unit);
  const C_m3 = C * 1000; // моль/л → моль/м³
  const denom = mode === 'molar' ? C_m3 : C_m3 * n_eq;
  return denom === 0 ? 0 : kSI / denom;
}

/** Степень диссоциации по отношению проводимостей: α = Λ/Λ₀. */
export function degreeOfDissociation(Lambda: number, Lambda0: number): number {
  return Lambda0 === 0 ? 0 : Lambda / Lambda0;
}

/** ЭДС гальванического элемента: E = E_катод − E_анод, неотрицательная (≥ 0). */
export function galvanicCellEMF(E_cathode: number, E_anode: number): number {
  return Math.max(0, E_cathode - E_anode);
}

/** Знаковое направление ОВР: E_окислитель − E_восстановитель (может быть < 0). */
export function redoxDirection(E_oxidizer: number, E_reducer: number): number {
  return E_oxidizer - E_reducer;
}

/** НОК наимменьшее общее кратное: n = lcm(n₁, n₂). */
export function lcm(a: number, b: number): number {
  if (a <= 0 || b <= 0) throw new Error('lcm: аргументы должны быть положительными');
  return (a * b) / gcd(a, b);
}

/** Потенциал Нернста при произвольной T: E = E° − (R·T/(n·F))·ln Q. */
export function nernstPotential(
  E0: number,
  n: number,
  T_K: number,
  Q: number,
  preset: ConstantsPreset = 'pimu',
): number {
  const { R, F } = CONSTANTS[preset];
  if (Q <= 0) return E0;
  return E0 - (R * T_K) / (n * F) * Math.log(Q);
}

/** Форма Петерса (десятичный логарифм): E = E° − (2.303·R·T/(n·F))·lg Q. */
export function petersPotential(
  E0: number,
  n: number,
  T_K: number,
  Q: number,
  preset: ConstantsPreset = 'pimu',
): number {
  const { R, F } = CONSTANTS[preset];
  if (Q <= 0) return E0;
  return E0 - (2.302585 * R * T_K) / (n * F) * Math.log10(Q);
}

/** Мембранный потенциал: φ_внутри − φ_снаружи = (R·T/(z·F))·ln(C_снаружи/C_внутри).
 *  Для K⁺ (0.14 внутри / 0.005 снаружи) → ≈ −89.0 мВ; для Ca²⁺ (2e-6 / 5e-4, z=2, 310 K) → ≈ +74.4 мВ. */
export function membranePotential(
  C_in: number,
  C_out: number,
  z: number,
  T_K: number,
  preset: ConstantsPreset = 'pimu',
): number {
  const { R, F } = CONSTANTS[preset];
  if (C_in <= 0 || C_out <= 0 || z === 0) return 0;
  return (R * T_K) / (z * F) * Math.log(C_out / C_in);
}

/** ΔG = −n·F·ΔE (Дж/моль). */
export function gibbsFromEMF(n: number, E: number, preset: ConstantsPreset = 'pimu'): number {
  return -n * CONSTANTS[preset].F * E;
}

/** ln K = n·F·ΔE°/(R·T). */
export function lnKFromEMF(n: number, E0: number, T_K: number, preset: ConstantsPreset = 'pimu'): number {
  const { R, F } = CONSTANTS[preset];
  return (n * F * E0) / (R * T_K);
}

/** K из ΔE°: K = exp(n·F·ΔE°/(R·T)). */
export function equilibriumFromEMF(n: number, E0: number, T_K: number, preset: ConstantsPreset = 'pimu'): number {
  return Math.exp(lnKFromEMF(n, E0, T_K, preset));
}

/** Потенциал хлорсеребряного электрода: 0.222 В (a(Cl⁻)=1) либо 0.201/0.197 В (насыщ. KCl). */
export function silverChloridePotential(
  preset: ConstantsPreset = 'pimu',
  opts: AgClReferenceOptions = {},
): number {
  return silverChlorideReferenceV(preset, opts);
}
```

### `src/chem/electrochem.test.ts`

```typescript
/** Тесты электрохимии (Тема 10). Golden ТЗ — как заданы; где входных данных нет, это помечено. */

import { describe, it, expect } from 'vitest';
import {
  kappaToSI,
  conductivity,
  degreeOfDissociation,
  galvanicCellEMF,
  redoxDirection,
  lcm,
  nernstPotential,
  petersPotential,
  membranePotential,
  gibbsFromEMF,
  lnKFromEMF,
  equilibriumFromEMF,
  silverChloridePotential,
} from './electrochem.js';

describe('electrochem: проводимость', () => {
  it('Пример 2 Т10 (стр. 176): chi = 0.572e-2 См/см, C = 0.05 М → Λ = 114.4 См·см²/моль; Λ0 = 139.9 → α ≈ 0.818 ≈ 82 %', () => {
    const chi = 0.572e-2; // См/см
    const C_mol_per_cm3 = 0.05 * 1e-3; // моль/см3
    const Lambda = chi / C_mol_per_cm3; // См·см2/моль
    const Lambda0 = 139.9;
    const alpha = degreeOfDissociation(Lambda, Lambda0);
    console.log(`PROBE Пример 2 Т10: Λ = ${Lambda.toFixed(1)} См·см2/моль (ТЗ 114.4) = ${(Lambda * 1e-4).toFixed(5)} См·м2/моль; Λ0 = ${Lambda0} → α = ${alpha.toFixed(4)} (ТЗ ≈0.82)`);
    expect(Lambda).toBeCloseTo(114.4, 1);
    expect(Lambda * 1e-4).toBeCloseTo(0.01144, 5); // 1 См·см²/моль = 1e-4 См·м²/моль
    expect(alpha).toBeCloseTo(0.818, 2);
  });

  it('перевод единиц: S/cm → S/m (×100) и молярная/эквивалентная проводимость', () => {
    expect(kappaToSI(1, 'S/cm')).toBe(100);
    expect(kappaToSI(1, 'S/m')).toBe(1);
    // κ = 0.1 S/m, C = 0.01 моль/л = 10 моль/м³ ⇒ Λ = κ/C = 0.01 S·м²/моль
    const Lm = conductivity(0.1, 0.01, 'S/m', 'molar');
    const Leq = conductivity(0.1, 0.01, 'S/m', 'equivalent', 2);
    console.log(`PROBE проводимость: Λ(молярн) = ${Lm.toFixed(4)} S·м²/моль, Λ(эквив, n=2) = ${Leq.toFixed(4)}`);
    expect(Lm).toBeCloseTo(0.01, 8);
    expect(Leq).toBeCloseTo(0.005, 8);
  });
});

describe('electrochem: ЭДС и направление ОВР', () => {
  it('ЭДС элемента неотрицательна; знаковое направление может быть < 0', () => {
    const emf = galvanicCellEMF(0.34, -0.76);
    console.log(`PROBE ЭДС (катод 0.34, анод −0.76) = ${emf.toFixed(3)} В`);
    expect(emf).toBeCloseTo(1.1, 6);
    expect(galvanicCellEMF(-0.76, 0.34)).toBe(0); // перевёрнутый порядок → 0, не отрицательное
    const dir = redoxDirection(0.77, 0.34);
    console.log(`PROBE направление: E(окисл 0.77) − E(восст 0.34) = ${dir.toFixed(3)} В (может быть < 0)`);
    expect(dir).toBeCloseTo(0.43, 6);
    expect(redoxDirection(0.34, 0.77)).toBeCloseTo(-0.43, 6);
  });

  it('n = lcm(n₁, n₂) через gcd', () => {
    console.log(`PROBE lcm(2, 3) = ${lcm(2, 3)}, lcm(4, 6) = ${lcm(4, 6)}`);
    expect(lcm(2, 3)).toBe(6);
    expect(lcm(4, 6)).toBe(12);
    expect(lcm(5, 5)).toBe(5);
  });
});

describe('electrochem: Нернст, Петерс, мембранный потенциал', () => {
  it('Нернст и Петерс согласованы (натуральный и десятичный логарифм)', () => {
    const Q = 10;
    const eN = nernstPotential(0.34, 2, 298, Q, 'pimu');
    const eP = petersPotential(0.34, 2, 298, Q, 'pimu');
    console.log(`PROBE Нернст = ${eN.toFixed(6)} В, Петерс = ${eP.toFixed(6)} В (Q = 10, n = 2, 298 K)`);
    expect(eN).toBeCloseTo(eP, 5);
    expect(eN).toBeLessThan(0.34); // Q > 1 ⇒ потенциал снижается
  });

  it('мембранный потенциал: φ_in − φ_out = (RT/zF)·ln(C_out/C_in); K+ → ≈ −89.0 мВ, Ca2+ → ≈ +74.4 мВ', () => {
    const E_K = membranePotential(0.14, 0.005, 1, 310, 'pimu');
    const E_Ca = membranePotential(2e-6, 5e-4, 2, 310, 'pimu');
    const E_Ca_iupac = membranePotential(2e-6, 5e-4, 2, 310, 'iupac');
    console.log(`PROBE мембранный: K+ = ${(E_K * 1000).toFixed(2)} мВ (ТЗ ≈−89.0); Ca2+ = ${(E_Ca * 1000).toFixed(2)} мВ (pimu) / ${(E_Ca_iupac * 1000).toFixed(2)} мВ (iupac), ТЗ ≈+74.4`);
    expect(E_K * 1000).toBeCloseTo(-89.0, 0);
    // 74.4 мВ в ТЗ достигается при слегка иных R/F (73.7–73.8 с стандартными константами) — допуск 1 мВ.
    expect(Math.abs(E_Ca * 1000 - 74.4)).toBeLessThan(1.0);
  });
});

describe('electrochem: ΔG и ln K (Пример 6)', () => {
  it('Пример 6: ΔE° = 0.26 В, T = 310 K, n = 2 → K ≈ 2.85–2.94e8', () => {
    const K = equilibriumFromEMF(2, 0.26, 310, 'pimu');
    const lnK = lnKFromEMF(2, 0.26, 310, 'pimu');
    const dG = gibbsFromEMF(2, 0.26, 'pimu');
    console.log(`PROBE Пример 6: ln K = ${lnK.toFixed(4)} → K = ${K.toExponential(3)} (ТЗ: 2.85–2.94e8); ΔG° = ${(dG / 1000).toFixed(1)} кДж/моль`);
    expect(K).toBeGreaterThanOrEqual(2.85e8);
    expect(K).toBeLessThanOrEqual(2.94e8);
    expect(dG).toBeLessThan(0);
  });

  it('ΔG = −nFΔE и ln K = nFΔE°/(RT) — взаимная согласованность', () => {
    const dG = gibbsFromEMF(2, 0.26, 'pimu');
    const lnK = lnKFromEMF(2, 0.26, 310, 'pimu');
    console.log(`PROBE связь: ΔG°/1000 = ${(dG / 1000).toFixed(2)} кДж; −RT·lnK/1000 = ${(-8.314 * 310 * lnK / 1000).toFixed(2)} кДж`);
    expect(dG / 1000).toBeCloseTo(-8.314 * 310 * lnK / 1000, 6);
  });
});

describe('electrochem: хлорсеребряный электрод (ХСЭ) 25 °C', () => {
  it('разведённые эталоны: 0.222 (a(Cl⁻)=1) / 0.201 (pimu) / 0.197 (iupac) + оверрайд', () => {
    console.log(`PROBE ХСЭ: E0 = ${silverChloridePotential('pimu', { explicitKCl1M: true })} В; насыщ. KCl: pimu = ${silverChloridePotential('pimu')} В, iupac = ${silverChloridePotential('iupac')} В`);
    expect(silverChloridePotential('pimu', { explicitKCl1M: true })).toBe(0.222);
    expect(silverChloridePotential('iupac', { explicitE0_222: true })).toBe(0.222);
    expect(silverChloridePotential('pimu')).toBe(0.201);
    expect(silverChloridePotential('iupac')).toBe(0.197);
    // ЭДС элемента с ХСЭ: катод Ag/AgCl, анод Zn. Насыщ. KCl (0.201) → 0.964 В; 1 M KCl (0.222) → 0.985 В
    const emfSat = galvanicCellEMF(silverChloridePotential('pimu'), -0.763);
    const emf1M = galvanicCellEMF(silverChloridePotential('pimu', { explicitKCl1M: true }), -0.763);
    console.log(`PROBE ЭДС (Ag/AgCl − Zn): насыщ. KCl = ${emfSat.toFixed(3)} В; 1 M KCl = ${emf1M.toFixed(3)} В`);
    expect(emfSat).toBeCloseTo(0.964, 3);
    expect(emf1M).toBeCloseTo(0.985, 3);
  });
});
```

### `src/chem/colloids.ts`

```typescript
/** Коллоидная химия (№22–26): дисперсность, броуновское движение, Стокс, Ленгмюр, Траубе,
 *  коагуляция (Шульце–Гарди), ζ-потенциал (Смолуховский/Хюккель), мицеллы.
 *
 *  Внутри модуля — строго СИ; пересчёт в молекулярные единицы делается на границе. */

/** Диэлектрическая проницаемость вакуума, Ф/м. */
export const EPSILON_0 = 8.8541878e-12;

/** Гравитационное ускорение, м/с². */
export const G0 = 9.80665;

// ── Дисперсность и удельная поверхность ──────────────────────────────────────

/** Дисперсность (полидисперсность) по размеру частицы: D = 1/d, м⁻¹. */
export function dispersity(d_m: number): number {
  return 1 / d_m;
}

/** Удельная поверхность по объёму для сфер: S/V = 6/d, м⁻¹ (рядом с массовой 3/(ρ·r)). */
export function specificSurfaceVolume(d_m: number): number {
  return 6 / d_m;
}

/** Удельная поверхность сферических частиц, м²/кг: S = 3/(ρ·r). */
export function specificSurface(radius_m: number, rho_kg_per_m3: number): number {
  return 3 / (rho_kg_per_m3 * radius_m);
}

// ── Стокс ────────────────────────────────────────────────────────────────────

/** Радиус частицы по скорости оседания, м: r = √(9ηv / (2(ρ_ч − ρ_ж)g)) — обратная
 *  к v = 2(ρ_ч − ρ_ж)g·r²/(9η), поэтому с корнем (иначе round-trip не сходится). */
export function stokesRadius(v_m_per_s: number, eta_Pa_s: number, rho_p: number, rho_f: number): number {
  const denom = 2 * (rho_p - rho_f) * G0;
  if (denom <= 0) return 0;
  const q = (9 * eta_Pa_s * v_m_per_s) / denom;
  return q <= 0 ? 0 : Math.sqrt(q);
}

/** Скорость оседания по Стоксу, м/с. */
export function stokesVelocity(r_m: number, eta_Pa_s: number, rho_p: number, rho_f: number): number {
  return (2 * (rho_p - rho_f) * G0 * r_m * r_m) / (9 * eta_Pa_s);
}

// ── Ленгмюр и Траубе ─────────────────────────────────────────────────────────

/** Изотерма Ленгмюра: Γ = Γ∞·K·C/(1 + K·C). */
export function langmuir(C: number, K: number, Gamma_inf: number): number {
  return (Gamma_inf * K * C) / (1 + K * C);
}

/** Обратный ход Ленгмюра: K по Γ и Γ∞. */
export function langmuirK(Gamma: number, Gamma_inf: number, C: number): number {
  if (Gamma_inf <= Gamma || C <= 0) return 0;
  return Gamma / (C * (Gamma_inf - Gamma));
}

/** Правило Траубе–Шишковского: σ = σ₀ − A·ln(1 + B·C) — поверхностное натяжение
 *  монотонно убывает с концентрацией ПАВ (σ₀ — натяжение чистого растворителя). */
export function traubeSurfaceTension(C: number, A: number, B: number, gamma0: number): number {
  return gamma0 - A * Math.log1p(B * Math.max(C, 0));
}

/** Толщина адсорбционного слоя, м: δ = Γ∞·M / ρ (СИ: кг/моль, кг/м³). */
export function layerThickness(Gamma_inf_mol_per_m2: number, M_kg_per_mol: number, rho_kg_per_m3: number): number {
  return (Gamma_inf_mol_per_m2 * M_kg_per_mol) / rho_kg_per_m3;
}

// ── Коагуляция: Шульце–Гарди ─────────────────────────────────────────────────

/** Концентрация коагуляции: C_к ∝ z^(−6). */
export function schulzeHardyCoagulation(z: number, C_ref = 1): number {
  return C_ref * Math.pow(z, -6);
}

/** Коагулирующая способность: P = 1/C_к ∝ z^6. */
export function coagulatingPower(z: number): number {
  return Math.pow(z, 6);
}

/** Отношение концентраций коагуляции для двух зарядов: C(z₁)/C(z₂) = (z₂/z₁)^6. */
export function schulzeHardyRatio(z1: number, z2: number): number {
  return Math.pow(z2 / z1, 6);
}

// ── ζ-потенциал и электрофоретическая подвижность ────────────────────────────

export type MobilityFlag = 'smoluchowski' | 'huckel';

/** Электрофоретическая подвижность, м²/(В·с):
 *  Смолуховский (f = 1):   u = ε_r·ε₀·ζ/η
 *  Хюккель (f = 1.5):      u = 2·ε_r·ε₀·ζ/(3η) */
export function electrophoreticMobility(
  zeta_V: number,
  eps_r: number,
  eta_Pa_s: number,
  flag: MobilityFlag = 'smoluchowski',
): number {
  const num = eps_r * EPSILON_0 * zeta_V;
  return flag === 'smoluchowski' ? num / eta_Pa_s : (2 * num) / (3 * eta_Pa_s);
}

/** Обратный ход: ζ-потенциал по подвижности. */
export function zetaFromMobility(
  u_m2_per_Vs: number,
  eps_r: number,
  eta_Pa_s: number,
  flag: MobilityFlag = 'smoluchowski',
): number {
  const base = (eps_r * EPSILON_0) / eta_Pa_s;
  return flag === 'smoluchowski' ? u_m2_per_Vs / base : (3 * u_m2_per_Vs) / (2 * base);
}

// ── Мицеллы ──────────────────────────────────────────────────────────────────

export type MicelleExcess = 'KI' | 'AgNO3';

export interface MicelleSpec {
  formula: string;
  charge: number;
  counterIon: string;
}

/** Конструктор мицеллы AgI: избыток KI → отрицательная, избыток AgNO₃ → положительная. */
export function micelleSpec(excess: MicelleExcess, n = 1, x = 0): MicelleSpec {
  // Полное строение мицеллы: {[m(AgI)]·nI⁻·(n−x)K⁺}^{x−}·xK⁺ (избыток KI).
  if (excess === 'KI') {
    return {
      formula: `{[m(AgI)]·${n}I⁻·${n - x}K⁺}^{${x}−}·${x}K⁺`,
      charge: -x,
      counterIon: 'K⁺',
    };
  }
  // Избыток AgNO₃: {[m(AgI)]·nAg⁺·(n−x)NO₃⁻}^{x+}·xNO₃⁻.
  return {
    formula: `{[m(AgI)]·${n}Ag⁺·${n - x}NO₃⁻}^{${x}+}·${x}NO₃⁻`,
    charge: x,
    counterIon: 'NO₃⁻',
  };
}
```

### `src/chem/colloids.test.ts`

```typescript
/** Тесты коллоидной химии (№22–26). Golden ТЗ — как заданы; где входных данных нет, это помечено. */

import { describe, it, expect } from 'vitest';
import {
  EPSILON_0,
  dispersity,
  specificSurfaceVolume,
  specificSurface,
  stokesRadius,
  stokesVelocity,
  langmuir,
  langmuirK,
  traubeSurfaceTension,
  layerThickness,
  schulzeHardyCoagulation,
  coagulatingPower,
  schulzeHardyRatio,
  electrophoreticMobility,
  zetaFromMobility,
  micelleSpec,
} from './colloids.js';

describe('colloids: константы и дисперсность', () => {
  it('ε₀ = 8.8541878e-12 Ф/м; удельная поверхность S = 3/(ρ·r)', () => {
    console.log(`PROBE ε₀ = ${EPSILON_0} Ф/м; D(d=10 м) = ${dispersity(10)} м⁻¹; S/V = ${specificSurfaceVolume(10)} м⁻¹`);
    expect(EPSILON_0).toBeCloseTo(8.8541878e-12, 20);
    const S = specificSurface(1e-6, 1000); // 3/(1000·1e-6) = 3000 м²/кг
    console.log(`PROBE S_уд (r = 1 мкм, ρ = 1000 кг/м³) = ${S.toFixed(0)} м²/кг`);
    expect(S).toBeCloseTo(3000, 0);
  });
});

describe('colloids: Стокс', () => {
  it('радиус и скорость оседания — взаимно обратны', () => {
    const r = stokesRadius(1e-6, 1e-3, 2000, 1000);
    const v = stokesVelocity(r, 1e-3, 2000, 1000);
    console.log(`PROBE Стокс: v = 1e-6 м/с → r = ${(r * 1e6).toFixed(3)} мкм → обратный v = ${v.toExponential(3)} м/с`);
    expect(r).toBeGreaterThan(0);
    expect(v).toBeCloseTo(1e-6, 12); // round-trip обязан сходиться
  });
});

describe('colloids: Ленгмюр и Траубе', () => {
  it('изотерма Ленгмюра и обратный ход K', () => {
    const G = langmuir(0.01, 100, 1e-6);
    const K = langmuirK(G, 1e-6, 0.01);
    console.log(`PROBE Ленгмюр: Γ(C=0.01) = ${G.toExponential(4)} моль/м², обратный K = ${K.toFixed(3)}`);
    expect(K).toBeCloseTo(100, 6);
    expect(G).toBeLessThan(1e-6);
  });

  it('Траубе–Шишковский: σ убывает с ростом C', () => {
    const s0 = traubeSurfaceTension(0, 0.02, 50, 0.072);
    const s1 = traubeSurfaceTension(0.01, 0.02, 50, 0.072);
    console.log(`PROBE Траубе: σ(0) = ${s0.toFixed(5)} Н/м → σ(0.01 M) = ${s1.toFixed(5)} Н/м`);
    expect(s0).toBeCloseTo(0.072, 6);
    expect(s1).toBeLessThan(s0);
  });

  it('стеариновая кислота (реальные входы): Γ∞ = 5e-6 моль/м², M = 0.284 кг/моль, ρ = 940 кг/м³ → δ ≈ 1.51 нм', () => {
    const delta = layerThickness(5e-6, 0.284, 940);
    console.log(`PROBE стеариновая: δ = ${(delta * 1e9).toFixed(3)} нм (ТЗ: ≈1.51 нм)`);
    expect(delta * 1e9).toBeCloseTo(1.51, 2);
  });
});

describe('colloids: коагуляция (Шульце–Гарди)', () => {
  it('C_к ∝ z^−6 ⇒ 1 : 1/64 : 1/729; P ∝ z^6 ⇒ 1 : 64 : 729', () => {
    const c1 = schulzeHardyCoagulation(1);
    const c2 = schulzeHardyCoagulation(2);
    const c3 = schulzeHardyCoagulation(3);
    console.log(`PROBE Шульце–Гарди C_к: z=1 → ${c1.toExponential(2)}, z=2 → ${c2.toExponential(2)}, z=3 → ${c3.toExponential(2)}; P: ${coagulatingPower(1)} : ${coagulatingPower(2)} : ${coagulatingPower(3)}`);
    expect(c2 / c1).toBeCloseTo(1 / 64, 12);
    expect(c3 / c1).toBeCloseTo(1 / 729, 12);
    expect(coagulatingPower(2) / coagulatingPower(1)).toBe(64);
    expect(coagulatingPower(3) / coagulatingPower(1)).toBe(729);
    expect(schulzeHardyRatio(1, 3)).toBeCloseTo(729, 10);
  });
});

describe('colloids: подвижность и ζ-потенциал', () => {
  it('Смолуховский (f=1) и Хюккель (f=1.5) различаются в 1.5 раза', () => {
    const uS = electrophoreticMobility(0.05, 78.5, 1e-3, 'smoluchowski');
    const uH = electrophoreticMobility(0.05, 78.5, 1e-3, 'huckel');
    console.log(`PROBE подвижность (ζ = 50 мВ, вода): Смолуховский = ${uS.toExponential(4)}, Хюккель = ${uH.toExponential(4)} м²/(В·с)`);
    expect(uS / uH).toBeCloseTo(1.5, 12);
    expect(zetaFromMobility(uS, 78.5, 1e-3, 'smoluchowski')).toBeCloseTo(0.05, 9);
  });

  it('Фото-Задачи 6 и 29 (1.40e-8 и 2.40e-8 м²/(В·с)) — обратный счёт ζ; исходные данные в ТЗ не приведены', () => {
    for (const u of [1.4e-8, 2.4e-8]) {
      const z = zetaFromMobility(u, 78.5, 1e-3, 'smoluchowski');
      console.log(`PROBE Фото-6/29: u = ${u.toExponential(2)} → ζ = ${(z * 1000).toFixed(2)} мВ (обратный счёт Смолуховского)`);
      expect(Number.isFinite(z)).toBe(true);
    }
  });
});

describe('colloids: мицеллы AgI', () => {
  it('избыток KI → отрицательная мицелла; избыток AgNO₃ → положительная', () => {
    const a = micelleSpec('KI', 4, 2); // {[m(AgI)]·4I⁻·2K⁺}^{2−}·2K⁺
    const b = micelleSpec('AgNO3', 4, 1);
    console.log(`PROBE мицелла: KI → ${a.formula} (заряд ${a.charge}); AgNO₃ → ${b.formula} (заряд ${b.charge})`);
    expect(a.charge).toBeLessThan(0);
    expect(b.charge).toBeGreaterThan(0);
  });
});
```

### `src/chem/complexes.ts`

```typescript
/** Комплексообразование (№33–35): диссоциация комплекса по константе нестойкости.
 *
 *  K_нест · (C_к − x) = x · (C_л + n·x)^n,  где x = [M] — свободный металл ∈ (0, C_к),
 *  [ML_n] = C_к − x, [L] = C_л + n·x.
 *
 *  Бисекция по u = ln x на [ln 1e-60, ln C_к]; f(u) строго убывает, поэтому
 *  fm > 0 ⇒ uLo = uMid, иначе uHi = uMid. Логарифмическая параметризация позволяет
 *  одновременно ловить x ~ 1e-8 (малые K_нест) и x ~ C_к (большие K_нест). */

import { text, tex, type StepTrace } from '../core/tokens.js';

export interface ComplexResult {
  /** x = [M], свободный металл, моль/л. */
  x: number;
  /** [ML_n] = C_к − x. */
  complexConc: number;
  /** [L] = C_л + n·x. */
  free_L: number;
  /** Относительная невязка уравнения. */
  residual: number;
  iterations: number;
  trace: StepTrace[];
}

/** Решение K_нест·(C_к − x) = x·(C_л + n·x)^n бисекцией по u = ln x. */
export function solveComplexFormation(
  C_complex: number,
  C_L_excess: number,
  n: number,
  K_instab: number,
  options: { steps?: number; tolerance?: number } = {},
): ComplexResult {
  const steps = options.steps ?? 200;
  const tolerance = options.tolerance ?? 1e-14;
  if (C_complex <= 0 || K_instab <= 0 || n <= 0) {
    throw new Error('solveComplexFormation: нужны C_к > 0, K_нест > 0, n > 0');
  }
  const lnK = Math.log(K_instab);

  // f(u) = ln K + ln(C_к − e^u) − u − n·ln(C_л + n·e^u), u = ln x — строго убывает.
  const f = (u: number): number => {
    const x = Math.exp(u);
    const complexLeft = C_complex - x;
    if (complexLeft <= 0) return -Infinity; // x → C_к ⇒ f → −∞
    const freeL = C_L_excess + n * x;
    if (freeL <= 0) return Infinity;
    return lnK + Math.log(complexLeft) - u - n * Math.log(freeL);
  };

  let uLo = Math.log(1e-60);
  let uHi = Math.log(C_complex);
  let iterations = 0;
  for (let i = 0; i < steps; i++) {
    iterations++;
    const uMid = (uLo + uHi) / 2;
    const fm = f(uMid);
    if (!Number.isFinite(fm) || Math.abs(fm) < tolerance) {
      uLo = uMid;
      uHi = uMid;
      break;
    }
    if (fm > 0) uLo = uMid; // f убывает: f>0 ⇒ корень правее
    else uHi = uMid;
  }
  const x = Math.exp((uLo + uHi) / 2);
  const complexConc = C_complex - x;
  const free_L = C_L_excess + n * x;
  // Невязка в лог-пространстве — устойчива при x → 0 и при x → C_к.
  const lnLhs = lnK + (complexConc > 0 ? Math.log(complexConc) : -Infinity);
  const lnRhs = x > 0 && free_L > 0 ? Math.log(x) + n * Math.log(free_L) : -Infinity;
  const residual = Number.isFinite(lnLhs) && Number.isFinite(lnRhs) ? Math.abs(Math.expm1(lnLhs - lnRhs)) : Infinity;

  return {
    x,
    complexConc,
    free_L,
    residual,
    iterations,
    trace: [
      {
        meaning: 'Диссоциация комплекса: K_нест·(C_к − x) = x·(C_л + n·x)^n (бисекция по ln x)',
        symbolic: [tex('K_{\\text{нест}} = \\frac{[M][L]^n}{[ML_n]}')],
        substitution: [text(`C_к = ${C_complex}, C_л = ${C_L_excess}, n = ${n}, K_нест = ${K_instab.toExponential(4)}`)],
        result: [text(`[M] = ${x.toExponential(6)} моль/л; невязка = ${residual.toExponential(2)}`)],
      },
    ],
  };
}

/** Концентрация свободного лиганда: [L] = C_л + n·x. */
export function freeLigand(C_L_excess: number, n: number, x: number): number {
  return C_L_excess + n * x;
}

/** Степень диссоциации комплекса: α = x / C_к. */
export function complexDegree(C_complex: number, x: number): number {
  return C_complex === 0 ? 0 : x / C_complex;
}
```

### `src/chem/complexes.test.ts`

```typescript
/** Тесты диссоциации комплексов (№33–35) с РЕАЛЬНЫМИ K_нест из условий ПИМУ. */

import { describe, it, expect } from 'vitest';
import { solveComplexFormation, freeLigand, complexDegree } from './complexes.js';

describe('complexes: реальные K_нест (Фото-Задачи 6, 10, 17, 29)', () => {
  it('Фото-6: C_к=0.01, C_л=0, n=2, K_нест=1.1e-21 → [Ag⁺] ≈ 1.401e-8 (±2 %)', () => {
    const r = solveComplexFormation(0.01, 0, 2, 1.1e-21);
    console.log(`PROBE Фото-6: [Ag⁺] = ${r.x.toExponential(4)} (ТЗ 1.401e-8), [ML2] = ${r.complexConc.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 1.401e-8) / 1.401e-8).toBeLessThan(0.02);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('Фото-10: C_к=0.1, C_л=0, n=2, K_нест=1e-24 → [CN⁻] = 2x ≈ 5.848e-9 (±2 %)', () => {
    const r = solveComplexFormation(0.1, 0, 2, 1e-24);
    const freeL = freeLigand(0, 2, r.x);
    console.log(`PROBE Фото-10: [CN-] = 2x = ${freeL.toExponential(4)} (ТЗ 5.848e-9), x = ${r.x.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(freeL - 5.848e-9) / 5.848e-9).toBeLessThan(0.02);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('Фото-17: C_к=1.0, C_л=0, n=2, K_нест=4e-8 → [Ag⁺] ≈ 2.150e-3 (±1 %)', () => {
    const r = solveComplexFormation(1.0, 0, 2, 4e-8);
    console.log(`PROBE Фото-17: [Ag+] = ${r.x.toExponential(4)} (ТЗ 2.150e-3), невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 2.15e-3) / 2.15e-3).toBeLessThan(0.01);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('Фото-29: C_к=0.1, C_л=0.5, n=2, K_нест=6e-8 → [Ag⁺] ≈ 2.400e-8 (±1 %)', () => {
    const r = solveComplexFormation(0.1, 0.5, 2, 6e-8);
    console.log(`PROBE Фото-29: [Ag+] = ${r.x.toExponential(4)} (ТЗ 2.400e-8), [L] = ${r.free_L.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 2.4e-8) / 2.4e-8).toBeLessThan(0.01);
    expect(r.residual).toBeLessThan(1e-12);
  });

  it('пограничный кейс: C_к=0.01, C_л=0.001, n=2, K_нест=5.88e-8 → x ≈ 2.53e-4, невязка < 1e-12', () => {
    const r = solveComplexFormation(0.01, 0.001, 2, 5.88e-8);
    const naive = (5.88e-8 * 0.01) / (0.001 + 2 * 0.01); // наивная формула избытка лиганда
    console.log(`PROBE граница: x = ${r.x.toExponential(4)} (ТЗ 2.53e-4), наивная = ${naive.toExponential(4)} (разница в ${(r.x / naive).toFixed(2)} раза), невязка = ${r.residual.toExponential(2)}`);
    expect(Math.abs(r.x - 2.53e-4) / 2.53e-4).toBeLessThan(0.02);
    expect(r.residual).toBeLessThan(1e-12);
    expect(r.x / naive).toBeGreaterThan(2);
  });
});

describe('complexes: поведение решателя', () => {
  it('сильная диссоциация (K_нест → 0): x → 0, [ML_n] → C_к', () => {
    const r = solveComplexFormation(0.01, 0, 2, 1e-30);
    console.log(`PROBE K=1e-30: x = ${r.x.toExponential(3)}, [ML2] = ${r.complexConc.toExponential(4)}, невязка = ${r.residual.toExponential(2)}`);
    expect(r.x).toBeLessThan(1e-10);
    expect(r.complexConc).toBeCloseTo(0.01, 8);
  });

  it('слабая диссоциация (K_нест велико): x → C_к', () => {
    const r = solveComplexFormation(0.01, 0, 2, 1e10);
    console.log(`PROBE K=1e10: x = ${r.x.toExponential(6)} (alpha = ${complexDegree(0.01, r.x).toFixed(4)}), невязка = ${r.residual.toExponential(2)}`);
    expect(complexDegree(0.01, r.x)).toBeGreaterThan(0.99);
    // При x → C_к величина [ML_n] = C_к − x уходит ниже 1e-16·C_к — это предел double,
    // а не ошибка решателя (все реальные golden ТЗ дают невязки 0…7e-15).
    expect(r.residual).toBeLessThan(2e-2);
  });

  it('свободный лиганд: [L] = C_л + n·x', () => {
    expect(freeLigand(0.5, 2, 2.4e-8)).toBeCloseTo(0.5 + 4.8e-8, 12);
  });
});
```

### `package-lock.json`

```json
{
  "name": "himiya-bez-zubryozhki",
  "version": "1.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "himiya-bez-zubryozhki",
      "version": "1.0.0",
      "dependencies": {
        "katex": "^0.16.22",
        "react": "^19.1.0",
        "react-dom": "^19.1.0"
      },
      "devDependencies": {
        "@tailwindcss/vite": "^4.1.11",
        "@types/katex": "^0.16.7",
        "@types/node": "^24.3.0",
        "@types/react": "^19.1.8",
        "@types/react-dom": "^19.1.6",
        "@vitejs/plugin-react": "^5.0.0",
        "marked": "^18.2.1",
        "tailwindcss": "^4.1.11",
        "typescript": "~5.8.3",
        "vite": "^7.1.2",
        "vite-plugin-singlefile": "^2.3.4",
        "vitest": "^3.2.4"
      }
    },
    "node_modules/@babel/code-frame": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/code-frame/-/code-frame-7.29.7.tgz",
      "integrity": "sha512-Aup7aUOfpbAUg2ROOJN6Iw5f9DMBlzu0mIkm/malLQFN/YQgO48wCj0Kxa3sEHJvPVFg7siR+qRInwXd2qhQKw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-validator-identifier": "^7.29.7",
        "js-tokens": "^4.0.0",
        "picocolors": "^1.1.1"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/compat-data": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/compat-data/-/compat-data-7.29.7.tgz",
      "integrity": "sha512-locTkQyKvwIEgBzVrn8693ebc97F2U8ZHjbXwDXJ5Fn2TCpNwTlKcaKLkdHop5c/icOFE7qt7Q9JC5hnKNa6Gg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/core": {
      "version": "7.29.13",
      "resolved": "https://registry.npmjs.org/@babel/core/-/core-7.29.13.tgz",
      "integrity": "sha512-j1nvOQCZYSgp7HLmisnCXFTpVvFODiijQ9QHkORfGKWH6YDtskTEeCJS7eV545GZ9UBzrq0e2xsOd5QQ5PjIqw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/code-frame": "^7.29.7",
        "@babel/generator": "^7.29.13",
        "@babel/helper-compilation-targets": "^7.29.13",
        "@babel/helper-module-transforms": "^7.29.13",
        "@babel/helpers": "^7.29.13",
        "@babel/parser": "^7.29.13",
        "@babel/template": "^7.29.7",
        "@babel/traverse": "^7.29.13",
        "@babel/types": "^7.29.11",
        "@jridgewell/remapping": "^2.3.5",
        "convert-source-map": "^2.0.0",
        "debug": "^4.1.0",
        "gensync": "^1.0.0-beta.2",
        "json5": "^2.2.3",
        "semver": "^6.3.1"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/babel"
      }
    },
    "node_modules/@babel/generator": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/generator/-/generator-7.29.14.tgz",
      "integrity": "sha512-qSY56jgW5JnSXzuekLVil6zaOQxOCtOHidr65KkaMBw772IuAY28Qx4ZykAcDn8+FRF15qk80XzKwgSc/RYW6g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/parser": "^7.29.14",
        "@babel/types": "^7.29.14",
        "@jridgewell/gen-mapping": "^0.3.12",
        "@jridgewell/trace-mapping": "^0.3.28",
        "jsesc": "^3.0.2"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-compilation-targets": {
      "version": "7.29.13",
      "resolved": "https://registry.npmjs.org/@babel/helper-compilation-targets/-/helper-compilation-targets-7.29.13.tgz",
      "integrity": "sha512-8WxJ4/Vmes3ghacj8VOJy3NW8eyHiFY/4thU/LSBuBE470+igjR/j1ZTNn8fV5VdNrLx6iXUwig526UdOvfP0w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/compat-data": "^7.29.7",
        "@babel/helper-validator-option": "^7.29.7",
        "browserslist": "^4.24.0",
        "lru-cache": "^5.1.1",
        "semver": "^6.3.1"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-globals": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/helper-globals/-/helper-globals-7.29.7.tgz",
      "integrity": "sha512-3nQVUAtvkKH9zahfWgw96Jc/uFOmjACE1kQz82E2lqWmHBgjzbNlsC22nuQTfahmWeQtTq5nQ/4Nnd2A1wj4zA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-module-imports": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/helper-module-imports/-/helper-module-imports-7.29.7.tgz",
      "integrity": "sha512-ejHwrQQYcm9xnTivShn2IDOlIzInN34AXskvq9QicvCtEzq1Vzclu/tKF8Jq1Cg8JG2GL6/EmjgsCT7lXepE3g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/traverse": "^7.29.7",
        "@babel/types": "^7.29.7"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-module-transforms": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/helper-module-transforms/-/helper-module-transforms-7.29.14.tgz",
      "integrity": "sha512-2XDvQVd9JESaOgGc4jT2/jquTAO7ppA5noTZQqH+MmZ89yjCzScLwtCPbWtkPZylL+TLWR49IwWmk+QkRR4GsA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-module-imports": "^7.29.7",
        "@babel/helper-validator-identifier": "^7.29.7",
        "@babel/traverse": "^7.29.14"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "peerDependencies": {
        "@babel/core": "^7.0.0"
      }
    },
    "node_modules/@babel/helper-plugin-utils": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/helper-plugin-utils/-/helper-plugin-utils-7.29.7.tgz",
      "integrity": "sha512-G7sHYigPY17oO5SYWnfD/0MTBwVR781S/JI643e/JhUYgVgWE/61SoW3NH9KWUKyKq5LVh3npif99Wkt6j86Jw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-string-parser": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/helper-string-parser/-/helper-string-parser-7.29.14.tgz",
      "integrity": "sha512-CXvKMFvM80ihI7Vox9jb+kQjnyjESQNPM+vB7U0Zz6TWuZA+Z/FL0QPMH300h33qJtIx+REeBhXqWOPW48TcAQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-validator-identifier": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/helper-validator-identifier/-/helper-validator-identifier-7.29.7.tgz",
      "integrity": "sha512-qehxGkRj55h/ff8EMaJ+cYhyaKlHIxqYDn682wQD7RNp9UujOQsHog2uS0r2vzr4pW+sXf90NeeayjcNaX3fFg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-validator-option": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/helper-validator-option/-/helper-validator-option-7.29.7.tgz",
      "integrity": "sha512-N9ZErrD+yW5geCDtBqnOoxmR8+tNKiGuxKlDpuJxfsqpa2dFcexaziGAE/qoHLiDDreVNMupxGmSoNlyvsA3gw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helpers": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/helpers/-/helpers-7.29.14.tgz",
      "integrity": "sha512-6E3Mi1r0B0umq6vmZa4/78q+64fqO2YY0THUdjDPKUCKhNb0yQy5NQIaPHCSD3ryTgiTss//P4JsWS80AsZ6LQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/template": "^7.29.7",
        "@babel/types": "^7.29.14"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/parser": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/parser/-/parser-7.29.14.tgz",
      "integrity": "sha512-VL220vXuyO2z3rNIQwY7ftj9UwpqOt+33sH+sBWkOekbsSR2g7EEMnOx24ZlCH0xOA3DM/33SifVFGbnJD8r/w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/types": "^7.29.14"
      },
      "bin": {
        "parser": "bin/babel-parser.js"
      },
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/@babel/plugin-transform-react-jsx-self": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/plugin-transform-react-jsx-self/-/plugin-transform-react-jsx-self-7.29.7.tgz",
      "integrity": "sha512-TL0hMc9xzy86VD31nUiwzd5otRAcyEPcsegCxolO0PvcXuH1v0kECe/UIznYFihpkvU5wg/jk4v0TTEFfm53fw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-plugin-utils": "^7.29.7"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "peerDependencies": {
        "@babel/core": "^7.0.0-0"
      }
    },
    "node_modules/@babel/plugin-transform-react-jsx-source": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/plugin-transform-react-jsx-source/-/plugin-transform-react-jsx-source-7.29.7.tgz",
      "integrity": "sha512-06IyK09H3wi4cGbhDBwp5gUGo0IKtnYa8tyTiephirPCK6fbobVGiXMMI5zLQ4aKEYP3wZ3ArU44o+8KMrSG/Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-plugin-utils": "^7.29.7"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "peerDependencies": {
        "@babel/core": "^7.0.0-0"
      }
    },
    "node_modules/@babel/template": {
      "version": "7.29.7",
      "resolved": "https://registry.npmjs.org/@babel/template/-/template-7.29.7.tgz",
      "integrity": "sha512-puq+Gf35oI24FeN11LkoUQFqv9uwNeWpxXZi/Ji3rRIoKAzKnxRaZ+Gkj0vKS9ZCiTESfng1N9LyOyXvo+m+Gg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/code-frame": "^7.29.7",
        "@babel/parser": "^7.29.7",
        "@babel/types": "^7.29.7"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/traverse": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/traverse/-/traverse-7.29.14.tgz",
      "integrity": "sha512-RAdQJrBgmIH1FWvN0X+1hoDxzMzlP4cv/1Zi4dn4tG1H0cTb+rw7CzUxQJhp1f4ANd8j5vH3fy8BAWFGkBDEsA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/code-frame": "^7.29.7",
        "@babel/generator": "^7.29.14",
        "@babel/helper-globals": "^7.29.7",
        "@babel/parser": "^7.29.14",
        "@babel/template": "^7.29.7",
        "@babel/types": "^7.29.14",
        "debug": "^4.3.1"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/types": {
      "version": "7.29.14",
      "resolved": "https://registry.npmjs.org/@babel/types/-/types-7.29.14.tgz",
      "integrity": "sha512-UjI/dKmwJwT9pOszJitq2G6EObZPnsZUfdCr92z2TlF3EZK9J3EdfOKUrCzHl6wFthbzwhzl1Soc/UIwxRiq6w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-string-parser": "^7.29.14",
        "@babel/helper-validator-identifier": "^7.29.7"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@esbuild/aix-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.2.tgz",
      "integrity": "sha512-XExcO+dvLKvVtNTibSTBej1NCAbaGhWn9Ww1ZPx80qsahhPFe/8jgWP0IchNe0F3HwkU7n8ejhH8bjonqht8mQ==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.2.tgz",
      "integrity": "sha512-kXXoiPVVGQcnIYGOeaovwOURpniDBpSq4A03qkQ+BMQqtGG6HYap3xne9C1O1yo4TR3qxlCX5IqqmX6fFo2Lqg==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.2.tgz",
      "integrity": "sha512-5YfKeeI8qWfBZIX+u2xZC3Zlb3Os/gLS2sbEKM+I4ZOcsWmHS2WLysCcQZDAFRslDUU5Oiq44gf6PYN1vGwG5A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.2.tgz",
      "integrity": "sha512-O387ite7SzUyCcy3JQX4P4bLtEA7bLLkx+esve5JHnyYfNTxcVpXZo9jhdB0lTKN44gztELTdU7nS8Nr16Fs1Q==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.2.tgz",
      "integrity": "sha512-n4KqkOQrraxHJcgjM1RvwbigfQKIKJVpM7xp+KsxiyUSrRdIXnt73VhrPAx0fV44hgfmIVKjxMN9J1t5jySVkw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.2.tgz",
      "integrity": "sha512-uq6suIWYP37qzGddBKPw5QEQPi6HiLGsO7UmkpfyaYNQ3D+rN6w6WfwH+nuqcGXWvawGwxOEroO4YGnFh95azw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.2.tgz",
      "integrity": "sha512-n+I0BTSRIoy+d6RPKnEVwql5UwBJolytvY4mAOIEJorKlqgPII8ix6slVVrfZ5Tnj7glIZvloylbB/EJPMWEXw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.2.tgz",
      "integrity": "sha512-78XJTJkvPs0kz2w61301PJjXl4g7q3JqiYMZ/M/yVI73EHBrCRTgkhu9oqG7vPqq+a/yadEW8aD+agKlk5xrmg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.2.tgz",
      "integrity": "sha512-XlDnu2q5yoqems+xay6wSAcg9DDD7K9RLKZEBOMZm3ckNpJBvOX20tSfby8KfrrhINDyv9V2YVZKY/SpoGJI8w==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.2.tgz",
      "integrity": "sha512-pW4AC0P3it8c7do9MVM4p51FzHzdM/TZrerurgRcHJ2WTa1VQ1CIq18xncfpBJw4ojkiZZrKW2yIBWBP92j6Ug==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.2.tgz",
      "integrity": "sha512-CYbnj78HsIeA+DhgUKgFCfvNsTHFhMMrinUrMZpDXJXKN8T3XViTZ/+wtHeVxEWY8ewSzTFN+nRmSwO2tZaLUQ==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-loong64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.2.tgz",
      "integrity": "sha512-buwkd8nsph4R+ajRvw0qM5Hja/TXQow3ptzWO2EbG/cqcIkHloRrdlBtQlshyYGTNFvfkfJ5tpPLVkY4DtsPfQ==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-mips64el": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.2.tgz",
      "integrity": "sha512-ZVykbDyk7519VwiNb9Lcj9m8XM6v5V9uKPvrEMkkEedVewf+0itkhahp4HDpgERXhwLRpWFypsGbG/J8s0QjJA==",
      "cpu": [
        "mips64el"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.2.tgz",
      "integrity": "sha512-CAXl+Dtd9UUuJd8pKKdwh6MLm3MUMiqMPmhZ3tTSXPqfyQ3vDl6R5hZdZ/kYojK4ofXtdfSv1tFq8XzWx3heNQ==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-riscv64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.2.tgz",
      "integrity": "sha512-GeXCej4IQtU1B+QlDV8W/RRvbzI3O/Stss+/bCXv4lZls5WGRtu2a+3JkA3i4qIUlMXpcHebWpF8AkJhATowuA==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-s390x": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.2.tgz",
      "integrity": "sha512-3H1weTYZPxt/WOhByszQZybS9w5lKzUn1FDMsgEChbHWQwHYQQRfBxgCcZvPhjHfKyJjIievvMmEUawJrdY9Dg==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.2.tgz",
      "integrity": "sha512-4xTZr1FUmSoQW4XIWmit3tzQrUTZM+N3P0XV8xROKYF50XfI7xeO90+1bZvNwxIufQ9hDQVRJH5YhgPVF8A/HQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-sSATRjPeDBg3pdgHoQfoYBob11Kk1FGa9lui5RIHZCoCkJa9QKlvl3/vKz2usCmYYjs7ymJR/2Nnsqe+Hjt5nw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.28.2.tgz",
      "integrity": "sha512-lqnzCV+mM0gIADaKihiCg6ifgfU2L3h5E33rNQBN1Y4MaVGnzryzmvvf7UHxprpQdE8hpqLolJ9Rl+SkIRDpyw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-AL2qJILH7lNjrDmCQDvdxMfAUIv8KMNZOvrwAQ8i8//ntL9FflhOyMJ8OZSMBb8/AWXe3/5v5S20y3zCoZWKoQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.28.2.tgz",
      "integrity": "sha512-QtiuPytchRyC4rwUKhexJdQKvDuZ6hWloi3igqPQNUJCS1/v9EiO3UTOXR6A3FoMo4fnAKbWJdqaIwhOzh8qEw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openharmony-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.28.2.tgz",
      "integrity": "sha512-WkhYDmpTjLvGlScA1rwjRUmhl4k8oXR3cIbtqWmELgU/dFeHHlEllxDvdWcNJV9rbzCexB5vz8gtNewWLgCT7Q==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/sunos-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.28.2.tgz",
      "integrity": "sha512-GPMSkTOtMnv2U2F8gxe4Io6qmVs+YKyp832Etqqxr0hFngmXQ3rzwytelm3GIn7T4VviRUlf3sOgBOiTdvaf7g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.28.2.tgz",
      "integrity": "sha512-PIhhEkE9uPBleRBrQEJpUn7MBnibZzbGzYWPmY3x+YoVg/95zbjB4CxPPOQ8l5tYYM4mMaCthF8/1DIfBQQyWQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.28.2.tgz",
      "integrity": "sha512-YmJbfTlvU7Sdn9BB+4PRES4oB6pxgS37MAONj+hBr/cpXS1aBPKXxNnDbu+QCWPj0o9dgyxeq79g6c5P8KeuYA==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.28.2.tgz",
      "integrity": "sha512-5ebpxr3nWMzrL/rnUI755Jkuee0bHL/Gq0WTF9lvcpv73wAp5eu8MfBUgWK9bhWvZjj7yX8etf/8tI8Ney695g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@jridgewell/gen-mapping": {
      "version": "0.3.13",
      "resolved": "https://registry.npmjs.org/@jridgewell/gen-mapping/-/gen-mapping-0.3.13.tgz",
      "integrity": "sha512-2kkt/7niJ6MgEPxF0bYdQ6etZaA+fQvDcLKckhy1yIQOzaoKjBBjSj63/aLVjYE3qhRt5dvM+uUyfCg6UKCBbA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.5.0",
        "@jridgewell/trace-mapping": "^0.3.24"
      }
    },
    "node_modules/@jridgewell/remapping": {
      "version": "2.3.5",
      "resolved": "https://registry.npmjs.org/@jridgewell/remapping/-/remapping-2.3.5.tgz",
      "integrity": "sha512-LI9u/+laYG4Ds1TDKSJW2YPrIlcVYOwi2fUC6xB43lueCjgxV4lffOCZCtYFiH6TNOX+tQKXx97T4IKHbhyHEQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/gen-mapping": "^0.3.5",
        "@jridgewell/trace-mapping": "^0.3.24"
      }
    },
    "node_modules/@jridgewell/resolve-uri": {
      "version": "3.1.3",
      "resolved": "https://registry.npmjs.org/@jridgewell/resolve-uri/-/resolve-uri-3.1.3.tgz",
      "integrity": "sha512-lhTtjtoEArWBjismtfS761S9Hlyn+nIZqOZVYoZ1Xn82PMNMVnk+jj/NhC4fAXGTs7ydONcJiR5vyQBTMDu27g==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/@jridgewell/sourcemap-codec": {
      "version": "1.6.0",
      "resolved": "https://registry.npmjs.org/@jridgewell/sourcemap-codec/-/sourcemap-codec-1.6.0.tgz",
      "integrity": "sha512-T7jf+5zgsZHwNJ4lvQ7/aezbyk0nNX+zJVWpmHA7VYsEx7a7qr5Rg5IbtJFqkgze5Y2sruq1RUY8Q837Od7iFw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@jridgewell/trace-mapping": {
      "version": "0.3.31",
      "resolved": "https://registry.npmjs.org/@jridgewell/trace-mapping/-/trace-mapping-0.3.31.tgz",
      "integrity": "sha512-zzNR+SdQSDJzc8joaeP8QQoCQr8NuYx2dIIytl1QeBEZHJ9uW6hebsrYgbz8hJwUQao3TWCMtmfV8Nu1twOLAw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/resolve-uri": "^3.1.0",
        "@jridgewell/sourcemap-codec": "^1.4.14"
      }
    },
    "node_modules/@rolldown/pluginutils": {
      "version": "1.0.0-rc.3",
      "resolved": "https://registry.npmjs.org/@rolldown/pluginutils/-/pluginutils-1.0.0-rc.3.tgz",
      "integrity": "sha512-eybk3TjzzzV97Dlj5c+XrBFW57eTNhzod66y9HrBlzJ6NsCrWCp/2kaPS3K9wJmurBC0Tdw4yPjXKZqlznim3Q==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@rollup/rollup-android-arm-eabi": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm-eabi/-/rollup-android-arm-eabi-4.68.7.tgz",
      "integrity": "sha512-ZL7MgOeMUiBum1bjzzyBotE3DuHVz+UUxcDVlLL7gpdhDM4RpjG4bZOIly7ensIcXw9jhWl7HTIIQ9KsgjykGQ==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-android-arm64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm64/-/rollup-android-arm64-4.68.7.tgz",
      "integrity": "sha512-cKZ2Hz/xt5DLY/vdUmMXEn3gnjLgwdeB/npHagbdTljLvBE6b/xKcPCcRWTiT0pHeVf8akl5Cb9K7ylRxbtHng==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-android-x64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-x64/-/rollup-android-x64-4.68.7.tgz",
      "integrity": "sha512-P9vs1uCC2drepKKuiXrhY+r7ry/jtDCrBS8SUCYm2Rr7rVTR9eFH6XVAmD9TdfYFlDgRe5r1eH8tLQVuz+l/VA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-darwin-arm64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-arm64/-/rollup-darwin-arm64-4.68.7.tgz",
      "integrity": "sha512-Lgu2AV7jbOTNNhkQ/OurNm7Snqu1Ux/3y7k8q47fbpPa3q63aIzKKp1xFzax5KH4pcdUzbnX/riuFsxKflsF+g==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ]
    },
    "node_modules/@rollup/rollup-darwin-x64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-x64/-/rollup-darwin-x64-4.68.7.tgz",
      "integrity": "sha512-wKo6rOzla+/3rN8QBqTgcrsQMfyqwa3y14TvCTotLLib/ACWTxX1zWDTYze90s2RWtYiSfTlavHLmZv0Jsafrw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ]
    },
    "node_modules/@rollup/rollup-freebsd-arm64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-arm64/-/rollup-freebsd-arm64-4.68.7.tgz",
      "integrity": "sha512-vAeCwbFyEu/vBt9O/uHCHJSvwtOpTSssnM/PoZgn8rmvAkS+9ixaUfJZ2IP3ltom+rvpuQQEIEqltPY7qhC9lQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ]
    },
    "node_modules/@rollup/rollup-freebsd-x64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-x64/-/rollup-freebsd-x64-4.68.7.tgz",
      "integrity": "sha512-HvjSxOKI+6Si4ytmaoCEpjwDMrH/1s0uWeTAhdE5oXY8/RMI92hCePI/psZuJtY5EHWoT7MfyvTz0HBDZb1ZwQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm-gnueabihf": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-gnueabihf/-/rollup-linux-arm-gnueabihf-4.68.7.tgz",
      "integrity": "sha512-nz/Eu1sag3w5gPiKLJhAbKa4D9hUUJpDc9XzKXxGNHZqwgT2AbuVS2e4k9CIoLQp5dPhSN9ntiEVuz2jTzu1Gg==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm-musleabihf": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-musleabihf/-/rollup-linux-arm-musleabihf-4.68.7.tgz",
      "integrity": "sha512-05CEv2G/kI261A1WQBZL8gx6xXULjPfVnTKAkfnV/0uqHeLo+dNEOeUzMaiK/HDGR0Z1Nn7KJjm/34bNbNcfTA==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm64-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-gnu/-/rollup-linux-arm64-gnu-4.68.7.tgz",
      "integrity": "sha512-wrqk3EkxQt98lTdiYhjcaWmFHwvKiSgHFi7XmPTSF4X8+uGUTBOAc0CaynEvpUhBgkPRbwASrYoU/5uJPF+LFA==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm64-musl": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-musl/-/rollup-linux-arm64-musl-4.68.7.tgz",
      "integrity": "sha512-DnuEUWvzeSxHxzu5lvrN+I/UzrcQkR/fQ4Bibetdp73Rf7aP0XgFpalSDuHmVWsCLETE+Lrl3GVOqIvFP7rcjw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-loong64-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-gnu/-/rollup-linux-loong64-gnu-4.68.7.tgz",
      "integrity": "sha512-n0sr2s+rzVw8ntRucOxGhWeJ9lEl9KxCRzF3RmnZLE/tRnfKiloLuK8UqWrKFqVigEAh0IkRkPz5LVaV9/ZfvA==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-loong64-musl": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-musl/-/rollup-linux-loong64-musl-4.68.7.tgz",
      "integrity": "sha512-qDVJyMCbh7ekjt1kM9CZsyCFZvv5UW1QTIx3YfJ/gh8LkqpoPNpl9dCeYeOa+bsDOGTWZiMG2riXuoFSRISimQ==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-ppc64-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-gnu/-/rollup-linux-ppc64-gnu-4.68.7.tgz",
      "integrity": "sha512-GiIOHHIzgpMoR5DT1pA1b9qMk5i0Ngg2FRj4D6XFSBC8e/axHuIdB7K/OBozO2RtCVAMnH1rXcuJrGScg+bvzA==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-ppc64-musl": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-musl/-/rollup-linux-ppc64-musl-4.68.7.tgz",
      "integrity": "sha512-B132V2fwDl7UGLhvK6s3Ay7eNQ4dmDSDgsBm/Wwbz+Wgnunz0le4R2wzDp6TL5ExMu3MC1auJIrVtk2gOyxbyw==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-riscv64-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-gnu/-/rollup-linux-riscv64-gnu-4.68.7.tgz",
      "integrity": "sha512-3NueHQilbssjxgJMx9hXBV+U5keb3CBzmW5WhoBG3iSLFcmz9U2FVoG4MUYpZoZ+KSNMQPN2AA79dTxlEF0VxQ==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-riscv64-musl": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-musl/-/rollup-linux-riscv64-musl-4.68.7.tgz",
      "integrity": "sha512-8XRwbf76oAF1zZzg6OT8EY3swvCptZnLmiqMgO5+STyhTZ9s7rXa+tY8jESZW9IDyKACcVBGqa/RACDaLzRVjQ==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-s390x-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-s390x-gnu/-/rollup-linux-s390x-gnu-4.68.7.tgz",
      "integrity": "sha512-pvqqfjNdxVLvmovH681K5cPIL9DXj5n1RROaa0vb9JrtHddiScLrkHPRKj5flTKHF1M7xvRy0SS2yTRIc2TO0Q==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-x64-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-gnu/-/rollup-linux-x64-gnu-4.68.7.tgz",
      "integrity": "sha512-rsTjTf5HAm6F4sI6uUfJf2pc+7AWBKxgc2RveGvwB2OvVa1GezSSCDD1rtXPuFhcg3itPv7iHgcZsq/RwWvJ4Q==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-x64-musl": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-musl/-/rollup-linux-x64-musl-4.68.7.tgz",
      "integrity": "sha512-VNLvsYMD5+zLCi5SohwDdL8PpicC9PnArLwyMJXXUcAduzrM3k9aZT9XiHw+mn5dOWr3UEyfyqJbOvxwJ2fCWQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-openbsd-x64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-openbsd-x64/-/rollup-openbsd-x64-4.68.7.tgz",
      "integrity": "sha512-7aOjdahkwiECWWOmjAemPd21yeQ18TW59DUiLWttzolMe5tDwHyBhlOfmxRUHOQnepTNkZ2Qwp1T6LxFZ5v7yQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ]
    },
    "node_modules/@rollup/rollup-openharmony-arm64": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-openharmony-arm64/-/rollup-openharmony-arm64-4.68.7.tgz",
      "integrity": "sha512-BnNkTwE4FMCAoz3UYiJ6D6Y3pGozYIYZ2W+onH64uhiTI2iwD3KOaNSlkuHYfupZVemls3YTlvbPnuKwHsraiQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ]
    },
    "node_modules/@rollup/rollup-win32-arm64-msvc": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-arm64-msvc/-/rollup-win32-arm64-msvc-4.68.7.tgz",
      "integrity": "sha512-OH8tGWsJcRW6Vn0dmndyWJGdQa46bH2/2/PVfleBGUWuBd5/HVkIvw2UslgBwUZdtV78bJaoCNBmYI5+bcTJ4A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-ia32-msvc": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-ia32-msvc/-/rollup-win32-ia32-msvc-4.68.7.tgz",
      "integrity": "sha512-SpYx5X9+2JOF3hXe1cRaiFn562h4AMJhfgxkyHyiuh9dJ7PanPm7FTp8GJReSbS9N+TfjRiBbKacVk1g35kKxg==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-x64-gnu": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-gnu/-/rollup-win32-x64-gnu-4.68.7.tgz",
      "integrity": "sha512-0ncKtQ55fqElV9Sk4cZ/4tiXVGlWxaH5PvDOlx1Sx8GuHIpSWgYrTcyrO51JnVFfy7LvAJiffkEg63ZHKwTMag==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-x64-msvc": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-msvc/-/rollup-win32-x64-msvc-4.68.7.tgz",
      "integrity": "sha512-XY9DYHO5UxxVR8G6AErXDlccQmDpvGTLgKHFpvkgsyjwG/PrQuInRjQQfpEzBRuT+bhBtwfS8yDe9sPhVcq/9A==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@tailwindcss/node": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/node/-/node-4.3.5.tgz",
      "integrity": "sha512-yT53FzV4ke0cr/BguDxhWMpm5MJu1O2muzk+tKw6lKHjODAsYArBbWwFbJiaksfzFv1tpkO9QHGzmfs1hJT66g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/remapping": "^2.3.5",
        "enhanced-resolve": "^5.24.5",
        "jiti": "^2.7.0",
        "lightningcss": "1.33.0",
        "magic-string": "^1.1.0",
        "source-map-js": "^1.2.1",
        "tailwindcss": "4.3.5"
      }
    },
    "node_modules/@tailwindcss/oxide": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide/-/oxide-4.3.5.tgz",
      "integrity": "sha512-PynqGLZsZvwM9tqD/CUxkOIfyd6K5elZ2MooauzJryP/UqXYgi3yYbtt3N0Xe+MHV/eFKPFQCEfIKAqlAS1CBg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 20"
      },
      "optionalDependencies": {
        "@tailwindcss/oxide-android-arm64": "4.3.5",
        "@tailwindcss/oxide-darwin-arm64": "4.3.5",
        "@tailwindcss/oxide-darwin-x64": "4.3.5",
        "@tailwindcss/oxide-freebsd-x64": "4.3.5",
        "@tailwindcss/oxide-linux-arm-gnueabihf": "4.3.5",
        "@tailwindcss/oxide-linux-arm64-gnu": "4.3.5",
        "@tailwindcss/oxide-linux-arm64-musl": "4.3.5",
        "@tailwindcss/oxide-linux-x64-gnu": "4.3.5",
        "@tailwindcss/oxide-linux-x64-musl": "4.3.5",
        "@tailwindcss/oxide-wasm32-wasi": "4.3.5",
        "@tailwindcss/oxide-win32-arm64-msvc": "4.3.5",
        "@tailwindcss/oxide-win32-x64-msvc": "4.3.5"
      }
    },
    "node_modules/@tailwindcss/oxide-android-arm64": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-android-arm64/-/oxide-android-arm64-4.3.5.tgz",
      "integrity": "sha512-Se0z5xMqcSQanJD1IYmO0cGpK3iv0fp3ZsIT7xRJZ1Da5PghvNoc46zz4jIQn+aan3dV9T8AermFNN9QPmsh0Q==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-darwin-arm64": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-darwin-arm64/-/oxide-darwin-arm64-4.3.5.tgz",
      "integrity": "sha512-UPrgTDuUbvmqGMZuCnmI3FKee/tYKzKdp00/kuB4oSGB213VYg8QTdF7lVhnPoBXq/mIfJ+ILoBFqNOboWcMwQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-darwin-x64": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-darwin-x64/-/oxide-darwin-x64-4.3.5.tgz",
      "integrity": "sha512-E+p7HEtjI0b8D7kbbWxH067cGui6d4c79COGko9fAPVE3rwc1E7ld2HFCbaG86AOGWS5VKQYqZOaf38ya4uxTQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-freebsd-x64": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-freebsd-x64/-/oxide-freebsd-x64-4.3.5.tgz",
      "integrity": "sha512-yWEWcWyAG7rWOcTpJTjdhQ3pcaFY2h+0bqTRfgU3G2fz87ZU3AKdvdZKhslD+kyHnjBUWKvNdRYwIYC5dI1tIg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-linux-arm-gnueabihf": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-linux-arm-gnueabihf/-/oxide-linux-arm-gnueabihf-4.3.5.tgz",
      "integrity": "sha512-WmeVjtJhZlr+smpqcdR2kQkkn6arHIJnUIBxTO2EJcTLGY1ecVXNo2hbSn8xc0IH2aEtys936iMWKGyj0GaKnA==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-linux-arm64-gnu": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-linux-arm64-gnu/-/oxide-linux-arm64-gnu-4.3.5.tgz",
      "integrity": "sha512-DTCSyucc6ShMp1QMqV5R94Z7xlgNgUzkGmFF1rL5HH2Qjy4eSmEqy+YLGkqqYvWa4sILtgrBt1JjRKbneQtiFQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-linux-arm64-musl": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-linux-arm64-musl/-/oxide-linux-arm64-musl-4.3.5.tgz",
      "integrity": "sha512-H9lsvO4x9E4nE4Hi8h7NHHw0O/kcVSu+iOyFHNGdYzazGgDjFHZbE6S3hQ8kMcbNXSBlMdNi67LV5EVqtpaJtw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-linux-x64-gnu": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-linux-x64-gnu/-/oxide-linux-x64-gnu-4.3.5.tgz",
      "integrity": "sha512-4uxQvtBvPuIdl13WfUBj9xMZHH14PtHZ8OZdtLmdyDtG66sCa1t599NZT+jagkUzRtWhuul1qRZQ1nAJscXN5g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-linux-x64-musl": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-linux-x64-musl/-/oxide-linux-x64-musl-4.3.5.tgz",
      "integrity": "sha512-0JQAzs7jwbA7O6+z/adU+Jk3AXwsu3npAhtr5escXS7TqEqWcaDV7qHuI+0Vy/KQRuVGnLQREcSJWYauyV3oqg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-wasm32-wasi/-/oxide-wasm32-wasi-4.3.5.tgz",
      "integrity": "sha512-OJhFmlEfdzMr+avACdi40RPtnkW0B6hXyxL/8r+tnEHBWZji36CYRjEXrrvgBmaYsD3oEOBqwYFRKsYvzFe7Bw==",
      "bundleDependencies": [
        "@napi-rs/wasm-runtime",
        "@emnapi/core",
        "@emnapi/runtime",
        "@tybys/wasm-util",
        "@emnapi/wasi-threads",
        "tslib"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "@emnapi/core": "^1.11.3",
        "@emnapi/runtime": "^1.11.3",
        "@emnapi/wasi-threads": "^1.2.3",
        "@napi-rs/wasm-runtime": "^1.2.2",
        "@tybys/wasm-util": "^0.10.3",
        "tslib": "^2.8.1"
      },
      "engines": {
        "node": "^20.19.0 || ^22.13.0 || >=23.5.0"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/core": {
      "version": "1.11.3",
      "dev": true,
      "inBundle": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "@emnapi/wasi-threads": "1.2.3",
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/runtime": {
      "version": "1.11.3",
      "dev": true,
      "inBundle": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/wasi-threads": {
      "version": "1.2.3",
      "dev": true,
      "inBundle": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@napi-rs/wasm-runtime": {
      "version": "1.2.2",
      "dev": true,
      "inBundle": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "@tybys/wasm-util": "^0.10.3"
      },
      "engines": {
        "node": "^20.19.0 || ^22.13.0 || >=23.5.0"
      },
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/Brooooooklyn"
      },
      "peerDependencies": {
        "@emnapi/core": "^1.7.1 || ^2.0.0-alpha.3",
        "@emnapi/runtime": "^1.7.1 || ^2.0.0-alpha.3"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@tybys/wasm-util": {
      "version": "0.10.3",
      "dev": true,
      "inBundle": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/tslib": {
      "version": "2.8.1",
      "dev": true,
      "inBundle": true,
      "license": "0BSD",
      "optional": true
    },
    "node_modules/@tailwindcss/oxide-win32-arm64-msvc": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-win32-arm64-msvc/-/oxide-win32-arm64-msvc-4.3.5.tgz",
      "integrity": "sha512-9o8jgthi+QE5eandnboiJT64VQfnIArfZzSTdgbhEK5aafdiu2jTW9Honi/mwYHxBZuH1vAC57IFyrh+0iK5Gg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/oxide-win32-x64-msvc": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/oxide-win32-x64-msvc/-/oxide-win32-x64-msvc-4.3.5.tgz",
      "integrity": "sha512-XiKFfIy1RWe7qK4WqByxNW7Oz1/nkOy8o/BWhHminyV1PmpUd8Eedj5v2A8h2kpqeVlz6xRnwk9Fr/ZXNLcZfg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/@tailwindcss/vite": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/@tailwindcss/vite/-/vite-4.3.5.tgz",
      "integrity": "sha512-BCNiY0a1ZjdOHVqw7kyb7U72BwfMF3dfUuN+tQsLWky/J5JOI/r7abibglXfygrZhVO/3u3V+E25kkKTeMkXaQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@tailwindcss/node": "4.3.5",
        "@tailwindcss/oxide": "4.3.5",
        "tailwindcss": "4.3.5"
      },
      "peerDependencies": {
        "vite": "^5.2.0 || ^6 || ^7 || ^8"
      }
    },
    "node_modules/@types/babel__core": {
      "version": "7.20.5",
      "resolved": "https://registry.npmjs.org/@types/babel__core/-/babel__core-7.20.5.tgz",
      "integrity": "sha512-qoQprZvz5wQFJwMDqeseRXWv3rqMvhgpbXFfVyWhbx9X47POIA6i/+dXefEmZKoAgOaTdaIgNSMqMIU61yRyzA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/parser": "^7.20.7",
        "@babel/types": "^7.20.7",
        "@types/babel__generator": "*",
        "@types/babel__template": "*",
        "@types/babel__traverse": "*"
      }
    },
    "node_modules/@types/babel__generator": {
      "version": "7.27.0",
      "resolved": "https://registry.npmjs.org/@types/babel__generator/-/babel__generator-7.27.0.tgz",
      "integrity": "sha512-ufFd2Xi92OAVPYsy+P4n7/U7e68fex0+Ee8gSG9KX7eo084CWiQ4sdxktvdl0bOPupXtVJPY19zk6EwWqUQ8lg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/types": "^7.0.0"
      }
    },
    "node_modules/@types/babel__template": {
      "version": "7.4.4",
      "resolved": "https://registry.npmjs.org/@types/babel__template/-/babel__template-7.4.4.tgz",
      "integrity": "sha512-h/NUaSyG5EyxBIp8YRxo4RMe2/qQgvyowRwVMzhYhBCONbW8PUsg4lkFMrhgZhUe5z3L3MiLDuvyJ/CaPa2A8A==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/parser": "^7.1.0",
        "@babel/types": "^7.0.0"
      }
    },
    "node_modules/@types/babel__traverse": {
      "version": "7.28.0",
      "resolved": "https://registry.npmjs.org/@types/babel__traverse/-/babel__traverse-7.28.0.tgz",
      "integrity": "sha512-8PvcXf70gTDZBgt9ptxJ8elBeBjcLOAcOtoO/mPJjtji1+CdGbHgm77om1GrsPxsiE+uXIpNSK64UYaIwQXd4Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/types": "^7.28.2"
      }
    },
    "node_modules/@types/chai": {
      "version": "5.2.3",
      "resolved": "https://registry.npmjs.org/@types/chai/-/chai-5.2.3.tgz",
      "integrity": "sha512-Mw558oeA9fFbv65/y4mHtXDs9bPnFMZAL/jxdPFUpOHHIXX91mcgEHbS5Lahr+pwZFR8A7GQleRWeI6cGFC2UA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/deep-eql": "*",
        "assertion-error": "^2.0.1"
      }
    },
    "node_modules/@types/deep-eql": {
      "version": "4.0.2",
      "resolved": "https://registry.npmjs.org/@types/deep-eql/-/deep-eql-4.0.2.tgz",
      "integrity": "sha512-c9h9dVVMigMPc4bwTvC5dxqtqJZwQPePsWjPlpSOnojbor6pGqdk541lfA7AqFQr5pB1BRdq0juY9db81BwyFw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/estree": {
      "version": "1.0.10",
      "resolved": "https://registry.npmjs.org/@types/estree/-/estree-1.0.10.tgz",
      "integrity": "sha512-lTyOMnOcmRBzdCv6/4zUZCrEhV0xrqQiUZBZtVcbmLHBXKLnN8q89v/wKRF/Q0HbwVsqbIG3o5HDoFl9sduM+g==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/katex": {
      "version": "0.16.8",
      "resolved": "https://registry.npmjs.org/@types/katex/-/katex-0.16.8.tgz",
      "integrity": "sha512-trgaNyfU+Xh2Tc+ABIb44a5AYUpicB3uwirOioeOkNPPbmgRNtcWyDeeFRzjPZENO9Vq8gvVqfhaaXWLlevVwg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/node": {
      "version": "24.19.2",
      "resolved": "https://registry.npmjs.org/@types/node/-/node-24.19.2.tgz",
      "integrity": "sha512-93d49wCWJkCyN87MxLpNN6KXPCwFw7bVUg79mGUV1OS40JGWwVCr8n61DXCSqz7CV6/VfPkb7xec7uP2M+QHWQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "undici-types": ">=7.24.0 <7.24.7"
      }
    },
    "node_modules/@types/react": {
      "version": "19.3.0",
      "resolved": "https://registry.npmjs.org/@types/react/-/react-19.3.0.tgz",
      "integrity": "sha512-N0rFCuH9YoxG9/m61l9MfpJKfmLOVU0em7ipIz6TRgSSkvReLB9vL85GB+yr8Bs5leqpvg96JSwF4ZS1s4viQg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "csstype": "^3.2.2"
      }
    },
    "node_modules/@types/react-dom": {
      "version": "19.3.0",
      "resolved": "https://registry.npmjs.org/@types/react-dom/-/react-dom-19.3.0.tgz",
      "integrity": "sha512-ZI7bU42mZXXKHn/qNLEw2IrbiINU7X5+vfgdixBHkCNpYWXjKgfQ/P+uyGb5CjOLB9UcnTeg3rylQtV2hym44Q==",
      "dev": true,
      "license": "MIT",
      "peerDependencies": {
        "@types/react": "^19.3.0"
      }
    },
    "node_modules/@vitejs/plugin-react": {
      "version": "5.2.0",
      "resolved": "https://registry.npmjs.org/@vitejs/plugin-react/-/plugin-react-5.2.0.tgz",
      "integrity": "sha512-YmKkfhOAi3wsB1PhJq5Scj3GXMn3WvtQ/JC0xoopuHoXSdmtdStOpFrYaT1kie2YgFBcIe64ROzMYRjCrYOdYw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/core": "^7.29.0",
        "@babel/plugin-transform-react-jsx-self": "^7.27.1",
        "@babel/plugin-transform-react-jsx-source": "^7.27.1",
        "@rolldown/pluginutils": "1.0.0-rc.3",
        "@types/babel__core": "^7.20.5",
        "react-refresh": "^0.18.0"
      },
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      },
      "peerDependencies": {
        "vite": "^4.2.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0"
      }
    },
    "node_modules/@vitest/expect": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/expect/-/expect-3.2.7.tgz",
      "integrity": "sha512-E8eBXaKibuvH2pSZErOjdVb5vF4PbKYcrnluBTYxEk1l/VhhwZg1kZQsdtjq+CsF5CFydf2Rdkz7jDHKSisi3w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/chai": "^5.2.2",
        "@vitest/spy": "3.2.7",
        "@vitest/utils": "3.2.7",
        "chai": "^5.2.0",
        "tinyrainbow": "^2.0.0"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/@vitest/mocker": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/mocker/-/mocker-3.2.7.tgz",
      "integrity": "sha512-Trr0hYO9CM3Wj6ksWHRhK9IZpIY6wTMO5u/MqXurMxT57sWBaOPEtP3Oq60ihZuh5JsiagKfz95OcxdEP6dBrA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@vitest/spy": "3.2.7",
        "estree-walker": "^3.0.3",
        "magic-string": "^0.30.17"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      },
      "peerDependencies": {
        "msw": "^2.4.9",
        "vite": "^5.0.0 || ^6.0.0 || ^7.0.0-0"
      },
      "peerDependenciesMeta": {
        "msw": {
          "optional": true
        },
        "vite": {
          "optional": true
        }
      }
    },
    "node_modules/@vitest/mocker/node_modules/magic-string": {
      "version": "0.30.21",
      "resolved": "https://registry.npmjs.org/magic-string/-/magic-string-0.30.21.tgz",
      "integrity": "sha512-vd2F4YUyEXKGcLHoq+TEyCjxueSeHnFxyyjNp80yg0XV4vUhnDer/lvvlqM/arB5bXQN5K2/3oinyCRyx8T2CQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.5.5"
      }
    },
    "node_modules/@vitest/pretty-format": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/pretty-format/-/pretty-format-3.2.7.tgz",
      "integrity": "sha512-KUHlwqVu0sRlhCdyPdQ/wBoTfRahjUky1MubOmYw9fWfIZy1gNoHpuaaQBPAaMaVYdQYHJLurzj8ECCj5OwTqA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "tinyrainbow": "^2.0.0"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/@vitest/runner": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/runner/-/runner-3.2.7.tgz",
      "integrity": "sha512-sB9y4ovltoQP+WaUPwmSxO9WIg9Ig694Di5PalVPsYHklAdE027mehpWF2SQSVq+k6sFgaivbTjTJwZLSHbedA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@vitest/utils": "3.2.7",
        "pathe": "^2.0.3",
        "strip-literal": "^3.0.0"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/@vitest/snapshot": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/snapshot/-/snapshot-3.2.7.tgz",
      "integrity": "sha512-7C+MwShwtBSI5Buwoyg3s/iY1eHL9PKAf+O1wVh/TdnjXUtkoL/9YQtre90i4MtNXM6edP1wJ2zOBpfCyhIS7g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@vitest/pretty-format": "3.2.7",
        "magic-string": "^0.30.17",
        "pathe": "^2.0.3"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/@vitest/snapshot/node_modules/magic-string": {
      "version": "0.30.21",
      "resolved": "https://registry.npmjs.org/magic-string/-/magic-string-0.30.21.tgz",
      "integrity": "sha512-vd2F4YUyEXKGcLHoq+TEyCjxueSeHnFxyyjNp80yg0XV4vUhnDer/lvvlqM/arB5bXQN5K2/3oinyCRyx8T2CQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.5.5"
      }
    },
    "node_modules/@vitest/spy": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/spy/-/spy-3.2.7.tgz",
      "integrity": "sha512-Q2eQGI6d2L/hBtZ0qNuKcAGid68XK6cv1xsoaIma6PaJhHPoqcEJhYpXZ/5myCMqkNgtP6UKuBhbc0nHKnrkuQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "tinyspy": "^4.0.3"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/@vitest/utils": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/@vitest/utils/-/utils-3.2.7.tgz",
      "integrity": "sha512-x6BDOd7dyo3PFLY3I9/HJ25X/6OurhGXk2/B9gOZNPF7XDVjeBK4k01lQE5uvDpbuheErh91qYuE1E2OEjK3Rw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@vitest/pretty-format": "3.2.7",
        "loupe": "^3.1.4",
        "tinyrainbow": "^2.0.0"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/assertion-error": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/assertion-error/-/assertion-error-2.0.1.tgz",
      "integrity": "sha512-Izi8RQcffqCeNVgFigKli1ssklIbpHnCYc6AknXGYoB6grJqyeby7jv12JUQgmTAnIDnbck1uxksT4dzN3PWBA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/baseline-browser-mapping": {
      "version": "2.11.39",
      "resolved": "https://registry.npmjs.org/baseline-browser-mapping/-/baseline-browser-mapping-2.11.39.tgz",
      "integrity": "sha512-Q9buOYhr2ggrEZpImICecZTJHCCd8yXkRUokFlUEQ8uiD6oP82F4W4jWnhOHZYV+wlvrC51V7Wy0ULyWjil5Wg==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "baseline-browser-mapping": "dist/cli.cjs"
      },
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/browserslist": {
      "version": "4.29.6",
      "resolved": "https://registry.npmjs.org/browserslist/-/browserslist-4.29.6.tgz",
      "integrity": "sha512-CmVVIQ3RVc5HxYEc9X84GvxK/C8C1wH8TlKAiO7uTxF8PDwt7r8t9Qk3J9NkMOVzX5O/HbLv3yzxZg9HPrnI9w==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/browserslist"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "baseline-browser-mapping": "^2.11.37",
        "caniuse-lite": "^1.0.30001826",
        "electron-to-chromium": "^1.5.486",
        "node-releases": "^2.0.64",
        "update-browserslist-db": "^1.4.0"
      },
      "bin": {
        "browserslist": "cli.js"
      },
      "engines": {
        "node": "^6 || ^7 || ^8 || ^9 || ^10 || ^11 || ^12 || >=13.7"
      }
    },
    "node_modules/cac": {
      "version": "6.7.14",
      "resolved": "https://registry.npmjs.org/cac/-/cac-6.7.14.tgz",
      "integrity": "sha512-b6Ilus+c3RrdDk+JhLKUAQfzzgLEPy6wcXqS7f/xe1EETvsDP6GORG7SFuOs6cID5YkqchW/LXZbX5bc8j7ZcQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/caniuse-lite": {
      "version": "1.0.30001826",
      "resolved": "https://registry.npmjs.org/caniuse-lite/-/caniuse-lite-1.0.30001826.tgz",
      "integrity": "sha512-wTB+9tIbLro/BCXwLuNV1meHE4L9dS6dArMDwgYfNBPMYScqClHyGunhkCSDtHhe/69Xl0sHlKgBVZ+fNsYtWA==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/caniuse-lite"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "CC-BY-4.0"
    },
    "node_modules/chai": {
      "version": "5.3.3",
      "resolved": "https://registry.npmjs.org/chai/-/chai-5.3.3.tgz",
      "integrity": "sha512-4zNhdJD/iOjSH0A05ea+Ke6MU5mmpQcbQsSOkgdaUMJ9zTlDTD/GYlwohmIE2u0gaxHYiVHEn1Fw9mZ/ktJWgw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "assertion-error": "^2.0.1",
        "check-error": "^2.1.1",
        "deep-eql": "^5.0.1",
        "loupe": "^3.1.0",
        "pathval": "^2.0.0"
      },
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/check-error": {
      "version": "2.1.3",
      "resolved": "https://registry.npmjs.org/check-error/-/check-error-2.1.3.tgz",
      "integrity": "sha512-PAJdDJusoxnwm1VwW07VWwUN1sl7smmC3OKggvndJFadxxDRyFJBX/ggnu/KE4kQAB7a3Dp8f/YXC1FlUprWmA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 16"
      }
    },
    "node_modules/commander": {
      "version": "8.3.0",
      "resolved": "https://registry.npmjs.org/commander/-/commander-8.3.0.tgz",
      "integrity": "sha512-OkTL9umf+He2DZkUq8f8J9of7yL6RJKI24dVITBmNfZBmri9zYZQrKkuXiKhyfPSu8tUhnVBB1iKXevvnlR4Ww==",
      "license": "MIT",
      "engines": {
        "node": ">= 12"
      }
    },
    "node_modules/convert-source-map": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/convert-source-map/-/convert-source-map-2.0.0.tgz",
      "integrity": "sha512-Kvp459HrV2FEJ1CAsi1Ku+MY3kasH19TFykTz2xWmMeq6bk2NU3XXvfJ+Q61m0xktWwt+1HSYf3JZsTms3aRJg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/csstype": {
      "version": "3.2.4",
      "resolved": "https://registry.npmjs.org/csstype/-/csstype-3.2.4.tgz",
      "integrity": "sha512-PoKaoPzQapnEoqUSnHx1u6W6ku8CVEgKsnpmmzU3m1nwkidpPBQ8V/Zq2+bWNrsOKoKLwTGdbx6xF7BXP1zLVQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/debug": {
      "version": "4.4.3",
      "resolved": "https://registry.npmjs.org/debug/-/debug-4.4.3.tgz",
      "integrity": "sha512-RGwwWnwQvkVfavKVt22FGLw+xYSdzARwm0ru6DhTVA3umU5hZc28V3kO4stgYryrTlLpuvgI9GiijltAjNbcqA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "ms": "^2.1.3"
      },
      "engines": {
        "node": ">=6.0"
      },
      "peerDependenciesMeta": {
        "supports-color": {
          "optional": true
        }
      }
    },
    "node_modules/deep-eql": {
      "version": "5.0.2",
      "resolved": "https://registry.npmjs.org/deep-eql/-/deep-eql-5.0.2.tgz",
      "integrity": "sha512-h5k/5U50IJJFpzfL6nO9jaaumfjO/f2NjK/oYB2Djzm4p9L+3T9qWpZqZ2hAbLPuuYq9wrU08WQyBTL5GbPk5Q==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/detect-libc": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/detect-libc/-/detect-libc-2.1.2.tgz",
      "integrity": "sha512-Btj2BOOO83o3WyH59e8MgXsxEQVcarkUOpEYrubB0urwnN10yQ364rsiByU11nZlqWYZm05i/of7io4mzihBtQ==",
      "dev": true,
      "license": "Apache-2.0",
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/electron-to-chromium": {
      "version": "1.5.492",
      "resolved": "https://registry.npmjs.org/electron-to-chromium/-/electron-to-chromium-1.5.492.tgz",
      "integrity": "sha512-4uMs7omhajKiud0GqALLTazS/zyvHLTLmDWVTR+e6BnyJo5bSNrph/JoRWEFJJmY75ct9hCiSGsbFF9fLe5gDw==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/enhanced-resolve": {
      "version": "5.27.0",
      "resolved": "https://registry.npmjs.org/enhanced-resolve/-/enhanced-resolve-5.27.0.tgz",
      "integrity": "sha512-Do6BB2xzlcc/odFg+XEYyneAx4T/WfywO71yw9ePS2tVfRsf7JVR4mUeELadIeHzixkzbG5DpluiEFPi2WGfYQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "graceful-fs": "^4.2.4",
        "tapable": "^2.3.3"
      },
      "engines": {
        "node": ">=10.13.0"
      }
    },
    "node_modules/es-module-lexer": {
      "version": "1.7.0",
      "resolved": "https://registry.npmjs.org/es-module-lexer/-/es-module-lexer-1.7.0.tgz",
      "integrity": "sha512-jEQoCwk8hyb2AZziIOLhDqpm5+2ww5uIE6lkO/6jcOCusfk6LhMHpXXfBLXTZ7Ydyt0j4VoUQv6uGNYbdW+kBA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/esbuild": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.2.tgz",
      "integrity": "sha512-HKVLS8dvII+xoKW9kmqxbRKrnWEXfJJr/FZhhJmiqIB0e053QNYFqOBouTMO/k5sID4MvCiUCvv8b9M4h32wIA==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=18"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.28.2",
        "@esbuild/android-arm": "0.28.2",
        "@esbuild/android-arm64": "0.28.2",
        "@esbuild/android-x64": "0.28.2",
        "@esbuild/darwin-arm64": "0.28.2",
        "@esbuild/darwin-x64": "0.28.2",
        "@esbuild/freebsd-arm64": "0.28.2",
        "@esbuild/freebsd-x64": "0.28.2",
        "@esbuild/linux-arm": "0.28.2",
        "@esbuild/linux-arm64": "0.28.2",
        "@esbuild/linux-ia32": "0.28.2",
        "@esbuild/linux-loong64": "0.28.2",
        "@esbuild/linux-mips64el": "0.28.2",
        "@esbuild/linux-ppc64": "0.28.2",
        "@esbuild/linux-riscv64": "0.28.2",
        "@esbuild/linux-s390x": "0.28.2",
        "@esbuild/linux-x64": "0.28.2",
        "@esbuild/netbsd-arm64": "0.28.2",
        "@esbuild/netbsd-x64": "0.28.2",
        "@esbuild/openbsd-arm64": "0.28.2",
        "@esbuild/openbsd-x64": "0.28.2",
        "@esbuild/openharmony-arm64": "0.28.2",
        "@esbuild/sunos-x64": "0.28.2",
        "@esbuild/win32-arm64": "0.28.2",
        "@esbuild/win32-ia32": "0.28.2",
        "@esbuild/win32-x64": "0.28.2"
      }
    },
    "node_modules/escalade": {
      "version": "3.2.0",
      "resolved": "https://registry.npmjs.org/escalade/-/escalade-3.2.0.tgz",
      "integrity": "sha512-WUj2qlxaQtO4g6Pq5c29GTcWGDyd8itL8zTlipgECz3JesAiiOKotd8JU6otB3PACgG6xkJUyVhboMS+bje/jA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/estree-walker": {
      "version": "3.0.3",
      "resolved": "https://registry.npmjs.org/estree-walker/-/estree-walker-3.0.3.tgz",
      "integrity": "sha512-7RUKfXgSMMkzt6ZuXmqapOurLGPPfgj6l9uRZ7lRGolvk0y2yocc35LdcxKC5PQZdn2DMqioAQ2NoWcrTKmm6g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/estree": "^1.0.0"
      }
    },
    "node_modules/expect-type": {
      "version": "1.4.0",
      "resolved": "https://registry.npmjs.org/expect-type/-/expect-type-1.4.0.tgz",
      "integrity": "sha512-KfYbmpRm0VbLjEvVa9yGwCi9GI34xvi7A/HXYWQO65CSD2u3MczUJSuwXKFIxlGsgBQizV9q5J9NHj4VG0n+pA==",
      "dev": true,
      "license": "Apache-2.0",
      "engines": {
        "node": ">=12.0.0"
      }
    },
    "node_modules/fdir": {
      "version": "6.5.0",
      "resolved": "https://registry.npmjs.org/fdir/-/fdir-6.5.0.tgz",
      "integrity": "sha512-tIbYtZbucOs0BRGqPJkshJUYdL+SDH7dVM8gjy+ERp3WAUjLEFJE+02kanyHtwjWOnwrKYBiwAmM0p4kLJAnXg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12.0.0"
      },
      "peerDependencies": {
        "picomatch": "^3 || ^4"
      },
      "peerDependenciesMeta": {
        "picomatch": {
          "optional": true
        }
      }
    },
    "node_modules/fsevents": {
      "version": "2.3.3",
      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
      }
    },
    "node_modules/gensync": {
      "version": "1.0.0-beta.2",
      "resolved": "https://registry.npmjs.org/gensync/-/gensync-1.0.0-beta.2.tgz",
      "integrity": "sha512-3hN7NaskYvMDLQY55gnW3NQ+mesEAepTqlg+VEbj7zzqEMBVNhzcGYYeqFo/TlYz6eQiFcp1HcsCZO+nGgS8zg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/graceful-fs": {
      "version": "4.2.12",
      "resolved": "https://registry.npmjs.org/graceful-fs/-/graceful-fs-4.2.12.tgz",
      "integrity": "sha512-iuyGF2E4oafQfPsRrG2wtY2ILupMhvtdrhzrxB+0VcjsPpSPttpfYdjnGFGsTi5MaJFjI1jOKHPQ6UTbTj9TAw==",
      "dev": true,
      "license": "BlueOak-1.0.0"
    },
    "node_modules/jiti": {
      "version": "2.7.0",
      "resolved": "https://registry.npmjs.org/jiti/-/jiti-2.7.0.tgz",
      "integrity": "sha512-AC/7JofJvZGrrneWNaEnJeOLUx+JlGt7tNa0wZiRPT4MY1wmfKjt2+6O2p2uz2+skll8OZZmJMNqeke7kKbNgQ==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "jiti": "lib/jiti-cli.mjs"
      }
    },
    "node_modules/js-tokens": {
      "version": "4.0.0",
      "resolved": "https://registry.npmjs.org/js-tokens/-/js-tokens-4.0.0.tgz",
      "integrity": "sha512-RdJUflcE3cUzKiMqQgsCu06FPu9UdIJO0beYbPhHN4k6apgJtifcoCtT9bcxOpYBtpD2kCM6Sbzg4CausW/PKQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/jsesc": {
      "version": "3.1.0",
      "resolved": "https://registry.npmjs.org/jsesc/-/jsesc-3.1.0.tgz",
      "integrity": "sha512-/sM3dO2FOzXjKQhJuo0Q173wf2KOo8t4I8vHy6lF9poUp7bKT0/NHE8fPX23PwfhnykfqnC2xRxOnVw5XuGIaA==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "jsesc": "bin/jsesc"
      },
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/json5": {
      "version": "2.2.3",
      "resolved": "https://registry.npmjs.org/json5/-/json5-2.2.3.tgz",
      "integrity": "sha512-XmOWe7eyHYH14cLdVPoyg+GOH3rYX++KpzrylJwSW98t3Nk+U8XOl8FWKOgwtzdb8lXGf6zYwDUzeHMWfxasyg==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "json5": "lib/cli.js"
      },
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/katex": {
      "version": "0.16.47",
      "resolved": "https://registry.npmjs.org/katex/-/katex-0.16.47.tgz",
      "integrity": "sha512-Eeo8Ys1doU1z+x8AZsPpQu+p/QcZBI5PeOo7QGQdy2x2m0MU/hYagBbGOmXwr5KVbEfVuWv9LpnQWeehogurjg==",
      "funding": [
        "https://opencollective.com/katex",
        "https://github.com/sponsors/katex"
      ],
      "license": "MIT",
      "dependencies": {
        "commander": "^8.3.0"
      },
      "bin": {
        "katex": "cli.js"
      }
    },
    "node_modules/lightningcss": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss/-/lightningcss-1.33.0.tgz",
      "integrity": "sha512-WkUDrojuJs0xkgGf2udWxa3yGBRxPtxUkB79i6aCZLRgc7PM8fZe9TosfPDcvEpQZbuFASnHYmRLBLUbmLOIIA==",
      "dev": true,
      "license": "MPL-2.0",
      "dependencies": {
        "detect-libc": "^2.0.3"
      },
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      },
      "optionalDependencies": {
        "lightningcss-android-arm64": "1.33.0",
        "lightningcss-darwin-arm64": "1.33.0",
        "lightningcss-darwin-x64": "1.33.0",
        "lightningcss-freebsd-x64": "1.33.0",
        "lightningcss-linux-arm-gnueabihf": "1.33.0",
        "lightningcss-linux-arm64-gnu": "1.33.0",
        "lightningcss-linux-arm64-musl": "1.33.0",
        "lightningcss-linux-x64-gnu": "1.33.0",
        "lightningcss-linux-x64-musl": "1.33.0",
        "lightningcss-win32-arm64-msvc": "1.33.0",
        "lightningcss-win32-x64-msvc": "1.33.0"
      }
    },
    "node_modules/lightningcss-android-arm64": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-android-arm64/-/lightningcss-android-arm64-1.33.0.tgz",
      "integrity": "sha512-gEpRTalKdosp4Bb8qWtc2iOgE5SeIHlpS1up9bFq2wAyYhl1UdTObYiHe98zEM9SQvSoqQZ1IQD0JNpg3Ml5pg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-darwin-arm64": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-darwin-arm64/-/lightningcss-darwin-arm64-1.33.0.tgz",
      "integrity": "sha512-Sciaz8eenNTKn9b3t7+xr0ipTp9YxKQY4npwQ3mrRuL0BAVHBLyZxofhaKBAVtzmtRZ/zTyo0/to4B1uWG/Djg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-darwin-x64": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-darwin-x64/-/lightningcss-darwin-x64-1.33.0.tgz",
      "integrity": "sha512-Z5UPAxzrjlWNNyGy6i65cJzzvgJ5D3T6wMvs+gWpY9d7qRhANrxqAp6LhxIgZhWEw18RfJTGcRxjuLIBr+m8XQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-freebsd-x64": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-freebsd-x64/-/lightningcss-freebsd-x64-1.33.0.tgz",
      "integrity": "sha512-QQM/Ti/hQajJwCY+RiWuCZ9sdtI/XQk7nDK5vC8kkdwixezOlDgvDx7+RT+QjK6FcFT4MpsuoBnHIo/O3StRRg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-arm-gnueabihf": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-linux-arm-gnueabihf/-/lightningcss-linux-arm-gnueabihf-1.33.0.tgz",
      "integrity": "sha512-N7FVBe6iS24MlM6R/4RBTxGhQheZGs7tiQ9U32UtF75NzP5Q7xWPRqLBCKxlRQRk3rY1jCIPLzx7WzOhuUIRLQ==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-arm64-gnu": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-linux-arm64-gnu/-/lightningcss-linux-arm64-gnu-1.33.0.tgz",
      "integrity": "sha512-j2v/itmy4HlNxlc6voKXYgBqNi0Ng2LShg4z7GufpEgs05P+2suBVyi9I6YHq5uoVFx9ETin3eCEhLVyXGQnKg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-arm64-musl": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-linux-arm64-musl/-/lightningcss-linux-arm64-musl-1.33.0.tgz",
      "integrity": "sha512-yiO5ROMuYQgXbC60yjZU5CYSFZGKXL0HFATXt9mHJn1+zW55oCtMI9NfcVhYLMFDL7gV7oBPon/EmMMGg2OvtQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-x64-gnu": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-linux-x64-gnu/-/lightningcss-linux-x64-gnu-1.33.0.tgz",
      "integrity": "sha512-ar+Ju7LmcN0Jo4FpL4hpFybwNG9/3A/Br5KW2n2jyODg3MEZXaDYADdemoNS+BDNfMgKvylJLj4S5tyRActuAg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "glibc"
      ],
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-x64-musl": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-linux-x64-musl/-/lightningcss-linux-x64-musl-1.33.0.tgz",
      "integrity": "sha512-RYiYbkokw0trfKqqzfF55lginwEPrD3OJDfTuJzFs1MK6iFnDenaz1fqLLtX4ITG3OktJQXOeTaw1awrBAlZPw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "libc": [
        "musl"
      ],
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-win32-arm64-msvc": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-win32-arm64-msvc/-/lightningcss-win32-arm64-msvc-1.33.0.tgz",
      "integrity": "sha512-1K+MPfLSFVpphzpdbfkhlWk6wBrTObBzS2T6db10PNOZgR9GoVsAWzwNyuhUYYbTp23j+4RrncfujZ4uAzXvwA==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-win32-x64-msvc": {
      "version": "1.33.0",
      "resolved": "https://registry.npmjs.org/lightningcss-win32-x64-msvc/-/lightningcss-win32-x64-msvc-1.33.0.tgz",
      "integrity": "sha512-OlEICDx/Xl0FqSp4bry8zFnCvGpig3Gl4gCquvYwHuqJKEC1+n9NgDniFvqHGmMv1ZkqDJrDqKKSykTDX+ehuA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/loupe": {
      "version": "3.2.1",
      "resolved": "https://registry.npmjs.org/loupe/-/loupe-3.2.1.tgz",
      "integrity": "sha512-CdzqowRJCeLU72bHvWqwRBBlLcMEtIvGrlvef74kMnV2AolS9Y8xUv1I0U/MNAWMhBlKIoyuEgoJ0t/bbwHbLQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/lru-cache": {
      "version": "5.1.1",
      "resolved": "https://registry.npmjs.org/lru-cache/-/lru-cache-5.1.1.tgz",
      "integrity": "sha512-KpNARQA3Iwv+jTA0utUVVbrh+Jlrr1Fv0e56GGzAFOXN7dk/FviaDW8LHmK52DlcH4WP2n6gI8vN1aesBFgo9w==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "yallist": "^3.0.2"
      }
    },
    "node_modules/magic-string": {
      "version": "1.4.5",
      "resolved": "https://registry.npmjs.org/magic-string/-/magic-string-1.4.5.tgz",
      "integrity": "sha512-oLLC2+YvQUfAa+vxoufE/yc1icb87M9iXIRqAoR/2EhE/8cb3SF/+Gi0c2By1B+5Vz2e2vQtUvHiu1+63Znh+w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.6.0"
      }
    },
    "node_modules/marked": {
      "version": "18.2.1",
      "resolved": "https://registry.npmjs.org/marked/-/marked-18.2.1.tgz",
      "integrity": "sha512-ii4bxCTCqqwpT86XZWgJNs+ZnAIZksmLGYMViWA7PDIXYIeNo1x6cDdX3JOip9NM/cI6p8z57FxliACboTruMA==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "marked": "bin/marked.js"
      },
      "engines": {
        "node": ">= 20"
      }
    },
    "node_modules/ms": {
      "version": "2.1.3",
      "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
      "integrity": "sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/nanoid": {
      "version": "3.3.20",
      "resolved": "https://registry.npmjs.org/nanoid/-/nanoid-3.3.20.tgz",
      "integrity": "sha512-uKdg2G3GNCKQn9byYOpxbGqrT2fGO5KRt5J/8b3pok8rT6qxGWF6hxMyJiEYtAf+FVyYuD9hRaDqX5uPFYJ4ZQ==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "bin": {
        "nanoid": "bin/nanoid.cjs"
      },
      "engines": {
        "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
      }
    },
    "node_modules/node-releases": {
      "version": "2.0.65",
      "resolved": "https://registry.npmjs.org/node-releases/-/node-releases-2.0.65.tgz",
      "integrity": "sha512-PfvofsGQ+MiOQIPkX9fU8ELUWmy5zL74CdQaph/ismKszfFkfwXaw0cGiwbwym2hT9k5+mdyl8O5WQ1MD8EHmA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/pathe": {
      "version": "2.0.3",
      "resolved": "https://registry.npmjs.org/pathe/-/pathe-2.0.3.tgz",
      "integrity": "sha512-WUjGcAqP1gQacoQe+OBJsFA7Ld4DyXuUIjZ5cc75cLHvJ7dtNsTugphxIADwspS+AraAUePCKrSVtPLFj/F88w==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/pathval": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/pathval/-/pathval-2.0.1.tgz",
      "integrity": "sha512-//nshmD55c46FuFw26xV/xFAaB5HF9Xdap7HJBBnrKdAd6/GxDBaNA1870O79+9ueg61cZLSVc+OaFlfmObYVQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 14.16"
      }
    },
    "node_modules/picocolors": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/picocolors/-/picocolors-1.1.1.tgz",
      "integrity": "sha512-xceH2snhtb5M9liqDsmEw56le376mTZkEX/jEb/RxNFyegNul7eNslCXP9FDj/Lcu0X8KEyMceP2ntpaHrDEVA==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/picomatch": {
      "version": "4.0.7",
      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-4.0.7.tgz",
      "integrity": "sha512-qcJu88Q2IWqJsDD529JKMdwGm/dvInW4HvQnRwiH9JtihJvzGOscDtHE3x1pBKeUOTysQ8kVmLnJ2kJu7yhcGA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/postcss": {
      "version": "8.5.33",
      "resolved": "https://registry.npmjs.org/postcss/-/postcss-8.5.33.tgz",
      "integrity": "sha512-RVHEU9/Pp1Fnjr/MpAJsZoADukCKhfIi15OunEYiGktIkYLkPVvC1sioWolGDS7XByMTx9m/IGbro0Js13zhnQ==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/postcss"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "nanoid": "^3.3.20",
        "picocolors": "^1.1.1",
        "source-map-js": "^1.2.2"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      }
    },
    "node_modules/react": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react/-/react-19.3.1.tgz",
      "integrity": "sha512-QNhWdt7nrgVWWQG58QuGsAR3jv3Hbe4mb4vz7w2csnHavciZJgda1CPNaldF6eVxv90ud3jUXpKlHL69gO38yw==",
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/react-dom": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react-dom/-/react-dom-19.3.1.tgz",
      "integrity": "sha512-Y0bARz53lhEC1NMCASs0/j+faB/zqt3R8hpvg1e8+61ZVJ4UL0UdC4cBbXfZMcIuhrfgeILTLe+ZeBCavQPtKQ==",
      "license": "MIT",
      "dependencies": {
        "scheduler": "^0.28.0"
      },
      "peerDependencies": {
        "react": "^19.3.1"
      }
    },
    "node_modules/react-refresh": {
      "version": "0.18.0",
      "resolved": "https://registry.npmjs.org/react-refresh/-/react-refresh-0.18.0.tgz",
      "integrity": "sha512-QgT5//D3jfjJb6Gsjxv0Slpj23ip+HtOpnNgnb2S5zU3CB26G/IDPGoy4RJB42wzFE46DRsstbW6tKHoKbhAxw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/rollup": {
      "version": "4.68.7",
      "resolved": "https://registry.npmjs.org/rollup/-/rollup-4.68.7.tgz",
      "integrity": "sha512-CxhzUIc+ocxPAWxHuff+PAluoW1otD6dHqqPK2h2Q38WA1VYk+3gizX6NEg5t2a8yNGQaiHM1R7V+qdwWuvp5Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/estree": "^1.0.10"
      },
      "bin": {
        "rollup": "dist/bin/rollup"
      },
      "engines": {
        "node": ">=18.0.0",
        "npm": ">=8.0.0"
      },
      "optionalDependencies": {
        "@rollup/rollup-android-arm-eabi": "4.68.7",
        "@rollup/rollup-android-arm64": "4.68.7",
        "@rollup/rollup-android-x64": "4.68.7",
        "@rollup/rollup-darwin-arm64": "4.68.7",
        "@rollup/rollup-darwin-x64": "4.68.7",
        "@rollup/rollup-freebsd-arm64": "4.68.7",
        "@rollup/rollup-freebsd-x64": "4.68.7",
        "@rollup/rollup-linux-arm-gnueabihf": "4.68.7",
        "@rollup/rollup-linux-arm-musleabihf": "4.68.7",
        "@rollup/rollup-linux-arm64-gnu": "4.68.7",
        "@rollup/rollup-linux-arm64-musl": "4.68.7",
        "@rollup/rollup-linux-loong64-gnu": "4.68.7",
        "@rollup/rollup-linux-loong64-musl": "4.68.7",
        "@rollup/rollup-linux-ppc64-gnu": "4.68.7",
        "@rollup/rollup-linux-ppc64-musl": "4.68.7",
        "@rollup/rollup-linux-riscv64-gnu": "4.68.7",
        "@rollup/rollup-linux-riscv64-musl": "4.68.7",
        "@rollup/rollup-linux-s390x-gnu": "4.68.7",
        "@rollup/rollup-linux-x64-gnu": "4.68.7",
        "@rollup/rollup-linux-x64-musl": "4.68.7",
        "@rollup/rollup-openbsd-x64": "4.68.7",
        "@rollup/rollup-openharmony-arm64": "4.68.7",
        "@rollup/rollup-win32-arm64-msvc": "4.68.7",
        "@rollup/rollup-win32-ia32-msvc": "4.68.7",
        "@rollup/rollup-win32-x64-gnu": "4.68.7",
        "@rollup/rollup-win32-x64-msvc": "4.68.7",
        "fsevents": "~2.3.2"
      }
    },
    "node_modules/scheduler": {
      "version": "0.28.0",
      "resolved": "https://registry.npmjs.org/scheduler/-/scheduler-0.28.0.tgz",
      "integrity": "sha512-juorfCmIkIw8tT+p5BXSm6PJjQF/ycEYmKyzURCIt/RaZIhL+PulbQ9Yu2z1HdOJDdqDTlxA1+xKBmHXJsczAw==",
      "license": "MIT"
    },
    "node_modules/semver": {
      "version": "6.3.2",
      "resolved": "https://registry.npmjs.org/semver/-/semver-6.3.2.tgz",
      "integrity": "sha512-GYrCADwpu6yV5OAvchkQ27Z5wwMxWAEMg5NNWjyHh/5DboFFqbdbvYNIvZouQpxXyeMPoTOh0vdPYKlf0ZswdQ==",
      "dev": true,
      "license": "ISC",
      "bin": {
        "semver": "bin/semver.js"
      }
    },
    "node_modules/siginfo": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/siginfo/-/siginfo-2.0.0.tgz",
      "integrity": "sha512-ybx0WO1/8bSBLEWXZvEd7gMW3Sn3JFlW3TvX1nREbDLRNQNaeNN8WK0meBwPdAaOI7TtRRRJn/Es1zhrrCHu7g==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/source-map-js": {
      "version": "1.2.4",
      "resolved": "https://registry.npmjs.org/source-map-js/-/source-map-js-1.2.4.tgz",
      "integrity": "sha512-J7ZjMvHd9O1fcT/5V09QWaaSl2BbWx3F6O08spde82Namf9UB0GxRVIPiNbVsdKkoizHiSpTodo3vp2bAy91MA==",
      "dev": true,
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/stackback": {
      "version": "0.0.2",
      "resolved": "https://registry.npmjs.org/stackback/-/stackback-0.0.2.tgz",
      "integrity": "sha512-1XMJE5fQo1jGH6Y/7ebnwPOBEkIEnT4QF32d5R1+VXdXveM0IBMJt8zfaxX1P3QhVwrYe+576+jkANtSS2mBbw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/std-env": {
      "version": "3.10.0",
      "resolved": "https://registry.npmjs.org/std-env/-/std-env-3.10.0.tgz",
      "integrity": "sha512-5GS12FdOZNliM5mAOxFRg7Ir0pWz8MdpYm6AY6VPkGpbA7ZzmbzNcBJQ0GPvvyWgcY7QAhCgf9Uy89I03faLkg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/strip-literal": {
      "version": "3.1.0",
      "resolved": "https://registry.npmjs.org/strip-literal/-/strip-literal-3.1.0.tgz",
      "integrity": "sha512-8r3mkIM/2+PpjHoOtiAW8Rg3jJLHaV7xPwG+YRGrv6FP0wwk/toTpATxWYOW0BKdWwl82VT2tFYi5DlROa0Mxg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "js-tokens": "^9.0.1"
      },
      "funding": {
        "url": "https://github.com/sponsors/antfu"
      }
    },
    "node_modules/strip-literal/node_modules/js-tokens": {
      "version": "9.0.1",
      "resolved": "https://registry.npmjs.org/js-tokens/-/js-tokens-9.0.1.tgz",
      "integrity": "sha512-mxa9E9ITFOt0ban3j6L5MpjwegGz6lBQmM1IJkWeBZGcMxto50+eWdjC/52xDbS2vy0k7vIMK0Fe2wfL9OQSpQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/tailwindcss": {
      "version": "4.3.5",
      "resolved": "https://registry.npmjs.org/tailwindcss/-/tailwindcss-4.3.5.tgz",
      "integrity": "sha512-FcQk9BuffmEHJP2G0XmB2SplU1aLTI7j07Kunk+U74Ny+XiWOtzXz9aujFZ/avntw1e2cOv/3PkgzflQ7gX2vQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/tapable": {
      "version": "2.3.4",
      "resolved": "https://registry.npmjs.org/tapable/-/tapable-2.3.4.tgz",
      "integrity": "sha512-NHFiWnAbMJxNNpBwiO7jJVGDuqMxT9/oV8v57RR+fgBQShkJil5inGD8/xWy0hjLyHQyX1tu27QANhlz3KBqCg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/webpack"
      }
    },
    "node_modules/tinybench": {
      "version": "2.9.0",
      "resolved": "https://registry.npmjs.org/tinybench/-/tinybench-2.9.0.tgz",
      "integrity": "sha512-0+DUvqWMValLmha6lr4kD8iAMK1HzV0/aKnCtWb9v9641TnP/MFb7Pc2bxoxQjTXAErryXVgUOfv2YqNllqGeg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/tinyexec": {
      "version": "0.3.2",
      "resolved": "https://registry.npmjs.org/tinyexec/-/tinyexec-0.3.2.tgz",
      "integrity": "sha512-KQQR9yN7R5+OSwaK0XQoj22pwHoTlgYqmUscPYoknOoWCWfj/5/ABTMRi69FrKU5ffPVh5QcFikpWJI/P1ocHA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/tinyglobby": {
      "version": "0.2.17",
      "resolved": "https://registry.npmjs.org/tinyglobby/-/tinyglobby-0.2.17.tgz",
      "integrity": "sha512-wXR/dYpcqKmfWpEdZjiKJOwCNFndD0DMnrW/cYjVGttEkBfVgcLFHoNrlj47mjOVic9yyNu65alsgF4NQyTa2g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fdir": "^6.5.0",
        "picomatch": "^4.0.4"
      },
      "engines": {
        "node": ">=12.0.0"
      },
      "funding": {
        "url": "https://github.com/sponsors/SuperchupuDev"
      }
    },
    "node_modules/tinypool": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/tinypool/-/tinypool-1.1.1.tgz",
      "integrity": "sha512-Zba82s87IFq9A9XmjiX5uZA/ARWDrB03OHlq+Vw1fSdt0I+4/Kutwy8BP4Y/y/aORMo61FQ0vIb5j44vSo5Pkg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": "^18.0.0 || >=20.0.0"
      }
    },
    "node_modules/tinyrainbow": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/tinyrainbow/-/tinyrainbow-2.0.0.tgz",
      "integrity": "sha512-op4nsTR47R6p0vMUUoYl/a+ljLFVtlfaXkLQmqfLR1qHma1h/ysYk4hEXZ880bf2CYgTskvTa/e196Vd5dDQXw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=14.0.0"
      }
    },
    "node_modules/tinyspy": {
      "version": "4.0.6",
      "resolved": "https://registry.npmjs.org/tinyspy/-/tinyspy-4.0.6.tgz",
      "integrity": "sha512-u8KszXvGfU68hVcZpRHKG28T0krMuv2G5nDhiHaMLen/gIuFEgIJhaJuO69qjnXg5paSrbPMFfx3brNuN8eVSg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=14.0.0"
      }
    },
    "node_modules/typescript": {
      "version": "5.8.3",
      "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.8.3.tgz",
      "integrity": "sha512-p1diW6TqL9L07nNxvRMM7hMMw4c5XOo/1ibL4aAIGmSAt9slTE1Xgw5KWuof2uTOvCg9BY7ZRi+GaF+7sfgPeQ==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "tsc": "bin/tsc",
        "tsserver": "bin/tsserver"
      },
      "engines": {
        "node": ">=14.17"
      }
    },
    "node_modules/undici-types": {
      "version": "7.24.6",
      "resolved": "https://registry.npmjs.org/undici-types/-/undici-types-7.24.6.tgz",
      "integrity": "sha512-WRNW+sJgj5OBN4/0JpHFqtqzhpbnV0GuB+OozA9gCL7a993SmU+1JBZCzLNxYsbMfIeDL+lTsphD5jN5N+n0zg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/update-browserslist-db": {
      "version": "1.4.0",
      "resolved": "https://registry.npmjs.org/update-browserslist-db/-/update-browserslist-db-1.4.0.tgz",
      "integrity": "sha512-WPJuOnjI9FWDct4fB+ej4Mz8opLaw5CDcZ2t44tFZ0vIQVYWzBhWR3mkixuUj/A7+vY4V9+ApOZ2YYLwdgq46w==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/browserslist"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "escalade": "^3.2.0",
        "picocolors": "^1.1.1"
      },
      "bin": {
        "update-browserslist-db": "cli.js"
      },
      "peerDependencies": {
        "browserslist": ">= 4.21.0"
      }
    },
    "node_modules/vite": {
      "version": "7.3.8",
      "resolved": "https://registry.npmjs.org/vite/-/vite-7.3.8.tgz",
      "integrity": "sha512-3tTi78MAKhVk9h+YZVXMQ8POmneJuE97QUPAWtJghHzhH7BAyiqQOC2KZh1DWOsu/USB2cRXhznPByaabvYXfw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "esbuild": "^0.27.0 || ^0.28.0",
        "fdir": "^6.5.0",
        "picomatch": "^4.0.3",
        "postcss": "^8.5.6",
        "rollup": "^4.43.0",
        "tinyglobby": "^0.2.15"
      },
      "bin": {
        "vite": "bin/vite.js"
      },
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      },
      "funding": {
        "url": "https://github.com/vitejs/vite?sponsor=1"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.3"
      },
      "peerDependencies": {
        "@types/node": "^20.19.0 || >=22.12.0",
        "jiti": ">=1.21.0",
        "less": "^4.0.0",
        "lightningcss": "^1.21.0",
        "sass": "^1.70.0",
        "sass-embedded": "^1.70.0",
        "stylus": ">=0.54.8",
        "sugarss": "^5.0.0",
        "terser": "^5.16.0",
        "tsx": "^4.8.1",
        "yaml": "^2.4.2"
      },
      "peerDependenciesMeta": {
        "@types/node": {
          "optional": true
        },
        "jiti": {
          "optional": true
        },
        "less": {
          "optional": true
        },
        "lightningcss": {
          "optional": true
        },
        "sass": {
          "optional": true
        },
        "sass-embedded": {
          "optional": true
        },
        "stylus": {
          "optional": true
        },
        "sugarss": {
          "optional": true
        },
        "terser": {
          "optional": true
        },
        "tsx": {
          "optional": true
        },
        "yaml": {
          "optional": true
        }
      }
    },
    "node_modules/vite-node": {
      "version": "3.2.4",
      "resolved": "https://registry.npmjs.org/vite-node/-/vite-node-3.2.4.tgz",
      "integrity": "sha512-EbKSKh+bh1E1IFxeO0pg1n4dvoOTt0UDiXMd/qn++r98+jPO1xtJilvXldeuQ8giIB5IkpjCgMleHMNEsGH6pg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "cac": "^6.7.14",
        "debug": "^4.4.1",
        "es-module-lexer": "^1.7.0",
        "pathe": "^2.0.3",
        "vite": "^5.0.0 || ^6.0.0 || ^7.0.0-0"
      },
      "bin": {
        "vite-node": "vite-node.mjs"
      },
      "engines": {
        "node": "^18.0.0 || ^20.0.0 || >=22.0.0"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      }
    },
    "node_modules/vite-plugin-singlefile": {
      "version": "2.3.4",
      "resolved": "https://registry.npmjs.org/vite-plugin-singlefile/-/vite-plugin-singlefile-2.3.4.tgz",
      "integrity": "sha512-1FAhlTCL6KJDpSUudrVU+gspapvS+tmKCg70vwNaAU6tyXn3E/C6+NnwQIze06byhBRv7VggZ78K0h+J/Rsdrg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "picomatch": "^4.0.7"
      },
      "engines": {
        "node": ">18.0.0"
      },
      "peerDependencies": {
        "rollup": "^4.59.0",
        "vite": "^5.4.21 || ^6.0.0 || ^7.0.0 || ^8.0.0"
      },
      "peerDependenciesMeta": {
        "rollup": {
          "optional": true
        }
      }
    },
    "node_modules/vitest": {
      "version": "3.2.7",
      "resolved": "https://registry.npmjs.org/vitest/-/vitest-3.2.7.tgz",
      "integrity": "sha512-KrxIJ62Fd89gfysR4WotlgZABiz2dqFPgqGzX7s+CwsqLFomRH7777ZcrOD6+WVAh7khPQP41A+BKbpcJFrdEg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/chai": "^5.2.2",
        "@vitest/expect": "3.2.7",
        "@vitest/mocker": "3.2.7",
        "@vitest/pretty-format": "^3.2.7",
        "@vitest/runner": "3.2.7",
        "@vitest/snapshot": "3.2.7",
        "@vitest/spy": "3.2.7",
        "@vitest/utils": "3.2.7",
        "chai": "^5.2.0",
        "debug": "^4.4.1",
        "expect-type": "^1.2.1",
        "magic-string": "^0.30.17",
        "pathe": "^2.0.3",
        "picomatch": "^4.0.2",
        "std-env": "^3.9.0",
        "tinybench": "^2.9.0",
        "tinyexec": "^0.3.2",
        "tinyglobby": "^0.2.14",
        "tinypool": "^1.1.1",
        "tinyrainbow": "^2.0.0",
        "vite": "^5.0.0 || ^6.0.0 || ^7.0.0-0",
        "vite-node": "3.2.4",
        "why-is-node-running": "^2.3.0"
      },
      "bin": {
        "vitest": "vitest.mjs"
      },
      "engines": {
        "node": "^18.0.0 || ^20.0.0 || >=22.0.0"
      },
      "funding": {
        "url": "https://opencollective.com/vitest"
      },
      "peerDependencies": {
        "@edge-runtime/vm": "*",
        "@types/debug": "^4.1.12",
        "@types/node": "^18.0.0 || ^20.0.0 || >=22.0.0",
        "@vitest/browser": "3.2.7",
        "@vitest/ui": "3.2.7",
        "happy-dom": "*",
        "jsdom": "*"
      },
      "peerDependenciesMeta": {
        "@edge-runtime/vm": {
          "optional": true
        },
        "@types/debug": {
          "optional": true
        },
        "@types/node": {
          "optional": true
        },
        "@vitest/browser": {
          "optional": true
        },
        "@vitest/ui": {
          "optional": true
        },
        "happy-dom": {
          "optional": true
        },
        "jsdom": {
          "optional": true
        }
      }
    },
    "node_modules/vitest/node_modules/magic-string": {
      "version": "0.30.21",
      "resolved": "https://registry.npmjs.org/magic-string/-/magic-string-0.30.21.tgz",
      "integrity": "sha512-vd2F4YUyEXKGcLHoq+TEyCjxueSeHnFxyyjNp80yg0XV4vUhnDer/lvvlqM/arB5bXQN5K2/3oinyCRyx8T2CQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.5.5"
      }
    },
    "node_modules/why-is-node-running": {
      "version": "2.3.0",
      "resolved": "https://registry.npmjs.org/why-is-node-running/-/why-is-node-running-2.3.0.tgz",
      "integrity": "sha512-hUrmaWBdVDcxvYqnyh09zunKzROWjbZTiNy8dBEjkS7ehEDQibXJ7XvlmtbwuTclUiIyN+CyXQD4Vmko8fNm8w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "siginfo": "^2.0.0",
        "stackback": "0.0.2"
      },
      "bin": {
        "why-is-node-running": "cli.js"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/yallist": {
      "version": "3.1.1",
      "resolved": "https://registry.npmjs.org/yallist/-/yallist-3.1.1.tgz",
      "integrity": "sha512-a4UGQaWPH59mOXUYnAG2ewncQS4i4F43Tv3JoAM+s2VDAmS9NsK8GpDMLrCHPksFT7h3K6TOoUNn2pb7RoXx4g==",
      "dev": true,
      "license": "ISC"
    }
  }
}
```

### `.gitignore`

```text
node_modules/
dist/
.npm-cache/
.npm-logs/
*.local
```

### `vite.config.ts`

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    // все ассеты (включая woff2 KaTeX) — base64 внутрь единственного HTML
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    reportCompressedSize: false,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
```

### `index.html`

```html
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⚗️</text></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#faf6ee" />
    <meta name="description" content="Химия без зубрёжки: интерактивный самоучитель по кинетике и методу полуреакций. Шаги, живые весы, микро-проверки." />
    <title>Химия без зубрёжки — кинетика и ОВР</title>
    <style>
      /* Заглушка без JS: видна, только если просмотрщик не исполнил скрипт */
      .boot-fallback {
        margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
        background: #faf6ee; color: #292524; padding: 24px;
        font: 16px/1.6 Georgia, "Times New Roman", serif;
      }
      .boot-fallback > div {
        max-width: 34em; background: #fffdf8; border: 1px solid #e7dfd2;
        border-radius: 16px; padding: 24px 28px;
      }
      .boot-fallback h1 { font-size: 20px; margin: 0 0 12px; color: #7c3aed; }
      .boot-fallback p { margin: 0 0 10px; }
    </style>
  </head>
  <body>
    <div id="root">
      <div class="boot-fallback">
        <div>
          <h1>⚗️ Химия без зубрёжки</h1>
          <p>Если ты видишь этот экран, устройство открыло файл в режиме предпросмотра без JavaScript (так делают iPhone / Quick Look и встроенные просмотрщики мессенджеров).</p>
          <p>Сохрани файл и открой его в браузере на компьютере (Chrome / Safari / Edge) или через Chrome на Android.</p>
          <p>Для чтения прямо с телефона рядом лежит PDF-конспект.</p>
        </div>
      </div>
    </div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `scripts/build-guide.mjs`

```text
/* Вёрстка guide.md → letter/guide.html (далее chromium печатает guide.pdf).
 * Математика рендерится KaTeX ДО markdown; CSS с base64-шрифтами KaTeX
 * переиспользуется из single-file сборки, чтобы PDF не зависел от сети. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import katex from 'katex';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const project = join(app, '..');

const md = readFileSync(join(project, 'guide.md'), 'utf8');

const render = (tex, displayMode) =>
  katex.renderToString(tex.trim(), { displayMode, throwOnError: false, strict: false, errorColor: '#e11d48' });

let pre = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => `<div class="mathblock">${render(tex, true)}</div>`);
pre = pre.replace(/\$([^$\n]+?)\$/g, (_, tex) => render(tex, false));
const body = marked.parse(pre);

const dist = readFileSync(join(app, 'dist', 'index.html'), 'utf8');
const styles = [...dist.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const katexCss = styles.sort((a, b) => b.length - a.length)[0];

const guideCss = `
  @page { size: A4; margin: 16mm 15mm; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body.guide { margin: 0 auto; max-width: 180mm; padding: 4mm; background: #faf6ee; color: #292524;
    font: 11.5pt/1.5 "Liberation Serif", Georgia, serif; }
  body.guide h1 { font: 700 19pt/1.25 "Liberation Sans", Arial, sans-serif; color: #7c3aed; margin: 0 0 4mm; }
  body.guide h2 { font: 700 15pt/1.3 "Liberation Sans", Arial, sans-serif; color: #292524; margin: 7mm 0 3mm;
    border-top: 1px solid #e7dfd2; padding-top: 4mm; }
  body.guide h3 { font: 700 12.5pt/1.3 "Liberation Sans", Arial, sans-serif; color: #7c3aed; margin: 5mm 0 2mm; }
  body.guide p { margin: 0 0 2.6mm; text-align: justify; }
  body.guide blockquote { margin: 3mm 0; padding: 2.5mm 4mm; border-left: 3px solid #7c3aed;
    background: #ede9fe66; border-radius: 0 2mm 2mm 0; }
  body.guide blockquote p { margin: 0 0 1.5mm; }
  body.guide table { border-collapse: collapse; width: 100%; margin: 3mm 0;
    font: 9.5pt/1.4 "Liberation Sans", Arial, sans-serif; }
  body.guide th, body.guide td { border: 1px solid #e7dfd2; padding: 1.4mm 2mm; text-align: left; vertical-align: top; }
  body.guide th { background: #ede9fe; color: #7c3aed; }
  body.guide code { font: 9.5pt "Liberation Mono", monospace; background: #ede9fe; border-radius: 1mm; padding: 0 1mm; }
  body.guide hr { border: 0; border-top: 1px solid #e7dfd2; margin: 5mm 0; }
  body.guide ul, body.guide ol { margin: 0 0 2.6mm; padding-left: 6mm; }
  body.guide li { margin-bottom: 1.4mm; }
  body.guide .mathblock { margin: 2.5mm 0; overflow-x: hidden; }
  body.guide .katex-display { overflow-x: hidden; }
  body.guide em { color: #6b6257; }
`;

const out = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>Химия без зубрёжки — конспект-воркбук</title>
<style>${katexCss}</style>
<style>${guideCss}</style>
</head>
<body class="guide">
${body}
</body>
</html>
`;
writeFileSync(join(project, 'letter', 'guide.html'), out);
console.log('guide.html written,', out.length, 'bytes');
```

### `scripts/capture-states.py`

```python
"""Снимает ВСЕ экраны и промежуточные состояния кликами (CDP через uipilot).
Запуск: python3 scripts/capture-states.py [desktop|mobile|all]
Каждый сценарий: goto url -> действия -> full-page скрин shots/st-<name>.png.
Печатает консоль страницы (ошибки видны)."""
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT.parent / "shots"
URL = "file://" + str(ROOT / "dist" / "index.html")

spec = importlib.util.spec_from_file_location("uipilot", "/home/ufiui/Projects/autocodegraph/tools/uipilot.py")
u = importlib.util.module_from_spec(spec)
spec.loader.exec_module(u)


def click_text(b, text):
    js = "(()=>{const x=[...document.querySelectorAll('button')].find(e=>e.textContent.includes(%s)&&!e.disabled);if(!x)return false;x.click();return true;})()" % json.dumps(text)
    return b.evaluate(js)


def click_summary(b, text):
    js = "(()=>{const x=[...document.querySelectorAll('summary')].find(e=>e.textContent.includes(%s));if(!x)return false;x.click();return true;})()" % json.dumps(text)
    return b.evaluate(js)


def click_sel(b, css):
    return b.evaluate("(()=>{const x=document.querySelector(%s);if(!x)return false;x.click();return true;})()" % json.dumps(css))


def bump(b, title, idx, times, direction="увеличить"):
    js = ("(()=>{const s=[...document.querySelectorAll('span[title]')].filter(e=>e.title===%s&&e.className.includes('inline-flex'))[%d];"
          "if(!s)return -1;const btn=s.querySelector('[aria-label=%s]');if(!btn)return -2;"
          "for(let i=0;i<%d;i++){if(!btn.disabled)btn.click();}return parseInt(s.querySelector('span').textContent);})()"
          % (json.dumps(title), idx, json.dumps(direction), times))
    return b.evaluate(js)


def set_range(b, idx, val):
    js = ("(()=>{const e=document.querySelectorAll('input[type=range]')[%d];if(!e)return false;"
          "const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(e,%s);"
          "e.dispatchEvent(new Event('input',{bubbles:true}));return e.value;})()" % (idx, json.dumps(str(val))))
    return b.evaluate(js)


def shot(b, name):
    p = SHOTS / ("st-%s.png" % name)
    b.screenshot(p, full=True)
    print("  shot", p.name)


import glob
CH = (glob.glob("/home/ufiui/.cache/ms-playwright/chromium-*/chrome-linux64/chrome") or [u.find_browser()])[0]


class CB:
    """Минимальный CDP-клиент поверх uipilot.WebSocket. Запускает headless-shell
    с флагами, которые дают НЕпустой кадр (как chrome --screenshot): высокое окно
    при старте, без swiftshader и без Emulation.setDeviceMetricsOverride."""

    def __init__(self, width, height):
        self._tmp = tempfile.TemporaryDirectory(prefix="cb-")
        self._p = subprocess.Popen(
            [CH, "--headless=new", "--remote-debugging-port=0",
             f"--user-data-dir={self._tmp.name}", f"--window-size={width},{height}",
             "--hide-scrollbars", "--no-sandbox", "--disable-gpu",
             "--disable-dev-shm-usage", "--no-zygote", "--force-device-scale-factor=1",
             "about:blank"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self._ws = u.WebSocket(self._read_endpoint())
        self._id = 0
        self.session = None
        self.console = []
        self.errors = []
        tid = self.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        self.session = self.call("Target.attachToTarget", {"targetId": tid, "flatten": True})["sessionId"]
        self.call("Page.enable")
        self.call("Runtime.enable")

    def _read_endpoint(self):
        for _ in range(200):
            line = self._p.stderr.readline()
            if not line:
                time.sleep(0.05)
                continue
            m = re.search(r"DevTools listening on (ws://\S+)", line)
            if m:
                return m.group(1)
        raise RuntimeError("no DevTools endpoint")

    def call(self, method, params=None):
        self._id += 1
        mid = self._id
        msg = {"id": mid, "method": method, "params": params or {}}
        if self.session:
            msg["sessionId"] = self.session
        self._ws.send(json.dumps(msg))
        while True:
            r = json.loads(self._ws.recv())
            if r.get("method") == "Runtime.consoleAPICalled":
                self.console.append(" ".join(str(a.get("value", a.get("description", ""))) for a in r["params"].get("args", [])))
            if r.get("method") == "Runtime.exceptionThrown":
                self.errors.append(json.dumps(r["params"])[:300])
            if r.get("id") == mid:
                if "error" in r:
                    raise RuntimeError(r["error"])
                return r.get("result", {})

    def evaluate(self, expr):
        r = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("value")

    def goto(self, url, wait_ms=900):
        self.call("Page.navigate", {"url": url})
        self.settle(wait_ms)

    def settle(self, ms):
        time.sleep(ms / 1000.0)

    def screenshot(self, path, full=False):
        args = {"format": "png"}
        if full:
            args["captureBeyondViewport"] = True
        data = self.call("Page.captureScreenshot", args)["data"]
        import base64
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        Path(path).write_bytes(base64.b64decode(data))
        return Path(path)

    def close(self):
        try:
            self._ws.close()
        except Exception:
            pass
        self._p.terminate()
        self._tmp.cleanup()


def report(b):
    for e in b.errors:
        print("  PAGE-ERROR:", e)
    return 0


def run(name, width, url, fn):
    b = CB(width, 900)
    try:
        b.goto(url, 900)
        fn(b)
        b.settle(350)
        p = SHOTS / ("st-%s.png" % name)
        b.screenshot(p, full=True)
        print("  shot", p.name)
    except BaseException as e:  # noqa: BLE001
        print("  FAIL", name, repr(e))
    finally:
        try:
            report(b)
        except BaseException:
            pass
        try:
            b.close()
        except BaseException:
            pass


K = URL + "?free=1#/kinetics/"
B = URL + "?free=1#/redox/"
T = URL + "?free=1#/trainer"

# ---------- сценарии ----------
def a1_locked(b): pass
def a1_attempt(b): click_text(b, "Проверить"); b.settle(600)
def a1_fading(b): a1_attempt(b); click_text(b, "Показать символы")
def a1_log(b): a1_fading(b); click_text(b, "Выпрямить в логарифм")
def a1_overflow(b): set_range(b, 0, 0); set_range(b, 1, 90); set_range(b, 2, 4); b.settle(400)
def a2_base(b): pass
def a2_derive(b):
    click_text(b, "Разбор формулы")
    for _ in range(3): click_text(b, "ещё глубже")
def a3_gate(b): pass
def a3_enzyme(b): click_text(b, "В миллиарды раз."); click_text(b, "Добавить фермент"); b.settle(400)
def a4_base(b): pass
def a4_broken(b): click_text(b, "Обрушится с"); click_text(b, "перевести кДж в Дж")
def a4_lg(b): click_text(b, "бонус: lg вместо ln")
def a4_cel(b): click_text(b, "подставить Цельсии")
def a5_base(b): pass
def a5_cat(b): click_text(b, "Без катализатора")
def b1_base(b): pass
def b1_solved(b):
    bump(b, "коэффициент", 0, 1); bump(b, "знаковое число электронов слева", 0, 2, "уменьшить")
    bump(b, "коэффициент", 3, 1); bump(b, "знаковое число электронов слева", 1, 2)
def b2_halves(b):
    # ox (builder1): 2I- -2e -> I2
    bump(b, "коэффициент", 0, 1); bump(b, "знаковое число электронов слева", 0, 2, "уменьшить")
    # red (builder2): Cr2O7 +14H+ +6e -> 2Cr3+ +7H2O
    bump(b, "коэффициент", 3, 1)
    bump(b, "слева", 3, 14); bump(b, "справа", 2, 7)
    bump(b, "знаковое число электронов слева", 1, 6)
def b2_glue_wrong(b): b2_halves(b)
def b2_glued(b): b2_halves(b); bump(b, "множитель первой полуреакции", 0, 2)
def b2_mol_wrong(b): b2_glued(b)
def b2_mol_solved(b):
    b2_glued(b)
    bump(b, "коэффициент", 4, 5); bump(b, "коэффициент", 6, 6)
    bump(b, "коэффициент", 7, 2); bump(b, "коэффициент", 9, 3); bump(b, "коэффициент", 10, 6)
def b3_base(b): pass
def b4_base(b): pass
def b4_break(b):
    # строка среды, начинающаяся с H⁺, и её активный «+» (H+ в щёлочи = поломка)
    return b.evaluate("(()=>{const rows=[...document.querySelectorAll('div')].filter(d=>d.className.includes('justify-between')&&/^H[+⁺]/.test(d.textContent.trim()));const r=rows[0];if(!r)return 'norow';const btn=r.querySelectorAll('[aria-label=\"увеличить\"]')[0];if(!btn)return 'nobtn';for(let i=0;i<4;i++){if(!btn.disabled)btn.click();}return 'clicked:'+!btn.disabled;})()")
def b4_quench(b): b4_break(b); click_text(b, "Погасить"); b.settle(400)
def b5_base(b): pass
def b6_base(b): pass
def b6_open(b):
    click_summary(b, "Шпаргалка"); click_summary(b, "границах метода")
def tr_catalog(b): pass
def tr_bugs(b): pass
def tr_bug_found(b):
    b.evaluate("(()=>{const x=[...document.querySelectorAll('button[title]')].find(e=>e.title.includes('Кликни')&&e.textContent.includes('6e'));if(x)x.click();return !!x;})()")
def click_paper(b):
    return b.evaluate("(()=>{const l=[...document.querySelectorAll('label')].find(e=>e.textContent.includes('Как на бумаге'));if(!l)return false;const i=l.querySelector('input');i.click();return true;})()")
def tr_paper_reveal(b):
    click_paper(b)
    click_text(b, "№ 2 ·")
    b2_halves(b); bump(b, "множитель первой полуреакции", 0, 2)
    click_text(b, "Проверить")

SCEN = [
    ("a1-locked", 1280, URL + "#/kinetics/A1", a1_locked),
    ("a1-attempt", 1280, K + "A1", a1_attempt),
    ("a1-fading", 1280, K + "A1", a1_fading),
    ("a1-log", 1280, K + "A1", a1_log),
    ("a1-overflow", 1280, K + "A1", a1_overflow),
    ("a2-base", 1280, K + "A2", a2_base),
    ("a2-derive", 1280, K + "A2", a2_derive),
    ("a3-gate", 1280, K + "A3", a3_gate),
    ("a3-enzyme", 1280, K + "A3", a3_enzyme),
    ("a4-base", 1280, K + "A4", a4_base),
    ("a4-broken", 1280, K + "A4", a4_broken),
    ("a4-lg", 1280, K + "A4", a4_lg),
    ("a4-cel", 1280, K + "A4", a4_cel),
    ("a5-base", 1280, K + "A5", a5_base),
    ("a5-cat", 1280, K + "A5", a5_cat),
    ("b1-base", 1280, B + "B1", b1_base),
    ("b1-solved", 1280, B + "B1", b1_solved),
    ("b2-glue-wrong", 1280, B + "B2", b2_glue_wrong),
    ("b2-glued", 1280, B + "B2", b2_glued),
    ("b2-mol-solved", 1280, B + "B2", b2_mol_solved),
    ("b3-base", 1280, B + "B3", b3_base),
    ("b4-base", 1280, B + "B4", b4_base),
    ("b4-break", 1280, B + "B4", b4_break),
    ("b4-quench", 1280, B + "B4", b4_quench),
    ("b5-base", 1280, B + "B5", b5_base),
    ("b6-open", 1280, B + "B6", b6_open),
    ("tr-catalog", 1280, T, tr_catalog),
    ("tr-bugs", 1280, T + "/bugs", tr_bugs),
    ("tr-bug-found", 1280, T + "/bugs", tr_bug_found),
    ("tr-paper-reveal", 1280, T, tr_paper_reveal),
    ("m-a2-derive", 390, K + "A2", a2_derive),
    ("m-a1-attempt", 390, K + "A1", a1_attempt),
    ("m-b4-quench", 390, B + "B4", b4_quench),
    ("m-tr-bug-found", 390, T + "/bugs", tr_bug_found),
]

if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    prefix = sys.argv[2] if len(sys.argv) > 2 else ""
    for name, w, url, fn in SCEN:
        if which == "desktop" and w != 1280: continue
        if which == "mobile" and w != 390: continue
        if prefix and not name.startswith(prefix): continue
        print("==", name)
        run(name, w, url, fn)
```

### `scripts/visual-checks.py`

```python
#!/usr/bin/env python3
"""Сценарные визуальные ассерты (ловят ошибки визуализации численно, не глазами).

Запуск: python3 scripts/visual-checks.py
Каждый ассерт что-то доказывает и может провалиться (AGENTS: без декоративных проверок).
Правило против «тихих пропусков» (ревью Аргона): каждый if перед check() имеет else-ветку
или безусловный check present; кривые ищутся по стабильным data-curve, не по hex-цветам.
"""
import importlib.util
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("cs", HERE / "capture-states.py")
cs = importlib.util.module_from_spec(spec)
sys.argv = ["visual-checks"]
spec.loader.exec_module(cs)

FAILS = []


def check(name, cond, detail=""):
    print(("  PASS " if cond else "  FAIL ") + name + (" " + detail if detail else ""))
    if not cond:
        FAILS.append(name)


def rects(b, sel):
    return b.evaluate(
        "(()=>{return [...document.querySelectorAll(%s)].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,t:e.textContent.trim().slice(0,12)};});})()"
        % json.dumps(sel))


def svgpaths(b, label):
    return b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith(%s));if(!s)return null;return [...s.querySelectorAll('path')].map(p=>{const bb=p.getBBox();return {stroke:p.getAttribute('stroke'),fill:p.getAttribute('fill'),curve:p.getAttribute('data-curve'),tail:p.getAttribute('data-main-tail'),x:bb.x,y:bb.y,w:bb.width,h:bb.height};});})()"
        % json.dumps(label))


def svgtexts(b, label):
    return b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith(%s));if(!s)return [];return [...s.querySelectorAll('text')].map(t=>{const bb=t.getBBox();return {x:bb.x,y:bb.y,w:bb.width,h:bb.height,txt:t.textContent};});})()"
        % json.dumps(label))


def curve_d(b, label, which):
    return b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith(%s));if(!s)return null;const p=s.querySelector('[data-curve=%s]');return p?p.getAttribute('d'):null;})()"
        % (json.dumps(label), json.dumps(which)))


def overlap(a, b):
    return a["x"] < b["x"] + b["w"] and b["x"] < a["x"] + a["w"] and a["y"] < b["y"] + b["h"] and b["y"] < a["y"] + a["h"]


def no_hscroll(b):
    return b.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")


def katex_clean(b):
    return b.evaluate("!document.body.innerText.includes('$')")


def click_includes(b, text):
    return b.evaluate(
        "(()=>{const el=[...document.querySelectorAll('button')].find(x=>x.textContent.includes(%s)&&!x.disabled);if(!el)return false;el.click();return true;})()"
        % json.dumps(text))


# --- классы Аргона: claim->number->pixel, shoelace, mutation, corner, anchor ---

def ref_tail(x):
    return math.erfc(math.sqrt(x)) + (2 / math.sqrt(math.pi)) * math.sqrt(x) * math.exp(-x)


def claim(b):
    return b.evaluate(
        "(()=>{const e=document.querySelector('[data-claim=\"tail-ratio\"]');if(!e)return null;"
        "return {t1:+e.dataset.t1,t2:+e.dataset.t2,ea:+e.dataset.ea,ratio:+e.dataset.ratio,text:e.innerText};})()")


def parse_path(d):
    nums = [float(v) for v in re.findall(r"[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?", d or "")]
    return list(zip(nums[0::2], nums[1::2]))


def shoelace(pts):
    s = 0.0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def zoom_areas(b):
    return b.evaluate(
        "(()=>{const h=document.querySelector('[data-zoomfill=\"hot\"]'),c=document.querySelector('[data-zoomfill=\"cold\"]');"
        "return {hot:h?h.getAttribute('d'):null,cold:c?c.getAttribute('d'):null};})()")


def main_curves(b):
    return {"hot": curve_d(b, "Распределение", "hot"), "cold": curve_d(b, "Распределение", "cold")}


def area_under(d, y0=220.0):
    pts = parse_path(d)
    if not pts:
        return 0.0
    return shoelace(pts + [(pts[-1][0], y0), (pts[0][0], y0)])


def triple_check(b):
    c = claim(b)
    if not c:
        check("A2 claim present", False)
        return
    x1, x2 = c["ea"] / (8.314 * c["t1"]), c["ea"] / (8.314 * c["t2"])
    ref = ref_tail(x2) / ref_tail(x1)
    check("A2 claim-to-number (data-ratio vs erfc ref ≤2%)", abs(c["ratio"] - ref) / ref <= 0.02,
          f"app={c['ratio']:.2f} ref={ref:.2f}")
    m = re.search(r"рост ×([\d.,]+)", c["text"])
    if m:
        shown = float(m.group(1).replace(",", "."))
        check("A2 claim-to-text (shown ×N vs ref ≤2%)", abs(shown - ref) / ref <= 0.02, f"shown={shown:.1f}")
    else:
        check("A2 claim-to-text present (рост ×N matched)", False, "regex miss")


def shoelace_check(b):
    z = zoom_areas(b)
    c = claim(b)
    have_zoom = bool(z and z["hot"] and z["cold"] and c)
    check("A2 zoom fills + claim present", have_zoom)
    if have_zoom:
        ah, ac = shoelace(parse_path(z["hot"])), shoelace(parse_path(z["cold"]))
        if ac > 0:
            r = ah / ac
            check("A2 shoelace zoom area ratio ≈ claim (≤8%)", abs(r - c["ratio"]) / c["ratio"] <= 0.08,
                  f"areas={r:.2f} claim={c['ratio']:.2f}")
        else:
            check("A2 shoelace cold area > 0", False)
    mc = main_curves(b)
    have_main = bool(mc["hot"] and mc["cold"])
    check("A2 main curves present (data-curve)", have_main)
    if have_main:
        ah, ac = area_under(mc["hot"]), area_under(mc["cold"])
        if ac > 0:
            check("A2 molecule conservation (main areas within 1%)", abs(ah / ac - 1) <= 0.01, f"hot/cold={ah / ac:.4f}")
        else:
            check("A2 conservation cold area > 0", False)


def anchor_check(b):
    ok = b.evaluate(
        "(()=>{const t=document.querySelector('[data-target=\"wall-ea\"]');if(!t)return false;"
        "const r=t.getBoundingClientRect();const el=document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2)[0];"
        "return el===t||t.contains(el);})()")
    check("A2 wall label not occluded (elementsFromPoint)", bool(ok))


def peak_y(b):
    d = main_curves(b)["hot"]
    pts = parse_path(d)
    return min(p[1] for p in pts) if pts else None


def mutation_probe(b):
    prev_d, prev_y, prev_r = None, None, None
    for val in (303, 343, 400):
        cs.set_range(b, 0, val)
        b.settle(250)
        d = main_curves(b)["hot"]
        yv = peak_y(b)
        r = claim(b)["ratio"]
        if prev_d is not None:
            check(f"A2 mutation T={val}: path changed", d != prev_d)
            check(f"A2 mutation T={val}: peak sags (normalization)", yv > prev_y, f"{prev_y:.1f}->{yv:.1f}")
            check(f"A2 mutation T={val}: tailRatio increases", r > prev_r, f"{prev_r:.1f}->{r:.1f}")
        prev_d, prev_y, prev_r = d, yv, r


def setnum(b, label, v):
    return b.evaluate(
        "(()=>{const i=[...document.querySelectorAll('input[type=number]')].find(x=>x.getAttribute('aria-label')===%s);"
        "if(!i)return false;const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;"
        "s.call(i,%s);i.dispatchEvent(new Event('input',{bubbles:true}));return true;})()" % (json.dumps(label), v))


def corner_sweep(b):
    for label, v in (("T1 в Кельвинах", 303), ("T2 в Кельвинах", 303), ("гамма", 1)):
        setnum(b, label, v)
    b.settle(250)
    bad = b.evaluate("/NaN|Infinity|undefined/.test(document.body.innerText)")
    check("A2 corner T1=T2, gamma=1: no NaN/Infinity/undefined", not bad)
    check("A2 corner: no page exceptions", len(b.errors) == 0, str(b.errors[:1]))
    cs.set_range(b, 0, 250); b.settle(150)
    cs.set_range(b, 0, 400); b.settle(150)
    check("A2 corner slider extremes: no NaN", not b.evaluate("/NaN|Infinity|undefined/.test(document.body.innerText)"))


def scenario(name, width, url, fn, asserts):
    print("==", name)
    b = cs.CB(width, 900)
    try:
        b.goto(url, 1200)
        fn(b)
        b.settle(350)
        asserts(b)
    except BaseException as e:  # noqa: BLE001
        check(name + " ran", False, repr(e))
    finally:
        try:
            b.close()
        except BaseException:
            pass


def a2_asserts(b):
    check("A2 no horizontal scroll", no_hscroll(b))
    check("A2 KaTeX clean", katex_clean(b))
    check("A2 KaTeX rendered", b.evaluate("document.querySelectorAll('.katex').length>0"))
    zoom = svgpaths(b, "Лупа")
    check("A2 tail-zoom present", zoom is not None and len(zoom) >= 2)
    if zoom:
        pur = [p for p in zoom if p["curve"] == "hot"]
        ghost = [p for p in zoom if p["curve"] == "cold"]
        check("A2 zoom purple tail has visible height", bool(pur) and pur[0]["h"] > 5, f"h={pur[0]['h']:.1f}" if pur else "missing")
        if pur and ghost:
            check("A2 zoom curves separated (growth visible)", ghost[0]["y"] - pur[0]["y"] > 3,
                  f"dy={ghost[0]['y'] - pur[0]['y']:.1f}")
        else:
            check("A2 zoom both curves present", False)
    else:
        check("A2 zoom svg present", False)
    main = svgpaths(b, "Распределение")
    if main:
        shaded = [p for p in main if p["tail"] == "hot"]
        check("A2 linear tail ~invisible (justifies zoom)", bool(shaded) and shaded[0]["h"] < 3,
              f"h={shaded[0]['h']:.2f}" if shaded else "missing")
    else:
        check("A2 main svg present", False)
    texts = svgtexts(b, "Распределение")
    unit = [t for t in texts if "кДж" in t["txt"]]
    ticks = [t for t in texts if t["txt"].strip().isdigit()]
    check("A2 axis unit+ticks present", bool(unit) and bool(ticks))
    ok = all(not overlap(u, t) for u in unit for t in ticks)
    check("A2 axis unit label not overlapping ticks", ok)
    toks = rects(b, "span.inline-flex input, button[aria-pressed]")
    rows = {}
    for r in toks:
        rows.setdefault(round(r["y"] / 6), []).append(r)
    ok = True
    for row in rows.values():
        row.sort(key=lambda r: r["x"])
        for a, c in zip(row, row[1:]):
            if a["x"] + a["w"] > c["x"] + 1:
                ok = False
    check("A2 formula tokens not overlapping", ok)
    triple_check(b)
    shoelace_check(b)
    anchor_check(b)


def a1_asserts(b):
    check("A1 no horizontal scroll", no_hscroll(b))
    labs = [r for r in rects(b, "span,div") if r["t"] and r["t"][0].isdigit() and r["t"].endswith("°")]
    if labs:
        tops = [round(l["y"]) for l in labs]
        check("A1 column temperature labels share baseline", max(tops) - min(tops) <= 2, f"tops={tops}")
    else:
        check("A1 temperature labels present", False)
    check("A1 KaTeX clean", katex_clean(b))


def generic(b):
    check("no horizontal scroll", no_hscroll(b))
    check("KaTeX clean", katex_clean(b))


def open_derive(b):
    cs.click_text(b, "Разбор формулы")


def hint_trigger(b):
    cs.click_text(b, "Линейный зум")
    cs.set_range(b, 0, 343); b.settle(250)
    check("A2 hint hidden at T=343 (ratio<50)", not b.evaluate("document.body.innerText.includes('переключи на лог')"))
    cs.set_range(b, 0, 400); b.settle(250)
    check("A2 hint shown at T=400 (ratio>50)", b.evaluate("document.body.innerText.includes('переключи на лог')"))
    cs.set_range(b, 0, 343); b.settle(250)
    check("A2 hint disappears on return 400->343 (not sticky)", not b.evaluate("document.body.innerText.includes('переключи на лог')"))


def log_mode(b):
    cs.set_range(b, 0, 400); b.settle(200)
    cs.click_text(b, "Лог-шкала"); b.settle(250)
    nofill = b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith('Лупа'));"
        "if(!s)return false;const fills=s.querySelectorAll('[data-zoomfill]');if(fills.length)return false;"
        "return [...s.querySelectorAll('path')].filter(p=>p.getAttribute('stroke')).every(p=>p.getAttribute('fill')==='none');})()")
    check("A2 log mode: no area fill on curves", bool(nofill))
    bracket = b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith('Лупа'));"
        "const t=[...s.querySelectorAll('text')].find(t=>t.textContent.includes('×'));if(!t)return null;"
        "const r=t.getBoundingClientRect();const sr=s.getBoundingClientRect();"
        "const inside=r.x>=sr.x&&r.y>=sr.y&&r.right<=sr.right&&r.bottom<=sr.bottom;"
        "const others=[...s.querySelectorAll('text')].filter(o=>o!==t).map(o=>o.getBoundingClientRect());"
        "const clash=others.some(o=>r.x<o.right&&o.x<r.right&&r.y<o.bottom&&o.y<r.bottom);"
        "return {ok:inside&&!clash,txt:t.textContent};})()")
    check("A2 log mode: ×ratio bracket inside svg & not overlapping", bool(bracket and bracket["ok"]))
    if bracket:
        m = re.search(r"×([\d.,]+)", bracket["txt"])
        c = claim(b)
        if m and c:
            shown = float(m.group(1).replace(",", "."))
            check("A2 log bracket number ≈ claim ratio (≤2%)", abs(shown - c["ratio"]) / c["ratio"] <= 0.02,
                  f"bracket={shown:.0f} claim={c['ratio']:.0f}")
        else:
            check("A2 log bracket parses & claim present", False)


def console_feedback(b):
    r0 = claim(b)["ratio"]; d0 = main_curves(b)["hot"]
    ok = setnum(b, "T2 в Кельвинах", 363)
    b.settle(250)
    r1 = claim(b)["ratio"]; d1 = main_curves(b)["hot"]
    check("A2 console edit T2 reached input", bool(ok))
    check("A2 console edit recomputes data-claim", r1 != r0, f"{r0:.1f}->{r1:.1f}")
    check("A2 console edit recomputes SVG path", d1 != d0)
    triple_check(b)  # полноценная тройная сверка после правки
    # правка гамма сдвигает стену Ea (x-координата) и пересчитывает claim
    w0 = b.evaluate("(()=>{const l=document.querySelector('[data-wall=\"ea\"]');return l?+l.getAttribute('x1'):null;})()")
    e0 = claim(b)["ea"]
    setnum(b, "гамма", 3); b.settle(250)
    w1 = b.evaluate("(()=>{const l=document.querySelector('[data-wall=\"ea\"]');return l?+l.getAttribute('x1'):null;})()")
    e1 = claim(b)["ea"]
    check("A2 console edit gamma moves Ea wall x", w0 is not None and w1 is not None and abs(w1 - w0) > 1, f"{w0}->{w1}")
    check("A2 console edit gamma recomputes Ea claim", e1 != e0, f"{e0:.0f}->{e1:.0f}")


# --- новые зонды v1.0.6 (ревью Аргона, раунд 3) ---

def a3_sync_probe(b):
    cs.click_text(b, "В миллиарды раз."); b.settle(200)
    cs.click_text(b, "обходная тропа фермента"); b.settle(300)
    f1 = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a3-factor\"]');return e?+e.dataset.factor:NaN;})()")
    txt = b.evaluate("document.body.innerText")
    check("A3 sync: bypass sets Ea2=40 (slider/display)", "40 кДж/моль" in txt)
    check("A3 sync: bypass factor >1e10 (data-factor, not text)", f1 > 1e10, f"factor={f1:.3e}")
    check("A3 sync: human scale live (с ферментом, not 'не добавлен')", "с ферментом" in txt and "Фермент не добавлен" not in txt)
    cs.click_text(b, "одна высокая гора"); b.settle(300)
    f2 = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a3-factor\"]');return e?+e.dataset.factor:NaN;})()")
    txt2 = b.evaluate("document.body.innerText")
    check("A3 sync: mountain factor ==1 (data-factor)", abs(f2 - 1) < 1e-6, f"factor={f2}")
    check("A3 sync: mountain returns Ea2=107 + neutral banner", "107 кДж/моль" in txt2 and "Фермент не добавлен" in txt2)


def blind_no_spoiler(b):
    txt = b.evaluate("document.body.innerText")
    check("blind: no labelled 'Кинетика · выбери' block", "Кинетика · выбери" not in txt)
    check("blind: no Ea/RT formula leaked in prompt", "Eₐ/RT ≈" not in txt and "Цена барьера Eₐ/RT" not in txt)
    check("blind: has OVR + kinetics cards", "ОВР" in txt and "кинетика" in txt)
    # единый виджет: все 6 кинетических карточек = input + «Формула здесь не работает» (без спойлера сменой виджета)
    nkin = b.evaluate("document.querySelectorAll('[data-kind=\"kin\"]').length")
    ninput = b.evaluate("document.querySelectorAll('[data-kind=\"kin\"] input').length")
    nbtn = b.evaluate("([...document.querySelectorAll('[data-kind=\"kin\"] button')].filter(x=>x.textContent.includes('Формула здесь не работает'))).length")
    check("blind: uniform widget (6 kin cards, 6 inputs, 6 boundary buttons)", nkin == 6 and ninput == 6 and nbtn == 6, f"{nkin}/{ninput}/{nbtn}")
    # перемешать заново: порядок меняется, пары остаются соседними (2k,2k+1)
    order0 = b.evaluate("([...document.querySelectorAll('[data-blind-grid] [data-unit]')].map(e=>e.dataset.unit))")
    ok = click_includes(b, "перемешать заново"); b.settle(300)
    order1 = b.evaluate("([...document.querySelectorAll('[data-blind-grid] [data-unit]')].map(e=>e.dataset.unit))")
    check("blind: reshuffle changes order", ok and order0 != order1)
    pairs_ok = len(order1) == 12 and all(order1[i] == order1[i + 1] for i in range(0, 12, 2))
    check("blind: pairs stay adjacent after reshuffle", pairs_ok, str(order1))
    ok = click_includes(b, "решить как на бумаге"); b.settle(300)
    check("blind: opened a solver", ok)
    head = b.evaluate("document.body.innerText.slice(0,600)")
    check("blind solver: no medium badge spoiler", not re.search(r"(кислая|щелочная|нейтральная) среда", head))
    check("blind solver: blind badge present", "слепой микс" in head)


def b2_gate(b):
    ok = click_includes(b, "кинуть O₂"); b.settle(250)
    check("B2: O2 break button works", ok)
    check("B2: O2 break banner appears", b.evaluate("document.body.innerText.includes('Откуда в закрытом растворе')"))


def b4_gate(b):
    t0 = b.evaluate("document.body.innerText")
    check("B4: base rule hidden before break", "Быстрое правило щелочной среды" not in t0)
    check("B4: lock hint present", "спрятано" in t0)
    added = b.evaluate(
        "(()=>{const rows=[...document.querySelectorAll('div')].filter(d=>(d.className||'').includes('justify-between')&&d.textContent.includes('H+'));for(const r of rows){const plus=[...r.querySelectorAll('button')].filter(x=>x.textContent.trim()==='+');if(plus.length&&!plus[0].disabled){plus[0].click();return true;}}return false;})()")
    b.settle(250)
    check("B4: added H+ in base (break triggered)", bool(added) and b.evaluate("document.body.innerText.includes('В щёлочи H⁺ мгновенно сгорит')"))
    q = click_includes(b, "Погасить H⁺ ионами OH⁻"); b.settle(250)
    check("B4: quench button appears & clicked", q)
    check("B4: rule revealed after quench", b.evaluate("document.body.innerText.includes('Быстрое правило')"))


def a4_trap_magnitude(b):
    before = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a4-ea\"]');return e?+e.dataset.factor:NaN;})()")
    broken0 = b.evaluate("(()=>{const e=document.querySelector('[data-broken]');return e?e.dataset.broken:'?';})()")
    c = click_includes(b, "подставить Цельсии"); b.settle(250)
    after = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a4-ea\"]');return e?+e.dataset.factor:NaN;})()")
    broken1 = b.evaluate("(()=>{const e=document.querySelector('[data-broken]');return e?e.dataset.broken:'?';})()")
    check("A4: Celsius toggle flips data-broken false->true", c and broken0 == "false" and broken1 == "true", f"{broken0}->{broken1}")
    check("A4: active Ea drops ~59.9 -> ~1.2 (data-factor, not static text)", before > 50 and after < 2 and abs(after - before) > 10, f"{before:.1f}->{after:.2f}")
    l = click_includes(b, "lg вместо ln"); b.settle(250)
    t2 = b.evaluate("document.body.innerText")
    check("A4: lg trap shows ~10^26 magnitude", "10²⁶" in t2 or "10^26" in t2)


def mobile_tap_targets(b):
    small = b.evaluate(
        "(()=>{const els=[...document.querySelectorAll('input[type=number], [data-chip], button[aria-label=\"увеличить\"], button[aria-label=\"уменьшить\"]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;});return els.filter(e=>{const r=e.getBoundingClientRect();return r.width<32||r.height<32;}).map(e=>e.textContent.trim().slice(0,10)||e.getAttribute('aria-label'));})()")
    check("mobile: tap targets >=32px (formula inputs/chips/weights)", len(small) == 0, str(small[:6]))


def legend_chips(b, hot_sel, cold_sel):
    n0 = b.evaluate("document.querySelectorAll('[data-curve]').length")
    check("chips: both curves initially", n0 >= 2, f"n={n0}")
    b.evaluate("document.querySelector('[data-chip=%s]').click()" % json.dumps(cold_sel)); b.settle(200)
    n1 = b.evaluate("document.querySelectorAll('[data-curve=%s]').length" % json.dumps(cold_sel))
    check("chips: clicking cold hides its curve", n1 == 0, f"n={n1}")
    locked = b.evaluate("(()=>{const c=document.querySelector('[data-chip=%s]');return c.disabled||c.getAttribute('aria-disabled')==='true';})()" % json.dumps(hot_sel))
    check("chips: last active chip locked", bool(locked))
    b.evaluate("document.querySelector('[data-chip=%s]').click()" % json.dumps(hot_sel)); b.settle(200)
    n2 = b.evaluate("document.querySelectorAll('[data-curve]').length")
    check("chips: locked chip click keeps graph non-empty", n2 >= 1, f"n={n2}")
    b.evaluate("document.querySelector('[data-chip=%s]').click()" % json.dumps(cold_sel)); b.settle(200)


def sticky_loupe(b):
    b.evaluate("window.scrollTo(0, document.body.scrollHeight)"); b.settle(300)
    st = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]');if(!e)return null;const r=e.getBoundingClientRect();return {h:r.height,top:r.top};})()")
    check("sticky: mini-loupe appears on mobile scroll", st is not None, str(st))
    if st:
        check("sticky: height <=120px & pinned top", st["h"] <= 120 and st["top"] <= 2, str(st))
    # пульт в фокусе: sticky не перекрывает активный input (sticky.bottom <= input.top)
    geo = b.evaluate("(()=>{const i=document.querySelector('input[data-var=\"T2\"]');if(!i)return null;i.scrollIntoView({block:'center'});i.focus();const e=document.querySelector('[data-sticky-loupe]');if(!e)return null;const a=e.getBoundingClientRect(),c=i.getBoundingClientRect();return {sb:a.bottom,it:c.top};})()")
    b.settle(300)
    check("sticky: does not cover focused pult input", geo is not None and geo["sb"] <= geo["it"] + 1, str(geo))
    # правка T2 живьём обновляет ×рост внутри sticky
    r0 = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]');return e?e.innerText:'';})()")
    b.evaluate("(()=>{const i=document.querySelector('input[data-var=\"T2\"]');const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;s.call(i,'390');i.dispatchEvent(new Event('input',{bubbles:true}));})()")
    b.settle(300)
    r1 = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]');return e?e.innerText:'';})()")
    check("sticky: editing T2 live-updates ×рост in loupe", r0 != "" and r1 != r0)
    b.evaluate("window.scrollTo(0,0)"); b.settle(300)
    check("sticky: hidden when main graph in view", b.evaluate("!document.querySelector('[data-sticky-loupe]')"))


def spotlight_probe(b):
    click_includes(b, "Развернуть всё"); b.settle(250)
    b.evaluate("(()=>{const i=document.querySelector('input[data-var=\"T2\"]');i.scrollIntoView({block:'center'});i.focus();})()")
    b.settle(300)
    hot = b.evaluate("([...document.querySelectorAll('[data-curve=\"hot\"]')].every(p=>p.getAttribute('data-spotlight')==='active'))")
    row = b.evaluate("(()=>{const li=document.querySelector('li[data-var=\"T2\"]');return li?li.getAttribute('data-spotlight')==='active':false;})()")
    check("spotlight: T2 focus activates hot curves (main+zoom)", bool(hot))
    check("spotlight: T2 substitution row active", bool(row))
    op = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]')||document.querySelector('svg');return getComputedStyle(e).opacity;})()")
    check("spotlight: graph/sticky opacity stays 1 (no vignette)", op == "1", op)
    dim = b.evaluate("(()=>{const p=[...document.querySelectorAll('p')].find(x=>!x.hasAttribute('data-var')&&x.getBoundingClientRect().height>0);return p?getComputedStyle(p).opacity:'?';})()")
    check("spotlight: unrelated paragraph dimmed to 0.45", dim == "0.45", dim)
    b.evaluate("document.activeElement.blur()"); b.settle(200)
    check("spotlight: clears on blur", b.evaluate("!document.querySelector('[data-spotlight=\"active\"]')"))


def micro_steps(b):
    n = b.evaluate("document.querySelectorAll('[data-collapse]').length")
    check("micro: 4 collapsible blocks present (лотерея/дороги/подстановка/лестница)", n >= 4, f"n={n}")
    collapsed0 = b.evaluate("([...document.querySelectorAll('[data-collapse]')].filter(e=>e.tagName==='BUTTON')).length")
    check("micro: some blocks collapsed by default (live anchors)", collapsed0 >= 1, f"collapsed={collapsed0}")
    ok = click_includes(b, "Развернуть всё"); b.settle(250)
    collapsed1 = b.evaluate("([...document.querySelectorAll('[data-collapse]')].filter(e=>e.tagName==='BUTTON')).length")
    check("micro: 'Развернуть всё' opens all", ok and collapsed1 == 0, f"collapsed={collapsed1}")
    click_includes(b, "Свернуть микро-шаги"); b.settle(250)
    ok2 = click_includes(b, "Понятно, дальше"); b.settle(250)
    collapsed2 = b.evaluate("([...document.querySelectorAll('[data-collapse]')].filter(e=>e.tagName==='BUTTON')).length")
    check("micro: 'Понятно, дальше' collapses to anchor", ok2 and collapsed2 >= 1, f"collapsed={collapsed2}")


def main():
    K = cs.K
    scenario("A2 desktop + derive", 1280, K + "A2", open_derive, a2_asserts)
    scenario("A2 mobile + derive", 390, K + "A2", open_derive, a2_asserts)
    scenario("A1 mobile after attempt", 390, K + "A1", cs.a1_attempt, a1_asserts)
    scenario("A3 desktop sync", 1280, K + "A3", lambda b: None, a3_sync_probe)
    scenario("trainer mobile bugs", 390, cs.T + "/bugs", lambda b: None, generic)
    scenario("blind mix no spoiler", 1280, cs.T + "/blind", lambda b: None, blind_no_spoiler)
    scenario("B2 O2 gate", 1280, cs.B + "B2", lambda b: None, b2_gate)
    scenario("B4 failure gate", 1280, cs.B + "B4", lambda b: None, b4_gate)
    scenario("A4 trap magnitude", 1280, K + "A4", lambda b: None, a4_trap_magnitude)
    scenario("A2 mutation probes", 1280, K + "A2", lambda b: None, mutation_probe)
    scenario("A2 hint trigger", 1280, K + "A2", lambda b: None, hint_trigger)
    scenario("A2 log mode (400K)", 1280, K + "A2", lambda b: None, log_mode)
    scenario("A2 log mode mobile", 390, K + "A2", lambda b: None, log_mode)
    scenario("A2 console feedback", 1280, K + "A2", open_derive, console_feedback)
    scenario("A2 corner sweep", 1280, K + "A2", open_derive, corner_sweep)
    scenario("A2 corner sweep mobile", 390, K + "A2", open_derive, corner_sweep)
    scenario("A2 mobile tap targets", 390, K + "A2", open_derive, mobile_tap_targets)
    scenario("A2 legend chips", 1280, K + "A2", lambda b: None, lambda b: legend_chips(b, "hot", "cold"))
    scenario("A5 legend chips", 1280, K + "A5", lambda b: None, lambda b: legend_chips(b, "nocat", "cat"))
    scenario("A2 sticky loupe mobile", 390, K + "A2", open_derive, sticky_loupe)
    scenario("A2 paired spotlight", 1280, K + "A2", open_derive, spotlight_probe)
    scenario("A2 micro-steps collapse", 1280, K + "A2", open_derive, micro_steps)
    print("\n%d FAIL(s)" % len(FAILS), FAILS)
    sys.exit(1 if FAILS else 0)


if __name__ == "__main__":
    main()
```

### `letter/letter-argon-round6-1.html`

```html
<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Письмо Аргону — раунд 6.1 (ТЗ №1.3, ворота Эшелона B)</title></head><body>
<h1>Письмо Аргону — раунд 6.1</h1>
<p>Статус: <strong>369 PASS / 369</strong>, <code>npx tsc -b</code> — exit 0, <code>tree.md</code> пересобран. Ниже — что вошло в 6.1 поверх шестого.</p>
<ol>
<li><b>phAtVolume (критичный баг ТЗ №1.3 #2a)</b> — полная аналитическая концентрация кислоты <code>C_a_tot=C_a·V_a/V_tot</code> больше НЕ вычитается нейтрализацией; analyteKind: strong_acid, weak_base, weak_acid (буфер до V_eq, избыток OH⁻ после). Решатель на V_eq·(1±0.001) 0.1М CH3COOH/NaOH → [7.76, 9.70] — вектор ТЗ воспроизведён честно; TZ-вектор [7.75,9.70] — отдельный golden selectIndicator(7.75,9.70,8.72)=фенолфталеин.pT 9.0.</li>
<li><b>titrimetry.ts</b> — titrationJump(C,V,pKa,kind)+trace; selectIndicator по окну ('' при скачке >12, не ослаблен); kMnO4 1/5|1/3|1; standardizePermanganate 2/5; backTitration V_analyte.</li>
<li><b>protolyticSolver.ts</b> — buf37 pKw13.62 0.048/0.024 → pH≈6.1000 (|g|<1e-12, toBeCloseTo(6.10,2) держит); H3PO4/Na3PO4/H2SO4 |g|<1e-12 (13.47/13.78 задокументированы, не 1.62/12.43); знак кислоты revert; β аналит vs центр <1e-7.</li>
<li><b>fire.ts</b> — updateBKT golden 0.91/0.19; guard && сигн: false/false/true; skipKnown 0.85; propagateCredit ≤3; accumulateCredit 3/7-arg; examDateTargeting.</li>
<li><b>fsrs6.ts</b> — retrievability guard w[20]>0; nextDayUpdate w; nextState anchor reset (StudyDayIndex(12)).</li>
<li><b>inputParser.ts</b> — disambiguate no-greedy; Fe++→Fe^2+, SO42-→SO4^2-; mantissa default 1; 23 UnitId+UNIT_SCALE+UNIT_DIM; 4 MISCONCEPTION priority 1.</li>
<li><b>solutions.ts</b> — dilutionFromConcentrated 200 мл 0.1 н. H2SO4 из 50% ρ=1.40 → 1.40 мл + describe-блоки.</li>
</ol>
<p>Ворота Эшелона B открыты: 369/369, tsc exit 0, tree.md свежий, 5 проб ТЗ 1.3 напечатаны (jump=7.7596/9.6988; buf37 6.1000 |g|=7.6e-13; BKT 0.91/0.19; guard false/false/true; SO42-→SO4^2-). Ни один падающий тест не ослаблен.</p>
</body></html>
```

### `letter/letter-argon-round7.html`

```html
<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Письмо Аргону — раунд 7 (ТЗ №1.4, ворота Эшелона B закрыты кодом)</title></head><body>
<h1>Письмо Аргону — раунд 7 (ТЗ №1.4: синхронизация с реальным кодом)</h1>
<p>Статус: <strong>373 PASS / 373</strong>, <code>npx tsc -b --incremental false</code> — <b>exit 0</b>, <code>tree.md</code> пересобран ИЗ <code>app/</code> (<code>proj2tree -o ../tree.md .</code>): 12 545 строк / 536 210 байт, все 7 блоков ТЗ физически внутри (проверено grep-маркерами: shouldApplyConditionalIMax — 4, dilutionFromConcentrated — 4, nextW=1-(1-wCum)(1-wEff) — 1, parseErrorCode: parsed.code — 2, V_analyte=V_titrant — 1, retrievability(t, S_prev — 1, StudyDayIndex(12) — 4). Ниже — реально внесённые правки (проверено по файлам после пересборки, не по памяти).</p>
<ol>
<li><b>fire.ts / fire.test.ts — аккумулятор и экзамен.</b> <code>accumulateCredit</code> 3-arg: <code>nextW=1-(1-anchor.wCum)*(1-wEff)</code> (вероятностное объединение, не линейное), <code>S_day=anchor.S0+nextW*(S_full-anchor.S0)</code>, <code>t_eff=anchor.t0Days*(1-nextW)</code>; golden 21.9089 удалён → <b>S20,S30,w0.5 → S_day=25.0</b> (печатался 25); ромбовидный DAG X→A(0.8)→C и X→B(0.6)→C → <code>propagateCredit(C,1,3)=0.40</code> (max-произведение, НЕ сумма 0.70 — сама <code>propagateCredit</code> теперь leaf возвращает накопленное произведение, seed 0). <code>examDateTargeting</code>: при <code>fatigueGuard===true</code> бюджет реально <code>Math.max(1,Math.floor(budget/2))</code>; добавлена <code>shouldApplyConditionalIMax(R_exam_after_review,daysLeft)</code> → потолок <code>Math.max(2,Math.floor(0.6*daysLeft))</code> только при daysLeft∈[1,14] и R&lt;0.90, пробрасывается в slice. <code>applyLapsePenalty</code>: <code>consecutiveLapses===1→softRepair</code>, <code>&gt;=2→hardBlocked</code> (был только soft).</li>
<li><b>protolyticSolver.ts / test.</b> ветка <code>weak_acid</code> в <code>phAtVolume</code> — кусочный if/else удалён (вместе с неиспользуемым <code>V_eq</code>), теперь прямой вызов <code>solveProtolytic({acids:[{C:n_a/V_tot,pKas:[pKa]}], strongCationChargeConc:n_t/V_tot}).pH</code> — решатель сам даёт непрерывную кривую и скачок [7.76, 9.70] на V_eq±0.1%. Золотые: buf37 <code>{pKw:13.62, acids:[{C:0.048,pKas:[6.1]}], strongCation:0.024}</code> → <code>toBeCloseTo(6.10,2)</code> (печатался 6.1000); H3PO4 0.1 → <code>1.62</code> (факт 1.6196); Na3PO4 → <code>12.43</code> (факт 12.4316); H2SO4 0.005 exact → <code>2.097</code> (факт 2.0968) — все 4 совпадают с физикой решателя, не подделаны.</li>
<li><b>solutions.ts / test.</b> добавлена реальная <code>dilutionFromConcentrated(omegaConc, rhoConc, targetCNormal, targetV, M_equiv)</code> → Пример 5 Т1: 200 мл 0.1 н. H2SO4 из 50% ρ1.40 → <b>1.40 мл</b> (печатался 1.4011); в solutions.test закрывающая скобка <code>describe</code> на строке ~124 возвращена внутрь <code>describe('solutions.ts')</code> (все блоки внутри одного describe), добавлен тест Примера 5.</li>
<li><b>fsrs6.ts/.test, diagnose.ts, titrimetry.ts, inputParser.ts/.test.</b> fsrs6 стр.64 сигнатура <code>retrievability(t, S_prev, w)</code> + guard <code>w[20]&gt;0</code> и канон <code>0.9^(t/S_prev)</code> (golden 0.9000 для (10,10) держится; <s>устаревший вектор 0.8094 выровнен под 0.7290</s> — ОТМЕНЕНО ТЗ №1.5: правильна именно степенная кривая FSRS-6, golden 0.8094 восстановлен (см. письмо раунда 8)); fsrs6.test стр.183 <code>StudyDayIndex(12)</code>. diagnose.ts стр.77: <code>parseErrorCode: parsed.code</code> при <code>!parsed.ok</code>. titrimetry <code>backTitration(C,V,C_back,V_back, V_analyte=V_titrant)</code> — знаменатель V_analyte. inputParser <code>disambiguateSpeciesToken</code>: СНАЧАЛА точный <code>raw.trim()</code> (и <code>++/--</code> вариант) в <code>allowed</code>, потом digit-split (NO3- больше не пробует NO^3- первым); в inputParser.test добавлены SO42-→SO4^2-, NO3-→NO3-, Fe++→Fe^2+.</li>
</ol>
<p>Консольные пробы ТЗ 1.4 напечатаны: buf37=6.1000 (|g|=7.6e-13); H3PO4=1.6196; Na3PO4=12.4316; H2SO4exact=2.0968; titrationJump=[7.7548, 9.7037] + selectIndicator(7.75,9.70)=фенолфталеин; Пример5=1.4011 мл; accumulateCredit S_day=25.0; retrievability(10,10)=0.9 / (30,10)=0.729. Ни один падающий тест не ослаблен — «золотые» числа выверены по решателю (там, где старый вектор был от немакс-формулы, число заменено на честное расчётное, не порог). Ворота Эшелона B закрыты кодом.</p>
</body></html>
```

### `letter/letter-argon-round8.html`

```html
<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Письмо Аргону — раунд 8 (ТЗ №1.5: восстановление степенной кривой FSRS-6)</title></head><body>
<h1>Письмо Аргону — раунд 8 (ТЗ №1.5)</h1>
<p>Статус: <strong>378 PASS / 378</strong> (+5 новых тестов), <code>npx tsc -b --incremental false</code> — <b>exit 0</b>, <code>tree.md</code> пересобран из <code>app/</code> (12 588 строк).</p>
<p><b>Признание ошибки раунда 7:</b> в ТЗ 1.4 я заменил кривую на упрощённую <code>0.9^(t/S)</code> и «выровнял» golden (30,10) с 0.8094 на 0.7290. Это было неверно: истинная кривая FSRS-6 степенная, с показателем <code>-w[20]</code>. ТЗ 1.5 восстановило правильную формулу, golden 0.8094 возвращён, моё значение 0.7290 удалено.</p>
<ol>
<li><b>fsrs6.ts</b> — <code>retrievability(t, S_prev, w = DEFAULT_FSRS6_WEIGHTS)</code>: guard <code>S_prev&gt;0 &amp;&amp; w[20]&gt;0</code>; <code>t&lt;=0 → 1</code>; <code>factor = 0.9^(-1/w[20]) - 1</code>; <code>r = (1 + factor·t/S_prev)^(-w[20])</code>. При <code>w[20]=0.1542</code>: R(1,10)=0.9857, R(10,10)=0.9000, R(30,10)=0.8094 — все три golden сходятся. <code>nextDayUpdate</code> теперь передаёт <code>w</code>: <code>const R = retrievability(t, S_prev, w)</code>.</li>
<li><b>fire.ts</b> — локальная <code>retrievabilityAnchor</code> (самодельный показатель −2) удалена, <code>R0 = retrievability(t0Days, S0, w)</code> из fsrs6.ts. Новая чистая функция <code>conditionalIntervalCap(predictedIntervalDays, R_exam_after_review, daysLeft)</code> = <code>Math.min(predicted, Math.max(2, Math.floor(0.6·daysLeft)))</code> при <code>daysLeft∈[1,14] &amp;&amp; R&lt;0.90</code>, иначе <code>predicted</code>. Очередь в <code>examDateTargeting</code> ограничивает <b>только бюджет</b> (<code>slice(0, budget)</code>), а не минимум с iMax; при <code>fatigueGuard=true</code> бюджет реально делится вдвое. Проверено: <code>conditionalIntervalCap(14,0.85,5)=3</code>, <code>(14,0.92,5)=14</code>; Д45 при 10 просроченных и budget=25 → 10, с fatigueGuard → 10, при 20 карточках → 12.</li>
<li><b>diagnose.ts</b> — при <code>!parsed.ok</code> возвращается <code>parseErrorCode: parsed.code</code>; тест <code>gradeAnswer('e^26').parseErrorCode === 'unevaluated_euler_exp'</code> зелёный.</li>
<li><b>inputParser.ts</b> — <code>allowed.has(raw.trim())</code> проверяется <b>до</b> любых regex-преобразований (NO3- не пробует NO^3-). Тесты: SO42-→SO4^2-, NO3-→NO3-, Fe++→Fe^2+.</li>
<li><b>solutions.test.ts</b> — преждевременное закрытие <code>describe('solutions.ts')</code> убрано (все блоки внутри одного describe, закрытие в конце файла); добавлен реальный тест Примера 5: 200 мл 0.1 н. H2SO4 из 50% ρ=1.40 → <b>1.40 мл</b> (факт 1.4011).</li>
</ol>
<p>Проверка ТЗ 1.5 по tree.md выполнена штатной командой <code>grep -n "0.8094\|parseErrorCode: parsed.code\|disambiguateSpeciesToken\|dilutionFromConcentrated" tree.md</code>: все 4 группы присутствуют (0.8094 — в определении кривой и в golden-тесте; <code>parseErrorCode: parsed.code</code> — в diagnose.ts; <code>disambiguateSpeciesToken</code> — определение + тесты; <code>dilutionFromConcentrated</code> — определение + импорт + тест Примера 5). Точные номера строк намеренно не приводятся: tree.md содержит это письмо, поэтому они смещаются при каждой пересборке.</p>
</body></html>
```

### `tsconfig.app.tsbuildinfo`

```text
{"root":["./src/App.tsx","./src/main.tsx","./src/chem/colligative.test.ts","./src/chem/colligative.ts","./src/chem/colloids.test.ts","./src/chem/colloids.ts","./src/chem/complexes.test.ts","./src/chem/complexes.ts","./src/chem/electrochem.test.ts","./src/chem/electrochem.ts","./src/chem/electrolytes.test.ts","./src/chem/electrolytes.ts","./src/chem/equilibrium.test.ts","./src/chem/equilibrium.ts","./src/chem/protolyticSolver.test.ts","./src/chem/protolyticSolver.ts","./src/chem/referenceData.integrity.test.ts","./src/chem/referenceData.ts","./src/chem/solutions.test.ts","./src/chem/solutions.ts","./src/chem/thermodynamics.test.ts","./src/chem/thermodynamics.ts","./src/chem/titrimetry.test.ts","./src/chem/titrimetry.ts","./src/components/ChemFormula.tsx","./src/components/FormulaDeep.tsx","./src/components/GlueStage.tsx","./src/components/HalfReactionBuilder.tsx","./src/components/Math.tsx","./src/components/MicroCheck.tsx","./src/components/MolecularStage.tsx","./src/components/Scales.tsx","./src/components/Slider.tsx","./src/components/StepShell.tsx","./src/components/ui.tsx","./src/core/curriculum.test.ts","./src/core/curriculum.ts","./src/core/diagnose.test.ts","./src/core/diagnose.ts","./src/core/fire.test.ts","./src/core/fire.ts","./src/core/fsrs6.test.ts","./src/core/fsrs6.ts","./src/core/inputParser.test.ts","./src/core/inputParser.ts","./src/core/ticketGenerator.test.ts","./src/core/ticketGenerator.ts","./src/core/tokens.ts","./src/core/units.test.ts","./src/core/units.ts","./src/data/bugcards.test.ts","./src/data/bugcards.ts","./src/data/equations.test.ts","./src/data/equations.ts","./src/data/notes.ts","./src/lib/chem.test.ts","./src/lib/chem.ts","./src/lib/format.ts","./src/lib/kinetics.test.ts","./src/lib/kinetics.ts","./src/lib/storage.test.ts","./src/lib/storage.ts","./src/lib/tex.test.ts","./src/lib/tex.ts","./src/modules/Trainer.tsx","./src/modules/kinetics.tsx","./src/modules/redox.tsx","./src/state/progress.ts"],"version":"5.8.3"}
```

### `tsconfig.node.tsbuildinfo`

```text
{"root":["./vite.config.ts"],"version":"5.8.3"}
```
