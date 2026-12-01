import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../auth/hooks/useAuth';
import { transactionService } from '../../transactions/services/transaction.service';
import {
  Transaction,
  FinancialSummary,
  Category,
  Account,
  TransactionType,
  CreateTransactionPayload,
} from '../../transactions/types';
import { Budget } from '../../budgets/types';
import { budgetService } from '../../budgets/services/budget.service';
import { TransactionModal } from '../../transactions/components/TransactionModal';
import { TransactionDetailModal } from '../../transactions/components/TransactionDetailModal';
import { TransferModal } from '../../accounts/components/TransferModal';
import { MobileDashboard } from './MobileDashboard';
import { DesktopDashboardSkeleton } from '../../../shared/components/PageSkeletons';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Search,
  MoreHorizontal,
  ArrowDownLeft,
  ArrowUpRight,
  Mic,
  History,
  AlertTriangle,
  AlertOctagon,
  ChevronRight,
  Cpu,
} from 'lucide-react';
import { useCurrency } from '../../../shared/hooks/useCurrency';

interface WelcomeDashboardProps {
  onNavigateToHistory?: () => void;
  onNavigateToAccounts?: () => void;
  onNavigateToBudgets?: () => void;
  onNavigateToSavings?: () => void;
  onNavigateToReports?: () => void;
  onNavigateToProfile?: () => void;
  onOpenVoiceAI?: () => void;
}

type CashFlowTab = 'INCOME' | 'EXPENSE' | 'SAVINGS';
type ChartRange = 'YEAR' | '6M' | 'MONTH';

export const WelcomeDashboard: React.FC<WelcomeDashboardProps> = ({
  onNavigateToHistory,
  onNavigateToAccounts,
  onNavigateToBudgets,
  onNavigateToReports,
  onNavigateToProfile,
  onOpenVoiceAI,
}) => {
  const { user } = useAuth();
  const { format } = useCurrency();

  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Dashboard interactive states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cashFlowTab, setCashFlowTab] = useState<CashFlowTab>('INCOME');
  const [chartRange, setChartRange] = useState<ChartRange>('YEAR');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [selectedAccountIndex, setSelectedAccountIndex] = useState<number>(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<TransactionType>('EXPENSE');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Detail & Transfer Modal State
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    try {
      const [sumRes, txsRes, accsRes, catsRes, bgtRes] = await Promise.all([
        transactionService.getSummary(),
        transactionService.getTransactions(),
        transactionService.getAccounts(),
        transactionService.getCategories(),
        budgetService.getBudgets().catch(() => ({ data: [] })),
      ]);

      setSummary(sumRes.data);
      setTransactions(txsRes.data);
      setAccounts(accsRes.data);
      setCategories(catsRes.data);
      setBudgets(bgtRes.data || []);
    } catch (err) {
      console.error('Error al cargar datos financieros:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenExpenseModal = () => {
    setEditingTx(null);
    setModalType('EXPENSE');
    setIsModalOpen(true);
  };

  const handleOpenIncomeModal = () => {
    setEditingTx(null);
    setModalType('INCOME');
    setIsModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setModalType(tx.type);
    setIsModalOpen(true);
  };

  const handleViewDetail = (tx: Transaction) => {
    setDetailTx(tx);
    setIsDetailOpen(true);
  };

  const handleSaveTransaction = async (
    payload: CreateTransactionPayload,
    editId?: string
  ) => {
    if (editId) {
      await transactionService.updateTransaction(editId, payload);
    } else {
      await transactionService.createTransaction(payload);
    }
    await loadData();
  };

  const currentBalance = summary?.currentBalance ?? 0;
  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const netSavings = totalIncome - totalExpenses;

  // Proactive budget warnings
  const exceededBudgets = budgets.filter((b) => b.percentage >= 100);
  const warningBudgets = budgets.filter((b) => b.percentage >= 80 && b.percentage < 100);
  const hasCriticalBudgets = exceededBudgets.length > 0 || warningBudgets.length > 0;

  // Dynamic time greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }, []);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Usuario';

  // Active account card
  const activeAccount =
    accounts.length > 0 ? accounts[selectedAccountIndex % accounts.length] : null;

  // Filtered recent transactions for right-rail feed
  const recentTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? transactions.filter(
          (tx) =>
            (tx.description || '').toLowerCase().includes(q) ||
            (tx.category?.name || '').toLowerCase().includes(q) ||
            (tx.account?.name || '').toLowerCase().includes(q)
        )
      : transactions;
    return list.slice(0, 4);
  }, [transactions, searchQuery]);

  // Cash Flow chart series computation
  const chartData = useMemo(() => {
    const now = new Date();
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    if (chartRange === 'MONTH') {
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const buckets = [
        { label: 'Sem 1', income: 0, expense: 0 },
        { label: 'Sem 2', income: 0, expense: 0 },
        { label: 'Sem 3', income: 0, expense: 0 },
        { label: 'Sem 4', income: 0, expense: 0 },
      ];

      for (const tx of transactions) {
        const d = new Date(tx.date + 'T00:00:00');
        if (isNaN(d.getTime())) continue;
        if (d.getMonth() !== currentMonth || d.getFullYear() !== currentYear) continue;
        const weekIdx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
        if (tx.type === 'INCOME') buckets[weekIdx].income += tx.amount;
        if (tx.type === 'EXPENSE') buckets[weekIdx].expense += tx.amount;
      }

      return buckets.map((b) => ({
        label: b.label,
        value:
          cashFlowTab === 'INCOME'
            ? b.income
            : cashFlowTab === 'EXPENSE'
            ? b.expense
            : Math.max(0, b.income - b.expense),
      }));
    }

    const monthsCount = chartRange === '6M' ? 6 : 12;
    const currentYear = now.getFullYear();
    const startMonth = chartRange === '6M' ? now.getMonth() - 5 : 0;

    const buckets: { year: number; month: number; label: string; income: number; expense: number }[] = [];
    for (let i = 0; i < monthsCount; i++) {
      const dateRef = new Date(currentYear, startMonth + i, 1);
      buckets.push({
        year: dateRef.getFullYear(),
        month: dateRef.getMonth(),
        label: monthNames[dateRef.getMonth()],
        income: 0,
        expense: 0,
      });
    }

    for (const tx of transactions) {
      const d = new Date(tx.date + 'T00:00:00');
      if (isNaN(d.getTime())) continue;
      const match = buckets.find(
        (b) => b.year === d.getFullYear() && b.month === d.getMonth()
      );
      if (!match) continue;
      if (tx.type === 'INCOME') match.income += tx.amount;
      if (tx.type === 'EXPENSE') match.expense += tx.amount;
    }

    return buckets.map((b) => ({
      label: b.label,
      value:
        cashFlowTab === 'INCOME'
          ? b.income
          : cashFlowTab === 'EXPENSE'
          ? b.expense
          : Math.max(0, b.income - b.expense),
    }));
  }, [transactions, cashFlowTab, chartRange]);

  const chartTotal = useMemo(
    () => chartData.reduce((sum, pt) => sum + pt.value, 0),
    [chartData]
  );

  const maxChartValue = useMemo(() => {
    const max = Math.max(...chartData.map((d) => d.value), 0);
    return max > 0 ? max : 1000;
  }, [chartData]);

  const peakBarIndex = useMemo(() => {
    let bestIdx = -1;
    let bestVal = 0;
    chartData.forEach((pt, idx) => {
      if (pt.value > bestVal) {
        bestVal = pt.value;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [chartData]);

  const activeBarIndex = hoveredBarIndex !== null ? hoveredBarIndex : peakBarIndex;

  const savingsRate =
    totalIncome > 0
      ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))
      : 0;

  return (
    <>
      {/* Mobile-Only Experience */}
      <div className="block md:hidden">
        <MobileDashboard
          summary={summary}
          accounts={accounts}
          transactions={transactions}
          budgets={budgets}
          isLoading={isLoading}
          onDeposit={handleOpenIncomeModal}
          onWithdraw={handleOpenExpenseModal}
          onTransfer={() => setIsTransferModalOpen(true)}
          onViewAllTransactions={onNavigateToHistory}
          onSelectTransaction={handleViewDetail}
          onNavigateToProfile={onNavigateToProfile}
          onOpenVoiceAI={onOpenVoiceAI}
        />
      </div>

      {/* Desktop Experience: Ultra-Clean Asymmetric Minimalist Layout */}
      <div className="hidden md:block">
        {isLoading ? (
          <DesktopDashboardSkeleton />
        ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="space-y-5"
        >
          {/* 1. Greeting + Search Row */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl lg:text-[28px] font-extrabold tracking-tight text-[#11181C] leading-tight">
                {greeting}, {firstName}
              </h1>
              <p className="text-xs text-[#687076] mt-0.5">
                Mantén al día tus cuentas y flujo de caja.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative w-64">
                <Search className="w-4 h-4 text-[#9BA1A6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar movimiento..."
                  className="w-full bg-white border border-[#EAEDEB] hover:border-[#D7DDD9] focus:border-[#11181C] focus:outline-none rounded-full pl-9 pr-4 py-2 text-xs text-[#11181C] placeholder:text-[#9BA1A6] transition-colors"
                />
              </div>

              {onOpenVoiceAI && (
                <button
                  type="button"
                  onClick={onOpenVoiceAI}
                  className="px-4 py-2 rounded-full bg-[#11181C] hover:bg-[#1E272C] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Mic className="w-3.5 h-3.5 text-[#A3F732]" />
                  <span>Voz IA</span>
                </button>
              )}
            </div>
          </div>

          {/* Slim Budget Alert (Only if critical) */}
          {hasCriticalBudgets && (
            <div
              className={`px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 ${
                exceededBudgets.length > 0
                  ? 'bg-rose-50/90 border-rose-200 text-rose-900'
                  : 'bg-amber-50/90 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                {exceededBudgets.length > 0 ? (
                  <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>
                  {exceededBudgets.length > 0
                    ? `Presupuesto superado en ${exceededBudgets.map((b) => b.category?.name || 'Gasto').join(', ')}`
                    : `Presupuesto al 80%+ en ${warningBudgets.map((b) => b.category?.name || 'Gasto').join(', ')}`}
                </span>
              </div>
              {onNavigateToBudgets && (
                <button
                  type="button"
                  onClick={onNavigateToBudgets}
                  className="text-xs font-bold underline underline-offset-2 cursor-pointer shrink-0"
                >
                  Revisar
                </button>
              )}
            </div>
          )}

          {/* 2. Main 2-Column Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN (8 cols): 2x2 KPI Strip + Cash Flow Chart */}
            <div className="lg:col-span-8 space-y-5">
              {/* 4 Clean KPI Cards (2x2 on md/lg, 4 across on xl) */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {/* KPI 1: Balance Actual */}
                <div className="bg-white border border-[#EAEDEB] rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </span>
                    {onNavigateToAccounts && (
                      <button
                        type="button"
                        onClick={onNavigateToAccounts}
                        aria-label="Ver cuentas"
                        className="text-[#9BA1A6] hover:text-[#11181C] cursor-pointer"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-[#687076]">Balance</p>
                    <p
                      className={`text-lg sm:text-xl font-extrabold tabular-nums tracking-tight mt-0.5 ${
                        currentBalance < 0 ? 'text-rose-600' : 'text-[#11181C]'
                      }`}
                    >
                      {format(currentBalance)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#16A34A] mt-1">
                      {accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'}
                    </p>
                  </div>
                </div>

                {/* KPI 2: Ahorro Neto */}
                <div className="bg-white border border-[#EAEDEB] rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center">
                      <PiggyBank className="w-4 h-4" />
                    </span>
                    {onNavigateToReports && (
                      <button
                        type="button"
                        onClick={onNavigateToReports}
                        aria-label="Ver analíticas"
                        className="text-[#9BA1A6] hover:text-[#11181C] cursor-pointer"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-[#687076]">Ahorro Neto</p>
                    <p className="text-lg sm:text-xl font-extrabold text-[#11181C] tabular-nums tracking-tight mt-0.5">
                      {format(netSavings)}
                    </p>
                    <p
                      className={`text-[11px] font-semibold tabular-nums mt-1 ${
                        netSavings >= 0 ? 'text-[#16A34A]' : 'text-rose-500'
                      }`}
                    >
                      {savingsRate}% tasa ahorro
                    </p>
                  </div>
                </div>

                {/* KPI 3: Ingresos */}
                <div className="bg-white border border-[#EAEDEB] rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                    {onNavigateToHistory && (
                      <button
                        type="button"
                        onClick={onNavigateToHistory}
                        aria-label="Ver ingresos"
                        className="text-[#9BA1A6] hover:text-[#11181C] cursor-pointer"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-[#687076]">Ingresos</p>
                    <p className="text-lg sm:text-xl font-extrabold text-[#11181C] tabular-nums tracking-tight mt-0.5">
                      {format(totalIncome)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#16A34A] mt-1">
                      ↗ Entradas
                    </p>
                  </div>
                </div>

                {/* KPI 4: Gastos */}
                <div className="bg-white border border-[#EAEDEB] rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                      <TrendingDown className="w-4 h-4" />
                    </span>
                    {onNavigateToBudgets && (
                      <button
                        type="button"
                        onClick={onNavigateToBudgets}
                        aria-label="Ver presupuestos"
                        className="text-[#9BA1A6] hover:text-[#11181C] cursor-pointer"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-[#687076]">Gastos</p>
                    <p className="text-lg sm:text-xl font-extrabold text-[#11181C] tabular-nums tracking-tight mt-0.5">
                      {format(totalExpenses)}
                    </p>
                    <p className="text-[11px] font-semibold text-rose-500 mt-1">
                      ↘ Salidas
                    </p>
                  </div>
                </div>
              </div>

              {/* Minimalist Cash Flow Chart */}
              <div className="bg-white border border-[#EAEDEB] rounded-3xl p-6 shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#687076]">
                      Flujo de Caja
                    </p>
                    <p className="text-2xl sm:text-[30px] font-extrabold text-[#11181C] tabular-nums tracking-tight mt-1">
                      {format(chartTotal)}
                    </p>
                  </div>

                  {/* Range Selector */}
                  <select
                    aria-label="Periodo del gráfico"
                    value={chartRange}
                    onChange={(e) => {
                      setChartRange(e.target.value as ChartRange);
                      setHoveredBarIndex(null);
                    }}
                    className="bg-[#F6F8F7] border border-[#EAEDEB] rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#11181C] focus:outline-none cursor-pointer"
                  >
                    <option value="YEAR">Anual</option>
                    <option value="6M">6 meses</option>
                    <option value="MONTH">Este mes</option>
                  </select>
                </div>

                {/* Metric Tabs */}
                <div className="flex items-center gap-1.5 mt-4 mb-6">
                  {(
                    [
                      { id: 'INCOME', label: 'Ingresos' },
                      { id: 'EXPENSE', label: 'Gastos' },
                      { id: 'SAVINGS', label: 'Ahorro' },
                    ] as { id: CashFlowTab; label: string }[]
                  ).map((tab) => {
                    const isActive = cashFlowTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setCashFlowTab(tab.id);
                          setHoveredBarIndex(null);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#F3F5F4] text-[#11181C] font-bold'
                            : 'text-[#687076] hover:text-[#11181C] font-medium'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Minimalist Bar Plot */}
                <div className="relative pt-8">
                  <div className="relative h-56 flex items-end gap-2 sm:gap-3">
                    <div className="hidden sm:flex flex-col justify-between h-full text-[10px] text-[#9BA1A6] tabular-nums pr-2 select-none">
                      <span>{format(maxChartValue)}</span>
                      <span>{format(Math.round(maxChartValue * 0.5))}</span>
                      <span>{format(0)}</span>
                    </div>

                    <div
                      className="flex-1 h-full grid gap-2 sm:gap-3 items-end relative"
                      style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}
                    >
                      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                        <div className="border-b border-dashed border-[#F1F3F2] w-full" />
                        <div className="border-b border-dashed border-[#F1F3F2] w-full" />
                        <div className="border-b border-[#F1F3F2] w-full" />
                      </div>

                      {chartData.map((pt, idx) => {
                        const heightPct =
                          pt.value > 0
                            ? Math.max(10, Math.round((pt.value / maxChartValue) * 100))
                            : 6;
                        const isHighlighted = idx === activeBarIndex && pt.value > 0;

                        return (
                          <div
                            key={`${pt.label}-${idx}`}
                            onMouseEnter={() => setHoveredBarIndex(idx)}
                            onMouseLeave={() => setHoveredBarIndex(null)}
                            className="relative h-full flex flex-col justify-end items-center group cursor-pointer z-10"
                          >
                            {isHighlighted && (
                              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#11181C] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap tabular-nums pointer-events-none z-20">
                                {format(pt.value)}
                              </div>
                            )}

                            <div
                              className={`w-full max-w-[36px] rounded-xl transition-all duration-200 ${
                                isHighlighted
                                  ? 'bg-[#A3F732] shadow-[0_6px_18px_rgba(163,247,50,0.35)]'
                                  : 'bg-[#F1F3F2] group-hover:bg-[#E2E6E4]'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* X-Axis Labels */}
                  <div className="flex items-center mt-2.5">
                    <div className="hidden sm:block w-16 shrink-0" />
                    <div
                      className="flex-1 grid gap-2 sm:gap-3 text-center"
                      style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}
                    >
                      {chartData.map((pt, idx) => (
                        <span
                          key={`lbl-${pt.label}-${idx}`}
                          className={`text-[11px] transition-colors ${
                            idx === activeBarIndex
                              ? 'text-[#11181C] font-bold'
                              : 'text-[#9BA1A6] font-medium'
                          }`}
                        >
                          {pt.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (4 cols): Accounts Strip + Obsidian Card + Actions + Recent Activity */}
            <div className="lg:col-span-4 space-y-5">
              {/* Accounts Selector Strip */}
              <div className="bg-white border border-[#EAEDEB] rounded-3xl p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#11181C]">
                      Mis Cuentas
                    </h2>
                    <p className="text-[11px] text-[#687076]">
                      Selecciona una cuenta para ver su tarjeta
                    </p>
                  </div>
                  {onNavigateToAccounts && (
                    <button
                      type="button"
                      onClick={onNavigateToAccounts}
                      className="text-xs font-semibold text-[#11181C] hover:underline cursor-pointer"
                    >
                      Gestionar
                    </button>
                  )}
                </div>

                {accounts.length === 0 ? (
                  <button
                    type="button"
                    onClick={onNavigateToAccounts}
                    className="w-full py-3 rounded-2xl bg-[#F6F8F7] hover:bg-[#ECEFED] text-xs font-semibold text-[#687076] cursor-pointer"
                  >
                    + Agregar primera cuenta
                  </button>
                ) : (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                    {accounts.slice(0, 5).map((acc, idx) => {
                      const isSelected = idx === selectedAccountIndex % accounts.length;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setSelectedAccountIndex(idx)}
                          className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                        >
                          <div
                            className={`w-11 h-11 rounded-full flex items-center justify-center text-xs font-extrabold transition-all ${
                              isSelected
                                ? 'bg-[#11181C] text-[#A3F732] ring-2 ring-[#A3F732] ring-offset-2'
                                : 'bg-[#F3F5F4] text-[#11181C] group-hover:bg-[#E7EAE8]'
                            }`}
                          >
                            {acc.name.slice(0, 2).toUpperCase()}
                          </div>
                          <span
                            className={`text-[10px] max-w-[54px] truncate ${
                              isSelected ? 'font-bold text-[#11181C]' : 'text-[#687076]'
                            }`}
                          >
                            {acc.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Obsidian Card + Primary Actions */}
              <div className="bg-white border border-[#EAEDEB] rounded-3xl p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4">
                <div
                  onClick={() => {
                    if (accounts.length > 1) {
                      setSelectedAccountIndex((prev) => (prev + 1) % accounts.length);
                    }
                  }}
                  className="rounded-2xl bg-[#11181C] text-white p-5 relative overflow-hidden cursor-pointer select-none shadow-md"
                >
                  <div
                    className="absolute -top-14 -left-14 w-44 h-44 rounded-full pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(163,247,50,0.34) 0%, transparent 70%)',
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between mb-6">
                    <div className="w-8 h-6 rounded-md bg-white/15 flex items-center justify-center">
                      <Cpu className="w-4 h-4 text-[#A3F732]" />
                    </div>
                    <span className="text-xs font-bold tracking-wider uppercase text-white/80">
                      {activeAccount?.type || 'CAUDAL'}
                    </span>
                  </div>

                  <div className="relative z-10 font-mono text-sm tracking-widest text-white/90 mb-5">
                    •••• •••• {activeAccount?.id ? activeAccount.id.slice(-4).toUpperCase() : '7835'}
                  </div>

                  <div className="relative z-10 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#9BA1A6]">Cuenta activa</p>
                      <p className="text-xs font-bold text-white truncate">
                        {activeAccount?.name || 'Cuenta Principal'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-[#9BA1A6]">Saldo</p>
                      <p className="text-sm font-extrabold text-[#A3F732] tabular-nums">
                        {format(activeAccount?.balance ?? currentBalance, activeAccount?.currency)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Primary Pill Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenIncomeModal}
                    className="py-2.5 px-4 rounded-full bg-[#A3F732] hover:bg-[#92E81E] active:scale-[0.98] text-[#0F1705] text-xs font-bold transition-all cursor-pointer"
                  >
                    + Ingreso
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTransferModalOpen(true)}
                    className="py-2.5 px-4 rounded-full bg-[#F3F5F4] hover:bg-[#E7EAE8] active:scale-[0.98] text-[#11181C] text-xs font-semibold transition-all cursor-pointer"
                  >
                    Transferir
                  </button>
                </div>

                {/* Quick Actions Row */}
                <div>
                  <p className="text-xs font-bold text-[#11181C] mb-2.5">
                    Acciones rápidas
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleOpenExpenseModal}
                      className="bg-[#F6F8F7] hover:bg-[#ECEFED] rounded-2xl py-3 px-2 flex flex-col items-center justify-center gap-1.5 text-[#11181C] transition-colors cursor-pointer"
                    >
                      <ArrowUpRight className="w-4 h-4 text-rose-500" />
                      <span className="text-[11px] font-semibold">Gasto</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenVoiceAI?.()}
                      className="bg-[#F6F8F7] hover:bg-[#ECEFED] rounded-2xl py-3 px-2 flex flex-col items-center justify-center gap-1.5 text-[#11181C] transition-colors cursor-pointer"
                    >
                      <Mic className="w-4 h-4 text-[#11181C]" />
                      <span className="text-[11px] font-semibold">Voz IA</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigateToHistory?.()}
                      className="bg-[#F6F8F7] hover:bg-[#ECEFED] rounded-2xl py-3 px-2 flex flex-col items-center justify-center gap-1.5 text-[#11181C] transition-colors cursor-pointer"
                    >
                      <History className="w-4 h-4 text-[#11181C]" />
                      <span className="text-[11px] font-semibold">Historial</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Compact Recent Activity */}
              <div className="bg-white border border-[#EAEDEB] rounded-3xl p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-[#11181C]">
                    Actividad reciente
                  </h2>
                  {onNavigateToHistory && (
                    <button
                      type="button"
                      onClick={onNavigateToHistory}
                      className="text-xs font-semibold text-[#687076] hover:text-[#11181C] inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Ver todo</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {recentTransactions.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#9BA1A6]">
                    {searchQuery
                      ? 'Sin resultados para esa búsqueda.'
                      : 'Aún no hay movimientos registrados.'}
                  </div>
                ) : (
                  <div className="divide-y divide-[#F1F3F2]">
                    {recentTransactions.map((tx) => {
                      const isIncome = tx.type === 'INCOME';
                      const isTransfer = tx.type === 'TRANSFER';
                      return (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() => handleViewDetail(tx)}
                          className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8F7] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                isIncome
                                  ? 'bg-[#ECFCCB] text-[#3F6212]'
                                  : isTransfer
                                  ? 'bg-sky-50 text-sky-600'
                                  : 'bg-[#F3F5F4] text-[#11181C]'
                              }`}
                            >
                              {isIncome ? (
                                <ArrowDownLeft className="w-4 h-4" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#11181C] truncate">
                                {tx.description || tx.category?.name || 'Movimiento'}
                              </p>
                              <p className="text-[11px] text-[#9BA1A6] truncate">
                                {tx.date}
                                {tx.category?.name ? ` · ${tx.category.name}` : ''}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-xs font-bold tabular-nums shrink-0 ${
                              isIncome
                                ? 'text-[#16A34A]'
                                : isTransfer
                                ? 'text-sky-600'
                                : 'text-[#11181C]'
                            }`}
                          >
                            {isIncome ? '+' : isTransfer ? '' : '-'}
                            {format(tx.amount, tx.account?.currency)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
        )}
      </div>

      {/* Transfer Modal */}
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => {
          setIsTransferModalOpen(false);
          loadData();
        }}
        accounts={accounts as any}
      />

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={detailTx}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailTx(null);
        }}
        onEdit={(tx) => {
          setIsDetailOpen(false);
          handleEditTransaction(tx);
        }}
      />

      {/* Create / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTransaction}
        categories={categories}
        accounts={accounts}
        initialTransaction={editingTx}
        defaultType={modalType}
        onCategoryCreated={(newCat) => setCategories((prev) => [...prev, newCat])}
      />
    </>
  );
};
