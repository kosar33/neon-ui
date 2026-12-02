/** Компактный переключатель дней прямо в шапке Туннеля:
 *  - Позволяет в любой момент выбрать пройденный день и полистать свои решения,
 *    или перейти к другому дню 46-дневного маршрута;
 *  - Рендерится через createPortal поверх всех слоёв (никогда не обрезается sticky-шапкой). */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { progressStore } from '../state/progress';
import { useStore } from '../state/store';
import { getTunnelDayStatus, tunnelHistoryStore } from '../state/tunnelHistory';

const FEATURED_DAYS: { day: number; title: string; sub: string }[] = [
  { day: 1, title: 'День 1 · Концентрации и плотность', sub: 'Кристаллогидрат CaCl₂·6H₂O, Задача №19, моляльность' },
  { day: 2, title: 'День 2 · Эквивалент, нормальность, титр', sub: 'Весы H₂SO₄ и H₃PO₄, Примеры 2 и 5 ПИМУ' },
  { day: 3, title: 'День 3 · Титриметрия и S-кривая', sub: 'Закон C₁V₁ = C₂V₂, живая бюретка, сильная HCl' },
  { day: 4, title: 'День 4 · Слабая кислота и масса пробы', sub: 'Уксусная CH₃COOH, выбор индикатора, расчёт в мг' },
];

export function DayPickerButton({
  currentDay,
  onSelectDay,
  label,
  heroVariant = false,
}: {
  currentDay: number;
  onSelectDay: (day: number) => void;
  label?: string;
  heroVariant?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const progress = useStore(progressStore);
  const history = useStore(tunnelHistoryStore);

  const modal = open ? (
    <div
      className="fixed inset-0 z-[92] flex items-end sm:items-center justify-center p-3 sm:p-5"
      style={{ background: 'rgba(6, 6, 10, 0.72)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Выбор дня маршрута"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md max-h-[82svh] overflow-y-auto rounded-2xl border p-4 sm:p-5 space-y-4"
        style={{
          background: 'var(--solid)',
          borderColor: 'var(--bd-strong)',
          color: 'var(--tx)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--bd)]">
          <div>
            <div className="text-xs font-semibold" style={{ color: 'var(--ct)' }}>
              Маршрут · 46 дней
            </div>
            <h2 className="m-0 text-base font-bold">Выбери день — пройденные можно полистать</h2>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost shrink-0"
            onClick={() => setOpen(false)}
            aria-label="Закрыть выбор дня"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2">
          {FEATURED_DAYS.map((item) => {
            const status = getTunnelDayStatus(item.day, history, progress);
            const isCurrent = item.day === currentDay;
            return (
              <button
                key={item.day}
                type="button"
                className="w-full text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer"
                style={{
                  background: isCurrent
                    ? 'var(--ac-soft)'
                    : status === 'done'
                      ? 'var(--ct-soft)'
                      : 'var(--fld)',
                  borderColor: isCurrent
                    ? 'var(--ac)'
                    : status === 'done'
                      ? 'color-mix(in srgb, var(--ct) 40%, transparent)'
                      : 'var(--bd)',
                  color: 'var(--tx)',
                }}
                onClick={() => {
                  setOpen(false);
                  onSelectDay(item.day);
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{item.title}</span>
                  <span
                    className="text-[11px] font-semibold shrink-0"
                    style={{
                      color:
                        status === 'done'
                          ? 'var(--ct)'
                          : status === 'started'
                            ? 'var(--ac)'
                            : 'var(--mu)',
                    }}
                  >
                    {status === 'done'
                      ? 'Пройден ✓ · полистать'
                      : status === 'started'
                        ? 'В процессе'
                        : 'Открыть'}
                  </span>
                </div>
                <div className="text-xs lab-muted mt-0.5 leading-snug">{item.sub}</div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--bd)]">
          <div className="text-xs font-semibold lab-muted">Дни 5–46 (основная программа)</div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 42 }, (_, i) => i + 5).map((d) => {
              const status = getTunnelDayStatus(d, history, progress);
              const isCurrent = d === currentDay;
              return (
                <button
                  key={d}
                  type="button"
                  className="h-9 rounded-lg border text-xs font-semibold num cursor-pointer transition-colors"
                  style={{
                    background: isCurrent
                      ? 'var(--ac)'
                      : status === 'done'
                        ? 'var(--ct-soft)'
                        : 'var(--fld)',
                    borderColor: isCurrent
                      ? 'var(--ac)'
                      : status === 'done'
                        ? 'var(--ct)'
                        : 'var(--bd)',
                    color: isCurrent ? '#ffffff' : 'var(--tx)',
                  }}
                  onClick={() => {
                    setOpen(false);
                    onSelectDay(d);
                  }}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        className={heroVariant ? 'day-picker-trigger day-picker-hero' : 'day-picker-trigger'}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Выбрать другой день или полистать пройденный"
      >
        <span className="truncate">{label ?? `День ${currentDay} из 46`}</span>
        <span aria-hidden="true" className="text-[10px] opacity-75">▾</span>
      </button>
      {modal && typeof document !== 'undefined' ? createPortal(modal, document.body) : modal}
    </>
  );
}
