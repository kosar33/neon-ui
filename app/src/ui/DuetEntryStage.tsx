/** Кинематографичный экран входа (Экран 0) в стиле презентаций OpenAI / Claude Duet:
 *  - Только на Экране 0 (шаги внутри опытов остаются мгновенными);
 *  - Фаза 1 (0 мс): чистый фон #0b0b0f + заголовок;
 *  - Фаза 2 (~540 мс): первый тезис мягко уходит чуть вверх и приглушается (opacity: 0.65),
 *    в центре внимания появляется второй акцент;
 *  - Фаза 3 (~1080 мс): появляется доминирующая мятная кнопка действия;
 *  - Анти-двойное приветствие (< 4 часов или переход с прошлого дня): короткий мостик в одну мысль без «Добрый день»;
 *  - Тап в любую свободную точку экрана мгновенно завершает анимацию. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ParticleSimCanvas } from './ParticleSimCanvas';

export interface DuetEntryStageProps {
  /** Заголовок верхней строки (приветствие + счётчик ИЛИ короткий мостик-продолжение). */
  headline: string;
  /** Вторая смысловая строка / акцент (при появлении заголовок мягко тускнеет до 0.65). */
  focusText: string;
  /** Короткая мета-подпись над акцентом (например, «День 1 · ~35 минут»). */
  dayMeta: string;
  /** Подпись доминирующей кнопки. */
  ctaLabel: string;
  onStart: () => void;
  /** Верхняя панель (навигация, День N / 46, счётчик, Инструменты). */
  header: ReactNode;
  /** Необязательный drawer инструментов в конце сцены. */
  footerSlot?: ReactNode;
  /** Режим короткого мостика (без приветствия — ещё лаконичнее и быстрее). */
  isBridge?: boolean;
}

export function DuetEntryStage({
  headline,
  focusText,
  dayMeta,
  ctaLabel,
  onStart,
  header,
  footerSlot,
  isBridge = false,
}: DuetEntryStageProps) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Фазы: 0 -> 1 (заголовок) -> 2 (заголовок тускнеет до 0.65, выходит акцент) -> 3 (кнопка)
  const [phase, setPhase] = useState<number>(prefersReduced ? 3 : 0);
  const [instant, setInstant] = useState<boolean>(prefersReduced);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (prefersReduced) {
      setPhase(3);
      setInstant(true);
      return;
    }

    setInstant(false);
    setPhase(0);

    // 450–650ms stagger в стиле OpenAI / Claude Duet (мостик чуть динамичнее: 460ms, полный вход: 560ms)
    const stepMs = isBridge ? 460 : 560;
    const t1 = window.setTimeout(() => setPhase(1), 40);
    const t2 = window.setTimeout(() => setPhase(2), 40 + stepMs);
    const t3 = window.setTimeout(() => setPhase(3), 40 + stepMs * 2);
    timersRef.current = [t1, t2, t3];

    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
    };
  }, [headline, isBridge, prefersReduced]);

  const skipChoreography = () => {
    if (phase >= 3) return;
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    setInstant(true);
    setPhase(3);
  };

  const headlinePhase = phase >= 2 ? 'receded' : phase >= 1 ? 'active' : 'hidden';

  return (
    <div
      className="tunnel-hero-dark duet-stage"
      data-done={phase >= 3 ? 'true' : 'false'}
      data-instant={instant ? 'true' : 'false'}
      data-bridge={isBridge ? 'true' : 'false'}
      onPointerDown={(e) => {
        // Не перехватываем клики по интерактивным кнопкам/полям
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, input, aside, [role="dialog"]')) return;
        skipChoreography();
      }}
    >
      {/* Фоновая 3D CPK-сцена дрейфа молекул на чистом #0b0b0f */}
      <div className="tunnel-hero-bg" aria-hidden="true">
        <ParticleSimCanvas mode="ambient" height={680} ariaLabel="Спокойный дрейф 3D-молекул воды и ионов" />
      </div>

      {/* Верхняя полоса */}
      <div className="relative z-10 w-full">{header}</div>

      {/* Центральная хореографическая сцена */}
      <main className="relative z-10 flex-1 flex flex-col justify-center px-5 pb-16 max-w-2xl w-full mx-auto">
        <div className="space-y-6">
          <h1
            className="m-0 font-bold tracking-tight duet-headline"
            data-phase={headlinePhase}
            style={{
              fontSize: isBridge ? 'clamp(1.45rem, 3.1vw, 2.05rem)' : 'clamp(1.65rem, 3.6vw, 2.4rem)',
              lineHeight: 1.2,
              color: '#f5f4ef',
            }}
          >
            {headline}
          </h1>

          <div
            className="duet-focus space-y-2.5 pt-4 border-t"
            data-visible={phase >= 2 ? 'true' : 'false'}
            style={{ borderColor: 'rgba(240, 239, 233, 0.12)' }}
          >
            <div className="text-xs font-semibold tracking-wide" style={{ color: '#2de0c3' }}>
              {dayMeta}
            </div>
            <p
              className="m-0 font-medium leading-relaxed"
              style={{
                fontSize: 'clamp(1.08rem, 2.2vw, 1.32rem)',
                color: '#f5f4ef',
              }}
            >
              {focusText}
            </p>
          </div>

          <div className="pt-2 duet-cta flex flex-wrap items-center gap-4" data-visible={phase >= 3 ? 'true' : 'false'}>
            <button
              type="button"
              className="btn btn-mint btn-lg"
              onClick={onStart}
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      </main>

      {footerSlot}
    </div>
  );
}
