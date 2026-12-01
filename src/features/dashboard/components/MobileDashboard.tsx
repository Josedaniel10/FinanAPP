import React, { useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import {
  Transaction,
  Account,
  FinancialSummary,
} from '../../transactions/types';
import { Budget } from '../../budgets/types';
import {
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  AlertTriangle,
  ChevronRight,
  Mic,
  Cpu,
} from 'lucide-react';
import { NotificationsModal, NotificationItem } from '../../../shared/components/NotificationsModal';
import { MobileDashboardSkeleton } from '../../../shared/components/PageSkeletons';

export interface MobileDashboardProps {
  summary: FinancialSummary | null;
  transactions: Transaction[];
  accounts: Account[];
  budgets: Budget[];
  isLoading?: boolean;
  onDeposit?: () => void;
  onWithdraw?: () => void;
  onTransfer?: () => void;
  onOpenIncome?: () => void;
  onOpenExpense?: () => void;
  onOpenTransfer?: () => void;
  onViewTransaction?: (tx: Transaction) => void;
  onSelectTransaction?: (tx: Transaction) => void;
  onNavigateToHistory?: () => void;
  onViewAllTransactions?: () => void;
  onNavigateToAccounts?: () => void;
  onNavigateToBudgets?: () => void;
  onNavigateToProfile?: () => void;
  onOpenVoiceAI?: () => void;
}

export const MobileDashboard: React.FC<MobileDashboardProps> = ({
  summary,
  transactions,
  accounts,
  budgets,
  isLoading = false,
  onDeposit,
  onWithdraw,
  onTransfer,
  onOpenIncome,
  onOpenExpense,
  onOpenTransfer,
  onViewTransaction,
  onSelectTransaction,
  onNavigateToHistory,
  onViewAllTransactions,
  onNavigateToBudgets,
  onNavigateToProfile,
  onOpenVoiceAI,
}) => {
  const { user } = useAuth();
  const { format } = useCurrency();

  const [activeAccountIndex, setActiveAccountIndex] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  if (isLoading) {
    return <MobileDashboardSkeleton />;
  }

  const handleIncome = onDeposit || onOpenIncome || (() => {});
  const handleExpense = onWithdraw || onOpenExpense || (() => {});
  const handleTransfer = onTransfer || onOpenTransfer || (() => {});
  const handleView = onSelectTransaction || onViewTransaction || (() => {});
  const handleAll = onViewAllTransactions || onNavigateToHistory;

  const currentBalance = summary?.currentBalance ?? 0;
  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;

  const primaryAccount =
    accounts.length > 0 ? accounts[activeAccountIndex % accounts.length] : null;

  const exceededBudgets = budgets.filter((b) => b.percentage >= 100);
  const warningBudgets = budgets.filter((b) => b.percentage >= 80 && b.percentage < 100);
  const hasAlerts = exceededBudgets.length > 0 || warningBudgets.length > 0;

  const notifications: NotificationItem[] = [
    ...exceededBudgets.map((b, i) => ({
      id: `alert-exceeded-${i}`,
      type: 'DANGER' as const,
      title: `Límite Superado: ${b.category?.name || 'Presupuesto'}`,
      message: `Has consumido el ${b.percentage}% de tu presupuesto fijado en esta categoría.`,
      time: 'Crítico',
    })),
    ...warningBudgets.map((b, i) => ({
      id: `alert-warning-${i}`,
      type: 'WARNING' as const,
      title: `Alerta 80%: ${b.category?.name || 'Presupuesto'}`,
      message: `Estás cerca del límite (${b.percentage}% gastado en este periodo).`,
      time: 'Atención',
    })),
    {
      id: 'alert-system',
      type: 'SUCCESS' as const,
      title: 'Cuentas Sincronizadas',
      message: `Tus ${accounts.length} cuenta(s) están actualizadas.`,
      time: 'Al día',
    },
  ];

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  const formatShortDate = (dateStr?: string) => {
    if (!dateStr) return 'Hoy';
    try {
      const d = new Date(dateStr);
      const now = new Date();
      if (d.toDateString() === now.toDateString()) {
        return `Hoy, ${d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
      }
      return d.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const monthlyDeltaText =
    totalIncome > 0
      ? `${totalExpenses <= totalIncome ? '↗' : '↘'} ${Math.round(((totalIncome - totalExpenses) / (totalIncome || 1)) * 100)}% flujo neto`
      : '↗ Saldo al día';

  const handleNextAccount = () => {
    if (accounts.length > 1) {
      setActiveAccountIndex((prev) => (prev + 1) % accounts.length);
    }
  };

  return (
    <div className="w-full space-y-5 pb-6">
      {/* 1. OBSIDIAN HERO CARD */}
      <div className="relative rounded-[2rem] bg-[#11181C] text-white pt-5 pb-5 px-5 shadow-xl overflow-hidden select-none">
        <div
          className="absolute -top-20 -left-16 w-64 h-64 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(163,247,50,0.22) 0%, transparent 70%)',
          }}
        />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onNavigateToProfile}
            className="flex items-center gap-2.5 p-1 rounded-full cursor-pointer active:scale-95 transition-transform"
            aria-label="Abrir perfil de usuario"
          >
            <div className="w-9 h-9 rounded-full bg-[#A3F732] text-[#0F1705] font-extrabold text-xs flex items-center justify-center">
              {userInitial}
            </div>
            <div className="text-left">
              <span className="text-[10px] text-[#9BA1A6] block leading-tight">
                Hola,
              </span>
              <span className="text-xs font-bold text-white block leading-tight">
                {user?.name?.split(' ')[0]}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsNotificationsOpen(true)}
            className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/15 active:scale-95 flex items-center justify-center relative cursor-pointer transition-all"
            aria-label="Ver notificaciones y alertas"
          >
            <Bell className="w-4.5 h-4.5 text-white" />
            {hasAlerts && (
              <span className="w-2 h-2 rounded-full bg-[#A3F732] absolute top-2.5 right-2.5" />
            )}
          </button>
        </div>

        {/* Balance */}
        <div className="relative z-10 text-center my-3">
          <p className="text-[11px] font-medium text-[#9BA1A6]">Balance Total</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-white mt-1">
            {format(currentBalance)}
          </h1>
          <div className="mt-2 flex justify-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[11px] text-[#A3F732] font-semibold">
              {monthlyDeltaText}
            </span>
          </div>
        </div>

        {/* Active Account Sub-card */}
        <div
          onClick={handleNextAccount}
          className="relative z-10 mt-5 rounded-2xl p-4 bg-white/10 backdrop-blur-md border border-white/10 text-white cursor-pointer active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center justify-between text-xs mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#A3F732]" />
              <span className="font-bold">
                {primaryAccount?.name || 'Cuenta Principal'}
              </span>
            </div>
            <span className="tabular-nums text-xs font-extrabold text-[#A3F732]">
              {format(primaryAccount?.balance ?? currentBalance, primaryAccount?.currency)}
            </span>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] text-white/70">
            <span>
              •••• {primaryAccount?.id ? primaryAccount.id.slice(-4).toUpperCase() : '7835'}
            </span>
            <span>{primaryAccount?.type || 'CAUDAL'}</span>
          </div>
        </div>

        {accounts.length > 1 && (
          <div className="relative z-10 flex items-center justify-center gap-1.5 mt-2.5">
            {accounts.slice(0, 5).map((acc, idx) => (
              <div
                key={acc.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeAccountIndex % accounts.length
                    ? 'w-4 bg-[#A3F732]'
                    : 'w-1.5 bg-white/25'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. QUICK ACTIONS BAR */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleIncome}
            className="flex-1 min-h-[48px] h-12 px-4 rounded-full bg-[#A3F732] hover:bg-[#92E81E] text-[#0F1705] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
            <span>Ingreso</span>
          </button>

          <button
            type="button"
            onClick={handleTransfer}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-white border border-[#EAEDEB] text-[#11181C] flex items-center justify-center cursor-pointer active:scale-95 transition-all shrink-0"
            aria-label="Transferir saldo entre cuentas"
          >
            <ArrowLeftRight className="w-4 h-4 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={handleExpense}
            className="flex-1 min-h-[48px] h-12 px-4 rounded-full bg-white border border-[#EAEDEB] text-[#11181C] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <ArrowUpRight className="w-4 h-4 text-rose-500 stroke-[2.5]" />
            <span>Gasto</span>
          </button>
        </div>

        {onOpenVoiceAI && (
          <button
            type="button"
            onClick={onOpenVoiceAI}
            className="w-full min-h-[44px] h-11 px-4 rounded-full bg-[#11181C] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
          >
            <Mic className="w-4 h-4 text-[#A3F732]" />
            <span>Registrar por voz</span>
          </button>
        )}
      </div>

      {/* 3. BUDGET ALERT */}
      {hasAlerts && (
        <div
          onClick={onNavigateToBudgets}
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition-all ${
            exceededBudgets.length > 0
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle
              className={`w-4 h-4 shrink-0 ${
                exceededBudgets.length > 0 ? 'text-rose-600' : 'text-amber-600'
              }`}
            />
            <p className="text-xs font-bold truncate">
              {exceededBudgets.length > 0
                ? `Límite superado en ${exceededBudgets[0]?.category?.name || 'Presupuesto'}`
                : 'Atención: Presupuesto al 80%+'}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50 shrink-0" />
        </div>
      )}

      {/* 4. RECENT TRANSACTIONS */}
      <div className="bg-white rounded-3xl p-4 border border-[#EAEDEB]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#11181C]">
            Movimientos recientes
          </h2>
          {handleAll && (
            <button
              type="button"
              onClick={handleAll}
              className="text-xs font-semibold text-[#687076] hover:text-[#11181C] cursor-pointer"
            >
              Ver todos
            </button>
          )}
        </div>

        {transactions.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-xs font-semibold text-[#11181C]">Sin movimientos</p>
            <p className="text-[11px] text-[#9BA1A6] mt-1">
              Usa los botones superiores para empezar.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F3F2]">
            {transactions.slice(0, 5).map((tx) => {
              const isIncome = tx.type === 'INCOME';
              const isTransfer = tx.type === 'TRANSFER';

              return (
                <div
                  key={tx.id}
                  onClick={() => handleView(tx)}
                  className="py-3 flex items-center justify-between gap-3 active:bg-[#F6F8F7] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        isIncome
                          ? 'bg-[#ECFCCB] text-[#3F6212]'
                          : isTransfer
                          ? 'bg-sky-50 text-sky-600'
                          : 'bg-[#F3F5F4] text-[#11181C]'
                      }`}
                    >
                      {tx.category?.name
                        ? tx.category.name.charAt(0).toUpperCase()
                        : isIncome
                        ? '+'
                        : '-'}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#11181C] truncate">
                        {tx.description || tx.category?.name || (isIncome ? 'Ingreso' : 'Gasto')}
                      </p>
                      <p className="text-[11px] text-[#9BA1A6] truncate mt-0.5">
                        {formatShortDate(tx.date)}
                        {tx.account?.name ? ` · ${tx.account.name}` : ''}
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
                </div>
              );
            })}
          </div>
        )}
      </div>

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        items={notifications}
      />
    </div>
  );
};
