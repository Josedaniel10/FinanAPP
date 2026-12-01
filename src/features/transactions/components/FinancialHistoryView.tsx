import React, { useState, useMemo, lazy, Suspense } from 'react';
import {
  Transaction,
  TransactionType,
  Account,
  TransactionFilterParams,
  CreateTransactionPayload,
} from '../types';
import {
  useTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} from '../hooks/useTransactionsQuery';
import { useCategoriesQuery } from '../../categories/hooks/useCategoriesQuery';
import { useAccountsQuery } from '../../accounts/hooks/useAccountsQuery';
import { TransactionFiltersBar } from './TransactionFiltersBar';
import { TransactionDetailModal } from './TransactionDetailModal';
import { TransactionModal } from './TransactionModal';
import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Calendar,
  CreditCard,
  PlusCircle,
  Eye,
  Edit2,
  Trash2,
  FileText,
  AlertTriangle,
  RotateCcw,
  MinusCircle,
  Scale,
  Mic,
} from 'lucide-react';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { KpiCardsSkeleton, HistoryListSkeleton } from '../../../shared/components/PageSkeletons';

const VoiceTransactionModal = lazy(() =>
  import('./VoiceTransactionModal').then((m) => ({
    default: m.VoiceTransactionModal,
  }))
);

interface FinancialHistoryViewProps {
  onNavigateToDashboard?: () => void;
}

export const FinancialHistoryView: React.FC<FinancialHistoryViewProps> = () => {
  const { format, preferredCurrency } = useCurrency();
  // Filters state
  const [filters, setFilters] = useState<TransactionFilterParams>({});

  const { data: transactions = [], isLoading } = useTransactionsQuery(filters);
  const { data: categories = [] } = useCategoriesQuery();
  const { data: accountsData = [] } = useAccountsQuery();
  const accounts = accountsData as unknown as Account[];

  const createTxMutation = useCreateTransactionMutation();
  const updateTxMutation = useUpdateTransactionMutation();
  const deleteTxMutation = useDeleteTransactionMutation();

  // Modals state
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);

  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<TransactionType>('EXPENSE');
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);

  // Deletion state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const isDeleting = deleteTxMutation.isPending;

  // Action handlers
  const handleOpenDetail = (tx: Transaction) => {
    setDetailTx(tx);
    setIsDetailOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setEditTx(tx);
    setModalType(tx.type);
    setIsModalOpen(true);
  };

  const handleOpenNew = (type: TransactionType) => {
    setEditTx(null);
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = async (
    payload: CreateTransactionPayload,
    editId?: string
  ) => {
    if (editId) {
      await updateTxMutation.mutateAsync({ id: editId, dto: payload });
    } else {
      await createTxMutation.mutateAsync(payload);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await deleteTxMutation.mutateAsync(id);
      setDeleteConfirmId(null);
      if (detailTx?.id === id) {
        setIsDetailOpen(false);
        setDetailTx(null);
      }
    } catch (err) {
      console.error('Error al eliminar movimiento:', err);
    }
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  // Metrics derived from the filtered transactions
  const filteredMetrics = useMemo(() => {
    let incomeSum = 0;
    let expenseSum = 0;
    for (const t of transactions) {
      if (t.type === 'INCOME') {
        incomeSum += t.amount;
      } else if (t.type === 'EXPENSE') {
        expenseSum += t.amount;
      }
    }
    const net = incomeSum - expenseSum;
    return {
      count: transactions.length,
      incomeSum,
      expenseSum,
      net,
    };
  }, [transactions]);

  const formatPaymentMethod = (pm?: string) => {
    switch (pm) {
      case 'CASH':
        return 'Efectivo';
      case 'DEBIT_CARD':
        return 'T. Débito';
      case 'CREDIT_CARD':
        return 'T. Crédito';
      case 'TRANSFER':
        return 'Transferencia';
      case 'OTHER':
        return 'Otro';
      default:
        return null;
    }
  };

  const formatRecurrence = (rec?: string) => {
    switch (rec) {
      case 'DAILY':
        return 'Diaria';
      case 'WEEKLY':
        return 'Semanal';
      case 'MONTHLY':
        return 'Mensual';
      case 'YEARLY':
        return 'Anual';
      default:
        return null;
    }
  };

  return (
    <div className="w-full space-y-5 sm:space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#11181C]">
            Historial Financiero
          </h1>
          <p className="text-xs sm:text-sm text-[#687076] mt-0.5">
            Consulta y filtra todos tus ingresos y gastos registrados
          </p>
        </div>

        {/* Quick action buttons to record transactions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsVoiceModalOpen(true)}
            className="px-3.5 py-2 bg-[#11181C] hover:bg-[#1E272C] text-white rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
          >
            <Mic className="w-3.5 h-3.5 text-[#A3F732]" />
            <span>Añadir por Voz</span>
          </button>
          <button
            onClick={() => handleOpenNew('INCOME')}
            className="px-4 py-2 bg-[#A3F732] hover:bg-[#92E81E] text-[#0F1705] rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Nuevo Ingreso</span>
          </button>
          <button
            onClick={() => handleOpenNew('EXPENSE')}
            className="px-4 py-2 bg-white border border-[#EAEDEB] hover:bg-rose-50 hover:border-rose-200 text-rose-600 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <MinusCircle className="w-3.5 h-3.5" />
            <span>Nuevo Gasto</span>
          </button>
        </div>
      </div>

      {/* Filtered Summary KPIs */}
      {isLoading ? (
        <KpiCardsSkeleton count={4} columnsClass="grid-cols-2 lg:grid-cols-4 gap-3.5" />
      ) : (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <span className="text-[11px] font-medium text-[#687076] block">
            Movimientos Filtrados
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-[#11181C] tabular-nums">
              {filteredMetrics.count}
            </span>
            <span className="text-xs text-[#9BA1A6]">registros</span>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <span className="text-[11px] font-medium text-[#687076] block">
            Ingresos del Periodo
          </span>
          <div className="mt-2">
            <span className="text-2xl font-bold text-[#16A34A] tabular-nums">
              +{format(filteredMetrics.incomeSum)}
            </span>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <span className="text-[11px] font-medium text-[#687076] block">
            Gastos del Periodo
          </span>
          <div className="mt-2">
            <span className="text-2xl font-bold text-rose-600 tabular-nums">
              -{format(filteredMetrics.expenseSum)}
            </span>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <span className="text-[11px] font-medium text-[#687076] flex items-center justify-between">
            <span>Flujo Neto</span>
            <Scale className="w-3.5 h-3.5 text-[#9BA1A6]" />
          </span>
          <div className="mt-2">
            <span
              className={`text-2xl font-bold tabular-nums ${
                filteredMetrics.net >= 0 ? 'text-[#16A34A]' : 'text-rose-600'
              }`}
            >
              {filteredMetrics.net >= 0 ? '+' : '-'}{format(Math.abs(filteredMetrics.net))}
            </span>
          </div>
        </div>
      </div>
      )}

      {/* Filters Bar Component */}
      <TransactionFiltersBar
        filters={filters}
        onChange={setFilters}
        categories={categories}
        accounts={accounts}
        onReset={handleResetFilters}
      />

      {/* Delete Confirmation Banner */}
      {deleteConfirmId && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              ¿Confirmas que deseas eliminar este movimiento? El saldo de la cuenta será recalculado automáticamente.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setDeleteConfirmId(null)}
              disabled={isDeleting}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={() => handleDeleteTransaction(deleteConfirmId)}
              disabled={isDeleting}
              className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 cursor-pointer disabled:opacity-50"
            >
              {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
          </div>
        </div>
      )}

      {/* Results Table / List */}
      <div className="bg-white rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] overflow-hidden">
        {isLoading ? (
          <HistoryListSkeleton />
        ) : transactions.length === 0 ? (
          <div className="py-16 px-4 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#F3F5F4] flex items-center justify-center text-[#9BA1A6] mb-3">
              <FileText className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#11181C]">
              No se encontraron movimientos
            </h3>
            <p className="text-xs text-[#687076] max-w-sm mt-1 mb-4">
              {Object.keys(filters).length > 0
                ? 'Ningún movimiento coincide con los filtros aplicados. Prueba ajustar o limpiar los filtros.'
                : 'Aún no has registrado ningún movimiento. Comienza añadiendo tu primer ingreso o gasto.'}
            </p>
            {Object.keys(filters).length > 0 ? (
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-[#F3F5F4] hover:bg-[#EAEDEB] text-[#11181C] rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer filtros</span>
              </button>
            ) : (
              <button
                onClick={() => handleOpenNew('INCOME')}
                className="px-4 py-2 bg-[#A3F732] hover:bg-[#92E81E] text-[#0F1705] rounded-full text-xs font-semibold transition-colors cursor-pointer"
              >
                Registrar primer movimiento
              </button>
            )}
          </div>
        ) : (
          <>
            {/* MOBILE VIEW (md:hidden): Touch-Friendly Transaction Cards */}
            <div className="block md:hidden divide-y divide-[#EAEDEB]">
              {transactions.map((tx) => {
                const isIncome = tx.type === 'INCOME';
                const isTransfer = tx.type === 'TRANSFER';

                return (
                  <div
                    key={tx.id}
                    className="p-3.5 hover:bg-[#F6F8F7] transition-colors active:bg-[#F3F5F4]"
                  >
                    <div
                      className="flex items-start justify-between gap-3 cursor-pointer"
                      onClick={() => handleOpenDetail(tx)}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0"
                          style={{
                            backgroundColor:
                              tx.category?.color ||
                              (isIncome ? '#16A34A' : isTransfer ? '#0284C7' : '#E11D48'),
                          }}
                        >
                          {tx.category?.name ? tx.category.name.charAt(0).toUpperCase() : (isIncome ? '+' : '-')}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[#11181C] truncate leading-tight">
                            {tx.description || tx.category?.name || (isIncome ? 'Ingreso' : 'Gasto')}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#9BA1A6] mt-0.5 flex-wrap">
                            <span>{tx.date}</span>
                            <span>·</span>
                            <span>{tx.account?.name || 'Principal'}</span>
                            {tx.category?.name && (
                              <>
                                <span>·</span>
                                <span className="font-medium text-[#687076] truncate">{tx.category.name}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs sm:text-sm font-bold tabular-nums block ${
                            isIncome ? 'text-[#16A34A]' : isTransfer ? 'text-sky-600' : 'text-[#11181C]'
                          }`}
                        >
                          {isIncome ? '+' : isTransfer ? '' : '-'}{format(tx.amount, tx.account?.currency || preferredCurrency)}
                        </span>
                        <span className="text-[10px] text-[#9BA1A6] font-medium block">
                          {tx.account?.currency || preferredCurrency}
                        </span>
                      </div>
                    </div>

                    {/* Mobile Quick Action Buttons Bar */}
                    <div className="flex items-center justify-end gap-1 mt-2 pt-2 border-t border-[#F3F5F4]">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(tx)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detalle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(tx)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(tx.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP VIEW (hidden md:block): Complete Detailed Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F6F8F7] border-b border-[#EAEDEB] text-[#687076] font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4">Tipo</th>
                    <th className="py-3 px-4">Descripción</th>
                    <th className="py-3 px-4">Categoría</th>
                    <th className="py-3 px-4">Cuenta</th>
                    <th className="py-3 px-4 text-right">Monto</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F5F4]">
                  {transactions.map((tx) => {
                    const isIncome = tx.type === 'INCOME';
                    const isTransfer = tx.type === 'TRANSFER';
                    const pmLabel = formatPaymentMethod(tx.paymentMethod);
                    const recLabel = formatRecurrence(tx.recurrence);

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-[#F6F8F7] transition-colors group cursor-pointer"
                        onClick={() => handleOpenDetail(tx)}
                      >
                        {/* Fecha */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-[#687076] font-medium">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#9BA1A6]" />
                            <span>{tx.date}</span>
                          </div>
                        </td>

                        {/* Tipo */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <div
                              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                                isTransfer
                                  ? 'bg-sky-50 text-sky-600'
                                  : isIncome
                                  ? 'bg-[#ECFCCB] text-[#3F6212]'
                                  : 'bg-rose-50 text-rose-600'
                              }`}
                            >
                              {isTransfer ? (
                                <ArrowLeftRight className="w-3.5 h-3.5" />
                              ) : isIncome ? (
                                <TrendingUp className="w-3.5 h-3.5" />
                              ) : (
                                <TrendingDown className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <span
                              className={`font-semibold ${
                                isTransfer
                                  ? 'text-sky-700'
                                  : isIncome
                                  ? 'text-[#3F6212]'
                                  : 'text-rose-600'
                              }`}
                            >
                              {isTransfer ? 'Transferencia' : isIncome ? 'Ingreso' : 'Gasto'}
                            </span>
                          </div>
                        </td>

                        {/* Descripción & Notas */}
                        <td className="py-3.5 px-4">
                          <div className="max-w-xs sm:max-w-sm truncate">
                            <p className="font-semibold text-[#11181C] truncate">
                              {tx.description}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {isIncome && recLabel && (
                                <span className="text-[10px] text-[#3F6212] bg-[#ECFCCB] px-1.5 py-0.2 rounded font-medium">
                                  {recLabel}
                                </span>
                              )}
                              {!isIncome && pmLabel && (
                                <span className="text-[10px] text-[#687076] bg-[#F3F5F4] px-1.5 py-0.2 rounded">
                                  {pmLabel}
                                </span>
                              )}
                              {tx.notes && (
                                <span className="text-[10px] text-[#9BA1A6] italic truncate">
                                  "{tx.notes}"
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Categoría */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {tx.category ? (
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor: tx.category.color || '#687076',
                                }}
                              />
                              <span className="font-medium text-[#11181C]">
                                {tx.category.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[#9BA1A6]">-</span>
                          )}
                        </td>

                        {/* Cuenta */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-[#687076]">
                          <div className="flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5 text-[#9BA1A6]" />
                            <span>{tx.account?.name || 'Principal'}</span>
                          </div>
                        </td>

                        {/* Monto */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              isTransfer
                                ? 'text-sky-600'
                                : isIncome
                                ? 'text-[#16A34A]'
                                : 'text-rose-600'
                            }`}
                          >
                            {isIncome ? '+' : isTransfer ? '⇄ ' : '-'}{format(tx.amount, tx.account?.currency || preferredCurrency)}
                          </span>
                          <span className="text-[10px] text-[#9BA1A6] block font-medium">
                            {tx.account?.currency || preferredCurrency}
                          </span>
                        </td>

                        {/* Acciones */}
                        <td
                          className="py-3.5 px-4 whitespace-nowrap text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleOpenDetail(tx)}
                              title="Ver detalle del movimiento"
                              className="p-1.5 text-[#9BA1A6] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-lg transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenEdit(tx)}
                              title="Editar movimiento"
                              className="p-1.5 text-[#9BA1A6] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(tx.id)}
                              title="Eliminar movimiento"
                              className="p-1.5 text-[#9BA1A6] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal de Detalle */}
      <TransactionDetailModal
        transaction={detailTx}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailTx(null);
        }}
        onEdit={(tx) => handleOpenEdit(tx)}
      />

      {/* Modal de Creación / Edición */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditTx(null);
        }}
        onSave={handleSaveTransaction}
        categories={categories}
        accounts={accounts}
        initialTransaction={editTx}
        defaultType={modalType}
        onOpenVoiceAI={() => {
          setIsModalOpen(false);
          setIsVoiceModalOpen(true);
        }}
      />

      {/* Modal de Voz IA */}
      {isVoiceModalOpen && (
        <Suspense fallback={null}>
          <VoiceTransactionModal
            isOpen={isVoiceModalOpen}
            onClose={() => setIsVoiceModalOpen(false)}
            categories={categories}
            accounts={accounts}
            onSaveTransaction={async (payload) => {
              await handleSaveTransaction(payload);
            }}
            onOpenFullForm={(prefilled) => {
              setEditTx(prefilled as any);
              setIsModalOpen(true);
            }}
          />
        </Suspense>
      )}
    </div>
  );
};
