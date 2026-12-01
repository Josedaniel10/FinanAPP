import React, { useEffect } from 'react';
import { Check } from 'lucide-react';
import { CreateTransactionPayload } from '../../types';
import { useCurrency } from '../../../../shared/hooks/useCurrency';

interface VoiceSuccessStateProps {
  payload?: CreateTransactionPayload;
  currencyCode?: string;
  onAutoClose: () => void;
}

export const VoiceSuccessState: React.FC<VoiceSuccessStateProps> = ({
  payload,
  currencyCode,
  onAutoClose,
}) => {
  const { format } = useCurrency();

  useEffect(() => {
    const timer = setTimeout(() => {
      onAutoClose();
    }, 1500);
    return () => clearTimeout(timer);
  }, [onAutoClose]);

  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-6 select-none">
      {/* Animated Checkmark Circle */}
      <div className="w-14 h-14 rounded-full flex items-center justify-center mb-3 shadow-md shadow-[#A3F732]/30 bg-[#A3F732]">
        <Check className="w-7 h-7 text-[#0F1705] stroke-[3]" />
      </div>

      <h3 className="text-base sm:text-lg font-bold text-[#11181C] mb-1">
        ¡Movimiento Registrado!
      </h3>

      {payload && (
        <div className="mt-1.5 px-4 py-2.5 rounded-2xl bg-[#F6F8F7] border border-[#EAEDEB] text-xs sm:text-sm shadow-2xs">
          <span className="font-bold text-[#11181C] block tabular-nums">
            {format(payload.amount, currencyCode, { showCode: true })}
          </span>
          <span className="text-[#687076] truncate block max-w-[260px]">
            {payload.description}
          </span>
        </div>
      )}

      <span className="text-[11px] text-[#9BA1A6] mt-3">
        Cerrando automáticamente…
      </span>
    </div>
  );
};
