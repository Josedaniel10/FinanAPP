import React from 'react';
import {
  Calendar,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  Edit2,
  Trash2,
  ListFilter,
} from 'lucide-react';
import { Budget } from '../types';
import { useCurrency } from '../../../shared/hooks/useCurrency';

interface BudgetCardProps {
  budget: Budget;
  onEdit: (budget: Budget) => void;
  onDelete: (id: string) => void;
  onViewDetails: (budget: Budget) => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  budget,
  onEdit,
  onDelete,
  onViewDetails,
}) => {
  const { format } = useCurrency();
  const {
    category,
    limitAmount,
    spent,
    remaining,
    percentage,
    alertStatus,
    period,
    startDate,
    endDate,
    name,
  } = budget;

  // Visual status indicators
  const isExceeded = alertStatus === 'EXCEEDED';
  const isWarning = alertStatus === 'WARNING';

  // Period label translation
  const periodLabels: Record<string, string> = {
    MONTHLY: 'Mensual',
    WEEKLY: 'Semanal',
    YEARLY: 'Anual',
    CUSTOM: 'Personalizado',
  };

  const getStatusBadge = () => {
    if (isExceeded) {
      return (
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
          <AlertOctagon className="w-3 h-3" />
          <span>¡Límite Superado!</span>
        </div>
      );
    }
    if (isWarning) {
      return (
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3" />
          <span>Cerca del Límite</span>
        </div>
      );
    }
    return (
      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFCCB] text-[#3F6212]">
        <CheckCircle2 className="w-3 h-3" />
        <span>Saludable</span>
      </div>
    );
  };

  const getProgressBarColor = () => {
    if (isExceeded) return 'bg-rose-500';
    if (isWarning) return 'bg-amber-500';
    return 'bg-[#A3F732]';
  };

  const clampedPercentage = Math.min(percentage, 100);

  return (
    <div
      className={`bg-white rounded-3xl p-5 border transition-all duration-200 shadow-[0_1px_2px_rgba(17,24,28,0.03)] hover:shadow-sm ${
        isExceeded
          ? 'border-rose-300 ring-1 ring-rose-200'
          : isWarning
          ? 'border-amber-300 ring-1 ring-amber-200'
          : 'border-[#EAEDEB]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-sm"
            style={{ backgroundColor: category?.color || '#11181C' }}
          >
            {category?.name?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-[#11181C] truncate">
                {category?.name || 'Categoría de gasto'}
              </h4>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F3F5F4] text-[#687076] shrink-0">
                {periodLabels[period] || period}
              </span>
            </div>
            {name && (
              <p className="text-xs text-[#687076] truncate mt-0.5 font-medium">
                {name}
              </p>
            )}
          </div>
        </div>

        {/* Status Badge */}
        <div className="shrink-0">{getStatusBadge()}</div>
      </div>

      {/* Date Range */}
      <div className="flex items-center gap-1.5 text-[11px] text-[#687076] mb-4 bg-[#F6F8F7] px-3 py-1.5 rounded-xl">
        <Calendar className="w-3.5 h-3.5 text-[#9BA1A6] shrink-0" />
        <span className="truncate">
          {startDate} al {endDate}
        </span>
      </div>

      {/* Progress & Numbers */}
      <div className="space-y-2 mb-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-[#687076]">Gastado:</span>
          <span className="font-bold text-[#11181C] text-sm tabular-nums">
            {format(spent)}{' '}
            <span className="text-xs text-[#9BA1A6] font-normal">
              de {format(limitAmount)}
            </span>
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-[#F3F5F4] h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor()}`}
            style={{ width: `${clampedPercentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <span className="font-medium text-[#687076] tabular-nums">
            {percentage}% utilizado
          </span>
          <span
            className={`font-semibold tabular-nums ${
              remaining < 0
                ? 'text-rose-600'
                : remaining === 0
                ? 'text-amber-600'
                : 'text-[#16A34A]'
            }`}
          >
            {remaining < 0
              ? `Excedido por ${format(Math.abs(remaining))}`
              : `Disponible: ${format(remaining)}`}
          </span>
        </div>
      </div>

      {/* Actions footer */}
      <div className="pt-3 border-t border-[#F3F5F4] flex items-center justify-between">
        <button
          type="button"
          onClick={() => onViewDetails(budget)}
          className="text-xs font-semibold text-[#11181C] hover:text-[#3F6212] flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F6F8F7] hover:bg-[#ECFCCB] transition-colors cursor-pointer"
        >
          <ListFilter className="w-3.5 h-3.5" />
          <span>Ver Gastos</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(budget)}
            className="p-2 text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-full transition-colors cursor-pointer"
            title="Editar presupuesto"
            aria-label="Editar presupuesto"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(budget.id)}
            className="p-2 text-[#687076] hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
            title="Eliminar presupuesto"
            aria-label="Eliminar presupuesto"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
