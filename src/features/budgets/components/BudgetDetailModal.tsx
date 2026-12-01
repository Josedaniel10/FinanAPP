import React, { useEffect, useState } from 'react';
import { ListOrdered, AlertTriangle, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { Budget, BudgetWithTransactions } from '../types';
import { budgetService } from '../services/budget.service';
import { DSBottomSheet, DSButton } from '../../../design-system';
import { useCurrency } from '../../../shared/hooks/useCurrency';

interface BudgetDetailModalProps {
  budget: Budget | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BudgetDetailModal: React.FC<BudgetDetailModalProps> = ({
  budget,
  isOpen,
  onClose,
}) => {
  const { format } = useCurrency();
  const [detail, setDetail] = useState<BudgetWithTransactions | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && budget) {
      setLoading(true);
      budgetService
        .getBudgetById(budget.id)
        .then((res) => setDetail(res.data))
        .catch((err) => console.error('Error fetching budget detail:', err))
        .finally(() => setLoading(false));
    } else {
      setDetail(null);
    }
  }, [isOpen, budget]);

  if (!isOpen || !budget) return null;

  const current = detail || budget;
  const isExceeded = current.alertStatus === 'EXCEEDED';
  const isWarning = current.alertStatus === 'WARNING';

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      maxHeight="90"
      title={current.category?.name || 'Detalle de presupuesto'}
      subtitle={`${current.startDate} al ${current.endDate}`}
      footer={
        <DSButton type="button" variant="outline" fullWidth size="md" onClick={onClose}>
          Cerrar
        </DSButton>
      }
    >
      <div className="space-y-5">
        {/* Status banner */}
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 ${
            isExceeded
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : isWarning
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-[#ECFCCB] border-[#A3F732] text-[#3F6212]'
          }`}
        >
          {isExceeded ? (
            <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
          ) : isWarning ? (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
          )}
          <div className="text-xs">
            <p className="font-bold">
              {isExceeded
                ? 'Presupuesto superado'
                : isWarning
                ? 'Atención: límite cercano'
                : 'Presupuesto dentro del límite'}
            </p>
            <p className="text-[11px] opacity-90 mt-0.5 tabular-nums">
              {isExceeded
                ? `Has sobrepasado el límite por ${format(Math.abs(current.remaining))}.`
                : isWarning
                ? `Has consumido el ${current.percentage}% del presupuesto.`
                : `Te quedan ${format(current.remaining)} disponibles.`}
            </p>
          </div>
        </div>

        {/* Metric stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl border border-[#EAEDEB] text-center">
            <span className="text-[10px] text-[#687076] font-semibold block uppercase tracking-wider">
              Límite
            </span>
            <span className="text-sm font-bold text-[#11181C] mt-1 block tabular-nums">
              {format(current.limitAmount)}
            </span>
          </div>

          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl border border-[#EAEDEB] text-center">
            <span className="text-[10px] text-[#687076] font-semibold block uppercase tracking-wider">
              Gastado
            </span>
            <span className="text-sm font-bold text-rose-600 mt-1 block tabular-nums">
              {format(current.spent)}
            </span>
          </div>

          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl border border-[#EAEDEB] text-center">
            <span className="text-[10px] text-[#687076] font-semibold block uppercase tracking-wider">
              Disponible
            </span>
            <span
              className={`text-sm font-bold mt-1 block tabular-nums ${
                current.remaining < 0 ? 'text-rose-600' : 'text-[#16A34A]'
              }`}
            >
              {format(current.remaining)}
            </span>
          </div>
        </div>

        {/* Related expenses list */}
        <div>
          <h4 className="text-xs font-bold text-[#11181C] mb-2.5 flex items-center gap-1.5">
            <ListOrdered className="w-4 h-4 text-[#687076]" />
            <span>Gastos computados en este período</span>
          </h4>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#9BA1A6]">
              Cargando gastos vinculados...
            </div>
          ) : detail?.relatedTransactions && detail.relatedTransactions.length > 0 ? (
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {detail.relatedTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F8F7] border border-[#EAEDEB] text-xs"
                >
                  <div className="min-w-0 pr-3">
                    <p className="font-semibold text-[#11181C] truncate">{tx.description}</p>
                    <p className="text-[11px] text-[#9BA1A6] mt-0.5">
                      {tx.date} {tx.paymentMethod ? `· ${tx.paymentMethod}` : ''}
                    </p>
                  </div>
                  <span className="font-bold text-rose-600 tabular-nums shrink-0">
                    -{format(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5 bg-[#F6F8F7] rounded-2xl text-center text-xs text-[#687076] border border-[#EAEDEB]">
              No hay gastos registrados en esta categoría durante este período.
            </div>
          )}
        </div>
      </div>
    </DSBottomSheet>
  );
};
