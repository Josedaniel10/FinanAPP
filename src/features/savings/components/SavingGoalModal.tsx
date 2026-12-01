import React, { useState, useEffect } from 'react';
import { SavingsGoal, CreateSavingsGoalDto, savingsService } from '../services/savings.service';
import { useAccountsQuery } from '../../accounts/hooks/useAccountsQuery';
import { DSBottomSheet, DSButton, DSInput, DSSelect, DSAlert } from '../../../design-system';
import { Target, Calendar, CreditCard } from 'lucide-react';
import { showToast } from '../../../stores/toastStore';
import { useQueryClient } from '@tanstack/react-query';
import { SAVINGS_KEYS } from '../hooks/useSavingsQuery';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { formatMoney } from '../../../shared/constants/currencies';
import { CurrencyAmountInput } from '../../../shared/components/CurrencyAmountInput';

interface SavingGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGoal?: SavingsGoal | null;
}

const PRESET_COLORS = [
  '#16A34A',
  '#65A30D',
  '#11181C',
  '#0284C7',
  '#D97706',
  '#E11D48',
];

export const SavingGoalModal: React.FC<SavingGoalModalProps> = ({
  isOpen,
  onClose,
  initialGoal,
}) => {
  const { preferredCurrency } = useCurrency();
  const queryClient = useQueryClient();
  const { data: accounts = [] } = useAccountsQuery();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [color, setColor] = useState('#16A34A');
  const [accountId, setAccountId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const activeCurrency = selectedAccount?.currency || preferredCurrency;

  useEffect(() => {
    if (initialGoal) {
      setName(initialGoal.name);
      setTargetAmount(String(initialGoal.targetAmount));
      setCurrentAmount(initialGoal.currentAmount ? String(initialGoal.currentAmount) : '');
      setTargetDate(initialGoal.targetDate || '');
      setColor(initialGoal.color || '#16A34A');
      setAccountId(initialGoal.accountId || '');
    } else {
      setName('');
      setTargetAmount('');
      setCurrentAmount('');
      setTargetDate('');
      setColor('#16A34A');
      setAccountId('');
    }
    setError(null);
  }, [initialGoal, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('El nombre de la meta es obligatorio.');
      return;
    }

    const parsedTarget = parseFloat(targetAmount);
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      setError('Por favor ingresa un monto objetivo válido mayor a 0.');
      return;
    }

    const parsedCurrent = currentAmount.trim() === '' ? 0 : parseFloat(currentAmount) || 0;

    setIsSubmitting(true);
    try {
      const payload: CreateSavingsGoalDto = {
        name: name.trim(),
        targetAmount: parsedTarget,
        currentAmount: parsedCurrent,
        targetDate: targetDate || undefined,
        color,
        accountId: accountId || undefined,
      };

      if (initialGoal) {
        await savingsService.update(initialGoal.id, payload);
        showToast({
          type: 'success',
          message: `Meta "${name}" actualizada correctamente.`,
        });
      } else {
        await savingsService.create(payload);
        showToast({
          type: 'success',
          message: `Meta de ahorro "${name}" creada con éxito.`,
        });
      }

      queryClient.invalidateQueries({ queryKey: SAVINGS_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Error al guardar la meta de ahorro.');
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
      title={initialGoal ? 'Editar meta de ahorro' : 'Nueva meta de ahorro'}
      subtitle="Define cuánto quieres reunir y haz seguimiento en tu moneda local"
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
            {initialGoal ? 'Guardar cambios' : 'Crear meta'}
          </DSButton>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <DSAlert type="error" message={error} onClose={() => setError(null)} />}

        <DSInput
          label="Nombre de la meta"
          required
          placeholder="Ej. Fondo de emergencia, Vacaciones, Moto nueva..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          leftIcon={<Target className="w-4 h-4" />}
        />

        {/* Target Amount */}
        <CurrencyAmountInput
          label="Monto objetivo"
          value={targetAmount}
          onChange={setTargetAmount}
          currency={activeCurrency}
          allowPreferredCurrencySwitch={!selectedAccount}
          min={0.01}
          required
        />

        {/* Initial / Current Amount */}
        <CurrencyAmountInput
          label={initialGoal ? 'Ahorro actual' : 'Aporte inicial (opcional)'}
          value={currentAmount}
          onChange={setCurrentAmount}
          currency={activeCurrency}
          showPresets={false}
          min={0}
          required={false}
          helperText="Si aún no has ahorrado para esta meta puedes dejarlo vacío."
        />

        {/* Target Date & Linked Account */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DSInput
            label="Fecha límite (opcional)"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            leftIcon={<Calendar className="w-4 h-4" />}
          />

          <DSSelect
            label="Cuenta vinculada (opcional)"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            leftIcon={<CreditCard className="w-4 h-4" />}
          >
            <option value="">Ninguna cuenta específica</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({formatMoney(acc.balance, acc.currency, { showCode: true })})
              </option>
            ))}
          </DSSelect>
        </div>

        {/* Color Palette Selector */}
        <div>
          <label className="block text-xs font-semibold text-[#11181C] mb-2">
            Color identificador
          </label>
          <div className="flex items-center gap-3">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-9 h-9 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                  color === c ? 'scale-110 ring-2 ring-offset-2 ring-[#11181C]' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>
      </form>
    </DSBottomSheet>
  );
};
