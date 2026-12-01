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
