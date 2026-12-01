/** Автономный слот сократического самовопроса (расширяемая точка без внешних API).
 *  Строго скрыт до первой попытки и отключён в слепых контролях / пробных экзаменах. */
import { useState } from 'react';

export interface SocraticSlotProps {
  visible: boolean;
  blindMode?: boolean;
  topicId: string;
  prompts?: string[];
}

const DEFAULT_PROMPTS = [
  'Какая физическая величина стоит в знаменателе формулы — и проверял(а) ли ты её единицы?',
  'Если увеличить температуру или концентрацию вдвое, куда по смыслу должен сдвинуться ответ?',
  'Какую ошибку чаще всего делают студенты в этой задаче на бумаге?',
];

export function SocraticSlot({ visible, blindMode = false, prompts = DEFAULT_PROMPTS }: SocraticSlotProps) {
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);

  if (!visible || blindMode) return null;

  return (
    <div className="pt-1">
      {!open ? (
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(true)}>
          Проверить понимание вопросом →
        </button>
      ) : (
        <div className="card-tint-ac space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--ac)' }}>
              Сократическая проверка ({step + 1}/{prompts.length})
            </span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(false)}>
              Скрыть
            </button>
          </div>
          <p className="m-0 text-sm">{prompts[step]}</p>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setStep((s) => (s + 1) % prompts.length)}
            >
              Следующий вопрос
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
