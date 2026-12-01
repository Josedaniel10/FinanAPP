import React, { useState, useEffect } from 'react';
import {
  Transaction,
  TransactionType,
  Category,
  Account,
  RecurrenceType,
  PaymentMethodType,
  CreateTransactionPayload,
} from '../types';
import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Calendar,
  Tag,
  CreditCard,
  Plus,
  Mic,
} from 'lucide-react';
import { CategoryModal } from '../../categories/components/CategoryModal';
import { categoryService } from '../../categories/services/category.service';
import { CATEGORY_KEYS } from '../../categories/hooks/useCategoriesQuery';
import { CreateCategoryPayload } from '../../categories/types';
import { DSBottomSheet, DSButton, DSInput, DSSelect, DSAlert } from '../../../design-system';
import { showToast } from '../../../stores/toastStore';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { useQueryClient } from '@tanstack/react-query';
import { formatMoney } from '../../../shared/constants/currencies';
import { CurrencyAmountInput } from '../../../shared/components/CurrencyAmountInput';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: CreateTransactionPayload, editId?: string) => Promise<void>;
  categories: Category[];
  accounts: Account[];
  initialTransaction?: Transaction | Partial<CreateTransactionPayload> | null;
  defaultType?: TransactionType;
  onCategoryCreated?: (category: Category) => void;
  onOpenVoiceAI?: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories: initialCategories,
  accounts,
  initialTransaction,
  defaultType = 'EXPENSE',
  onCategoryCreated,
  onOpenVoiceAI,
}) => {
  const { preferredCurrency } = useCurrency();
  const queryClient = useQueryClient();
  const [localCategories, setLocalCategories] = useState<Category[]>(initialCategories);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [accountId, setAccountId] = useState<string>('');
  const [destinationAccountId, setDestinationAccountId] = useState<string>('');
  const [destinationAmount, setDestinationAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0] || '');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('NONE');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('CASH');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const isEditing = Boolean(initialTransaction && 'id' in initialTransaction && initialTransaction.id);
  const selectedAccount = accounts.find((a) => a.id === accountId);
  const destinationAccount = accounts.find((a) => a.id === destinationAccountId);
  const activeCurrency = selectedAccount?.currency || preferredCurrency;
  const isMultiCurrencyTransfer =
    type === 'TRANSFER' &&
    selectedAccount &&
    destinationAccount &&
    selectedAccount.currency !== destinationAccount.currency;

  useEffect(() => {
    setLocalCategories(initialCategories);
  }, [initialCategories]);

  const availableCategories = localCategories.filter((c) =>
    type === 'TRANSFER' ? true : c.type === type
  );

  const handleInlineCreateCategory = async (payload: CreateCategoryPayload) => {
    const res = await categoryService.createCategory(payload);
    const newCat = res.data;
    setLocalCategories((prev) => [...prev, newCat]);
    setCategoryId(newCat.id);
    queryClient.invalidateQueries({ queryKey: CATEGORY_KEYS.all });
    if (onCategoryCreated) {
      onCategoryCreated(newCat);
    }
    setIsCategoryModalOpen(false);
    showToast({ type: 'success', message: `Categoría "${newCat.name}" creada.` });
  };

  useEffect(() => {
    if (initialTransaction) {
      setType(initialTransaction.type || defaultType);
      setAmount(
        initialTransaction.amount !== undefined ? String(initialTransaction.amount) : ''
      );
      setDescription(initialTransaction.description || '');
      setCategoryId(initialTransaction.categoryId || '');
      setAccountId(initialTransaction.accountId || '');
      setDestinationAccountId(initialTransaction.destinationAccountId || '');
      setDestinationAmount(
        initialTransaction.destinationAmount ? String(initialTransaction.destinationAmount) : ''
      );
      setDate(initialTransaction.date || new Date().toISOString().split('T')[0] || '');
      setRecurrence(initialTransaction.recurrence || 'NONE');
      setPaymentMethod(initialTransaction.paymentMethod || 'CASH');
      setNotes(initialTransaction.notes || '');
    } else {
      setType(defaultType);
      setAmount('');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0] || '');
      setRecurrence('NONE');
      setPaymentMethod('CASH');
      setNotes('');
      setDestinationAccountId('');
      setDestinationAmount('');

      if (accounts.length > 0) {
        const defaultAcc = accounts.find((a) => a.isDefault) || accounts[0];
        setAccountId(defaultAcc.id);
        const secondAcc = accounts.find((a) => a.id !== defaultAcc.id);
        if (secondAcc) setDestinationAccountId(secondAcc.id);
      }
      if (initialCategories.length > 0) {
        const matchingCat = initialCategories.find(
          (c) => defaultType === 'TRANSFER' || c.type === defaultType
        );
        if (matchingCat) setCategoryId(matchingCat.id);
      }
    }
    setError(null);
  }, [initialTransaction, isOpen, defaultType, accounts, initialCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Por favor ingresa un monto válido mayor a 0');
      return;
    }

    if (!description.trim()) {
      setError('Por favor ingresa una descripción para el movimiento');
      return;
    }

    if (!categoryId) {
      setError('Por favor selecciona una categoría');
      return;
    }

    if (type === 'TRANSFER') {
      if (!destinationAccountId) {
        setError('Debes seleccionar una cuenta de destino para la transferencia');
        return;
      }
      if (destinationAccountId === accountId) {
        setError('La cuenta de destino no puede ser igual a la cuenta de origen');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload: CreateTransactionPayload = {
        amount: parsedAmount,
        type,
        categoryId,
        accountId: accountId || undefined,
        destinationAccountId: type === 'TRANSFER' ? destinationAccountId : undefined,
        destinationAmount:
          type === 'TRANSFER' && destinationAmount ? parseFloat(destinationAmount) : undefined,
        date,
        description: description.trim(),
        recurrence,
        paymentMethod,
        notes: notes.trim() || undefined,
      };

      const editId =
        initialTransaction && 'id' in initialTransaction
          ? (initialTransaction as Transaction).id
          : undefined;

      await onSave(payload, editId);
      showToast({
        type: 'success',
        message: editId ? 'Movimiento actualizado correctamente' : 'Movimiento registrado con éxito',
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Error al guardar el movimiento');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DSBottomSheet
        isOpen={isOpen}
        onClose={onClose}
        size="xl"
        maxHeight="90"
        title={isEditing ? 'Editar movimiento' : 'Nuevo movimiento'}
        subtitle="Registra un ingreso, gasto o transferencia entre tus cuentas"
        footer={
          <div className="flex gap-3">
            <DSButton
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 min-h-[48px]"
            >
              Cancelar
            </DSButton>
            <DSButton
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              onClick={handleSubmit}
              className="flex-1 min-h-[48px]"
            >
              {isEditing ? 'Guardar cambios' : 'Registrar movimiento'}
            </DSButton>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <DSAlert type="error" message={error} onClose={() => setError(null)} />}

          {/* Type Selector + Optional Voice AI Trigger */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex-1 p-1 bg-[#F3F5F4] border border-[#EAEDEB] rounded-2xl grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => setType('EXPENSE')}
                className={`min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  type === 'EXPENSE'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-[#687076] hover:text-[#11181C]'
                }`}
              >
                <TrendingDown className="w-4 h-4" />
                <span>Gasto</span>
              </button>

              <button
                type="button"
                onClick={() => setType('INCOME')}
                className={`min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  type === 'INCOME'
                    ? 'bg-[#A3F732] text-[#0F1705] shadow-xs'
                    : 'text-[#687076] hover:text-[#11181C]'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Ingreso</span>
              </button>

              <button
                type="button"
                onClick={() => setType('TRANSFER')}
                className={`min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  type === 'TRANSFER'
                    ? 'bg-[#11181C] text-[#A3F732] shadow-xs'
                    : 'text-[#687076] hover:text-[#11181C]'
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Transferir</span>
              </button>
            </div>

            {!isEditing && onOpenVoiceAI && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVoiceAI();
                }}
                className="min-h-[48px] px-4 rounded-2xl bg-[#11181C] hover:bg-[#1E272C] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
              >
                <Mic className="w-4 h-4 text-[#A3F732]" />
                <span>Dictar con IA</span>
              </button>
            )}
          </div>

          {/* Country-Aware Hero Amount Input */}
          <CurrencyAmountInput
            label="Monto"
            value={amount}
            onChange={setAmount}
            currency={activeCurrency}
            allowPreferredCurrencySwitch={!selectedAccount}
            min={0.01}
            autoFocus={!initialTransaction}
            required
          />

          {/* Description & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <DSInput
              label="Descripción"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Supermercado, Alquiler, Salario..."
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#11181C]">
                  Categoría <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="text-[11px] text-[#3F6212] hover:text-[#11181C] font-bold inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full cursor-pointer bg-[#ECFCCB] hover:bg-[#A3F732]/60 transition-colors"
                >
                  <Plus className="w-3 h-3" /> Nueva
                </button>
              </div>
              <DSSelect
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                leftIcon={<Tag className="w-4 h-4" />}
              >
                <option value="">Seleccionar categoría...</option>
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </DSSelect>
            </div>
          </div>

          {/* Accounts */}
          <div className={`grid grid-cols-1 ${type === 'TRANSFER' ? 'sm:grid-cols-2' : ''} gap-4`}>
            <DSSelect
              label={type === 'TRANSFER' ? 'Cuenta origen' : 'Cuenta'}
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              leftIcon={<CreditCard className="w-4 h-4" />}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({formatMoney(acc.balance, acc.currency, { showCode: true })})
                </option>
              ))}
            </DSSelect>

            {type === 'TRANSFER' && (
              <DSSelect
                label="Cuenta destino"
                value={destinationAccountId}
                onChange={(e) => setDestinationAccountId(e.target.value)}
                leftIcon={<ArrowLeftRight className="w-4 h-4" />}
              >
                <option value="">Seleccionar destino...</option>
                {accounts
                  .filter((a) => a.id !== accountId)
                  .map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatMoney(acc.balance, acc.currency, { showCode: true })})
                    </option>
                  ))}
              </DSSelect>
            )}
          </div>

          {isMultiCurrencyTransfer && destinationAccount && (
            <CurrencyAmountInput
              label={`Monto recibido en ${destinationAccount.name}`}
              value={destinationAmount}
              onChange={setDestinationAmount}
              currency={destinationAccount.currency}
              showPresets={false}
              min={0.01}
              required={false}
            />
          )}

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DSInput
              label="Fecha"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              leftIcon={<Calendar className="w-4 h-4" />}
            />

            <DSSelect
              label="Método de pago"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
            >
              <option value="CASH">Efectivo</option>
              <option value="DEBIT_CARD">Tarjeta de débito</option>
              <option value="CREDIT_CARD">Tarjeta de crédito</option>
              <option value="TRANSFER">Transferencia</option>
              <option value="OTHER">Otro</option>
            </DSSelect>
          </div>
        </form>
      </DSBottomSheet>

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSubmit={handleInlineCreateCategory}
        defaultType={type === 'INCOME' ? 'INCOME' : 'EXPENSE'}
      />
    </>
  );
};
