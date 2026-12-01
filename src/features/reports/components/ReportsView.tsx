import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { transactionService } from '../../transactions/services/transaction.service';
import { Transaction } from '../../transactions/types';
import { reportService, ReportFilter, PeriodAnalytics } from '../services/report.service';
import { useAccountsQuery } from '../../accounts/hooks/useAccountsQuery';
import {
  FileSpreadsheet,
  PieChart,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  FileText,
  TrendingUp,
  Download,
  X,
  SlidersHorizontal,
  RotateCcw,
  BarChart3,
} from 'lucide-react';
import { DSButton, DSChip, DSInput } from '../../../design-system';
import { showToast } from '../../../stores/toastStore';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { ReportsContentSkeleton, HistoryListSkeleton } from '../../../shared/components/PageSkeletons';

// Visual Chart Components - Kept strictly to the most intuitive charts
import { CashFlowChart } from './charts/CashFlowChart';
import { CategoryDonutChart } from './charts/CategoryDonutChart';

type ViewTab = 'OVERVIEW' | 'LEDGER';

export const ReportsView: React.FC = () => {
  const { user } = useAuth();
  const { format, preferredCurrency } = useCurrency();
  const { data: accounts = [] } = useAccountsQuery();

  // Period state
  const [period, setPeriod] = useState<ReportFilter['period']>('THIS_MONTH');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  // Slicer filters
  const [selectedAccountId, setSelectedAccountId] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | 'INCOME' | 'EXPENSE' | 'TRANSFER'>('ALL');
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Advanced filters visibility toggle (hidden by default as requested)
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Active view tab in Reports
  const [activeTab, setActiveTab] = useState<ViewTab>('OVERVIEW');

  // Data fetching state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Compute active date range
  const dateRange = useMemo(() => {
    if (period === 'CUSTOM') {
      return {
        startDate: customStart || '2026-01-01',
        endDate: customEnd || new Date().toISOString().split('T')[0] || '',
      };
    }
    return reportService.getDateRangeForPeriod(period);
  }, [period, customStart, customEnd]);

  const loadReportData = async () => {
    setIsLoading(true);
    try {
      const res = await transactionService.getTransactions({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });
      setTransactions(res.data);
    } catch (err) {
      console.error('Error al cargar transacciones del reporte:', err);
      showToast({ type: 'error', message: 'No se pudieron cargar los datos del reporte.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [dateRange.startDate, dateRange.endDate]);

  // Apply secondary filters (Account, Type, Category, Search query)
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Account filter
      if (selectedAccountId !== 'ALL') {
        const matchesOrigin = tx.accountId === selectedAccountId || tx.account?.id === selectedAccountId;
        const matchesDest = tx.destinationAccountId === selectedAccountId || tx.destinationAccount?.id === selectedAccountId;
        if (!matchesOrigin && !matchesDest) return false;
      }

      // Type filter
      if (selectedType !== 'ALL' && tx.type !== selectedType) {
        return false;
      }

      // Spotlight / Category filter
      if (selectedCategoryName) {
        const catName = tx.category?.name || 'General';
        if (catName.toLowerCase() !== selectedCategoryName.toLowerCase()) {
          return false;
        }
      }

      // Search keyword filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const descMatch = (tx.description || '').toLowerCase().includes(q);
        const catMatch = (tx.category?.name || '').toLowerCase().includes(q);
        const notesMatch = (tx.notes || '').toLowerCase().includes(q);
        const accMatch = (tx.account?.name || '').toLowerCase().includes(q);
        if (!descMatch && !catMatch && !notesMatch && !accMatch) return false;
      }

      return true;
    });
  }, [transactions, selectedAccountId, selectedType, selectedCategoryName, searchQuery]);

  // Compute full analytics for current date range
  const analytics: PeriodAnalytics = useMemo(() => {
    return reportService.computeAnalytics(filteredTransactions, dateRange.startDate, dateRange.endDate);
  }, [filteredTransactions, dateRange.startDate, dateRange.endDate]);

  // Active advanced filters counter
  const activeAdvancedFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedAccountId !== 'ALL') count++;
    if (selectedType !== 'ALL') count++;
    if (selectedCategoryName) count++;
    if (searchQuery.trim()) count++;
    if (period === 'CUSTOM' && (customStart || customEnd)) count++;
    return count;
  }, [selectedAccountId, selectedType, selectedCategoryName, searchQuery, period, customStart, customEnd]);

  const handleClearFilters = () => {
    setSelectedAccountId('ALL');
    setSelectedType('ALL');
    setSelectedCategoryName(null);
    setSearchQuery('');
    if (period === 'CUSTOM') {
      setPeriod('THIS_MONTH');
      setCustomStart('');
      setCustomEnd('');
    }
  };

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      showToast({ type: 'warning', message: 'No hay transacciones en el periodo para exportar.' });
      return;
    }
    reportService.exportToCSV(filteredTransactions, `reporte_${period.toLowerCase()}`);
    showToast({ type: 'success', message: `Exportadas ${filteredTransactions.length} transacciones a CSV.` });
  };

  const handleDownloadPDF = () => {
    if (filteredTransactions.length === 0) {
      showToast({ type: 'warning', message: 'No hay datos en el periodo para generar el reporte.' });
      return;
    }
    try {
      reportService.exportToPDF(
        filteredTransactions,
        analytics,
        user,
        dateRange.startDate,
        dateRange.endDate,
        `reporte_financiero_${period.toLowerCase()}`,
        preferredCurrency
      );
      showToast({ type: 'success', message: 'Reporte PDF generado y descargado con éxito.' });
    } catch (err) {
      console.error('Error al generar PDF:', err);
      showToast({ type: 'error', message: 'No se pudo generar el archivo PDF.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Print-specific stylesheet ensuring crisp executive PDF generation */}
      <style>{`
        @media print {
          body { background: white !important; color: black !important; font-size: 11pt !important; }
          header, nav, footer, .no-print { display: none !important; }
          .printable-report { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
          .page-break { page-break-after: always; }
          .shadow-xs, .shadow-2xs, .shadow-md { box-shadow: none !important; }
          .border { border: 1px solid #e2e8f0 !important; }
        }
      `}</style>

      {/* Header and Export Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#11181C] tracking-tight">
            Reportes & Analíticas
          </h1>
          <p className="text-xs sm:text-sm text-[#687076] mt-0.5">
            Visualiza tu flujo de caja, distribución de gastos y balance contable de forma clara y directa.
          </p>
        </div>

        {/* Clean Export Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <DSButton
            variant="outline"
            size="md"
            className="min-h-[42px]"
            leftIcon={<Download className="w-4 h-4 text-[#11181C]" />}
            onClick={handleDownloadPDF}
          >
            Descargar PDF
          </DSButton>

          <DSButton
            variant="primary"
            size="md"
            className="min-h-[42px]"
            leftIcon={<FileSpreadsheet className="w-4 h-4" />}
            onClick={handleExportCSV}
          >
            Exportar Excel ({filteredTransactions.length})
          </DSButton>
        </div>
      </div>

      {/* Period Selection & Slicers Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-3.5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#11181C]">Periodo</span>
            <span className="text-xs text-[#9BA1A6] font-mono">
              ({dateRange.startDate} — {dateRange.endDate})
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F3F5F4] text-[#11181C]">
              {preferredCurrency}
            </span>

            <button
              type="button"
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                showAdvancedFilters || activeAdvancedFiltersCount > 0
                  ? 'bg-[#11181C] text-white border-[#11181C]'
                  : 'bg-[#F6F8F7] text-[#687076] border-[#EAEDEB] hover:text-[#11181C] hover:bg-[#F3F5F4]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros avanzados</span>
              {activeAdvancedFiltersCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#A3F732] text-[#0F1705] text-[10px] font-bold flex items-center justify-center">
                  {activeAdvancedFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Clean Period Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <DSChip label="Este Mes" isActive={period === 'THIS_MONTH'} onClick={() => setPeriod('THIS_MONTH')} />
          <DSChip label="Mes Anterior" isActive={period === 'LAST_MONTH'} onClick={() => setPeriod('LAST_MONTH')} />
          <DSChip label="Últimos 3 Meses" isActive={period === 'LAST_3_MONTHS'} onClick={() => setPeriod('LAST_3_MONTHS')} />
          <DSChip label="Este Año" isActive={period === 'THIS_YEAR'} onClick={() => setPeriod('THIS_YEAR')} />
          <DSChip label="Todo el Historial" isActive={period === 'ALL'} onClick={() => setPeriod('ALL')} />
          <DSChip
            label="Personalizado"
            isActive={period === 'CUSTOM'}
            onClick={() => {
              setPeriod('CUSTOM');
              setShowAdvancedFilters(true);
            }}
          />
        </div>

        {activeAdvancedFiltersCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#F3F5F4] text-xs">
            <span className="text-[11px] text-[#9BA1A6] font-medium">Filtros aplicados:</span>
            {selectedAccountId !== 'ALL' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] font-semibold">
                <span>Cuenta: {accounts.find((a) => a.id === selectedAccountId)?.name || 'Seleccionada'}</span>
                <button type="button" onClick={() => setSelectedAccountId('ALL')} className="hover:text-[#0F1705] cursor-pointer" title="Quitar filtro de cuenta">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedType !== 'ALL' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] font-semibold">
                <span>Tipo: {selectedType === 'INCOME' ? 'Ingresos' : selectedType === 'EXPENSE' ? 'Gastos' : 'Transferencias'}</span>
                <button type="button" onClick={() => setSelectedType('ALL')} className="hover:text-[#0F1705] cursor-pointer" title="Quitar filtro de tipo">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedCategoryName && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] font-semibold">
                <span>Categoría: {selectedCategoryName}</span>
                <button type="button" onClick={() => setSelectedCategoryName(null)} className="hover:text-[#0F1705] cursor-pointer" title="Quitar filtro de categoría">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] font-semibold">
                <span>Texto: "{searchQuery}"</span>
                <button type="button" onClick={() => setSearchQuery('')} className="hover:text-[#0F1705] cursor-pointer" title="Quitar búsqueda">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 text-[11px] text-[#687076] hover:text-[#11181C] font-semibold underline underline-offset-2 ml-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restablecer</span>
            </button>
          </div>
        )}

        {showAdvancedFilters && (
          <div className="pt-3 border-t border-[#F3F5F4] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#11181C]">Opciones de Filtro Avanzado</span>
              <button
                type="button"
                onClick={() => setShowAdvancedFilters(false)}
                className="text-xs text-[#687076] hover:text-[#11181C] flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Ocultar filtros</span>
              </button>
            </div>

            {period === 'CUSTOM' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[#F6F8F7] rounded-2xl border border-[#EAEDEB]">
                <DSInput label="Fecha Desde" type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
                <DSInput label="Fecha Hasta" type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#687076] mb-1">Filtrar por Cuenta</label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="w-full h-10 px-3 text-xs bg-[#F6F8F7] border border-[#EAEDEB] rounded-2xl text-[#11181C] focus:outline-hidden focus:ring-2 focus:ring-[#A3F732]/40 cursor-pointer"
                >
                  <option value="ALL">Todas las cuentas</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#687076] mb-1">Tipo de Movimiento</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as any)}
                  className="w-full h-10 px-3 text-xs bg-[#F6F8F7] border border-[#EAEDEB] rounded-2xl text-[#11181C] focus:outline-hidden focus:ring-2 focus:ring-[#A3F732]/40 cursor-pointer"
                >
                  <option value="ALL">Todos los tipos</option>
                  <option value="INCOME">Solo Ingresos (+)</option>
                  <option value="EXPENSE">Solo Gastos (-)</option>
                  <option value="TRANSFER">Solo Transferencias (⇄)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#687076] mb-1">Búsqueda por texto</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#9BA1A6] absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Descripción, concepto o notas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-xs bg-[#F6F8F7] border border-[#EAEDEB] rounded-2xl text-[#11181C] placeholder-[#9BA1A6] focus:outline-hidden focus:ring-2 focus:ring-[#A3F732]/40"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clean Navigation: Overview vs Ledger (no-print) */}
      <div className="flex items-center justify-between no-print border-b border-[#EAEDEB] pb-2.5">
        <div className="flex items-center gap-1 bg-[#F3F5F4] p-1 rounded-full border border-[#EAEDEB]">
          <button
            type="button"
            onClick={() => setActiveTab('OVERVIEW')}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'OVERVIEW'
                ? 'bg-[#11181C] text-[#A3F732] shadow-xs'
                : 'text-[#687076] hover:text-[#11181C]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Resumen & Gráficos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('LEDGER')}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'LEDGER'
                ? 'bg-[#11181C] text-[#A3F732] shadow-xs'
                : 'text-[#687076] hover:text-[#11181C]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Libro de Movimientos</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ml-0.5 ${
              activeTab === 'LEDGER' ? 'bg-white/15 text-[#A3F732]' : 'bg-white text-[#11181C] border border-[#EAEDEB]'
            }`}>
              {filteredTransactions.length}
            </span>
          </button>
        </div>

        <span className="text-xs text-[#687076] hidden sm:inline font-medium">
          {filteredTransactions.length} {filteredTransactions.length === 1 ? 'movimiento' : 'movimientos'} registrados
        </span>
      </div>

      {/* Executive Printable Document Header (Only appears on PDF / Print) */}
      <div className="hidden print:block mb-6 border-b border-[#EAEDEB] pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#11181C]">Caudal - Reporte Ejecutivo</h1>
            <p className="text-xs text-[#687076]">
              Plataforma de Control Financiero Personal • Usuario: {user?.name} ({user?.email})
            </p>
          </div>
          <div className="text-right text-xs text-[#687076]">
            <p>Fecha de Emisión: {new Date().toLocaleDateString('es-ES')}</p>
            <p className="font-mono">
              Periodo: {dateRange.startDate} al {dateRange.endDate}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        activeTab === 'LEDGER' ? (
          <div className="bg-white rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] overflow-hidden">
            <HistoryListSkeleton />
          </div>
        ) : (
          <ReportsContentSkeleton />
        )
      ) : (
      <>
      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* Total Income */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-[#687076] uppercase tracking-wider">
              Total Ingresos
            </p>
            <div className="w-7 h-7 rounded-xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold tabular-nums tracking-tight text-[#16A34A] mt-2">
            +{format(analytics.totalIncome)}
          </p>
          <p className="text-[11px] text-[#9BA1A6] mt-1">Entradas del periodo</p>
        </div>

        {/* Total Expenses */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-[#687076] uppercase tracking-wider">
              Total Gastos
            </p>
            <div className="w-7 h-7 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold tabular-nums tracking-tight text-rose-600 mt-2">
            -{format(analytics.totalExpenses)}
          </p>
          <p className="text-[11px] text-[#9BA1A6] mt-1">Salidas del periodo</p>
        </div>

        {/* Net Savings & Savings Rate */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between gap-1">
            <p className="text-[11px] font-semibold text-[#687076] uppercase tracking-wider">
              Balance Neto
            </p>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                analytics.savingsRate >= 20
                  ? 'bg-[#ECFCCB] text-[#3F6212]'
                  : analytics.netSavings >= 0
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {analytics.savingsRate}% ahorro
            </span>
          </div>
          <p
            className={`text-xl sm:text-2xl font-bold tabular-nums tracking-tight mt-2 ${
              analytics.netSavings >= 0 ? 'text-[#11181C]' : 'text-rose-600'
            }`}
          >
            {format(analytics.netSavings)}
          </p>
          <p className="text-[11px] text-[#9BA1A6] mt-1">
            {analytics.netSavings >= 0 ? 'Superávit a favor' : 'Déficit del periodo'}
          </p>
        </div>

        {/* Daily Average Expense */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-[#687076] uppercase tracking-wider">
              Gasto Diario
            </p>
            <div className="w-7 h-7 rounded-xl bg-[#F3F5F4] text-[#687076] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold tabular-nums tracking-tight text-[#11181C] mt-2">
            {format(analytics.dailyAverageExpense)}
          </p>
          <p className="text-[11px] text-[#9BA1A6] mt-1">Ritmo de egreso diario</p>
        </div>
      </div>

      {/* =========================================================================
          SECTION 1: OVERVIEW & THE 2 ESSENTIAL CHARTS
      ========================================================================== */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Chart 1: Cash Flow Evolution */}
          <CashFlowChart
            monthlyData={analytics.monthlyTrend}
            dailyData={analytics.dailyTrend}
            cumulativeData={analytics.cumulativeTrend}
          />

          {/* Chart 2: Category Donut Chart */}
          <CategoryDonutChart
            categories={analytics.categoryBreakdown}
            totalExpenses={analytics.totalExpenses}
            onSelectCategory={(catName) => {
              if (selectedCategoryName === catName) {
                setSelectedCategoryName(null);
              } else {
                setSelectedCategoryName(catName);
                showToast({ type: 'info', message: `Filtrando vista por: ${catName}` });
              }
            }}
            selectedCategoryName={selectedCategoryName || undefined}
          />

          {/* Insight Cards: Highest Expense & Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Highest Expense Highlight */}
            {analytics.highestExpenseTransaction ? (
              <div className="relative overflow-hidden bg-[#11181C] text-white rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#A3F732]/15 blur-2xl pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-[#A3F732] text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-4 h-4" />
                    <span>Mayor Gasto Registrado</span>
                  </div>
                  <h4 className="text-lg font-bold text-white">
                    {analytics.highestExpenseTransaction.description}
                  </h4>
                  <p className="text-xs text-white/60 mt-1">
                    {analytics.highestExpenseTransaction.category?.name || 'General'} •{' '}
                    {analytics.highestExpenseTransaction.date} •{' '}
                    {analytics.highestExpenseTransaction.account?.name || 'Cuenta'}
                  </p>
                </div>
                <div className="relative z-10 mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-white/50">Importe</span>
                  <span className="text-2xl font-bold tabular-nums text-rose-400">
                    -{format(analytics.highestExpenseTransaction.amount)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-5 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] flex flex-col items-center justify-center text-center text-[#9BA1A6] text-xs">
                <Sparkles className="w-6 h-6 text-[#D8DFDC] mb-1.5" />
                <span>No hay gastos individuales registrados en este periodo</span>
              </div>
            )}

            {/* Quick Metrics Summary */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#687076] mb-3">
                  Resumen Contable del Periodo
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 bg-[#F6F8F7] rounded-2xl border border-[#EAEDEB]">
                    <span className="text-[11px] text-[#687076] block">Movimientos Contabilizados</span>
                    <span className="text-lg font-bold tabular-nums text-[#11181C] mt-0.5 block">
                      {filteredTransactions.length}
                    </span>
                  </div>
                  <div className="p-3.5 bg-[#F6F8F7] rounded-2xl border border-[#EAEDEB]">
                    <span className="text-[11px] text-[#687076] block">Transferencias</span>
                    <span className="text-lg font-bold tabular-nums text-[#11181C] mt-0.5 block">
                      {format(analytics.totalTransfers)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EAEDEB] flex items-center justify-between text-xs">
                <span className="text-[#687076]">Saldo del periodo:</span>
                <span className="font-bold tabular-nums text-[#11181C]">
                  {format(analytics.netSavings)}
                </span>
              </div>
            </div>
          </div>

          {/* Monthly Trend Table */}
          {analytics.monthlyTrend.length > 1 && (
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
              <h3 className="font-bold text-sm text-[#11181C] flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-[#16A34A]" />
                <span>Comparativa Mensual de Flujo</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#EAEDEB] text-[#687076] font-semibold uppercase text-[10px]">
                      <th className="py-2.5 px-3">Mes</th>
                      <th className="py-2.5 px-3 text-right">Ingresos</th>
                      <th className="py-2.5 px-3 text-right">Gastos</th>
                      <th className="py-2.5 px-3 text-right">Ahorro Neto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEDEB] tabular-nums">
                    {analytics.monthlyTrend.map((m) => (
                      <tr key={m.monthLabel} className="hover:bg-[#F6F8F7] transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-[#11181C]">
                          {m.monthLabel}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#16A34A] font-semibold">
                          +{format(m.income)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-rose-600 font-semibold">
                          -{format(m.expense)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-bold ${
                            m.savings >= 0 ? 'text-[#11181C]' : 'text-rose-600'
                          }`}
                        >
                          {format(m.savings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          SECTION 2: TRANSACTION LEDGER
      ========================================================================== */}
      {(activeTab === 'LEDGER' || typeof window !== 'undefined') && (
        <div className={`bg-white rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] overflow-hidden ${activeTab !== 'LEDGER' ? 'hidden print:block' : ''}`}>
          <div className="p-5 border-b border-[#EAEDEB] flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#11181C] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#16A34A]" />
                <span>Libro Diario de Movimientos del Periodo</span>
              </h3>
              <p className="text-xs text-[#687076] mt-0.5">
                Registros contabilizados incluidos en este informe ({filteredTransactions.length} movimientos)
              </p>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="p-10 text-center text-[#9BA1A6] text-xs">
              No se encontraron movimientos registrados con los filtros seleccionados.
            </div>
          ) : (
            <>
              {/* MOBILE VIEW */}
              <div className="block md:hidden divide-y divide-[#EAEDEB]">
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === 'INCOME';
                  const isTransfer = tx.type === 'TRANSFER';
                  return (
                    <div key={tx.id} className="p-3.5 hover:bg-[#F6F8F7] transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[#11181C] truncate">
                            {tx.description || tx.category?.name || (isIncome ? 'Ingreso' : 'Gasto')}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#9BA1A6] mt-0.5 flex-wrap">
                            <span className="font-mono">{tx.date}</span>
                            <span>·</span>
                            <span>{tx.account?.name || 'Cuenta'}</span>
                            {tx.category?.name && (
                              <>
                                <span>·</span>
                                <span className="text-[#687076] font-medium">{tx.category.name}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`text-xs sm:text-sm font-bold tabular-nums block ${
                              isTransfer
                                ? 'text-sky-600'
                                : isIncome
                                ? 'text-[#16A34A]'
                                : 'text-rose-600'
                            }`}
                          >
                            {isIncome ? '+' : isTransfer ? '⇄ ' : '-'} {format(tx.amount)}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                              isTransfer
                                ? 'bg-sky-50 text-sky-700'
                                : isIncome
                                ? 'bg-[#ECFCCB] text-[#3F6212]'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {isTransfer ? 'Transferencia' : isIncome ? 'Ingreso' : 'Gasto'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DESKTOP VIEW */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F6F8F7] border-b border-[#EAEDEB] text-[#687076] font-semibold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Descripción</th>
                      <th className="py-3 px-4">Categoría</th>
                      <th className="py-3 px-4">Tipo</th>
                      <th className="py-3 px-4">Cuenta</th>
                      <th className="py-3 px-4 text-right">Monto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEDEB] font-medium text-[#11181C]">
                    {filteredTransactions.map((tx) => {
                      const isIncome = tx.type === 'INCOME';
                      const isTransfer = tx.type === 'TRANSFER';
                      return (
                        <tr key={tx.id} className="hover:bg-[#F6F8F7]/80 transition-colors">
                          <td className="py-3 px-4 font-mono text-[#687076] whitespace-nowrap">
                            {tx.date}
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#11181C]">
                            {tx.description}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="text-[#687076]">
                              {tx.category?.name || 'General'}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                                isTransfer
                                  ? 'bg-sky-50 text-sky-700'
                                  : isIncome
                                  ? 'bg-[#ECFCCB] text-[#3F6212]'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {isTransfer ? 'Transferencia' : isIncome ? 'Ingreso' : 'Gasto'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#687076] whitespace-nowrap">
                            {tx.account?.name || 'Cuenta'}
                          </td>
                          <td
                            className={`py-3 px-4 text-right tabular-nums font-bold whitespace-nowrap ${
                              isTransfer
                                ? 'text-sky-600'
                                : isIncome
                                ? 'text-[#16A34A]'
                                : 'text-rose-600'
                            }`}
                          >
                            {isIncome ? '+' : isTransfer ? '⇄ ' : '-'} {format(tx.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Accounting Reconciliation Footer */}
          <div className="p-4 bg-[#F6F8F7] border-t border-[#EAEDEB] flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#687076] gap-2">
            <span>
              Caudal Resumen Contable • Suma Ingresos: +{format(analytics.totalIncome)} | Suma Gastos: -{format(analytics.totalExpenses)}
            </span>
            <span className="font-bold text-[#11181C] tabular-nums">
              Saldo Neto: {format(analytics.netSavings)}
            </span>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
};

