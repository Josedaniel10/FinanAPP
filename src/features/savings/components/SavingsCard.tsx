import React from 'react';
import { SavingsGoal } from '../services/savings.service';
import { PiggyBank, Target, Calendar, Plus, Edit2, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { DSButton } from '../../../design-system';
import { useCurrency } from '../../../shared/hooks/useCurrency';

interface SavingsCardProps {
  goal: SavingsGoal;
  onContribute: (goal: SavingsGoal) => void;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (id: string) => void;
}

export const SavingsCard: React.FC<SavingsCardProps> = ({
  goal,
  onContribute,
  onEdit,
  onDelete,
}) => {
  const { format } = useCurrency();
  const percent = Math.min(
    100,
    Math.round((goal.currentAmount / goal.targetAmount) * 100)
  );
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const isCompleted = goal.isCompleted || goal.currentAmount >= goal.targetAmount;

  // Calculate days remaining if targetDate is set
  let daysRemainingText: string | null = null;
  let isOverdue = false;

  if (goal.targetDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(goal.targetDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      daysRemainingText = `Venció hace ${Math.abs(diffDays)} día(s)`;
      isOverdue = true;
    } else if (diffDays === 0) {
      daysRemainingText = 'Vence hoy';
    } else {
      daysRemainingText = `Quedan ${diffDays} día(s)`;
    }
  }

  const cardColor = goal.color || '#11181C';

  return (
    <div
      className={`bg-white rounded-3xl border p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)] hover:shadow-sm transition-all flex flex-col justify-between ${
        isCompleted
          ? 'border-[#11181C]/20 ring-1 ring-[#A3F732]/40'
          : isOverdue
          ? 'border-rose-200'
          : 'border-[#EAEDEB] hover:border-[#D0D7D4]'
      }`}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: cardColor }}
          >
            <PiggyBank className="w-5 h-5" />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212]">
                <CheckCircle2 className="w-3.5 h-3.5" /> Completada
              </span>
            ) : isOverdue ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                <Clock className="w-3.5 h-3.5" /> Plazo Vencido
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F3F5F4] text-[#687076]">
                En progreso
              </span>
            )}
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#11181C] text-[#A3F732] tabular-nums">
              {percent}%
            </span>
          </div>
        </div>

        {/* Goal Title */}
        <h3 className="font-bold text-base text-[#11181C] tracking-tight truncate">
          {goal.name}
        </h3>

        {/* Target Date text */}
        {daysRemainingText ? (
          <p
            className={`text-xs mt-0.5 flex items-center gap-1 ${
              isOverdue ? 'text-rose-600 font-semibold' : 'text-[#687076]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{daysRemainingText}</span>
            <span className="text-[#9BA1A6] font-mono">({goal.targetDate})</span>
          </p>
        ) : (
          <p className="text-xs text-[#9BA1A6] mt-0.5">Sin fecha límite establecida</p>
        )}

        {/* Progress Bar with smooth animation */}
        <div className="mt-4">
          <div className="w-full h-2.5 bg-[#F3F5F4] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                backgroundColor: isCompleted ? '#A3F732' : cardColor,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-xs mt-2.5 text-[#687076] tabular-nums">
            <span>
              Ahorrado: <strong className="text-[#11181C] font-bold">{format(goal.currentAmount)}</strong>
            </span>
            <span>
              Meta: <strong className="text-[#11181C] font-bold">{format(goal.targetAmount)}</strong>
            </span>
          </div>

          {!isCompleted && (
            <p className="text-[11px] text-[#9BA1A6] mt-1 text-right">
              Faltan <strong className="text-[#11181C] font-semibold tabular-nums">{format(remaining)}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Card Actions */}
      <div className="mt-5 pt-3 border-t border-[#F3F5F4] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onContribute(goal)}
          className="min-h-[42px] flex-1 py-1.5 px-3 rounded-full text-xs font-semibold text-[#0F1705] bg-[#A3F732] hover:bg-[#92E81E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Aportar Fondos</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(goal)}
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-full text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4] transition-colors cursor-pointer"
            aria-label="Editar meta"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(goal.id)}
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-full text-[#687076] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            aria-label="Eliminar meta"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
