import React from 'react';
import { Transaction } from '../types';
import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Calendar,
  CreditCard,
  Tag,
  Clock,
  Edit2,
} from 'lucide-react';
import { DSBottomSheet, DSButton } from '../../../design-system';
import { useCurrency } from '../../../shared/hooks/useCurrency';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (tx: Transaction) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  isOpen,
  onClose,
  onEdit,
}) => {
  const { format } = useCurrency();

  if (!isOpen || !transaction) return null;

  const isIncome = transaction.type === 'INCOME';
  const isTransfer = transaction.type === 'TRANSFER';

  const formatPaymentMethod = (pm?: string) => {
    switch (pm) {
      case 'CASH':
        return 'Efectivo';
      case 'DEBIT_CARD':
        return 'Tarjeta de Débito';
      case 'CREDIT_CARD':
        return 'Tarjeta de Crédito';
      case 'TRANSFER':
        return 'Transferencia bancaria';
      case 'OTHER':
        return 'Otro método';
      default:
        return 'No especificado';
    }
  };

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      maxHeight="90"
      title="Detalle del movimiento"
      footer={
        onEdit && (
          <DSButton
            type="button"
            variant="primary"
            fullWidth
            size="md"
            className="min-h-[48px]"
            leftIcon={<Edit2 className="w-4 h-4" />}
            onClick={() => {
              onClose();
              onEdit(transaction);
            }}
          >
            Editar movimiento
          </DSButton>
        )
      }
    >
      <div className="space-y-5">
        {/* Main Amount Card */}
        <div className="p-5 bg-[#F6F8F7] rounded-2xl border border-[#EAEDEB] text-center">
          <div className="inline-flex mb-2.5">
            {isTransfer ? (
              <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
                <ArrowLeftRight className="w-6 h-6" />
              </div>
            ) : isIncome ? (
              <div className="p-2.5 rounded-xl bg-[#ECFCCB] text-[#3F6212]">
                <TrendingUp className="w-6 h-6" />
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
                <TrendingDown className="w-6 h-6" />
              </div>
            )}
          </div>
          <h4
            className={`text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight ${
              isTransfer
                ? 'text-sky-600'
                : isIncome
                ? 'text-[#16A34A]'
                : 'text-rose-600'
            }`}
          >
            {isIncome ? '+' : isTransfer ? '' : '-'}
            {format(transaction.amount, transaction.account?.currency, { showCode: true })}
          </h4>
          <p className="text-sm font-semibold text-[#11181C] mt-1.5">
            {transaction.description}
          </p>
        </div>

        {/* Metadata Details List */}
        <div className="divide-y divide-[#EAEDEB] text-xs">
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#687076] flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#9BA1A6]" /> Categoría
            </span>
            <span className="font-semibold text-[#11181C]">
              {transaction.category?.name || 'General'}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <span className="text-[#687076] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#9BA1A6]" /> Cuenta
            </span>
            <span className="font-semibold text-[#11181C] text-right">
              {transaction.account?.name || 'Cuenta Principal'}
              {transaction.destinationAccount && (
                <span className="text-sky-600 block font-medium">
                  → {transaction.destinationAccount.name}
                </span>
              )}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <span className="text-[#687076] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#9BA1A6]" /> Fecha
            </span>
            <span className="font-semibold text-[#11181C] tabular-nums">
              {transaction.date}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <span className="text-[#687076] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#9BA1A6]" /> Método
            </span>
            <span className="font-semibold text-[#11181C]">
              {formatPaymentMethod(transaction.paymentMethod)}
            </span>
          </div>

          {transaction.notes && (
            <div className="py-3">
              <span className="text-[#687076] block mb-1.5">Notas</span>
              <p className="p-3 bg-[#F6F8F7] border border-[#EAEDEB] rounded-xl text-[#11181C] text-xs leading-relaxed">
                {transaction.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </DSBottomSheet>
  );
};
