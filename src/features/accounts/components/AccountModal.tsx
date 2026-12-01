import React, { useState, useEffect } from 'react';
import { Account, AccountType, CreateAccountDto } from '../services/account.service';
import { DSBottomSheet, DSButton, DSInput, DSSelect, DSAlert } from '../../../design-system';
import { CreditCard, Check, Star } from 'lucide-react';
import { showToast } from '../../../stores/toastStore';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { CurrencyAmountInput } from '../../../shared/components/CurrencyAmountInput';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (dto: CreateAccountDto, accountId?: string) => Promise<void>;
  initialAccount?: Account | null;
}

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  CASH: 'Efectivo / Billetera',
  BANK: 'Cuenta Bancaria (Corriente/Nómina)',
  SAVINGS: 'Cuenta de Ahorros',
  CREDIT: 'Tarjeta de Crédito',
  INVESTMENT: 'Fondo de Inversión / Acciones',
  OTHER: 'Otra Cuenta',
};

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialAccount,
}) => {
  const { preferredCurrency } = useCurrency();
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('CASH');
  const [currency, setCurrency] = useState(preferredCurrency);
  const [balance, setBalance] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialAccount) {
      setName(initialAccount.name);
      setType(initialAccount.type);
      setCurrency(initialAccount.currency || preferredCurrency);
      setBalance(String(initialAccount.balance));
      setIsDefault(Boolean(initialAccount.isDefault));
    } else {
      setName('');
      setType('CASH');
      setCurrency(preferredCurrency);
      setBalance('');
      setIsDefault(false);
    }
    setError(null);
  }, [initialAccount, isOpen, preferredCurrency]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('El nombre de la cuenta es obligatorio.');
      return;
    }

    const parsedBalance = balance.trim() === '' ? 0 : parseFloat(balance);
    if (isNaN(parsedBalance)) {
      setError('Por favor ingresa un saldo numérico válido.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          type,
          currency,
          balance: parsedBalance,
          isDefault,
        },
        initialAccount?.id
      );

      showToast({
        type: 'success',
        message: initialAccount
          ? `Cuenta "${name}" actualizada correctamente.`
          : `Cuenta "${name}" creada exitosamente.`,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Error al guardar la cuenta financiera.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      maxHeight="90"
      title={initialAccount ? 'Editar cuenta' : 'Nueva cuenta financiera'}
      subtitle="Elige el país o divisa directamente en el campo de saldo"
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
          >
            {initialAccount ? 'Guardar cambios' : 'Crear cuenta'}
          </DSButton>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <DSAlert type="error" message={error} onClose={() => setError(null)} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DSInput
            label="Nombre de la cuenta"
            required
            placeholder="Ej. Nequi, Bancolombia, Efectivo..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<CreditCard className="w-4 h-4" />}
          />

          <DSSelect
            label="Tipo de cuenta"
            value={type}
            onChange={(e) => setType(e.target.value as AccountType)}
          >
            {Object.entries(ACCOUNT_TYPE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </DSSelect>
        </div>

        {/* Hero Country-Aware Balance Input with Inline Country Picker */}
        <CurrencyAmountInput
          label={initialAccount ? 'Saldo actual' : 'Saldo inicial'}
          value={balance}
          onChange={setBalance}
          currency={currency}
          onCurrencyChange={setCurrency}
          required={false}
          helperText="Toca el botón de divisa para elegir tu país. Si inicias en cero puedes dejarlo vacío."
        />

        {/* Default Account Checkbox */}
        <div
          onClick={() => setIsDefault(!isDefault)}
          className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#EAEDEB] bg-[#F6F8F7] hover:bg-[#F3F5F4] transition-colors cursor-pointer select-none"
        >
          <div
            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
              isDefault ? 'bg-[#A3F732] text-[#0F1705]' : 'border border-[#EAEDEB] bg-white'
            }`}
          >
            {isDefault && <Check className="w-4 h-4 stroke-[3]" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#11181C] flex items-center gap-1.5">
              <span>Usar como cuenta predeterminada</span>
              {isDefault && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
            </p>
            <p className="text-[11px] text-[#687076] mt-0.5">
              Se seleccionará automáticamente al registrar nuevos movimientos rápidos.
            </p>
          </div>
        </div>
      </form>
    </DSBottomSheet>
  );
};
