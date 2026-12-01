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