/** Переиспользуемый 2.5D научный физический движок молекул на HTML5 Canvas (CPK 3D-сферы):
 *  - Спрайт-кеш 3D-сфер (createRadialGradient со смещённым верхне-левым бликом, полутенью и рефлексом):
 *    O (CPK красный), H (CPK белый), Cl (CPK зелёный), Ca (серебристо-стальной), S (CPK жёлтый);
 *  - Реальная угловая молекула H₂O (104,5°: центральный O + 2 сферы H);
 *  - Связанная решётка кристаллогидрата CaCl₂·6H₂O (Ca + 2 Cl + 6 угловых H₂O на видимых связях);
 *  - jars: чёткий Side-by-side с тонкой разделительной линией и градуированной микро-шкалой;
 *  - dissolve: падение решёток сверху, всплеск, разрыв связей, гидратные оболочки вокруг ионов
 *    Ca²⁺/Cl⁻ + освобождение 6 H₂O с физическим подъёмом уровня жидкости;
 *  - density / thermal / ambient: объёмные 3D-молекулы H₂O и H₂SO₄ вместо плоских точек. */
import { useEffect, useRef } from 'react';

export type ParticleSimMode =
  | 'ambient'
  | 'jars'
  | 'dissolve'
  | 'density'
  | 'thermal'
  | 'kinetics'
  | 'osmosis';

export interface ParticleSimProps {
  mode: ParticleSimMode;
  height?: number;
  className?: string;
  /** Масса кристаллогидрата (10..25 г) для режима dissolve. */
  gramsAdded?: number;
  /** Подсветка мятным #2de0c3 при попадании ровно в 10,0% (19,7 г). */
  highlightMint?: boolean;
  /** Температура (°C, 20..80) для режима thermal / kinetics. */
  tempC?: number;
  ariaLabel?: string;
}

type AtomKind = 'O' | 'H' | 'Cl' | 'Ca' | 'CaMint' | 'S';

const CPK_PALETTE: Record<AtomKind, { hi: string; mid: string; lo: string; rim: string }> = {
  // Научная палитра CPK: O красный, H белый, Cl зелёный, Ca серебристо-стальной, S жёлтый
  O: { hi: '#fecaca', mid: '#ef4444', lo: '#7f1d1d', rim: 'rgba(254, 202, 202, 0.35)' },
  H: { hi: '#ffffff', mid: '#e2e8f0', lo: '#64748b', rim: 'rgba(255, 255, 255, 0.45)' },
  Cl: { hi: '#bbf7d0', mid: '#22c55e', lo: '#14532d', rim: 'rgba(134, 239, 172, 0.32)' },
  Ca: { hi: '#f8fafc', mid: '#94a3b8', lo: '#334155', rim: 'rgba(226, 232, 240, 0.40)' },
  CaMint: { hi: '#d1fae5', mid: '#2de0c3', lo: '#0f5147', rim: 'rgba(45, 224, 195, 0.50)' },
  S: { hi: '#fef08a', mid: '#eab308', lo: '#713f12', rim: 'rgba(254, 240, 138, 0.35)' },
};

/** Предрассчитанные спрайты 3D-сфер (64x64) для стабильных 60 FPS даже на смартфонах. */
let cachedSprites: Record<AtomKind, HTMLCanvasElement> | null = null;

function getSphereSprites(): Record<AtomKind, HTMLCanvasElement> | null {
  if (typeof document === 'undefined') return null;
  if (cachedSprites) return cachedSprites;

  const size = 64;
  const half = size / 2;
  const r = 27;
  const out = {} as Record<AtomKind, HTMLCanvasElement>;

  for (const kind of Object.keys(CPK_PALETTE) as AtomKind[]) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    if (c) {
      const pal = CPK_PALETTE[kind];
      // Мягкая собственная тень + смещённый верхне-левый источник света
      const grad = c.createRadialGradient(
        half - r * 0.34,
        half - r * 0.34,
        r * 0.08,
        half,
        half,
        r,
      );
      grad.addColorStop(0, pal.hi);
      grad.addColorStop(0.45, pal.mid);
      grad.addColorStop(0.92, pal.lo);
      grad.addColorStop(1, 'rgba(8, 8, 12, 0.92)');

      c.beginPath();
      c.arc(half, half, r, 0, Math.PI * 2);
      c.fillStyle = grad;
      c.fill();

      // Острый зеркальный блик (3D-объём сферы)
      const spec = c.createRadialGradient(
        half - r * 0.36,
        half - r * 0.38,
        0.5,
        half - r * 0.36,
        half - r * 0.38,
        r * 0.34,
      );
      spec.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.beginPath();
      c.arc(half - r * 0.36, half - r * 0.38, r * 0.34, 0, Math.PI * 2);
      c.fillStyle = spec;
      c.fill();

      // Деликатный контровый рефлекс снизу-справа
      c.beginPath();
      c.arc(half, half, r - 0.8, 0.15 * Math.PI, 0.65 * Math.PI);
      c.strokeStyle = pal.rim;
      c.lineWidth = 1.6;
      c.stroke();
    }
    out[kind] = off;
  }

  cachedSprites = out;
  return out;
}

const H2O_HALF_ANGLE = ((104.5 / 2) * Math.PI) / 180; // точный угол воды 104,5°

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'water' | 'trappedWater' | 'caIon' | 'clIon' | 'acid' | 'crystal' | 'drySalt';
  alpha: number;
  phase: number;
  angle: number;
  omega: number;
  clusterId?: number;
}

interface FallingCluster {
  id: number;
  xNorm: number;
  y: number;
  vy: number;
  rot: number;
  delay: number;
  shattered: boolean;
  shatterTime: number;
  rippleX: number;
  rippleY: number;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function ParticleSimCanvas({
  mode,
  height = 220,
  className = '',
  gramsAdded = 10,
  highlightMint = false,
  tempC = 20,
  ariaLabel = 'Интерактивная 3D-симуляция молекул CPK',
}: ParticleSimProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ gramsAdded, highlightMint, tempC, mode });
  const prevGramsRef = useRef(gramsAdded);
  const extraDropTriggerRef = useRef(0);

  if (mode === 'dissolve' && gramsAdded > prevGramsRef.current + 0.35) {
    extraDropTriggerRef.current += 1;
    prevGramsRef.current = gramsAdded;
  } else if (gramsAdded < prevGramsRef.current - 0.35) {
    prevGramsRef.current = gramsAdded;
  }
  stateRef.current = { gramsAdded, highlightMint, tempC, mode };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = getSphereSprites();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = Math.max(280, canvas.clientWidth || 600);
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      if (!canvas) return;
      width = Math.max(260, canvas.clientWidth || 600);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const rng = seededRand(mode.length * 997 + 42);
    const particles: Particle[] = [];
    const fallingClusters: FallingCluster[] = [];
    let lastDropSeen = extraDropTriggerRef.current;

    if (mode === 'ambient') {
      for (let i = 0; i < 24; i++) {
        const kind = i % 5 === 0 ? 'caIon' : i % 4 === 0 ? 'clIon' : 'water';
        particles.push({
          x: rng() * width,
          y: rng() * height,
          vx: (rng() - 0.5) * 0.28,
          vy: (rng() - 0.5) * 0.28,
          r: kind === 'water' ? 4.4 + rng() * 1.4 : 5.0 + rng() * 1.6,
          kind,
          alpha: kind === 'water' ? 0.36 : 0.32,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.4,
        });
      }
    } else if (mode === 'jars') {
      // Банка А: 10 сухих молекул CaCl₂ (Ca + 2 зелёных Cl)
      for (let i = 0; i < 10; i++) {
        particles.push({
          x: 0.14 + rng() * 0.72,
          y: 0.16 + rng() * 0.72,
          vx: (rng() - 0.5) * 0.0004,
          vy: (rng() - 0.5) * 0.0004,
          r: 4.4,
          kind: 'drySalt',
          alpha: 0.96,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.3,
          clusterId: 0,
        });
      }
      // Банка Б: 5 связанных решёток CaCl₂·6H₂O (Ca + 2 Cl + 6 угловых H₂O на связях)
      const latticePositions = [
        [0.28, 0.28],
        [0.72, 0.26],
        [0.50, 0.54],
        [0.27, 0.76],
        [0.73, 0.76],
      ];
      latticePositions.forEach(([lx, ly], idx) => {
        particles.push({
          x: lx,
          y: ly,
          vx: 0,
          vy: 0,
          r: 4.5,
          kind: 'crystal',
          alpha: 0.98,
          phase: idx * 1.25,
          angle: idx * 0.7,
          omega: 0.18 * (idx % 2 === 0 ? 1 : -1),
          clusterId: idx + 1,
        });
      });
    } else if (mode === 'dissolve') {
      // Фоновые угловые молекулы чистой воды H₂O
      for (let i = 0; i < 22; i++) {
        particles.push({
          x: 0.08 + rng() * 0.84,
          y: 0.12 + rng() * 0.80,
          vx: (rng() - 0.5) * 0.75,
          vy: (rng() - 0.5) * 0.75,
          r: 3.1,
          kind: 'water',
          alpha: 0.42,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 1.1,
        });
      }
      // 6 падающих сверху связанных кристаллических решёток CaCl₂·6H₂O
      for (let c = 0; c < 6; c++) {
        fallingClusters.push({
          id: c,
          xNorm: 0.24 + (c / 5) * 0.52 + (rng() - 0.5) * 0.05,
          y: -18 - c * 22,
          vy: 1.5 + rng() * 0.5,
          rot: rng() * Math.PI * 2,
          delay: c * 0.16,
          shattered: prefersReduced,
          shatterTime: prefersReduced ? 0 : -1,
          rippleX: 0,
          rippleY: 0,
        });
      }
      // Ионы Ca²⁺ (в гидратных оболочках из угловых H₂O)
      for (let i = 0; i < 8; i++) {
        particles.push({
          x: 0.14 + rng() * 0.72,
          y: 0.20 + rng() * 0.68,
          vx: (rng() - 0.5) * 0.65,
          vy: (rng() - 0.5) * 0.65,
          r: 4.8,
          kind: 'caIon',
          alpha: 0.98,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.65,
          clusterId: i,
        });
      }
      // Ионы Cl⁻ (зелёные 3D-сферы CPK в гидратации)
      for (let i = 0; i < 14; i++) {
        particles.push({
          x: 0.12 + rng() * 0.76,
          y: 0.18 + rng() * 0.72,
          vx: (rng() - 0.5) * 0.95,
          vy: (rng() - 0.5) * 0.95,
          r: 4.2,
          kind: 'clIon',
          alpha: 0.96,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.9,
          clusterId: i,
        });
      }
      // Вырвавшиеся из кристаллов угловые молекулы H₂O
      for (let i = 0; i < 20; i++) {
        particles.push({
          x: 0.10 + rng() * 0.80,
          y: 0.16 + rng() * 0.76,
          vx: (rng() - 0.5) * 1.25,
          vy: (rng() - 0.5) * 1.25,
          r: 3.6,
          kind: 'trappedWater',
          alpha: 0.94,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 1.4,
          clusterId: i,
        });
      }
    } else if (mode === 'density') {
      // Слева: угловые H₂O (1000 г)
      for (let i = 0; i < 20; i++) {
        particles.push({
          x: 0.08 + rng() * 0.34,
          y: 0.24 + rng() * 0.62,
          vx: (rng() - 0.5) * 0.75,
          vy: (rng() - 0.5) * 0.75,
          r: 3.6,
          kind: 'water',
          alpha: 0.88,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 1.0,
        });
      }
      // Справа: угловые H₂O + тяжёлые 3D-молекулы H₂SO₄ (CPK жёлтая S + 4 красных O + 2 белых H)
      for (let i = 0; i < 16; i++) {
        particles.push({
          x: 0.58 + rng() * 0.34,
          y: 0.24 + rng() * 0.62,
          vx: (rng() - 0.5) * 0.62,
          vy: (rng() - 0.5) * 0.62,
          r: 3.4,
          kind: 'water',
          alpha: 0.72,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.9,
        });
      }
      for (let i = 0; i < 9; i++) {
        particles.push({
          x: 0.58 + rng() * 0.34,
          y: 0.28 + rng() * 0.58,
          vx: (rng() - 0.5) * 0.38,
          vy: (rng() - 0.5) * 0.38,
          r: 5.5,
          kind: 'acid',
          alpha: 0.98,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.45,
        });
      }
    } else if (mode === 'thermal') {
      for (let i = 0; i < 24; i++) {
        particles.push({
          x: 0.16 + rng() * 0.68,
          y: 0.22 + rng() * 0.66,
          vx: (rng() - 0.5) * 0.8,
          vy: (rng() - 0.5) * 0.8,
          r: 3.6,
          kind: 'water',
          alpha: 0.85,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 1.1,
        });
      }
      for (let i = 0; i < 8; i++) {
        particles.push({
          x: 0.20 + rng() * 0.60,
          y: 0.26 + rng() * 0.60,
          vx: (rng() - 0.5) * 0.55,
          vy: (rng() - 0.5) * 0.55,
          r: 4.8,
          kind: 'clIon',
          alpha: 0.96,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 0.7,
        });
      }
    } else {
      for (let i = 0; i < 24; i++) {
        particles.push({
          x: rng() * width,
          y: rng() * height,
          vx: (rng() - 0.5) * 1.1,
          vy: (rng() - 0.5) * 1.1,
          r: i % 3 === 0 ? 4.8 : 3.6,
          kind: i % 3 === 0 ? 'clIon' : 'water',
          alpha: 0.88,
          phase: rng() * Math.PI * 2,
          angle: rng() * Math.PI * 2,
          omega: (rng() - 0.5) * 1.0,
        });
      }
    }

    // ── Хелперы отрисовки 3D CPK-сфер и связанных молекул ──
    const drawSphere = (px: number, py: number, radius: number, kind: AtomKind, alpha = 1) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const sprite = sprites?.[kind];
      if (sprite) {
        const d = radius * 2.28;
        ctx.drawImage(sprite, px - d / 2, py - d / 2, d, d);
      } else {
        const pal = CPK_PALETTE[kind];
        const g = ctx.createRadialGradient(
          px - radius * 0.34,
          py - radius * 0.34,
          radius * 0.1,
          px,
          py,
          radius,
        );
        g.addColorStop(0, pal.hi);
        g.addColorStop(0.5, pal.mid);
        g.addColorStop(1, pal.lo);
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawBond = (x1: number, y1: number, x2: number, y2: number, color = 'rgba(240, 239, 233, 0.34)', lw = 1.4) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    };

    /** Реальная угловая молекула H₂O (104,5°): CPK-красный кислород O + 2 белых водорода H. */
    const drawWaterMolecule = (cx: number, cy: number, rO: number, rot: number, alpha = 1) => {
      const bondLen = rO * 1.28;
      const rH = rO * 0.64;
      const a1 = rot - H2O_HALF_ANGLE;
      const a2 = rot + H2O_HALF_ANGLE;
      const h1x = cx + Math.cos(a1) * bondLen;
      const h1y = cy + Math.sin(a1) * bondLen;
      const h2x = cx + Math.cos(a2) * bondLen;
      const h2y = cy + Math.sin(a2) * bondLen;

      drawBond(cx, cy, h1x, h1y, `rgba(240, 239, 233, ${0.42 * alpha})`, Math.max(1, rO * 0.32));
      drawBond(cx, cy, h2x, h2y, `rgba(240, 239, 233, ${0.42 * alpha})`, Math.max(1, rO * 0.32));
      drawSphere(h1x, h1y, rH, 'H', alpha);
      drawSphere(h2x, h2y, rH, 'H', alpha);
      drawSphere(cx, cy, rO, 'O', alpha);
    };

    /** Безводная молекула CaCl₂: серебристый Ca + 2 зелёных Cl на связях. */
    const drawDryCaCl2 = (cx: number, cy: number, scale: number, rot: number, alpha = 1) => {
      const d = 8.2 * scale;
      const cl1x = cx + Math.cos(rot) * d;
      const cl1y = cy + Math.sin(rot) * d;
      const cl2x = cx - Math.cos(rot) * d;
      const cl2y = cy - Math.sin(rot) * d;
      drawBond(cl1x, cl1y, cl2x, cl2y, `rgba(180, 235, 200, ${0.42 * alpha})`, 1.6 * scale);
      drawSphere(cl1x, cl1y, 4.0 * scale, 'Cl', alpha);
      drawSphere(cl2x, cl2y, 4.0 * scale, 'Cl', alpha);
      drawSphere(cx, cy, 4.4 * scale, 'Ca', alpha);
    };

    /** Связанная кристаллическая решётка CaCl₂·6H₂O: Ca + 2 Cl + 6 угловых H₂O на координационных связях. */
    const drawHydrateLattice = (cx: number, cy: number, scale: number, rot: number, alpha = 1) => {
      const orbitR = 14.5 * scale;
      const clDist = 8.0 * scale;

      // 6 координационных связей и 6 угловых молекул H₂O по кольцу
      for (let k = 0; k < 6; k++) {
        const ang = rot + (k / 6) * Math.PI * 2;
        const wx = cx + Math.cos(ang) * orbitR;
        const wy = cy + Math.sin(ang) * orbitR;
        drawBond(cx, cy, wx, wy, `rgba(148, 197, 255, ${0.30 * alpha})`, 1.0 * scale);
        // Кислород направлен к катиону Ca²⁺, водороды наружу
        drawWaterMolecule(wx, wy, 2.5 * scale, ang, alpha);
      }

      // Ядро CaCl₂ в центре решётки
      const cl1x = cx + Math.cos(rot + 0.52) * clDist;
      const cl1y = cy + Math.sin(rot + 0.52) * clDist;
      const cl2x = cx - Math.cos(rot + 0.52) * clDist;
      const cl2y = cy - Math.sin(rot + 0.52) * clDist;
      drawBond(cl1x, cl1y, cl2x, cl2y, `rgba(134, 239, 172, ${0.5 * alpha})`, 1.4 * scale);
      drawSphere(cl1x, cl1y, 3.6 * scale, 'Cl', alpha);
      drawSphere(cl2x, cl2y, 3.6 * scale, 'Cl', alpha);
      drawSphere(cx, cy, 4.4 * scale, 'Ca', alpha);
    };

    /** Гидратированный ион Ca²⁺ (в окружении 3 ориентированных угловых молекул H₂O). */
    const drawHydratedCa = (cx: number, cy: number, rot: number, mint: boolean, alpha = 1) => {
      const shellR = 10.2;
      for (let k = 0; k < 3; k++) {
        const ang = rot + (k / 3) * Math.PI * 2;
        const wx = cx + Math.cos(ang) * shellR;
        const wy = cy + Math.sin(ang) * shellR;
        drawBond(cx, cy, wx, wy, mint ? 'rgba(45, 224, 195, 0.34)' : 'rgba(240, 239, 233, 0.20)', 0.9);
        drawWaterMolecule(wx, wy, 2.3, ang, alpha * 0.9);
      }
      drawSphere(cx, cy, 4.8, mint ? 'CaMint' : 'Ca', alpha);
    };

    /** 3D-молекула H₂SO₄ (CPK жёлтая S в центре + 4 красных O + 2 белых H). */
    const drawSulfuricAcid = (cx: number, cy: number, scale: number, rot: number, alpha = 1) => {
      const d = 6.2 * scale;
      for (let k = 0; k < 4; k++) {
        const ang = rot + (k / 4) * Math.PI * 2 + Math.PI / 4;
        const ox = cx + Math.cos(ang) * d;
        const oy = cy + Math.sin(ang) * d;
        drawBond(cx, cy, ox, oy, `rgba(250, 204, 21, ${0.42 * alpha})`, 1.4 * scale);
        if (k === 0 || k === 2) {
          const hx = ox + Math.cos(ang) * 4.4 * scale;
          const hy = oy + Math.sin(ang) * 4.4 * scale;
          drawBond(ox, oy, hx, hy, `rgba(240, 239, 233, ${0.45 * alpha})`, 1.0 * scale);
          drawSphere(hx, hy, 2.2 * scale, 'H', alpha);
        }
        drawSphere(ox, oy, 3.2 * scale, 'O', alpha);
      }
      drawSphere(cx, cy, 4.4 * scale, 'S', alpha);
    };

    const drawBeaker = (
      x: number,
      y: number,
      w: number,
      h: number,
      liquidTopY: number,
      accentStroke: string,
      liquidTint: string,
      wavePhase = 0,
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 2, liquidTopY, w - 4, Math.max(4, y + h - liquidTopY - 2), [3, 3, 12, 12]);
      ctx.fillStyle = liquidTint;
      ctx.fill();

      // Живой мениск
      ctx.beginPath();
      ctx.moveTo(x + 3, liquidTopY);
      const dip = 3.5 + Math.sin(wavePhase) * 1.4;
      ctx.quadraticCurveTo(x + w / 2, liquidTopY + dip, x + w - 3, liquidTopY);
      ctx.strokeStyle = accentStroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Контур лабораторного стекла
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + h - 12);
      ctx.quadraticCurveTo(x, y + h, x + 12, y + h);
      ctx.lineTo(x + w - 12, y + h);
      ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - 12);
      ctx.lineTo(x + w, y);
      ctx.strokeStyle = 'rgba(240, 239, 233, 0.34)';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // Стеклянный блик слева
      ctx.beginPath();
      ctx.moveTo(x + 5, y + 8);
      ctx.lineTo(x + 5, y + h - 18);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };

    let rafId = 0;
    const startTime = performance.now();
    let prevNow = startTime;

    const render = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.008, (now - prevNow) / 1000));
      prevNow = now;
      const elapsed = (now - startTime) / 1000;
      const st = stateRef.current;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#0b0b0f';
      ctx.fillRect(0, 0, width, height);

      if (st.mode === 'ambient') {
        const speed = prefersReduced ? 0 : 1;
        for (const p of particles) {
          p.x = (p.x + p.vx * speed + width) % width;
          p.y = (p.y + p.vy * speed + height) % height;
          p.angle += p.omega * dt * speed;
          if (p.kind === 'water') {
            drawWaterMolecule(p.x, p.y, p.r, p.angle, p.alpha);
          } else if (p.kind === 'clIon') {
            drawSphere(p.x, p.y, p.r, 'Cl', p.alpha);
          } else {
            drawSphere(p.x, p.y, p.r, 'CaMint', p.alpha);
          }
        }
      } else if (st.mode === 'jars') {
        // Чёткий Side-by-side с тонкой центральной разделительной линией и микро-шкалой
        const compact = width < 420;
        const centerX = width / 2;
        const pad = compact ? 10 : 18;
        const centerGap = compact ? 24 : 36;
        const jarW = Math.min(220, (width - pad * 2 - centerGap) / 2);
        const leftX = centerX - centerGap / 2 - jarW;
        const rightX = centerX + centerGap / 2;
        const jarY = 32;
        const jarH = height - (compact ? 68 : 60);

        // Тонкая центральная разделительная линия + микро-шкала массы (0 / 5 / 10 г)
        ctx.save();
        ctx.strokeStyle = 'rgba(240, 239, 233, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX, 14);
        ctx.lineTo(centerX, height - 26);
        ctx.stroke();

        // Микро-шкала на центральной оси
        const scaleBottom = jarY + jarH - 8;
        const scaleTop = jarY + 18;
        const ticks = [
          { frac: 0, label: '0 г' },
          { frac: 0.5, label: '5 г' },
          { frac: 1, label: '10 г' },
        ];
        ctx.font = '600 8.5px ui-monospace, monospace';
        ctx.textAlign = 'center';
        for (const tk of ticks) {
          const ty = scaleBottom - tk.frac * (scaleBottom - scaleTop);
          ctx.beginPath();
          ctx.moveTo(centerX - 5, ty);
          ctx.lineTo(centerX + 5, ty);
          ctx.strokeStyle = 'rgba(240, 239, 233, 0.38)';
          ctx.stroke();
          ctx.fillStyle = '#0b0b0f';
          ctx.fillRect(centerX - 11, ty - 5, 22, 10);
          ctx.fillStyle = 'rgba(205, 205, 220, 0.72)';
          ctx.fillText(tk.label, centerX, ty + 3);
        }
        ctx.restore();

        // Заголовки банок
        ctx.fillStyle = 'rgba(240, 239, 233, 0.94)';
        ctx.font = compact ? '600 11px ui-sans-serif, system-ui, sans-serif' : '600 12.5px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(compact ? 'Банка А · CaCl₂' : 'Банка А · Сухая CaCl₂ (10 г)', leftX + jarW / 2, 20);
        ctx.fillText(compact ? 'Банка Б · CaCl₂·6H₂O' : 'Банка Б · CaCl₂·6H₂O (10 г)', rightX + jarW / 2, 20);

        drawBeaker(leftX, jarY, jarW, jarH, jarY + jarH * 0.44, 'rgba(34,197,94,0.52)', 'rgba(34,197,94,0.06)');
        drawBeaker(rightX, jarY, jarW, jarH, jarY + jarH * 0.30, 'rgba(239,68,68,0.52)', 'rgba(239,68,68,0.06)');

        const jitter = prefersReduced ? 0 : 1;
        const scaleMol = compact ? 0.78 : 0.92;
        for (const p of particles) {
          if (p.kind === 'drySalt') {
            const bx = leftX + 18 + p.x * (jarW - 36);
            const by = jarY + jarH * 0.50 + p.y * (jarH * 0.42);
            const jx = Math.sin(elapsed * 1.8 + p.phase) * 1.2 * jitter;
            const jy = Math.cos(elapsed * 1.6 + p.phase) * 1.2 * jitter;
            drawDryCaCl2(bx + jx, by + jy, scaleMol, p.angle + elapsed * 0.25 * jitter, p.alpha);
          } else if (p.kind === 'crystal') {
            const cx = rightX + 20 + p.x * (jarW - 40);
            const cy = jarY + jarH * 0.36 + p.y * (jarH * 0.54);
            drawHydrateLattice(cx, cy, compact ? 0.72 : 0.88, p.angle + elapsed * 0.28 * jitter, p.alpha);
          }
        }

        // Адаптивные 2-строчные подписи без обрезки на 390px + мини-легенда CPK
        ctx.fillStyle = 'rgba(205, 205, 220, 0.84)';
        ctx.font = compact ? '10.5px ui-sans-serif, system-ui, sans-serif' : '11px ui-sans-serif, system-ui, sans-serif';
        const leftCx = leftX + jarW / 2;
        const rightCx = rightX + jarW / 2;
        if (compact) {
          ctx.fillText('только CaCl₂', leftCx, height - 18);
          ctx.fillText('(сухая соль)', leftCx, height - 6);
          ctx.fillText('решётка держит', rightCx, height - 18);
          ctx.fillText('6 угловых H₂O', rightCx, height - 6);
        } else {
          ctx.fillText('только сухие молекулы CaCl₂', leftCx, height - 10);
          ctx.fillText('связанная решётка с 6 угловыми H₂O (O красн., H бел.)', rightCx, height - 10);
        }
      } else if (st.mode === 'dissolve') {
        const compact = width < 420;
        const beakerW = Math.min(340, width - (compact ? 24 : 44));
        const beakerX = (width - beakerW) / 2;
        const beakerY = 20;
        const beakerH = height - 40;

        const shatteredCount = fallingClusters.filter((c) => c.shattered).length;
        const dropProgress = Math.min(1, shatteredCount / 6);
        const massNorm = Math.max(0, Math.min(1, (st.gramsAdded - 10) / 15));
        const risePx = dropProgress * 10 + massNorm * 16;
        const liquidTop = beakerY + beakerH * 0.36 - risePx;

        if (extraDropTriggerRef.current > lastDropSeen) {
          lastDropSeen = extraDropTriggerRef.current;
          fallingClusters.push({
            id: fallingClusters.length,
            xNorm: 0.28 + Math.random() * 0.44,
            y: 2,
            vy: 2.0,
            rot: Math.random() * Math.PI * 2,
            delay: 0,
            shattered: false,
            shatterTime: -1,
            rippleX: 0,
            rippleY: 0,
          });
          if (fallingClusters.length > 12) fallingClusters.shift();
        }

        const strokeCol = st.highlightMint ? '#2de0c3' : 'rgba(139, 133, 255, 0.82)';
        const tintCol = st.highlightMint ? 'rgba(45, 224, 195, 0.14)' : 'rgba(106, 169, 255, 0.09)';
        drawBeaker(beakerX, beakerY, beakerW, beakerH, liquidTop, strokeCol, tintCol, elapsed * 3.0);

        // Падающие связанные 3D-решётки CaCl₂·6H₂O → удар → разрыв связей и разлёт угловых H₂O
        for (const fc of fallingClusters) {
          if (elapsed < fc.delay) continue;
          const cx = beakerX + fc.xNorm * beakerW;
          if (!fc.shattered) {
            fc.vy += 9.8 * dt * 13;
            fc.y += fc.vy * dt * 2.0;
            fc.rot += dt * 1.4;
            drawHydrateLattice(cx, fc.y, compact ? 0.72 : 0.85, fc.rot, 0.98);
            if (fc.y >= liquidTop + 6) {
              fc.shattered = true;
              fc.shatterTime = elapsed;
              fc.rippleX = cx;
              fc.rippleY = liquidTop + 3;
            }
          } else if (fc.shatterTime >= 0) {
            const age = elapsed - fc.shatterTime;
            if (age < 0.8) {
              const t = age / 0.8;
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(fc.rippleX, fc.rippleY, 9 + t * 30, 3 + t * 8, 0, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(240, 239, 233, ${(1 - t) * 0.55})`;
              ctx.lineWidth = 1.5;
              ctx.stroke();
              ctx.restore();

              // 6 вырвавшихся угловых молекул H₂O разлетаются из разрушенной решётки
              for (let k = 0; k < 6; k++) {
                const ang = (k / 6) * Math.PI * 2 + fc.id;
                const dist = 8 + t * 36;
                const wx = fc.rippleX + Math.cos(ang) * dist;
                const wy = fc.rippleY + 6 + Math.abs(Math.sin(ang)) * dist * 0.82;
                drawWaterMolecule(wx, wy, 2.4, ang, 1 - t * 0.65);
              }
            }
          }
        }

        const ratio = Math.max(0.36, Math.min(1, st.gramsAdded / 25));
        const activeCaCount = Math.round(ratio * 8 * Math.max(0.25, dropProgress));
        const activeClCount = Math.round(ratio * 14 * Math.max(0.25, dropProgress));
        const activeTrappedCount = Math.round(ratio * 20 * Math.max(0.25, dropProgress));
        const speed = prefersReduced ? 0 : 1;

        for (const p of particles) {
          if (p.kind === 'caIon' && (p.clusterId ?? 0) >= activeCaCount) continue;
          if (p.kind === 'clIon' && (p.clusterId ?? 0) >= activeClCount) continue;
          if (p.kind === 'trappedWater' && (p.clusterId ?? 0) >= activeTrappedCount) continue;

          if (speed > 0) {
            p.x += p.vx * dt * 0.22;
            p.y += p.vy * dt * 0.24;
            p.angle += p.omega * dt;
            if (p.x < 0.07 || p.x > 0.93) p.vx *= -1;
            if (p.y < 0.08 || p.y > 0.92) p.vy *= -1;
            p.x = Math.max(0.07, Math.min(0.93, p.x));
            p.y = Math.max(0.08, Math.min(0.92, p.y));
          }

          const px = beakerX + 12 + p.x * (beakerW - 24);
          const py = liquidTop + 12 + p.y * Math.max(16, beakerY + beakerH - liquidTop - 22);

          if (p.kind === 'caIon') {
            drawHydratedCa(px, py, p.angle, st.highlightMint, p.alpha);
          } else if (p.kind === 'clIon') {
            drawSphere(px, py, compact ? 3.8 : 4.3, 'Cl', p.alpha);
          } else if (p.kind === 'trappedWater') {
            drawWaterMolecule(px, py, compact ? 2.8 : 3.2, p.angle, p.alpha);
          } else {
            drawWaterMolecule(px, py, compact ? 2.3 : 2.6, p.angle, 0.34);
          }
        }

        // Информационная строка + CPK-легенда
        ctx.fillStyle = st.highlightMint ? '#2de0c3' : 'rgba(240, 239, 233, 0.86)';
        ctx.font = compact ? '600 10.5px ui-sans-serif, system-ui, sans-serif' : '600 11.5px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        const saltG = (st.gramsAdded * 111) / 219;
        const trappedG = st.gramsAdded - saltG;
        ctx.fillText(
          `В стакане: ${saltG.toFixed(1).replace('.', ',')} г соли + ${trappedG.toFixed(1).replace('.', ',')} г воды из кристаллов`,
          width / 2,
          height - 6,
        );
      } else if (st.mode === 'density') {
        const compact = width < 420;
        const pad = compact ? 10 : 16;
        const gap = compact ? 14 : 24;
        const jarW = Math.min(230, (width - pad * 2 - gap) / 2);
        const startX = (width - jarW * 2 - gap) / 2;
        const jarY = 34;
        const jarH = height - 62;
        const liquidTop = jarY + jarH * 0.16;

        ctx.fillStyle = 'rgba(240, 239, 233, 0.92)';
        ctx.font = compact ? '600 11px ui-sans-serif, system-ui, sans-serif' : '600 12.5px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1 л воды (1000 г)', startX + jarW / 2, 20);
        ctx.fillText('1 л 10% H₂SO₄ (1080 г)', startX + jarW + gap + jarW / 2, 20);

        drawBeaker(startX, jarY, jarW, jarH, liquidTop, 'rgba(239,68,68,0.5)', 'rgba(112,179,255,0.08)');
        drawBeaker(startX + jarW + gap, jarY, jarW, jarH, liquidTop, 'rgba(234,179,8,0.68)', 'rgba(234,179,8,0.09)');

        const speed = prefersReduced ? 0 : 1;
        for (const p of particles) {
          const isRight = p.x >= 0.5;
          const bx0 = isRight ? startX + jarW + gap : startX;
          const minX = isRight ? 0.54 : 0.04;
          const maxX = isRight ? 0.94 : 0.44;
          if (speed > 0) {
            p.x += p.vx * dt * 0.14;
            p.y += p.vy * dt * 0.22;
            p.angle += p.omega * dt;
            if (p.x < minX || p.x > maxX) p.vx *= -1;
            if (p.y < 0.24 || p.y > 0.88) p.vy *= -1;
            p.x = Math.max(minX, Math.min(maxX, p.x));
            p.y = Math.max(0.24, Math.min(0.88, p.y));
          }
          const normX = (p.x - minX) / (maxX - minX);
          const normY = (p.y - 0.24) / 0.64;
          const px = bx0 + 14 + normX * (jarW - 28);
          const py = liquidTop + 14 + normY * (jarY + jarH - liquidTop - 28);

          if (p.kind === 'acid') {
            drawSulfuricAcid(px, py, compact ? 0.82 : 0.98, p.angle, p.alpha);
          } else {
            drawWaterMolecule(px, py, compact ? 2.7 : 3.2, p.angle, p.alpha);
          }
        }

        ctx.fillStyle = 'rgba(200, 200, 215, 0.84)';
        ctx.font = compact ? '10px ui-sans-serif, system-ui, sans-serif' : '11.5px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('M = 18 г/моль', startX + jarW / 2, height - 8);
        ctx.fillText('M = 98 г/моль (5,4× тяжелее)', startX + jarW + gap + jarW / 2, height - 8);
      } else if (st.mode === 'thermal') {
        const tNorm = Math.max(0, Math.min(1, (st.tempC - 20) / 60));
        const volMl = Math.round(1000 + tNorm * 30);
        const beakerW = Math.min(250, width - 110);
        const beakerX = (width - beakerW) / 2 - 22;
        const beakerY = 22;
        const beakerH = height - 50;
        const baseTop = beakerY + beakerH * 0.34;
        const liquidTop = baseTop - tNorm * 26;

        const heatTint = `rgba(${Math.round(106 + tNorm * 145)}, ${Math.round(169 - tNorm * 45)}, ${Math.round(255 - tNorm * 165)}, 0.13)`;
        const meniscusColor = tNorm > 0.5 ? '#ff9d55' : '#2de0c3';
        drawBeaker(beakerX, beakerY, beakerW, beakerH, liquidTop, meniscusColor, heatTint, elapsed * (2 + tNorm * 5));

        const scaleX = beakerX + beakerW + 10;
        ctx.strokeStyle = 'rgba(240, 239, 233, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(beakerX + beakerW - 6, baseTop);
        ctx.lineTo(scaleX, baseTop);
        ctx.moveTo(beakerX + beakerW - 6, baseTop - 26);
        ctx.lineTo(scaleX, baseTop - 26);
        ctx.stroke();

        ctx.fillStyle = 'rgba(200, 200, 215, 0.78)';
        ctx.font = '10.5px ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('1000 мл', scaleX + 4, baseTop + 4);
        ctx.fillStyle = tNorm > 0.5 ? '#ff9d55' : 'rgba(200, 200, 215, 0.78)';
        ctx.fillText('1030 мл', scaleX + 4, baseTop - 22);

        const speedMult = prefersReduced ? 0 : 0.7 + tNorm * 2.2;
        for (const p of particles) {
          if (speedMult > 0) {
            p.x += p.vx * dt * 0.30 * speedMult;
            p.y += p.vy * dt * 0.34 * speedMult;
            p.angle += p.omega * dt * speedMult;
            if (p.x < 0.08 || p.x > 0.92) p.vx *= -1;
            if (p.y < 0.06 || p.y > 0.92) p.vy *= -1;
            p.x = Math.max(0.08, Math.min(0.92, p.x));
            p.y = Math.max(0.06, Math.min(0.92, p.y));
          }
          const px = beakerX + 12 + p.x * (beakerW - 24);
          const py = liquidTop + 12 + p.y * (beakerY + beakerH - liquidTop - 24);
          if (p.kind === 'clIon') {
            drawSphere(px, py, p.r, 'Cl', p.alpha);
          } else {
            drawWaterMolecule(px, py, 3.0, p.angle, p.alpha);
          }
        }

        if (tNorm > 0.05) {
          ctx.fillStyle = `rgba(255, 120, 60, ${0.18 + tNorm * 0.55})`;
          ctx.beginPath();
          ctx.roundRect(beakerX + 24, beakerY + beakerH + 5, beakerW - 48, 5, 3);
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(240, 239, 233, 0.92)';
        ctx.font = '600 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`T = ${Math.round(st.tempC)} °C · V = ${volMl} мл · Масса воды = const`, width / 2, height - 6);
      } else {
        const speed = prefersReduced ? 0 : 1;
        for (const p of particles) {
          p.x = (p.x + p.vx * speed + width) % width;
          p.y = (p.y + p.vy * speed + height) % height;
          p.angle += p.omega * dt * speed;
          if (p.kind === 'clIon') {
            drawSphere(p.x, p.y, p.r, 'Cl', p.alpha);
          } else {
            drawWaterMolecule(p.x, p.y, 3.2, p.angle, p.alpha);
          }
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [mode, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height: `${height}px` }}
      className={`block w-full rounded-2xl ${className}`}
      role="img"
      aria-label={ariaLabel}
    />
  );
}
