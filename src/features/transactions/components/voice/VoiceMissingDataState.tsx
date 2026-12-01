import React, { useState } from 'react';
import { HelpCircle, ArrowRight, CreditCard } from 'lucide-react';
import { VoiceTransactionResponse } from '../../services/ai-voice.service';
import { Category, Account, CreateTransactionPayload } from '../../types';
import { useCurrency } from '../../../../shared/hooks/useCurrency';
import { getCurrencyGuidance } from '../../../../shared/constants/currencies';
import { CurrencyAmountInput } from '../../../../shared/components/CurrencyAmountInput';

interface VoiceMissingDataStateProps {
  data: VoiceTransactionResponse;
  accounts: Account[];
  categories: Category[];
  onCompleteMissingData: (updatedPayload: Partial<CreateTransactionPayload>) => void;
  onCancel: () => void;
}

export const VoiceMissingDataState: React.FC<VoiceMissingDataStateProps> = ({
  data,
  accounts,
  onCompleteMissingData,
  onCancel,
}) => {
  const { preferredCurrency, format } = useCurrency();
  const { suggestedPayload, raw } = data;

  const isAmountMissing = !suggestedPayload.amount || suggestedPayload.amount <= 0;
  const isAccountMissing = !suggestedPayload.accountId;

  const selectedAccount = accounts.find((a) => a.id === suggestedPayload.accountId) || accounts[0];
  const activeCurrency = selectedAccount?.currency || preferredCurrency || 'USD';
  const guidance = getCurrencyGuidance(activeCurrency);

  const [customAmount, setCustomAmount] = useState('');

  const handleSelectAccount = (acc: Account) => {
    onCompleteMissingData({
      accountId: acc.id,
      amount: suggestedPayload.amount || Number(customAmount) || 0,
    });
  };

  const handleSelectAmount = (amt: number) => {
    onCompleteMissingData({
      amount: amt,
      accountId: suggestedPayload.accountId || accounts[0]?.id,
    });
  };

  const handleCustomAmountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customAmount);
    if (val > 0) {
      onCompleteMissingData({
        amount: val,
        accountId: suggestedPayload.accountId || accounts[0]?.id,
      });
    }
  };

  return (
    <div className="flex flex-col px-2 sm:px-3 py-2 text-center select-none">
      {/* Friendly Icon */}
      <div className="mx-auto w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/80 flex items-center justify-center mb-2 shadow-2xs">
        <HelpCircle className="w-5 h-5" />
      </div>

      {/* Main question */}
      <h3 className="text-base font-bold text-[#11181C]">
        {isAmountMissing
          ? '¿Cuál fue el valor del movimiento?'
          : isAccountMissing
          ? '¿Con qué cuenta realizaste el pago?'
          : '¿Cuál es la categoría correspondiente?'}
      </h3>

      <p className="text-xs text-[#687076] mt-1 mb-3.5">
        Detectamos &ldquo;{raw.descripcion || 'tu movimiento'}&rdquo;, solo falta este dato para guardarlo.
      </p>

      {/* If Amount is missing */}
      {isAmountMissing && (
        <div className="w-full space-y-3 mb-2 text-left">
          {guidance.presets.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-[#9BA1A6] uppercase tracking-wider block px-1 mb-1.5">
                Valores sugeridos ({activeCurrency})
              </span>
              <div className="grid grid-cols-2 gap-2">
                {guidance.presets.map((preset) => (
                  <button
                    key={preset.amount}
                    type="button"
                    onClick={() => handleSelectAmount(preset.amount)}
                    className="min-h-[44px] py-2 px-3 rounded-2xl border border-[#EAEDEB] bg-white text-xs font-bold text-[#11181C] hover:border-[#11181C] hover:bg-[#ECFCCB]/50 flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-2xs tabular-nums"
                  >
                    {format(preset.amount, activeCurrency)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleCustomAmountSubmit} className="space-y-2.5 pt-1">
            <CurrencyAmountInput
              label="O escribe el monto exacto"
              value={customAmount}
              onChange={setCustomAmount}
              currency={activeCurrency}
              allowPreferredCurrencySwitch={!suggestedPayload.accountId}
              showPresets={false}
              autoFocus
            />
            <button
              type="submit"
              disabled={!customAmount || parseFloat(customAmount) <= 0}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-full bg-[#A3F732] disabled:opacity-40 text-[#0F1705] font-bold text-sm cursor-pointer hover:bg-[#92E81E] transition-all shadow-xs"
            >
              Continuar
            </button>
          </form>
        </div>
      )}

      {/* If Account is missing */}
      {!isAmountMissing && isAccountMissing && (
        <div className="w-full space-y-2 mb-3 text-left">
          <span className="text-[10px] font-bold text-[#9BA1A6] uppercase tracking-wider block px-1">
            Selecciona tu cuenta
          </span>
          <div className="flex flex-col gap-2">
            {accounts.slice(0, 4).map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleSelectAccount(acc)}
                className="w-full min-h-[50px] p-3 rounded-2xl border border-[#EAEDEB] bg-white hover:border-[#11181C] hover:bg-[#F6F8F7] flex items-center justify-between group cursor-pointer transition-all active:scale-[0.99] shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#ECFCCB] text-[#3F6212] border border-[#A3F732]/60 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="text-xs font-bold text-[#11181C] block truncate">
                      {acc.name}
                    </span>
                    <span className="text-[11px] text-[#687076] tabular-nums">
                      Saldo: {format(acc.balance || 0, acc.currency || activeCurrency)}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#9BA1A6] group-hover:text-[#11181C] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cancel button */}
      <button
        type="button"
        onClick={onCancel}
        className="text-xs font-semibold text-[#687076] hover:text-[#11181C] mt-1 py-2 cursor-pointer transition-colors"
      >
        Cancelar y volver
      </button>
    </div>
  );
};
