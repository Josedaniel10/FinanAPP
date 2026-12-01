import React, { useState, useMemo } from 'react';
import {
  Tag,
  Plus,
  TrendingDown,
  TrendingUp,
  Edit2,
  Trash2,
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Layers,
  RotateCcw,
  EyeOff,
  Globe,
} from 'lucide-react';
import { Category, CreateCategoryPayload } from '../types';
import {
  useCategoriesQuery,
  useExcludedCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useRestoreCategoryMutation,
} from '../hooks/useCategoriesQuery';
import { CategoryModal } from './CategoryModal';
import { useAuth } from '../../auth/hooks/useAuth';
import { KpiCardsSkeleton, CategoriesGridSkeleton } from '../../../shared/components/PageSkeletons';
import { DSButton, DSModal } from '../../../design-system';

export const CategoriesView: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isFetching: isFetchingCategories,
    refetch: refetchCategories,
  } = useCategoriesQuery();
  const {
    data: excludedCategories = [],
    isFetching: isFetchingExcluded,
    refetch: refetchExcluded,
  } = useExcludedCategoriesQuery();

  const createCategoryMutation = useCreateCategoryMutation();
  const updateCategoryMutation = useUpdateCategoryMutation();
  const deleteCategoryMutation = useDeleteCategoryMutation();
  const restoreCategoryMutation = useRestoreCategoryMutation();

  const loading = isLoadingCategories && categories.length === 0;
  const isRefreshing = isFetchingCategories || isFetchingExcluded;

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'EXPENSE' | 'INCOME' | 'CUSTOM' | 'EXCLUDED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadCategories = async () => {
    await Promise.all([refetchCategories(), refetchExcluded()]);
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    if (category.userId === null && !isAdmin) {
      setFeedback({
        type: 'error',
        message: 'Las categorías predefinidas del sistema solo pueden ser modificadas por el Administrador (demo@finanapp.com).',
      });
      return;
    }
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleSave = async (payload: CreateCategoryPayload) => {
    if (editingCategory) {
      await updateCategoryMutation.mutateAsync({ id: editingCategory.id, payload });
      setFeedback({
        type: 'success',
        message:
          editingCategory.userId === null && isAdmin
            ? `Categoría predeterminada global "${payload.name}" actualizada con éxito.`
            : `Categoría "${payload.name}" actualizada con éxito.`,
      });
    } else {
      await createCategoryMutation.mutateAsync(payload);
      setFeedback({
        type: 'success',
        message:
          payload.isDefault && isAdmin
            ? `Categoría predeterminada global "${payload.name}" creada para todos los usuarios.`
            : `Categoría "${payload.name}" creada con éxito.`,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await deleteCategoryMutation.mutateAsync(deleteTarget.id);
      setFeedback({
        type: 'success',
        message: res.message || `Categoría "${deleteTarget.name}" eliminada correctamente.`,
      });
      setDeleteTarget(null);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'No se pudo eliminar la categoría.',
      });
    }
  };

  const handleRestore = async (category: Category) => {
    try {
      const res = await restoreCategoryMutation.mutateAsync(category.id);
      setFeedback({
        type: 'success',
        message:
          res.message || `Categoría predeterminada "${category.name}" restaurada en tu cuenta personal.`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'No se pudo restaurar la categoría.',
      });
    }
  };

  // Filtered categories
  const filteredCategories = useMemo(() => {
    if (activeFilter === 'EXCLUDED') {
      return excludedCategories.filter((c) => {
        if (!searchTerm) return true;
        return c.name.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    return categories.filter((c) => {
      if (activeFilter === 'EXPENSE' && c.type !== 'EXPENSE') return false;
      if (activeFilter === 'INCOME' && c.type !== 'INCOME') return false;
      if (activeFilter === 'CUSTOM' && c.userId === null) return false;

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return c.name.toLowerCase().includes(term);
      }

      return true;
    });
  }, [categories, excludedCategories, activeFilter, searchTerm]);

  // Statistics
  const stats = useMemo(() => {
    const total = categories.length;
    const expenses = categories.filter((c) => c.type === 'EXPENSE').length;
    const incomes = categories.filter((c) => c.type === 'INCOME').length;
    const custom = categories.filter((c) => c.userId !== null).length;
    return { total, expenses, incomes, custom };
  }, [categories]);

  return (
    <div className="w-full space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#11181C] tracking-tight">
            Categorías Financieras
          </h1>
          <p className="text-xs sm:text-sm text-[#687076] mt-0.5">
            Gestiona y clasifica tus ingresos y gastos con categorías personalizadas y predefinidas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCategories}
            className="p-2.5 rounded-full border border-[#EAEDEB] bg-white text-[#687076] hover:bg-[#F3F5F4] hover:text-[#11181C] transition-colors cursor-pointer"
            title="Actualizar lista"
            aria-label="Actualizar lista"
          >
            <RefreshCw className={`w-4 h-4 ${loading || isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#A3F732] hover:bg-[#92E81E] text-[#0F1705] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Categoría</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs animate-in fade-in duration-200 ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-[#ECFCCB] border-[#A3F732]/60 text-[#3F6212]'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3F6212]" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-[#687076] hover:text-[#11181C] p-1 rounded-lg cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Stats Cards */}
      {loading ? (
        <KpiCardsSkeleton count={4} columnsClass="grid-cols-2 sm:grid-cols-4 gap-3.5" />
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between text-[#687076] text-xs">
            <span>Total Categorías</span>
            <Layers className="w-4 h-4 text-[#9BA1A6]" />
          </div>
          <p className="text-xl font-bold text-[#11181C] tabular-nums mt-2">{stats.total}</p>
          <p className="text-[11px] text-[#9BA1A6] mt-0.5">Disponibles para ti</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between text-[#687076] text-xs">
            <span>De Gasto</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-xl font-bold text-rose-600 tabular-nums mt-2">{stats.expenses}</p>
          <p className="text-[11px] text-[#9BA1A6] mt-0.5">Egresos y compras</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between text-[#687076] text-xs">
            <span>De Ingreso</span>
            <TrendingUp className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="text-xl font-bold text-[#16A34A] tabular-nums mt-2">{stats.incomes}</p>
          <p className="text-[11px] text-[#9BA1A6] mt-0.5">Salarios y dividendos</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between text-[#687076] text-xs">
            <span>Personalizadas</span>
            <Tag className="w-4 h-4 text-[#11181C]" />
          </div>
          <p className="text-xl font-bold text-[#11181C] tabular-nums mt-2">{stats.custom}</p>
          <p className="text-[11px] text-[#9BA1A6] mt-0.5">Creadas por tu cuenta</p>
        </div>
      </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeFilter === 'ALL'
                ? 'bg-[#11181C] text-white'
                : 'text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4]'
            }`}
          >
            Todas ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('EXPENSE')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeFilter === 'EXPENSE'
                ? 'bg-rose-600 text-white'
                : 'text-[#687076] hover:text-rose-700 hover:bg-rose-50'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Gastos ({stats.expenses})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('INCOME')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeFilter === 'INCOME'
                ? 'bg-[#A3F732] text-[#0F1705]'
                : 'text-[#687076] hover:text-[#3F6212] hover:bg-[#ECFCCB]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Ingresos ({stats.incomes})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('CUSTOM')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeFilter === 'CUSTOM'
                ? 'bg-[#11181C] text-[#A3F732]'
                : 'text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Tus Categorías ({stats.custom})</span>
          </button>
          {excludedCategories.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveFilter('EXCLUDED')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeFilter === 'EXCLUDED'
                  ? 'bg-amber-600 text-white'
                  : 'text-[#687076] hover:text-amber-700 hover:bg-amber-50'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Ocultas ({excludedCategories.length})</span>
            </button>
          )}
        </div>

        {/* Search input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#9BA1A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6F8F7] border border-[#EAEDEB] rounded-full focus:outline-hidden focus:ring-2 focus:ring-[#A3F732]/50 focus:bg-white text-[#11181C]"
          />
        </div>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <CategoriesGridSkeleton />
      ) : filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCategories.map((cat) => {
            const isCustom = cat.userId !== null;
            const isExpense = cat.type === 'EXPENSE';
            const isExcludedView = activeFilter === 'EXCLUDED';

            return (
              <div
                key={cat.id}
                className={`bg-white rounded-3xl p-4 sm:p-5 border shadow-[0_1px_2px_rgba(17,24,28,0.03)] hover:shadow-sm transition-all flex flex-col justify-between ${
                  isExcludedView
                    ? 'border-amber-200 bg-amber-50/20'
                    : 'border-[#EAEDEB]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: cat.color || '#11181C' }}
                    >
                      {cat.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          isExpense
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#ECFCCB] text-[#3F6212]'
                        }`}
                      >
                        {isExpense ? 'Gasto' : 'Ingreso'}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-[#11181C] truncate" title={cat.name}>
                    {cat.name}
                  </h3>

                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[#687076]">
                    {isExcludedView ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                        <EyeOff className="w-3 h-3" />
                        Oculta de tu lista
                      </span>
                    ) : isCustom ? (
                      <span className="inline-flex items-center gap-1 text-[#11181C] font-medium">
                        <Tag className="w-3 h-3 text-[#687076]" />
                        Personalizada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#3F6212] font-medium">
                        <Globe className="w-3 h-3 text-[#16A34A]" />
                        {isAdmin ? 'Sistema (Global)' : 'Predeterminada'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions footer */}
                <div className="pt-3 mt-3 border-t border-[#F3F5F4] flex items-center justify-end gap-1">
                  {isExcludedView ? (
                    <button
                      type="button"
                      onClick={() => handleRestore(cat)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#ECFCCB] text-[#3F6212] hover:bg-[#D9F99D] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restaurar para mí</span>
                    </button>
                  ) : isCustom ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(cat)}
                        className="p-2 text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-full transition-colors cursor-pointer"
                        title="Editar categoría"
                        aria-label="Editar categoría"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="p-2 text-[#687076] hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                        title="Eliminar categoría"
                        aria-label="Eliminar categoría"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : isAdmin ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(cat)}
                        className="p-2 text-[#3F6212] hover:bg-[#ECFCCB] rounded-full transition-colors cursor-pointer"
                        title="Editar categoría global (para todos)"
                        aria-label="Editar categoría global"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="p-2 text-[#687076] hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                        title="Eliminar categoría global (para todos)"
                        aria-label="Eliminar categoría global"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#687076] hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                      title="Eliminar categoría de mi lista personal"
                      aria-label="Eliminar categoría de mi lista personal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar para mí</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-10 border border-dashed border-[#EAEDEB] text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center mx-auto">
            {activeFilter === 'EXCLUDED' ? <EyeOff className="w-6 h-6 text-amber-500" /> : <Tag className="w-6 h-6" />}
          </div>
          <h3 className="text-sm font-bold text-[#11181C]">
            {activeFilter === 'EXCLUDED' ? 'No tienes categorías ocultas' : 'No se encontraron categorías'}
          </h3>
          <p className="text-xs text-[#687076] leading-relaxed">
            {activeFilter === 'EXCLUDED'
              ? 'Todas las categorías predeterminadas del sistema están activas y visibles en tu cuenta.'
              : 'Prueba ajustando los filtros o crea una nueva categoría personalizada para tus movimientos.'}
          </p>
          {activeFilter !== 'EXCLUDED' && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#A3F732] text-[#0F1705] text-xs font-semibold hover:bg-[#92E81E] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Categoría</span>
            </button>
          )}
        </div>
      )}

      {/* Category Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        initialCategory={editingCategory}
      />

      {/* Delete Confirmation Modal */}
      <DSModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={
          deleteTarget?.userId === null && !isAdmin
            ? '¿Ocultar categoría predeterminada?'
            : '¿Eliminar categoría?'
        }
        subtitle={
          deleteTarget?.userId === null && !isAdmin
            ? 'Podrás restaurarla en cualquier momento desde la pestaña "Ocultas".'
            : 'Esta acción no se puede deshacer.'
        }
        footer={
          <div className="flex gap-2 w-full">
            <DSButton
              variant="outline"
              size="md"
              className="flex-1 min-h-[48px]"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteCategoryMutation.isPending}
            >
              Cancelar
            </DSButton>
            <DSButton
              variant="danger"
              size="md"
              className="flex-1 min-h-[48px]"
              isLoading={deleteCategoryMutation.isPending}
              onClick={handleConfirmDelete}
            >
              {deleteTarget?.userId === null && !isAdmin ? 'Ocultar categoría' : 'Eliminar'}
            </DSButton>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          {deleteTarget?.userId === null
            ? isAdmin
              ? `¿Estás seguro de que deseas eliminar la categoría predeterminada "${deleteTarget?.name}" globalmente para TODOS los usuarios del sistema?`
              : `¿Deseas eliminar la categoría predeterminada "${deleteTarget?.name}" de tu lista personal?`
            : `¿Estás seguro de que deseas eliminar tu categoría personalizada "${deleteTarget?.name}"?`}
        </p>
      </DSModal>
    </div>
  );
};
