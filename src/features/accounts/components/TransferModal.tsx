import React, { useState, useEffect, useMemo } from 'react';
import { Account } from '../services/account.service';
import { transactionService } from '../../transactions/services/transaction.service';
import { useCategoriesQuery } from '../../categories/hooks/useCategoriesQuery';
import { DSBottomSheet, DSButton, DSInput, DSSelect, DSAlert } from '../../../design-system';
import { ArrowLeftRight, Calendar, FileText } from 'lucide-react';
import { showToast } from '../../../stores/toastStore';
import { useQueryClient } from '@tanstack/react-query';
import { ACCOUNT_KEYS } from '../hooks/useAccountsQuery';
import { TRANSACTION_KEYS } from '../../transactions/hooks/useTransactionsQuery';
import { BUDGET_KEYS } from '../../budgets/hooks/useBudgetsQuery';
import { CurrencyAmountInput } from '../../../shared/components/CurrencyAmountInput';
import { formatMoney } from '../../../shared/constants/currencies';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: Account[];
  defaultOriginAccountId?: string;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  accounts,
  defaultOriginAccountId,
}) => {
  const queryClient = useQueryClient();
  const [originId, setOriginId] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [amount, setAmount] = useState('');
  const [destinationAmount, setDestinationAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0] || '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: categories = [] } = useCategoriesQuery(isOpen);

  const transferCategoryId = useMemo(() => {
    const transferCat =
      categories.find(
        (c) => c.name.toLowerCase().includes('transfer') || (c.type as string) === 'TRANSFER'
      ) || categories[0];
    return transferCat?.id || '';
  }, [categories]);

  const originAccount = accounts.find((a) => a.id === originId) || null;
  const destinationAccount = accounts.find((a) => a.id === destinationId) || null;
  const isMultiCurrency =
    originAccount &&
    destinationAccount &&
    originAccount.currency !== destinationAccount.currency;

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setAmount('');
      setDestinationAmount('');
      setNotes('');
      setDate(new Date().toISOString().split('T')[0] || '');

      if (accounts.length >= 2) {
        const initialOrigin =
          (defaultOriginAccountId && accounts.find((a) => a.id === defaultOriginAccountId)?.id) ||
          accounts[0].id;
        setOriginId(initialOrigin);

        const initialDest = accounts.find((a) => a.id !== initialOrigin)?.id || accounts[1].id;
        setDestinationId(initialDest);
      }
    }
  }, [isOpen, accounts, defaultOriginAccountId]);

  const handleAmountChange = (val: string) => {
    setAmount(val);
    if (!isMultiCurrency) {
      setDestinationAmount(val);
    }
  };

  const parsedAmount = parseFloat(amount) || 0;
  const parsedDestAmount = parseFloat(destinationAmount) || parsedAmount;

  const originNewBalance = originAccount ? originAccount.balance - parsedAmount : 0;
  const destinationNewBalance = destinationAccount
    ? destinationAccount.balance + parsedDestAmount
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!originId || !destinationId) {
      setError('Debes seleccionar tanto la cuenta de origen como la de destino.');
      return;
    }

    if (originId === destinationId) {
      setError('La cuenta de origen y de destino no pueden ser la misma.');
      return;
    }

    if (parsedAmount <= 0) {
      setError('Por favor ingresa un monto a transferir mayor a 0.');
      return;
    }

    if (originAccount && parsedAmount > originAccount.balance) {
      setError(
        `Saldo insuficiente en ${originAccount.name}. Disponible: ${formatMoney(
          originAccount.balance,
          originAccount.currency,
          { showCode: true }
        )}`
      );
      return;
    }

    if (isMultiCurrency && parsedDestAmount <= 0) {
      setError('Por favor especifica el monto recibido en la divisa de destino.');
      return;
    }

    setIsSubmitting(true);
    try {
      await transactionService.createTransaction({
        type: 'TRANSFER',
        amount: parsedAmount,
        accountId: originId,
        destinationAccountId: destinationId,
        destinationAmount: isMultiCurrency ? parsedDestAmount : undefined,
        categoryId: transferCategoryId,
        date,
        description: `Transferencia: ${originAccount?.name} → ${destinationAccount?.name}`,
        notes: notes.trim() || undefined,
        paymentMethod: 'TRANSFER',
      });

      queryClient.invalidateQueries({ queryKey: ACCOUNT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: BUDGET_KEYS.all });

      showToast({
        type: 'success',
        message: `Transferencia de ${formatMoney(parsedAmount, originAccount?.currency, {
          showCode: true,
        })} realizada con éxito.`,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Error al procesar la transferencia entre cuentas.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      maxHeight="90"
      title="Transferir entre cuentas"
      subtitle="Mueve fondos entre tus cuentas propias al instante"
      footer={
        <div className="flex gap-3">
          <DSButton
            type="button"
            variant="outline"
            size="md"
            className="flex-1 min-h-[48px]"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </DSButton>
          <DSButton
            type="submit"
            variant="primary"
            size="md"
            className="flex-1 min-h-[48px]"
            isLoading={isSubmitting}
            onClick={handleSubmit}
            disabled={accounts.length < 2}
          >
            Confirmar transferencia
          </DSButton>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <DSAlert type="error" message={error} onClose={() => setError(null)} />}

        {accounts.length < 2 && (
          <DSAlert
            type="warning"
            message="Necesitas al menos 2 cuentas financieras registradas para realizar transferencias entre ellas."
          />
        )}

        {/* Source & Destination Account Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <DSSelect
              label="Cuenta origen"
              value={originId}
              onChange={(e) => setOriginId(e.target.value)}
              disabled={accounts.length < 2}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({formatMoney(acc.balance, acc.currency, { showCode: true })})
                </option>
              ))}
            </DSSelect>
            {originAccount && (
              <p className="text-[11px] text-[#687076] flex items-center justify-between px-1">
                <span>Disponible:</span>
                <span className="font-bold text-[#11181C] tabular-nums">
                  {formatMoney(originAccount.balance, originAccount.currency, { showCode: true })}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <DSSelect
              label="Cuenta destino"
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              disabled={accounts.length < 2}
            >
              {accounts
                .filter((a) => a.id !== originId)
                .map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({formatMoney(acc.balance, acc.currency, { showCode: true })})
                  </option>
                ))}
            </DSSelect>
            {destinationAccount && (
              <p className="text-[11px] text-[#687076] flex items-center justify-between px-1">
                <span>Saldo actual:</span>
                <span className="font-bold text-[#11181C] tabular-nums">
                  {formatMoney(destinationAccount.balance, destinationAccount.currency, {
                    showCode: true,
                  })}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Hero Country-Aware Amount Input */}
        <CurrencyAmountInput
          label="Monto a transferir"
          value={amount}
          onChange={handleAmountChange}
          currency={originAccount?.currency || 'USD'}
          min={0.01}
          autoFocus
          required
        />

        {/* Multicurrency Destination Amount Field if currencies differ */}
        {isMultiCurrency && destinationAccount && (
          <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-sky-900">
              <span className="flex items-center gap-1.5">
                <ArrowLeftRight className="w-4 h-4 text-sky-600" /> Conversión multidivisa
              </span>
              <span className="text-[11px] text-sky-700 font-medium">
                {originAccount?.currency} → {destinationAccount.currency}
              </span>
            </div>
            <CurrencyAmountInput
              label={`Monto recibido en ${destinationAccount.currency}`}
              value={destinationAmount}
              onChange={setDestinationAmount}
              currency={destinationAccount.currency}
              showPresets={false}
              min={0.01}
              required
            />
          </div>
        )}

        {/* Live Balance Preview Card */}
        {originAccount && destinationAccount && parsedAmount > 0 && (
          <div className="p-4 bg-[#F6F8F7] rounded-2xl border border-[#EAEDEB] text-xs space-y-2">
            <p className="font-bold text-[#11181C]">Saldos después de transferir</p>
            <div className="flex items-center justify-between text-[#687076]">
              <span>{originAccount.name}</span>
              <span className="tabular-nums">
                {formatMoney(originAccount.balance, originAccount.currency)} →{' '}
                <strong
                  className={originNewBalance < 0 ? 'text-rose-600 font-bold' : 'text-[#11181C]'}
                >
                  {formatMoney(originNewBalance, originAccount.currency)}
                </strong>
              </span>
            </div>
            <div className="flex items-center justify-between text-[#687076]">
              <span>{destinationAccount.name}</span>
              <span className="tabular-nums">
                {formatMoney(destinationAccount.balance, destinationAccount.currency)} →{' '}
                <strong className="text-[#16A34A] font-bold">
                  {formatMoney(destinationNewBalance, destinationAccount.currency)}
                </strong>
              </span>
            </div>
          </div>
        )}

        {/* Date and Optional Note */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DSInput
            label="Fecha"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            leftIcon={<Calendar className="w-4 h-4" />}
          />
          <DSInput
            label="Nota o concepto (opcional)"
            placeholder="Ej. Ahorro quincenal, pago tarjeta..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            leftIcon={<FileText className="w-4 h-4" />}
          />
        </div>
      </form>
    </DSBottomSheet>
  );
};
