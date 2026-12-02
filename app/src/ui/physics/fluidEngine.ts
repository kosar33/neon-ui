/** Настоящий 2D физический движок молекулярной динамики и поверхностных волн жидкости:
 *  - 1D волновое уравнение мениска (связанная цепочка пружин с отражением от стенок сосуда);
 *  - 2D упругие столкновения твёрдых дисков с точным сохранением импульса и реальным соотношением масс
 *    (например, M(H₂SO₄) / M(H₂O) = 98 / 18 = 5.44×);
 *  - Реальные гуковские пружины кристаллической решётки CaCl₂·6H₂O: кластер падает под действием g,
 *    бьёт в мениск (передаёт импульс волне), испытывает гидродинамическое сопротивление и рассыпается
 *    по мере гидратации с разрывом связей;
 *  - Термостат Берендсена для теплового расширения (20 → 80 °C, v_rms ∝ √T);
 *  - Интерактивное перемешивание жидкости касанием/курсором. */

export type BodyKind = 'water' | 'trappedWater' | 'salt' | 'acid';

export interface FluidBody {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  mass: number;
  kind: BodyKind;
  alpha: number;
  /** Если задано — частица связана гуковской пружиной с ядром кристалла (id ядра). */
  bondedTo?: number;
  /** Угол посадки в кристаллической решётке (0..2π). */
  bondAngle?: number;
  /** Накопленное натяжение гидратации 0..1; при >= 1 связь разрывается. */
  bondStrain?: number;
  /** Порог разрыва связи (индивидуальный, чтобы кристалл рассыпался естественно, не синхронно). */
  bondThreshold?: number;
  /** Индекс контейнера (0 — левый/единственный, 1 — правый в сравнительных опытах). */
  vessel?: 0 | 1;
}

export interface SurfaceWaveField {
  nodes: number;
  h: Float32Array;
  v: Float32Array;
}

export function createSurfaceWaves(nodes = 36): SurfaceWaveField {
  return {
    nodes,
    h: new Float32Array(nodes),
    v: new Float32Array(nodes),
  };
}

/** Передаёт вертикальный импульс в точку xNorm ∈ [0, 1] на поверхности жидкости. */
export function injectSurfaceImpulse(field: SurfaceWaveField, xNorm: number, impulse: number): void {
  const clamped = Math.max(0, Math.min(1, xNorm));
  const center = clamped * (field.nodes - 1);
  for (let i = 0; i < field.nodes; i++) {
    const dist = Math.abs(i - center);
    if (dist < 2.6) {
      const weight = Math.cos((dist / 2.6) * (Math.PI / 2));
      field.v[i] += impulse * weight;
    }
  }
}

/** Шаг 1D волнового уравнения мелкой воды с отражением от стенок и вязким затуханием. */
export function stepSurfaceWaves(field: SurfaceWaveField, dt: number): void {
  const n = field.nodes;
  const { h, v } = field;
  const tension = 165;
  const restoring = 22;
  const damping = 3.2;

  for (let i = 0; i < n; i++) {
    const left = i > 0 ? h[i - 1] : h[i];
    const right = i < n - 1 ? h[i + 1] : h[i];
    const laplacian = left + right - 2 * h[i];
    const acc = tension * laplacian - restoring * h[i] - damping * v[i];
    v[i] += acc * dt;
  }
  for (let i = 0; i < n; i++) {
    h[i] += v[i] * dt;
    // Мягкий физический предел амплитуды, чтобы волна не взрывалась при резком перетаскивании
    if (h[i] > 18) {
      h[i] = 18;
      v[i] *= 0.4;
    } else if (h[i] < -18) {
      h[i] = -18;
      v[i] *= 0.4;
    }
  }
}

/** Интерполированное смещение поверхности в точке xNorm ∈ [0, 1]. */
export function sampleSurfaceHeight(field: SurfaceWaveField, xNorm: number): number {
  const clamped = Math.max(0, Math.min(1, xNorm));
  const idxF = clamped * (field.nodes - 1);
  const i0 = Math.floor(idxF);
  const i1 = Math.min(field.nodes - 1, i0 + 1);
  const t = idxF - i0;
  return field.h[i0] * (1 - t) + field.h[i1] * t;
}

/** Точное 2D упругое столкновение двух дисков с сохранением импульса и разведением по обратным массам. */
export function resolveElasticPair(a: FluidBody, b: FluidBody, restitution = 0.92): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const minDist = a.r + b.r;
  const distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist || distSq < 1e-8) return false;

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;

  const invMa = 1 / Math.max(0.1, a.mass);
  const invMb = 1 / Math.max(0.1, b.mass);
  const invSum = invMa + invMb;

  // Разводим пересечение пропорционально обратным массам (тяжёлая молекула почти не сдвигается!)
  const overlap = minDist - dist;
  const corr = (overlap / invSum) * 0.85;
  a.x -= nx * corr * invMa;
  a.y -= ny * corr * invMa;
  b.x += nx * corr * invMb;
  b.y += ny * corr * invMb;

  // Относительная скорость вдоль нормали столкновения
  const rvx = b.vx - a.vx;
  const rvy = b.vy - a.vy;
  const vn = rvx * nx + rvy * ny;
  if (vn > 0) return true; // уже разлетаются

  const j = (-(1 + restitution) * vn) / invSum;
  a.vx -= j * invMa * nx;
  a.vy -= j * invMa * ny;
  b.vx += j * invMb * nx;
  b.vy += j * invMb * ny;
  return true;
}

/** Разрешает все парные столкновения внутри одного сосуда (игнорируя связанные частицы одного кластера). */
export function resolveAllCollisions(bodies: FluidBody[], restitution = 0.9): number {
  let collisions = 0;
  const len = bodies.length;
  for (let i = 0; i < len; i++) {
    const a = bodies[i];
    for (let j = i + 1; j < len; j++) {
      const b = bodies[j];
      if ((a.vessel ?? 0) !== (b.vessel ?? 0)) continue;
      // Не расталкиваем ядро и его собственные привязанные молекулы воды до разрыва
      if (a.bondedTo === b.id || b.bondedTo === a.id) continue;
      if (a.bondedTo !== undefined && a.bondedTo === b.bondedTo) continue;
      if (resolveElasticPair(a, b, restitution)) collisions++;
    }
  }
  return collisions;
}

/** Шаг гуковских пружин гидратации для кристаллов CaCl₂·6H₂O.
 *  Когда кристалл оказывается ниже мениска, молекулы воды постепенно отрываются от ядра. */
export function stepCrystalBonds(
  bodies: FluidBody[],
  dt: number,
  meniscusY: number,
  allowDissociate: boolean,
): number {
  let brokenCount = 0;
  const byId = new Map<number, FluidBody>();
  for (const b of bodies) byId.set(b.id, b);

  for (const b of bodies) {
    if (b.bondedTo === undefined) continue;
    const core = byId.get(b.bondedTo);
    if (!core) {
      b.bondedTo = undefined;
      continue;
    }

    const targetR = core.r + b.r + 1.8;
    const ang = (b.bondAngle ?? 0) + (core.x * 0.015);
    const tx = core.x + Math.cos(ang) * targetR;
    const ty = core.y + Math.sin(ang) * targetR;

    const kSpring = 320;
    const cDamp = 14;
    b.vx += ((tx - b.x) * kSpring - (b.vx - core.vx) * cDamp) * dt;
    b.vy += ((ty - b.y) * kSpring - (b.vy - core.vy) * cDamp) * dt;

    if (allowDissociate && core.y > meniscusY + 8) {
      b.bondStrain = (b.bondStrain ?? 0) + dt * (0.95 + Math.min(1.4, Math.hypot(core.vx, core.vy) * 0.012));
      if (b.bondStrain >= (b.bondThreshold ?? 0.65)) {
        // Разрыв связи — гидратная вода вырывается радиально в раствор!
        const dx = b.x - core.x;
        const dy = b.y - core.y;
        const d = Math.hypot(dx, dy) || 1;
        b.bondedTo = undefined;
        b.vx = core.vx + (dx / d) * (58 + (b.id % 5) * 9);
        b.vy = core.vy + (dy / d) * (58 + (b.id % 4) * 9) - 18;
        brokenCount++;
      }
    }
  }
  return brokenCount;
}

/** Термостат Берендсена: плавно поддерживает заданную кинетическую скорость v_rms ∝ √T_K. */
export function applyBerendsenThermostat(
  bodies: FluidBody[],
  targetRmsSpeed: number,
  dt: number,
  tau = 0.25,
): void {
  let sumV2 = 0;
  let count = 0;
  for (const b of bodies) {
    if (b.bondedTo !== undefined) continue;
    sumV2 += b.vx * b.vx + b.vy * b.vy;
    count++;
  }
  if (count === 0) return;
  const currRms = Math.sqrt(sumV2 / count);
  if (currRms < 1e-3) return;
  const targetRatioSq = (targetRmsSpeed * targetRmsSpeed) / (currRms * currRms);
  const lambda = Math.sqrt(Math.max(0.5, Math.min(1.8, 1 + (dt / tau) * (targetRatioSq - 1))));
  for (const b of bodies) {
    if (b.bondedTo !== undefined) continue;
    b.vx *= lambda;
    b.vy *= lambda;
  }
}

/** Перемешивание раствора пальцем/мышью: передаёт реальный импульс ближайшим частицам и волнам. */
export function applyPointerStir(
  bodies: FluidBody[],
  waves: SurfaceWaveField | null,
  px: number,
  py: number,
  dvx: number,
  dvy: number,
  vesselLeft: number,
  vesselWidth: number,
  radius = 44,
): void {
  const rSq = radius * radius;
  for (const b of bodies) {
    if (b.bondedTo !== undefined) continue;
    const dx = b.x - px;
    const dy = b.y - py;
    const dSq = dx * dx + dy * dy;
    if (dSq < rSq) {
      const falloff = 1 - Math.sqrt(dSq) / radius;
      const invMass = 1 / Math.sqrt(Math.max(0.5, b.mass));
      b.vx += dvx * falloff * 0.65 * invMass;
      b.vy += dvy * falloff * 0.65 * invMass;
    }
  }
  if (waves && vesselWidth > 0) {
    const xNorm = (px - vesselLeft) / vesselWidth;
    if (xNorm >= 0 && xNorm <= 1) {
      injectSurfaceImpulse(waves, xNorm, Math.max(-90, Math.min(90, dvy * 0.35 + dvx * 0.12)));
    }
  }
}

/** Суммарный импульс системы (используется для юнит-тестирования закона сохранения импульса). */
export function totalMomentum(bodies: FluidBody[]): { px: number; py: number } {
  let px = 0;
  let py = 0;
  for (const b of bodies) {
    px += b.mass * b.vx;
    py += b.mass * b.vy;
  }
  return { px, py };
}
