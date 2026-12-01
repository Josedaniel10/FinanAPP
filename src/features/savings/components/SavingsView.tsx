import React, { useState } from 'react';
import {
  useSavingsGoalsQuery,
  useDeleteSavingsGoalMutation,
} from '../hooks/useSavingsQuery';
import { SavingsGoal } from '../services/savings.service';
import { SavingsCard } from './SavingsCard';
import { SavingGoalModal } from './SavingGoalModal';
import { DepositModal } from './DepositModal';
import {
  PiggyBank,
  Plus,
  Sparkles,
  Target,
  CheckCircle2,
  Clock,
  Coins,
} from 'lucide-react';
import { DSButton, DSChip, DSModal } from '../../../design-system';
import { showToast } from '../../../stores/toastStore';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { KpiCardsSkeleton, SavingsGridSkeleton } from '../../../shared/components/PageSkeletons';

export const SavingsView: React.FC = () => {
  const { format, preferredCurrency } = useCurrency();
  const { data: goals = [], isLoading } = useSavingsGoalsQuery();
  const deleteMutation = useDeleteSavingsGoalMutation();

  // Modals state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  // Calculate summary metrics
  const totalSaved = goals.reduce((acc, g) => acc + (g.currentAmount || 0), 0);
  const totalTarget = goals.reduce((acc, g) => acc + (g.targetAmount || 0), 0);
  const globalPercent =
    totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;
  const completedCount = goals.filter(
    (g) => g.isCompleted || g.currentAmount >= g.targetAmount
  ).length;
  const activeCount = goals.length - completedCount;

  const filteredGoals = goals.filter((g) => {
    const isCompleted = g.isCompleted || g.currentAmount >= g.targetAmount;
    if (filter === 'ACTIVE') return !isCompleted;
    if (filter === 'COMPLETED') return isCompleted;
    return true;
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      showToast({ type: 'success', message: 'Meta de ahorro eliminada.' });
      setDeleteConfirmId(null);
    } catch {
      showToast({ type: 'error', message: 'Error al eliminar la meta.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#11181C] tracking-tight">
            Metas de Ahorro
          </h1>
          <p className="text-xs sm:text-sm text-[#687076] mt-0.5">
            Define tus aspiraciones, programa aportes periódicos y monitorea tu progreso en tiempo real
          </p>
        </div>

        <DSButton
          variant="primary"
          size="md"
          className="min-h-[42px]"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingGoal(null);
            setIsGoalModalOpen(true);
          }}
        >
          Nueva Meta
        </DSButton>
      </div>

      {/* Metrics Row */}
      {isLoading ? (
        <KpiCardsSkeleton count={4} columnsClass="grid-cols-2 sm:grid-cols-4 gap-3.5" />
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">
            Total Ahorrado
          </p>
          <p className="text-xl sm:text-2xl font-bold tabular-nums text-[#16A34A] mt-1.5">
            {format(totalSaved)}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">
            Meta Total Acumulada
          </p>
          <p className="text-xl sm:text-2xl font-bold tabular-nums text-[#11181C] mt-1.5">
            {format(totalTarget)}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">
            Progreso Global
          </p>
          <p className="text-xl sm:text-2xl font-bold tabular-nums text-[#11181C] mt-1.5">
            {globalPercent}%
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">
            Metas Completadas
          </p>
          <p className="text-xl sm:text-2xl font-bold tabular-nums text-[#11181C] mt-1.5">
            {completedCount} <span className="text-xs text-[#9BA1A6] font-normal">/ {goals.length}</span>
          </p>
        </div>
      </div>
      )}

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <DSChip
          label="Todas las Metas"
          isActive={filter === 'ALL'}
          onClick={() => setFilter('ALL')}
          count={goals.length}
        />
        <DSChip
          label="En Progreso"
          isActive={filter === 'ACTIVE'}
          onClick={() => setFilter('ACTIVE')}
          count={activeCount}
        />
        <DSChip
          label="Completadas"
          isActive={filter === 'COMPLETED'}
          onClick={() => setFilter('COMPLETED')}
          icon={<CheckCircle2 className="w-3.5 h-3.5" />}
          count={completedCount}
        />
      </div>

      {/* Goals Grid */}
      {isLoading ? (
        <SavingsGridSkeleton />
      ) : filteredGoals.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-3xl border border-[#EAEDEB] my-4">
          <PiggyBank className="w-10 h-10 text-[#9BA1A6] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#11181C]">No hay metas de ahorro aún</h3>
          <p className="text-xs text-[#687076] mt-1 max-w-sm mx-auto">
            Comienza fijando tu primer objetivo financiero (como un fondo para emergencias o vacaciones) y visualiza tu progreso con cada aporte.
          </p>
          <div className="mt-4">
            <DSButton
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setEditingGoal(null);
                setIsGoalModalOpen(true);
              }}
            >
              Crear Primera Meta
            </DSButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGoals.map((goal) => (
            <SavingsCard
              key={goal.id}
              goal={goal}
              onContribute={(g) => {
                setDepositGoal(g);
                setIsDepositModalOpen(true);
              }}
              onEdit={(g) => {
                setEditingGoal(g);
                setIsGoalModalOpen(true);
              }}
              onDelete={(id) => setDeleteConfirmId(id)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <SavingGoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
        initialGoal={editingGoal}
      />

      <DepositModal
        isOpen={isDepositModalOpen}
        onClose={() => {
          setIsDepositModalOpen(false);
          setDepositGoal(null);
        }}
        goal={depositGoal}
      />

      {/* Delete Confirmation Modal */}
      <DSModal
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        title="¿Eliminar meta de ahorro?"
        subtitle="Los aportes registrados en la meta se eliminarán de este objetivo."
        footer={
          <div className="flex gap-2 w-full">
            <DSButton
              variant="outline"
              size="md"
              className="flex-1 min-h-[48px]"
              onClick={() => setDeleteConfirmId(null)}
              disabled={deleteMutation.isPending}
            >
              Cancelar
            </DSButton>
            <DSButton
              variant="danger"
              size="md"
              className="flex-1 min-h-[48px]"
              isLoading={deleteMutation.isPending}
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
            >
              Eliminar Meta
            </DSButton>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          ¿Estás seguro de que deseas eliminar esta meta de ahorro? Esta acción no se puede deshacer.
        </p>
      </DSModal>
    </div>
  );
};
