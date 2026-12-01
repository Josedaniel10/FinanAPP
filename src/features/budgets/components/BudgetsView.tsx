import React, { useState, useMemo } from 'react';
import {
  Target,
  Plus,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  TrendingDown,
  DollarSign,
  PieChart,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Budget, CreateBudgetPayload } from '../types';
import {
  useBudgetsQuery,
  useBudgetSummaryQuery,
  useCreateBudgetMutation,
  useUpdateBudgetMutation,
  useDeleteBudgetMutation,
} from '../hooks/useBudgetsQuery';
import { BudgetCard } from './BudgetCard';
import { BudgetModal } from './BudgetModal';
import { BudgetDetailModal } from './BudgetDetailModal';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { KpiCardsSkeleton, BudgetsGridSkeleton } from '../../../shared/components/PageSkeletons';
import { DSButton, DSModal } from '../../../design-system';
import { showToast } from '../../../stores/toastStore';

export const BudgetsView: React.FC = () => {
  const { format } = useCurrency();
  const {
    data: budgets = [],
    isLoading: isLoadingBudgets,
    isFetching: isFetchingBudgets,
    refetch: refetchBudgets,
  } = useBudgetsQuery();
  const {
    data: summary = null,
    isLoading: isLoadingSummary,
    isFetching: isFetchingSummary,
    refetch: refetchSummary,
  } = useBudgetSummaryQuery();
  const createBudgetMutation = useCreateBudgetMutation();
  const updateBudgetMutation = useUpdateBudgetMutation();
  const deleteBudgetMutation = useDeleteBudgetMutation();

  const loading = (isLoadingBudgets && budgets.length === 0) || (isLoadingSummary && !summary);
  const isRefreshing = isFetchingBudgets || isFetchingSummary;

  const [filterTab, setFilterTab] = useState<'ALL' | 'WARNING' | 'EXCEEDED' | 'NORMAL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [detailBudget, setDetailBudget] = useState<Budget | null>(null);

  const loadData = async () => {
    await Promise.all([refetchBudgets(), refetchSummary()]);
  };

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: Budget) => {
    setEditingBudget(b);
    setIsModalOpen(true);
  };

  const handleSaveBudget = async (payload: CreateBudgetPayload) => {
    if (editingBudget) {
      await updateBudgetMutation.mutateAsync({ id: editingBudget.id, payload });
      showToast({ type: 'success', message: 'Presupuesto actualizado correctamente.' });
    } else {
      await createBudgetMutation.mutateAsync(payload);
      showToast({ type: 'success', message: 'Presupuesto creado con éxito.' });
    }
  };

  const handleDeleteBudget = async (id: string) => {
    try {
      await deleteBudgetMutation.mutateAsync(id);
      setDeleteConfirmId(null);
      showToast({ type: 'success', message: 'Presupuesto eliminado correctamente.' });
    } catch (err: any) {
      console.error('Error deleting budget:', err);
      showToast({
        type: 'error',
        message: err?.message || 'No se pudo eliminar el presupuesto.',
      });
    }
  };

  // Filtered budgets
  const filteredBudgets = useMemo(() => {
    return budgets.filter((b) => {
      // Tab filter
      if (filterTab === 'EXCEEDED' && b.alertStatus !== 'EXCEEDED') return false;
      if (filterTab === 'WARNING' && b.alertStatus !== 'WARNING' && b.alertStatus !== 'EXCEEDED') return false;
      if (filterTab === 'NORMAL' && b.alertStatus !== 'NORMAL') return false;

      // Search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const catName = b.category?.name?.toLowerCase() || '';
        const name = b.name?.toLowerCase() || '';
        return catName.includes(term) || name.includes(term);
      }

      return true;
    });
  }, [budgets, filterTab, searchTerm]);

  return (
    <div className="w-full space-y-5 sm:space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#11181C] tracking-tight">
            Presupuestos Financieros
          </h1>
          <p className="text-xs sm:text-sm text-[#687076] mt-0.5">
            Establece techos de gasto por categoría y mantén tus egresos bajo control inteligente.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="p-2.5 rounded-full border border-[#EAEDEB] bg-white text-[#687076] hover:bg-[#F3F5F4] hover:text-[#11181C] transition-colors cursor-pointer"
            title="Actualizar datos"
            aria-label="Actualizar datos"
          >
            <RefreshCw className={`w-4 h-4 ${loading || isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#A3F732] hover:bg-[#92E81E] text-[#0F1705] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Presupuesto</span>
          </button>
        </div>
      </div>

      {/* Alert Banner if there are exceeded or warning budgets */}
      {summary && (summary.exceededCount > 0 || summary.warningCount > 0) && (
        <div
          className={`p-4 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            summary.exceededCount > 0
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-start gap-3">
            {summary.exceededCount > 0 ? (
              <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <h4 className="text-xs font-bold">
                {summary.exceededCount > 0
                  ? `¡Alerta! Tienes ${summary.exceededCount} presupuesto(s) con límite superado`
                  : `Atención: Tienes ${summary.warningCount} presupuesto(s) cerca de alcanzar el límite`}
              </h4>
              <p className="text-[11px] opacity-90 mt-0.5">
                Revisa los gastos asociados y evalúa reajustar tus egresos para no comprometer tu balance mensual.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilterTab(summary.exceededCount > 0 ? 'EXCEEDED' : 'WARNING')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
              summary.exceededCount > 0
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-amber-600 text-white hover:bg-amber-700'
            }`}
          >
            Ver presupuestos en alerta
          </button>
        </div>
      )}

      {/* KPI Metrics Cards */}
      {loading ? (
        <KpiCardsSkeleton count={4} columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5" />
      ) : summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#687076]">
                Presupuesto Total
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F5F4] flex items-center justify-center text-[#11181C]">
                <Target className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-bold text-[#11181C] tabular-nums mt-2">
              {format(summary.totalLimit)}
            </p>
            <p className="text-[11px] text-[#9BA1A6] mt-1">
              En {summary.budgetsCount} categorías planificadas
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#687076]">
                Gasto Acumulado
              </span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-bold text-rose-600 tabular-nums mt-2">
              {format(summary.totalSpent)}
            </p>
            <p className="text-[11px] text-[#9BA1A6] mt-1">
              {summary.overallPercentage}% del total presupuestado
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#687076]">
                Saldo Disponible
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#ECFCCB] flex items-center justify-center text-[#3F6212]">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-bold text-[#16A34A] tabular-nums mt-2">
              {format(summary.totalRemaining)}
            </p>
            <p className="text-[11px] text-[#9BA1A6] mt-1">
              Margen disponible total
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#687076]">
                Estado General
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#F3F5F4] flex items-center justify-center text-[#11181C]">
                <PieChart className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-bold text-[#3F6212] bg-[#ECFCCB] px-2 py-0.5 rounded-full">
                {summary.normalCount} OK
              </span>
              {summary.warningCount > 0 && (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  {summary.warningCount} Alerta
                </span>
              )}
              {summary.exceededCount > 0 && (
                <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                  {summary.exceededCount} Superados
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#9BA1A6] mt-2">
              Control presupuestario activo
            </p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterTab('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              filterTab === 'ALL'
                ? 'bg-[#11181C] text-white'
                : 'text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4]'
            }`}
          >
            Todos ({budgets.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('WARNING')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              filterTab === 'WARNING'
                ? 'bg-amber-600 text-white'
                : 'text-[#687076] hover:text-amber-700 hover:bg-amber-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>En Alerta ({budgets.filter((b) => b.alertStatus === 'WARNING' || b.alertStatus === 'EXCEEDED').length})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('EXCEEDED')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              filterTab === 'EXCEEDED'
                ? 'bg-rose-600 text-white'
                : 'text-[#687076] hover:text-rose-700 hover:bg-rose-50'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>Superados ({budgets.filter((b) => b.alertStatus === 'EXCEEDED').length})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('NORMAL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              filterTab === 'NORMAL'
                ? 'bg-[#A3F732] text-[#0F1705]'
                : 'text-[#687076] hover:text-[#3F6212] hover:bg-[#ECFCCB]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Saludables ({budgets.filter((b) => b.alertStatus === 'NORMAL').length})</span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#9BA1A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por categoría..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6F8F7] border border-[#EAEDEB] rounded-full focus:outline-hidden focus:ring-2 focus:ring-[#A3F732]/50 focus:bg-white text-[#11181C]"
          />
        </div>
      </div>

      {/* Budgets Grid */}
      {loading ? (
        <BudgetsGridSkeleton />
      ) : filteredBudgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBudgets.map((b) => (
            <BudgetCard
              key={b.id}
              budget={b}
              onEdit={handleOpenEdit}
              onDelete={(id) => setDeleteConfirmId(id)}
              onViewDetails={(budget) => setDetailBudget(budget)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-10 border border-dashed border-[#EAEDEB] text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center mx-auto">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[#11181C]">
            {budgets.length === 0
              ? 'No tienes presupuestos creados aún'
              : 'Ningún presupuesto coincide con los filtros'}
          </h3>
          <p className="text-xs text-[#687076] leading-relaxed">
            {budgets.length === 0
              ? 'Crea un presupuesto para tus categorías frecuentes (ej. Comida, Alquiler, Entretenimiento) para monitorear automáticamente tus gastos.'
              : 'Prueba cambiar los filtros seleccionados o el término de búsqueda.'}
          </p>
          {budgets.length === 0 && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#A3F732] text-[#0F1705] text-xs font-semibold hover:bg-[#92E81E] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Establecer Primer Presupuesto</span>
            </button>
          )}
        </div>
      )}

      {/* Modals */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveBudget}
        initialBudget={editingBudget}
      />

      <BudgetDetailModal
        isOpen={Boolean(detailBudget)}
        onClose={() => setDetailBudget(null)}
        budget={detailBudget}
      />

      {/* Delete Confirmation Dialog */}
      <DSModal
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        title="¿Eliminar presupuesto?"
        subtitle="Esta acción no afecta tus movimientos registrados, solo elimina el límite configurado."
        footer={
          <div className="flex gap-2 w-full">
            <DSButton
              variant="outline"
              size="md"
              className="flex-1 min-h-[48px]"
              onClick={() => setDeleteConfirmId(null)}
              disabled={deleteBudgetMutation.isPending}
            >
              Cancelar
            </DSButton>
            <DSButton
              variant="danger"
              size="md"
              className="flex-1 min-h-[48px]"
              isLoading={deleteBudgetMutation.isPending}
              onClick={() => deleteConfirmId && handleDeleteBudget(deleteConfirmId)}
            >
              Eliminar Presupuesto
            </DSButton>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          ¿Estás seguro de que deseas eliminar este presupuesto? Esta acción no se puede deshacer.
        </p>
      </DSModal>
    </div>
  );
};
