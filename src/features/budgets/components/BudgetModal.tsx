import React, { useState, useEffect } from 'react';
import { Calendar, Tag } from 'lucide-react';
import { Budget, CreateBudgetPayload, BudgetPeriod } from '../types';
import { transactionService } from '../../transactions/services/transaction.service';
import { Category } from '../../transactions/types';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { CurrencyAmountInput } from '../../../shared/components/CurrencyAmountInput';
import { DSBottomSheet, DSButton, DSInput, DSSelect, DSAlert } from '../../../design-system';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateBudgetPayload) => Promise<void>;
  initialBudget?: Budget | null;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialBudget,
}) => {
  const { preferredCurrency } = useCurrency();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>('MONTHLY');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const computeDatesForPeriod = (p: BudgetPeriod) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const pad = (n: number) => String(n).padStart(2, '0');

    if (p === 'MONTHLY') {
      const lastDay = new Date(year, month + 1, 0);
      return {
        start: `${year}-${pad(month + 1)}-01`,
        end: `${year}-${pad(month + 1)}-${pad(lastDay.getDate())}`,
      };
    } else if (p === 'YEARLY') {
      return {
        start: `${year}-01-01`,
        end: `${year}-12-31`,
      };
    } else if (p === 'WEEKLY') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(now.setDate(diff));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return {
        start: `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`,
        end: `${sunday.getFullYear()}-${pad(sunday.getMonth() + 1)}-${pad(sunday.getDate())}`,
      };
    }
    return null;
  };

  useEffect(() => {
    if (isOpen) {
      setError(null);
      transactionService
        .getCategories()
        .then((res) => {
          const expenseCats = (res.data || []).filter((c) => c.type === 'EXPENSE');
          setCategories(expenseCats);
          if (!initialBudget && expenseCats.length > 0) {
            setCategoryId(expenseCats[0].id);
          }
        })
        .catch((err) => console.error('Error loading categories for budget:', err));

      if (initialBudget) {
        setCategoryId(initialBudget.categoryId);
        setName(initialBudget.name || '');
        setLimitAmount(String(initialBudget.limitAmount));
        setPeriod(initialBudget.period || 'MONTHLY');
        setStartDate(initialBudget.startDate);
        setEndDate(initialBudget.endDate);
      } else {
        setName('');
        setLimitAmount('');
        setPeriod('MONTHLY');
        const defaultDates = computeDatesForPeriod('MONTHLY');
        if (defaultDates) {
          setStartDate(defaultDates.start);
          setEndDate(defaultDates.end);
        }
      }
    }
  }, [isOpen, initialBudget]);

  const handlePeriodChange = (newPeriod: BudgetPeriod) => {
    setPeriod(newPeriod);
    if (newPeriod !== 'CUSTOM') {
      const dates = computeDatesForPeriod(newPeriod);
      if (dates) {
        setStartDate(dates.start);
        setEndDate(dates.end);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedLimit = parseFloat(limitAmount);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      setError('Por favor ingresa un monto límite válido mayor que 0.');
      return;
    }

    if (!categoryId) {
      setError('Por favor selecciona una categoría de gasto.');
      return;
    }

    if (!startDate || !endDate) {
      setError('Las fechas de inicio y fin son obligatorias.');
      return;
    }

    if (startDate > endDate) {
      setError('La fecha de fin no puede ser anterior a la fecha de inicio.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        categoryId,
        name: name.trim() || undefined,
        limitAmount: Math.round(parsedLimit * 100) / 100,
        period,
        startDate,
        endDate,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Error al guardar el presupuesto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      maxHeight="90"
      title={initialBudget ? 'Editar presupuesto' : 'Nuevo presupuesto'}
      subtitle="Define un límite de gasto mensual, semanal o anual"
      footer={
        <div className="flex gap-3">
          <DSButton
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={loading}
            className="flex-1 min-h-[48px]"
          >
            Cancelar
          </DSButton>
          <DSButton
            type="submit"
            variant="primary"
            size="md"
            isLoading={loading}
            onClick={handleSubmit}
            className="flex-1 min-h-[48px]"
          >
            {initialBudget ? 'Actualizar presupuesto' : 'Guardar presupuesto'}
          </DSButton>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <DSAlert type="error" message={error} onClose={() => setError(null)} />}

        {/* Hero Country-Aware Limit Amount */}
        <CurrencyAmountInput
          label="Monto límite"
          value={limitAmount}
          onChange={setLimitAmount}
          currency={preferredCurrency}
          allowPreferredCurrencySwitch
          min={0.01}
          autoFocus={!initialBudget}
          required
        />

        {/* Category & Optional Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DSSelect
            label="Categoría de gasto"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            leftIcon={<Tag className="w-4 h-4" />}
          >
            <option value="" disabled>
              Selecciona una categoría...
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </DSSelect>

          <DSInput
            label="Nombre o etiqueta (opcional)"
            placeholder="Ej. Supermercado, Salidas..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Period selector */}
        <div>
          <label className="block text-xs font-semibold text-[#11181C] mb-2 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#687076]" />
            <span>Período</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-[#F3F5F4] rounded-2xl border border-[#EAEDEB]">
            {(['MONTHLY', 'WEEKLY', 'YEARLY', 'CUSTOM'] as BudgetPeriod[]).map((p) => {
              const labels: Record<BudgetPeriod, string> = {
                MONTHLY: 'Mensual',
                WEEKLY: 'Semanal',
                YEARLY: 'Anual',
                CUSTOM: 'Personalizado',
              };
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePeriodChange(p)}
                  className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    period === p
                      ? 'bg-[#11181C] text-[#A3F732] shadow-2xs'
                      : 'text-[#687076] hover:text-[#11181C]'
                  }`}
                >
                  {labels[p]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DSInput
            label="Fecha desde"
            type="date"
            required
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPeriod('CUSTOM');
            }}
          />
          <DSInput
            label="Fecha hasta"
            type="date"
            required
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPeriod('CUSTOM');
            }}
          />
        </div>
      </form>
    </DSBottomSheet>
  );
};
