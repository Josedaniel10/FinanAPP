import React from 'react';
import { CreditCard, Banknote, ArrowRightLeft, MoreHorizontal, Layers } from 'lucide-react';
import { useCurrency } from '../../../../shared/hooks/useCurrency';

interface PaymentMethodItem {
  method: string;
  label: string;
  total: number;
  count: number;
  percentage: number;
}

interface PaymentMethodsChartProps {
  paymentMethods: PaymentMethodItem[];
}

export const PaymentMethodsChart: React.FC<PaymentMethodsChartProps> = ({ paymentMethods }) => {
  const { format } = useCurrency();

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'CASH':
        return <Banknote className="w-4 h-4 text-[#16A34A]" />;
      case 'DEBIT_CARD':
        return <CreditCard className="w-4 h-4 text-sky-600" />;
      case 'CREDIT_CARD':
        return <CreditCard className="w-4 h-4 text-[#11181C]" />;
      case 'TRANSFER':
        return <ArrowRightLeft className="w-4 h-4 text-amber-600" />;
      default:
        return <MoreHorizontal className="w-4 h-4 text-[#687076]" />;
    }
  };

  const getMethodBarColor = (method: string) => {
    switch (method) {
      case 'CASH':
        return 'bg-[#A3F732]';
      case 'DEBIT_CARD':
        return 'bg-sky-500';
      case 'CREDIT_CARD':
        return 'bg-[#11181C]';
      case 'TRANSFER':
        return 'bg-amber-500';
      default:
        return 'bg-[#9BA1A6]';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#11181C]" />
          <h3 className="font-bold text-base text-[#11181C]">
            Canales y Métodos de Pago
          </h3>
        </div>
        <span className="text-xs text-[#9BA1A6] font-mono">
          {paymentMethods.length} canales
        </span>
      </div>

      {paymentMethods.length === 0 ? (
        <div className="p-6 text-center text-[#9BA1A6] text-xs">
          No hay movimientos con método de pago registrado en este periodo.
        </div>
      ) : (
        <div className="space-y-3">
          {paymentMethods.map((pm) => (
            <div
              key={pm.method}
              className="p-3.5 rounded-2xl bg-[#F6F8F7] border border-[#EAEDEB] space-y-2 hover:bg-[#F3F5F4] transition-colors"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shadow-2xs border border-[#EAEDEB]">
                    {getMethodIcon(pm.method)}
                  </div>
                  <div>
                    <p className="font-semibold text-[#11181C] leading-tight">{pm.label}</p>
                    <p className="text-[11px] text-[#9BA1A6]">{pm.count} transacciones</p>
                  </div>
                </div>

                <div className="text-right tabular-nums">
                  <p className="font-bold text-[#11181C] text-sm">{format(pm.total)}</p>
                  <p className="text-[11px] font-semibold text-[#687076]">{pm.percentage}% del volumen</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 bg-[#EAEDEB] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getMethodBarColor(pm.method)}`}
                  style={{ width: `${pm.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
