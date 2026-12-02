/** Компактная панель «Инструменты» в шапке Туннеля:
 *  - Показывает ТОЛЬКО уже открытые к текущему дню/шагу инструменты (никаких 1000 кнопок заранее!);
 *  - Включает тихий переключатель режима: «Туннель (для учёбы)» / «Открытый доступ (весь курс)» и тему. */
import { useExamCountdown } from '../state/examCountdown';
import { progressStore } from '../state/progress';
import { settingsActions, settingsStore } from '../state/settings';
import { useStore } from '../state/store';
import { ChemFormula } from './ChemFormula';
import { ThemeToggle } from './ThemeToggle';

export interface ToolsDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Принудительно показывать «Карманный вес молекул M» (например, сразу после Экрана 2.5). */
  day1MolarUnlocked?: boolean;
  onJumpToDay?: (day: number) => void;
}

const DAY1_MOLAR_SALTS = [
  { formulaTex: String.raw`\mathrm{H_2O}`, label: 'Вода', mass: '18 г/моль' },
  { formulaTex: String.raw`\mathrm{CaCl_2}`, label: 'Сухая соль кальция', mass: '111 г/моль' },
  { formulaTex: String.raw`\mathrm{CaCl_2 \cdot 6H_2O}`, label: 'Кристаллогидрат (111 + 6·18)', mass: '219 г/моль' },
  { formulaTex: String.raw`\mathrm{H_2SO_4}`, label: 'Серная кислота', mass: '98 г/моль' },
  { formulaTex: String.raw`\mathrm{H_3PO_4}`, label: 'Фосфорная кислота', mass: '98 г/моль' },
];

export function ToolsDrawer({
  open,
  onClose,
  day1MolarUnlocked = false,
}: ToolsDrawerProps) {
  const settings = useStore(settingsStore);
  const progress = useStore(progressStore);
  const countdown = useExamCountdown(settings.examDate);

  if (!open) return null;

  const hasMolarMassTool =
    day1MolarUnlocked ||
    progress.unlockedTools.includes('molar_mass_day1') ||
    progress.day > 1;
  const hasEquivTool =
    progress.unlockedTools.includes('equiv_day2') || progress.day > 2;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ background: 'rgba(11, 11, 15, 0.56)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Открытые инструменты и настройки"
    >
      <aside
        className="w-full max-w-sm h-full overflow-y-auto p-5 space-y-5 border-l"
        style={{
          background: 'var(--solid)',
          borderColor: 'var(--bd-strong)',
          color: 'var(--tx)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--bd)]">
          <div>
            <div className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              День {progress.day} из 46
            </div>
            <h2 className="lab-h2">Инструменты</h2>
          </div>
          <button type="button" className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Закрыть панель">
            ✕
          </button>
        </div>

        {/* Открытые инструменты (только те, что ученик уже заработал) */}
        <section className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider lab-muted">
            Открыто к этому шагу
          </div>

          {!hasMolarMassTool ? (
            <div className="card-subtle text-sm lab-muted">
              Инструменты появляются по ходу опытов, когда они действительно нужны. Первый откроется через пару минут.
            </div>
          ) : (
            <div className="card-subtle space-y-2.5">
              <div className="text-sm font-semibold" style={{ color: 'var(--ct)' }}>
                Карманный вес молекул <ChemFormula tex="M" />
              </div>
              <p className="m-0 text-xs lab-muted">
                Вес одной стандартной «коробки-моль» веществ темы:
              </p>
              <div className="space-y-1.5">
                {DAY1_MOLAR_SALTS.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start justify-between gap-2 text-xs py-1.5 border-b border-[var(--bd)] last:border-b-0"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-medium leading-snug">
                        <ChemFormula tex={item.formulaTex} />
                      </div>
                      <div className="lab-muted leading-snug break-words">{item.label}</div>
                    </div>
                    <span className="num font-semibold shrink-0 pt-0.5">{item.mass}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasEquivTool && (
            <div className="card-subtle space-y-2">
              <div className="text-sm font-semibold" style={{ color: 'var(--ac)' }}>
                Билеты эквивалента <ChemFormula tex="f_{\text{экв}} = 1/z" />
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between gap-2 py-1 border-b border-[var(--bd)]">
                  <span>Кислоты (<ChemFormula tex="\mathrm{HCl},\ \mathrm{H_2SO_4},\ \mathrm{H_3PO_4}" />)</span>
                  <span className="num font-semibold shrink-0">z = число H⁺</span>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-[var(--bd)]">
                  <span>Основания (<ChemFormula tex="\mathrm{NaOH},\ \mathrm{Ca(OH)_2}" />)</span>
                  <span className="num font-semibold shrink-0">z = число OH⁻</span>
                </div>
                <div className="flex justify-between gap-2 py-1">
                  <span>Соли (<ChemFormula tex="\mathrm{Na_2SO_4},\ \mathrm{Al_2(SO_4)_3}" />)</span>
                  <span className="num font-semibold shrink-0">z = катионы × заряд</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Тихие настройки */}
        <section className="space-y-3.5 pt-3 border-t border-[var(--bd)]">
          <div className="text-xs font-semibold uppercase tracking-wider lab-muted">
            Настройки
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium lab-muted">Режим</div>
            <div className="seg-group w-full grid grid-cols-2">
              <button
                type="button"
                className="seg-btn text-center"
                data-active={settings.tunnelMode}
                onClick={() => {
                  settingsActions.setTunnelMode(true);
                  onClose();
                }}
              >
                Туннель
              </button>
              <button
                type="button"
                className="seg-btn text-center"
                data-active={!settings.tunnelMode}
                onClick={() => {
                  settingsActions.setTunnelMode(false);
                  onClose();
                }}
              >
                Весь курс
              </button>
            </div>
            <p className="m-0 text-[11px] lab-muted">
              «Туннель» ведёт по одному шагу за раз. «Весь курс» открывает все 6 вкладок, лаборатории и справочник.
            </p>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="drawer-exam-date" className="font-medium lab-muted">
                Дата экзамена
              </label>
              <span className="font-semibold num" style={{ color: 'var(--ct)' }}>
                {countdown.headline}
              </span>
            </div>
            <input
              id="drawer-exam-date"
              type="date"
              className="chem-input w-full text-sm"
              value={settings.examDate}
              onChange={(e) => settingsActions.setExamDate(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs font-medium lab-muted">Оформление</span>
            <ThemeToggle compact />
          </div>
        </section>
      </aside>
    </div>
  );
}
