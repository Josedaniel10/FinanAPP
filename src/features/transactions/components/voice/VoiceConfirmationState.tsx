import React, { useState } from 'react';
import {
  TrendingDown,
  TrendingUp,
  ArrowLeftRight,
  Tag,
  CreditCard,
  Calendar,
  Building2,
  Check,
  Edit2,
  RotateCcw,
} from 'lucide-react';
import { VoiceTransactionResponse } from '../../services/ai-voice.service';
import { Category, Account, CreateTransactionPayload } from '../../types';
import { triggerHaptic } from './voiceDesignTokens';
import { useCurrency } from '../../../../shared/hooks/useCurrency';
import { CurrencyAmountInput } from '../../../../shared/components/CurrencyAmountInput';

interface VoiceConfirmationStateProps {
  data: VoiceTransactionResponse;
  categories: Category[];
  accounts: Account[];
  onConfirm: (payload: CreateTransactionPayload) => void;
  onRepeat: () => void;
  onOpenFullEdit?: (payload: Partial<CreateTransactionPayload>) => void;
}

export const VoiceConfirmationState: React.FC<VoiceConfirmationStateProps> = ({
  data,
  categories,
  accounts,
  onConfirm,
  onRepeat,
  onOpenFullEdit,
}) => {
  const { preferredCurrency, format } = useCurrency();
  const { suggestedPayload, raw } = data;

  const [type, setType] = useState<'EXPENSE' | 'INCOME' | 'TRANSFER'>(suggestedPayload.type);
  const [amountStr, setAmountStr] = useState<string>(
    suggestedPayload.amount ? String(suggestedPayload.amount) : ''
  );
  const [description, setDescription] = useState<string>(
    suggestedPayload.description || raw.descripcion || 'Movimiento'
  );
  const [categoryId, setCategoryId] = useState<string>(suggestedPayload.categoryId || '');
  const [accountId, setAccountId] = useState<string>(
    suggestedPayload.accountId || (accounts[0]?.id ?? '')
  );
  const [date, setDate] = useState<string>(
    suggestedPayload.date || raw.fecha_movimiento || new Date().toISOString().split('T')[0]
  );

  const [editingField, setEditingField] = useState<string | null>(null);

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const activeCurrency = selectedAccount?.currency || preferredCurrency || 'USD';
  const numericAmount = parseFloat(amountStr) || 0;

  const isIncome = type === 'INCOME';
  const isTransfer = type === 'TRANSFER';

  const badgeClasses = isIncome
    ? 'bg-[#ECFCCB] text-[#3F6212] border border-[#A3F732]'
    : isTransfer
    ? 'bg-sky-50 text-sky-700 border border-sky-200'
    : 'bg-rose-50 text-rose-700 border border-rose-200';

  const typeLabel = isIncome ? 'Ingreso' : isTransfer ? 'Transferencia' : 'Gasto';

  const handleConfirmClick = () => {
    triggerHaptic('confirm');
    const finalPayload: CreateTransactionPayload = {
      type,
      amount: numericAmount,
      description: description.trim() || 'Movimiento',
      categoryId: categoryId || categories[0]?.id || '',
      accountId: accountId || accounts[0]?.id || '',
      date,
      notes: raw.comercio ? `Comercio: ${raw.comercio}` : undefined,
    };
    onConfirm(finalPayload);
  };

  return (
    <div className="flex flex-col px-2 sm:px-3 py-1.5 select-none">
      {/* Header bar: Type Badge & Commerce */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase flex items-center gap-1 shrink-0 ${badgeClasses}`}
          >
            {isIncome ? (
              <TrendingUp className="w-3 h-3 text-[#16A34A] stroke-[2.5]" />
            ) : isTransfer ? (
              <ArrowLeftRight className="w-3 h-3 text-sky-600 stroke-[2.5]" />
            ) : (
              <TrendingDown className="w-3 h-3 text-rose-600 stroke-[2.5]" />
            )}
            <span>{typeLabel}</span>
          </span>
          {raw.comercio && (
            <span className="text-[11px] text-[#687076] font-medium flex items-center gap-1 truncate">
              • <Building2 className="w-3 h-3 text-[#9BA1A6] shrink-0" />
              <span className="truncate">{raw.comercio}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            setType((prev) =>
              prev === 'EXPENSE' ? 'INCOME' : prev === 'INCOME' ? 'TRANSFER' : 'EXPENSE'
            )
          }
          className="text-[11px] font-semibold text-[#687076] hover:text-[#11181C] transition-colors cursor-pointer shrink-0 ml-2"
        >
          Cambiar tipo
        </button>
      </div>

      {/* Main Container */}
      <div className="w-full rounded-2xl bg-[#F6F8F7] border border-[#EAEDEB] p-3 shadow-2xs space-y-2.5">
        {/* Large Formatted Amount */}
        <div className="py-2.5 px-3 rounded-2xl bg-white border border-[#EAEDEB] shadow-2xs">
          {editingField === 'amount' ? (
            <div className="space-y-2 text-left">
              <CurrencyAmountInput
                label="Editar monto"
                value={amountStr}
                onChange={setAmountStr}
                currency={activeCurrency}
                showPresets={true}
                autoFocus
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEditingField(null)}
                  className="px-3.5 py-1.5 rounded-full bg-[#11181C] text-white text-xs font-bold cursor-pointer hover:bg-[#1f2930]"
                >
                  Listo
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9BA1A6] block mb-0.5">
                Monto a registrar
              </span>
              <button
                type="button"
                onClick={() => setEditingField('amount')}
                className="group cursor-pointer inline-flex items-center gap-2 focus:outline-none py-0.5"
                title="Toca para editar monto"
              >
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight text-[#11181C]">
                  {format(numericAmount, activeCurrency, { showCode: true })}
                </span>
                <Edit2 className="w-3.5 h-3.5 text-[#9BA1A6] group-hover:text-[#11181C] opacity-75 group-hover:opacity-100 transition-all" />
              </button>
            </div>
          )}
        </div>

        {/* Details 2x2 Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs text-[#11181C]">
          {/* Description */}
          <div className="p-2.5 rounded-xl bg-white border border-[#EAEDEB] shadow-2xs">
            <span className="text-[9px] uppercase font-bold text-[#9BA1A6] block mb-0.5">
              Descripción
            </span>
            {editingField === 'description' ? (
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => setEditingField(null)}
                autoFocus
                className="w-full text-xs font-semibold rounded-lg px-2 py-1 bg-white border border-[#11181C]"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingField('description')}
                className="w-full text-left font-semibold text-[#11181C] truncate cursor-pointer block"
              >
                {description || 'Sin descripción'}
              </button>
            )}
          </div>

          {/* Category */}
          <div className="p-2.5 rounded-xl bg-white border border-[#EAEDEB] shadow-2xs">
            <span className="text-[9px] uppercase font-bold text-[#9BA1A6] block mb-0.5">
              Categoría
            </span>
            <div className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-transparent font-semibold text-[#11181C] focus:outline-none cursor-pointer truncate text-xs"
              >
                <option value="">Categoría...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Account */}
          <div className="p-2.5 rounded-xl bg-white border border-[#EAEDEB] shadow-2xs">
            <span className="text-[9px] uppercase font-bold text-[#9BA1A6] block mb-0.5">
              Cuenta
            </span>
            <div className="flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#687076] shrink-0" />
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full bg-transparent font-semibold text-[#11181C] focus:outline-none cursor-pointer truncate text-xs"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.currency})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="p-2.5 rounded-xl bg-white border border-[#EAEDEB] shadow-2xs">
            <span className="text-[9px] uppercase font-bold text-[#9BA1A6] block mb-0.5">
              Fecha
            </span>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#687076] shrink-0" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent font-semibold text-[#11181C] focus:outline-none cursor-pointer text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Primary Full-Width Confirm Button */}
      <button
        type="button"
        onClick={handleConfirmClick}
        aria-label="Confirmar y registrar movimiento"
        className="w-full min-h-[48px] mt-3 py-2.5 px-4 rounded-full text-[#0F1705] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99] transition-all bg-[#A3F732] hover:bg-[#92E81E]"
      >
        <Check className="w-4 h-4 stroke-[2.5]" />
        <span>Confirmar movimiento</span>
      </button>

      {/* Secondary Actions */}
      <div className="flex items-center justify-between mt-2.5 px-1">
        <button
          type="button"
          onClick={onRepeat}
          className="text-xs font-semibold text-[#687076] hover:text-[#11181C] flex items-center gap-1 py-1 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Repetir audio</span>
        </button>

        {onOpenFullEdit && (
          <button
            type="button"
            onClick={() =>
              onOpenFullEdit({
                type,
                amount: numericAmount,
                description,
                categoryId: categoryId || categories[0]?.id || '',
                accountId,
                date,
              })
            }
            className="text-xs font-semibold text-[#3F6212] hover:underline flex items-center gap-1 py-1 cursor-pointer"
          >
            <span>Editar formulario</span>
          </button>
        )}
      </div>
    </div>
  );
};
