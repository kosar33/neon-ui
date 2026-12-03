/** Физические качающиеся весы с настоящей пружинной физикой (затухающий осциллятор):
 *  - mode="density": День 1, Экран 3 — 1 л чистой воды (1000 г) vs 1 л 10% H₂SO₄ (перевешивает вниз до 1080 г);
 *  - mode="tickets": День 2 — весы «билетов H⁺ / OH⁻» (1 молекула H₂SO₄/H₃PO₄ vs число молекул NaOH);
 *  - mode="equiv":   Дни 3–4 — весы закона эквивалентов C₁·V₁ = C₂·V₂. */
import { useEffect, useRef, useState } from 'react';

export interface BalanceBeamProps {
  mode: 'density' | 'tickets' | 'equiv';
  /** Для density: если true — весы перевешивают вправо до 1080 г с пружинным колебанием. */
  revealed?: boolean;
  /** Для tickets: сколько протонов H⁺ даёт кислота (1 = HCl, 2 = H₂SO₄, 3 = H₃PO₄). */
  acidProtons?: number;
  acidFormula?: string;
  /** Для tickets: сколько молекул NaOH (OH⁻) поставил ученик на правую чашу. */
  baseCount?: number;
  /** Для equiv: левая и правая сторона (ммоль-экв). */
  leftEquiv?: number;
  rightEquiv?: number;
  leftCaption?: string;
  rightCaption?: string;
}

export function BalanceBeamSVG({
  mode,
  revealed = false,
  acidProtons = 2,
  acidFormula = 'H₂SO₄',
  baseCount = 1,
  leftEquiv = 2.0,
  rightEquiv = 1.0,
  leftCaption = 'Кислота (C₁·V₁)',
  rightCaption = 'Титрант (C₂·V₂)',
}: BalanceBeamProps) {
  // Целевой угол коромысла в градусах (> 0 — правая чаша вниз, < 0 — левая чаша вниз)
  let targetAngle = 0;
  let balanced = false;

  if (mode === 'density') {
    targetAngle = revealed ? 11.5 : 0;
    balanced = false;
  } else if (mode === 'tickets') {
    const diff = baseCount - acidProtons;
    targetAngle = Math.max(-13, Math.min(13, diff * 7.5));
    balanced = diff === 0;
  } else {
    const diff = rightEquiv - leftEquiv;
    targetAngle = Math.max(-13, Math.min(13, diff * 10));
    balanced = Math.abs(diff) <= 0.06;
  }

  // Пружинный осциллятор: a'' = -k*(a - target) - c*a'
  const [angle, setAngle] = useState(targetAngle);
  const physRef = useRef({ a: targetAngle, v: 0, target: targetAngle });
  physRef.current.target = targetAngle;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      physRef.current.a = targetAngle;
      physRef.current.v = 0;
      setAngle(targetAngle);
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - last) / 1000));
      last = now;
      const st = physRef.current;
      const k = 115; // жёсткость пружины
      const c = 8.5; // затухание (мягкое живое покачивание)
      const acc = -k * (st.a - st.target) - c * st.v;
      st.v += acc * dt;
      st.a += st.v * dt;

      if (Math.abs(st.a - st.target) < 0.03 && Math.abs(st.v) < 0.04) {
        st.a = st.target;
        st.v = 0;
        setAngle(st.target);
        return;
      }
      setAngle(st.a);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targetAngle]);

  const rad = (angle * Math.PI) / 180;
  const cx = 210;
  const cy = 62;
  const arm = 128;

  // Координаты концов коромысла
  const lx = cx - Math.cos(rad) * arm;
  const ly = cy - Math.sin(rad) * arm;
  const rx = cx + Math.cos(rad) * arm;
  const ry = cy + Math.sin(rad) * arm;

  const panDrop = 54;
  const accent = balanced ? '#2de0c3' : mode === 'density' && revealed ? '#ff9d55' : '#8b85ff';

  return (
    <div
      className="rounded-2xl overflow-hidden select-none"
      style={{
        background: '#0b0b0f',
        border: balanced ? '1.5px solid #2de0c3' : '1px solid rgba(255,255,255,0.1)',
        boxShadow: balanced ? '0 0 22px rgba(45, 224, 195, 0.2)' : undefined,
      }}
    >
      <svg
        viewBox="0 0 420 205"
        className="block w-full h-auto max-h-[260px] mx-auto"
        role="img"
        aria-label={
          mode === 'density'
            ? revealed
              ? 'Весы перевесили вправо: 1 литр 10% серной кислоты весит 1080 г, 1 литр воды 1000 г'
              : 'Весы с двумя литровыми колбами: чистая вода и 10% серная кислота'
            : mode === 'tickets'
              ? `Весы билетов: ${acidFormula} (${acidProtons} H⁺) против ${baseCount} NaOH`
              : `Весы эквивалентов: ${leftEquiv.toFixed(2)} против ${rightEquiv.toFixed(2)} ммоль-экв`
        }
      >
        {/* Центральная стойка */}
        <rect x={cx - 46} y={176} width={92} height={10} rx={5} fill="rgba(240,239,233,0.18)" />
        <path d={`M ${cx - 10} 176 L ${cx - 3} 64 L ${cx + 3} 64 L ${cx + 10} 176 Z`} fill="rgba(240,239,233,0.24)" />

        {/* Центральная шкала наклона */}
        <path
          d={`M ${cx - 26} 34 Q ${cx} 24 ${cx + 26} 34`}
          fill="none"
          stroke="rgba(240,239,233,0.22)"
          strokeWidth={1.5}
        />
        <line x1={cx} y1={24} x2={cx} y2={33} stroke={balanced ? '#2de0c3' : 'rgba(240,239,233,0.45)'} strokeWidth={2} />
        {/* Стрелка коромысла вверх */}
        <line
          x1={cx}
          y1={cy}
          x2={cx + Math.sin(rad) * 32}
          y2={cy - Math.cos(rad) * 32}
          stroke={accent}
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {/* Коромысло */}
        <line
          x1={lx}
          y1={ly}
          x2={rx}
          y2={ry}
          stroke={accent}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={6.5} fill="#0b0b0f" stroke={accent} strokeWidth={2.5} />

        {/* ЛЕВАЯ ЧАША: шарнирный узел + строго вертикальный гравитационный подвес */}
        <g>
          <circle cx={lx} cy={ly} r={4} fill="#0b0b0f" stroke={accent} strokeWidth={1.8} />
          {/* Строго вертикальный верхний отвес (0° к вертикали при любом наклоне коромысла) */}
          <line x1={lx} y1={ly + 4} x2={lx} y2={ly + 18} stroke="rgba(240,239,233,0.58)" strokeWidth={1.8} />
          <line x1={lx} y1={ly + 18} x2={lx - 32} y2={ly + panDrop} stroke="rgba(240,239,233,0.36)" strokeWidth={1.3} />
          <line x1={lx} y1={ly + 18} x2={lx + 32} y2={ly + panDrop} stroke="rgba(240,239,233,0.36)" strokeWidth={1.3} />
          <path
            d={`M ${lx - 44} ${ly + panDrop} Q ${lx} ${ly + panDrop + 12} ${lx + 44} ${ly + panDrop} Z`}
            fill="rgba(240,239,233,0.18)"
            stroke="rgba(240,239,233,0.48)"
            strokeWidth={1.4}
          />
          {mode === 'density' && (
            <g>
              {/* Колба с 1 л воды */}
              <rect
                x={lx - 28}
                y={ly + panDrop - 42}
                width={56}
                height={42}
                rx={6}
                fill="rgba(106,169,255,0.22)"
                stroke="#6aa9ff"
                strokeWidth={1.6}
              />
              <rect
                x={lx - 26}
                y={ly + panDrop - 30}
                width={52}
                height={28}
                rx={4}
                fill="rgba(106,169,255,0.38)"
              />
              <text x={lx} y={ly + panDrop - 12} textAnchor="middle" fill="#f5f4ef" fontSize="10" fontWeight="700">
                1 л H₂O
              </text>
              <text x={lx} y={ly + panDrop + 24} textAnchor="middle" fill="#6aa9ff" fontSize="12" fontWeight="700">
                1000 г
              </text>
            </g>
          )}
          {mode === 'tickets' && (
            <g>
              <text x={lx} y={ly + panDrop - 28} textAnchor="middle" fill="#ff9d55" fontSize="12" fontWeight="700">
                1 × {acidFormula}
              </text>
              {/* Кружочки-билеты H⁺ */}
              {Array.from({ length: acidProtons }).map((_, i) => {
                const offset = (i - (acidProtons - 1) / 2) * 20;
                return (
                  <g key={i}>
                    <circle cx={lx + offset} cy={ly + panDrop - 12} r={8} fill="rgba(255,157,85,0.28)" stroke="#ff9d55" strokeWidth={1.5} />
                    <text x={lx + offset} y={ly + panDrop - 8.5} textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">
                      H⁺
                    </text>
                  </g>
                );
              })}
              <text x={lx} y={ly + panDrop + 24} textAnchor="middle" fill="rgba(240,239,233,0.82)" fontSize="11" fontWeight="600">
                {acidProtons} {acidProtons === 1 ? 'билет' : 'билета'} H⁺
              </text>
            </g>
          )}
          {mode === 'equiv' && (
            <g>
              <rect
                x={lx - 26}
                y={ly + panDrop - 34}
                width={52}
                height={34}
                rx={7}
                fill="rgba(255,157,85,0.22)"
                stroke="#ff9d55"
                strokeWidth={1.6}
              />
              <text x={lx} y={ly + panDrop - 14} textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700">
                {leftEquiv.toFixed(2).replace('.', ',')}
              </text>
              <text x={lx} y={ly + panDrop + 24} textAnchor="middle" fill="rgba(240,239,233,0.8)" fontSize="10.5" fontWeight="600">
                {leftCaption}
              </text>
            </g>
          )}
        </g>

        {/* ПРАВАЯ ЧАША: шарнирный узел + строго вертикальный гравитационный подвес */}
        <g>
          <circle cx={rx} cy={ry} r={4} fill="#0b0b0f" stroke={accent} strokeWidth={1.8} />
          {/* Строго вертикальный верхний отвес (0° к вертикали при любом наклоне коромысла) */}
          <line x1={rx} y1={ry + 4} x2={rx} y2={ry + 18} stroke="rgba(240,239,233,0.58)" strokeWidth={1.8} />
          <line x1={rx} y1={ry + 18} x2={rx - 32} y2={ry + panDrop} stroke="rgba(240,239,233,0.36)" strokeWidth={1.3} />
          <line x1={rx} y1={ry + 18} x2={rx + 32} y2={ry + panDrop} stroke="rgba(240,239,233,0.36)" strokeWidth={1.3} />
          <path
            d={`M ${rx - 44} ${ry + panDrop} Q ${rx} ${ry + panDrop + 12} ${rx + 44} ${ry + panDrop} Z`}
            fill="rgba(240,239,233,0.18)"
            stroke="rgba(240,239,233,0.48)"
            strokeWidth={1.4}
          />
          {mode === 'density' && (
            <g>
              {/* Колба с 1 л 10% H₂SO₄ */}
              <rect
                x={rx - 28}
                y={ry + panDrop - 42}
                width={56}
                height={42}
                rx={6}
                fill="rgba(255,157,85,0.2)"
                stroke="#ff9d55"
                strokeWidth={1.6}
              />
              <rect
                x={rx - 26}
                y={ry + panDrop - 30}
                width={52}
                height={28}
                rx={4}
                fill="rgba(255,157,85,0.42)"
              />
              <text x={rx} y={ry + panDrop - 12} textAnchor="middle" fill="#f5f4ef" fontSize="9.8" fontWeight="700">
                1 л H₂SO₄
              </text>
              <text
                x={rx}
                y={ry + panDrop + 24}
                textAnchor="middle"
                fill={revealed ? '#ff9d55' : 'rgba(240,239,233,0.75)'}
                fontSize="12"
                fontWeight="700"
              >
                {revealed ? '1080 г' : '? г'}
              </text>
            </g>
          )}
          {mode === 'tickets' && (
            <g>
              <text x={rx} y={ry + panDrop - 28} textAnchor="middle" fill="#2de0c3" fontSize="12" fontWeight="700">
                {baseCount} × NaOH
              </text>
              {Array.from({ length: Math.min(4, baseCount) }).map((_, i) => {
                const count = Math.min(4, baseCount);
                const offset = (i - (count - 1) / 2) * 20;
                return (
                  <g key={i}>
                    <circle cx={rx + offset} cy={ry + panDrop - 12} r={8} fill="rgba(45,224,195,0.25)" stroke="#2de0c3" strokeWidth={1.5} />
                    <text x={rx + offset} y={ry + panDrop - 8.5} textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">
                      OH⁻
                    </text>
                  </g>
                );
              })}
              <text x={rx} y={ry + panDrop + 24} textAnchor="middle" fill={balanced ? '#2de0c3' : 'rgba(240,239,233,0.82)'} fontSize="11" fontWeight="600">
                {balanced ? 'Нейтрализовано ✓' : `${baseCount} OH⁻`}
              </text>
            </g>
          )}
          {mode === 'equiv' && (
            <g>
              <rect
                x={rx - 26}
                y={ry + panDrop - 34}
                width={52}
                height={34}
                rx={7}
                fill={balanced ? 'rgba(45,224,195,0.28)' : 'rgba(139,133,255,0.22)'}
                stroke={balanced ? '#2de0c3' : '#8b85ff'}
                strokeWidth={1.6}
              />
              <text x={rx} y={ry + panDrop - 14} textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700">
                {rightEquiv.toFixed(2).replace('.', ',')}
              </text>
              <text x={rx} y={ry + panDrop + 24} textAnchor="middle" fill={balanced ? '#2de0c3' : 'rgba(240,239,233,0.8)'} fontSize="10.5" fontWeight="600">
                {balanced ? 'Точка эквивалентности ✓' : rightCaption}
              </text>
            </g>
          )}
        </g>

        {/* Статусная подпись снизу */}
        <text
          x={cx}
          y={199}
          textAnchor="middle"
          fill={balanced ? '#2de0c3' : 'rgba(200,200,215,0.72)'}
          fontSize="11"
          fontWeight="600"
        >
          {mode === 'density'
            ? revealed
              ? 'Правая чаша тяжелее на +80 г — плотность ρ = 1,08 г/мл'
              : 'Выбери прогноз ниже, чтобы отпустить фиксатор весов'
            : mode === 'tickets'
              ? balanced
                ? `Равновесие: 1 ${acidFormula} = ${acidProtons} NaOH → фактор эквивалентности 1/${acidProtons}`
                : 'Подбери число молекул NaOH, чтобы уравнять весы'
              : balanced
                ? 'C₁·V₁ = C₂·V₂ — эквиваленты сошлись!'
                : 'Подбирай объём титранта V₂, пока коромысло не станет горизонтальным'}
        </text>
      </svg>
    </div>
  );
}
