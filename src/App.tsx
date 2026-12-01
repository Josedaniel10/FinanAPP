import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import { useAuth } from './features/auth/hooks/useAuth';
import { useAuthStore } from './stores/authStore';
import { useUIStore } from './stores/uiStore';
import { LoginForm } from './features/auth/components/LoginForm';
import { RegisterForm } from './features/auth/components/RegisterForm';
import { Sidebar } from './shared/components/Sidebar';
import { AppHeader } from './shared/components/AppHeader';
import { BottomNavBar } from './shared/components/BottomNavBar';
import {
  AppShellSkeleton,
  DesktopDashboardSkeleton,
  HistoryListSkeleton,
  AccountsGridSkeleton,
  BudgetsGridSkeleton,
  SavingsGridSkeleton,
  ReportsContentSkeleton,
  CategoriesGridSkeleton,
  AdminUsersListSkeleton,
} from './shared/components/PageSkeletons';
import { DSFab, DSToastContainer } from './design-system';
import { TransactionModal } from './features/transactions/components/TransactionModal';
import { useAccountsQuery } from './features/accounts/hooks/useAccountsQuery';
import { useCategoriesQuery } from './features/categories/hooks/useCategoriesQuery';
import { useCreateTransactionMutation } from './features/transactions/hooks/useTransactionsQuery';
import { CreateTransactionPayload } from './features/transactions/types';
import { Wallet, Plus } from 'lucide-react';

const WelcomeDashboard = lazy(() =>
  import('./features/dashboard/components/WelcomeDashboard').then((m) => ({
    default: m.WelcomeDashboard,
  }))
);
const FinancialHistoryView = lazy(() =>
  import('./features/transactions/components/FinancialHistoryView').then((m) => ({
    default: m.FinancialHistoryView,
  }))
);
const BudgetsView = lazy(() =>
  import('./features/budgets/components/BudgetsView').then((m) => ({
    default: m.BudgetsView,
  }))
);
const CategoriesView = lazy(() =>
  import('./features/categories/components/CategoriesView').then((m) => ({
    default: m.CategoriesView,
  }))
);
const AccountsView = lazy(() =>
  import('./features/accounts/components/AccountsView').then((m) => ({
    default: m.AccountsView,
  }))
);
const SavingsView = lazy(() =>
  import('./features/savings/components/SavingsView').then((m) => ({
    default: m.SavingsView,
  }))
);
const ReportsView = lazy(() =>
  import('./features/reports/components/ReportsView').then((m) => ({
    default: m.ReportsView,
  }))
);
const AdminUsersView = lazy(() =>
  import('./features/admin/components/AdminUsersView').then((m) => ({
    default: m.AdminUsersView,
  }))
);
const UserProfileView = lazy(() =>
  import('./features/profile/components/UserProfileView').then((m) => ({
    default: m.UserProfileView,
  }))
);
const OnboardingModal = lazy(() =>
  import('./features/onboarding/components/OnboardingModal').then((m) => ({
    default: m.OnboardingModal,
  }))
);
const VoiceTransactionModal = lazy(() =>
  import('./features/transactions/components/VoiceTransactionModal').then((m) => ({
    default: m.VoiceTransactionModal,
  }))
);

const MainAppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const { activeTab, setActiveTab } = useUIStore();

  // Quick Mobile Transaction FAB & Voice AI State
  const [isFabModalOpen, setIsFabModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [prefilledVoiceTx, setPrefilledVoiceTx] = useState<Partial<CreateTransactionPayload> | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const { data: accounts = [] } = useAccountsQuery(Boolean(user));
  const { data: categories = [] } = useCategoriesQuery(Boolean(user));
  const createTxMutation = useCreateTransactionMutation();

  useEffect(() => {
    useAuthStore.getState().initialize();
  }, []);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [activeTab]);

  if (isLoading) {
    return <AppShellSkeleton />;
  }

  if (user) {
    return (
      <div className="min-h-screen md:h-screen md:overflow-hidden overflow-x-clip caudal-ambient-bg text-[#11181C] flex flex-col selection:bg-[#A3F732] selection:text-[#0F1705]">
        {/* Top Clean Header */}
        <AppHeader
          onOpenProfile={() => setActiveTab('profile')}
          onOpenVoiceAI={() => setIsVoiceModalOpen(true)}
        />

        {/* Body Shell: Locked Floating Left Rail + Independently Scrollable Workspace */}
        <div className="flex-1 min-h-0 flex w-full max-w-[1440px] mx-auto md:px-6 lg:px-8">
          <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

          <main
            ref={mainRef}
            className="flex-1 min-w-0 md:h-full md:overflow-y-auto [scrollbar-gutter:stable] px-4 sm:px-6 md:pl-5 md:pr-2 py-4 sm:py-6 pb-32 sm:pb-36 md:pb-10"
          >
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              className="w-full min-w-0"
            >
              {activeTab === 'dashboard' && (
                <Suspense fallback={<DesktopDashboardSkeleton />}>
                  <WelcomeDashboard
                    onNavigateToHistory={() => setActiveTab('history')}
                    onNavigateToAccounts={() => setActiveTab('accounts')}
                    onNavigateToBudgets={() => setActiveTab('budgets')}
                    onNavigateToSavings={() => setActiveTab('savings')}
                    onNavigateToReports={() => setActiveTab('reports')}
                    onNavigateToProfile={() => setActiveTab('profile')}
                    onOpenVoiceAI={() => setIsVoiceModalOpen(true)}
                  />
                </Suspense>
              )}
              {activeTab === 'history' && (
                <Suspense fallback={<HistoryListSkeleton />}>
                  <FinancialHistoryView onNavigateToDashboard={() => setActiveTab('dashboard')} />
                </Suspense>
              )}
              {activeTab === 'accounts' && (
                <Suspense fallback={<AccountsGridSkeleton />}>
                  <AccountsView />
                </Suspense>
              )}
              {activeTab === 'budgets' && (
                <Suspense fallback={<BudgetsGridSkeleton />}>
                  <BudgetsView />
                </Suspense>
              )}
              {activeTab === 'savings' && (
                <Suspense fallback={<SavingsGridSkeleton />}>
                  <SavingsView />
                </Suspense>
              )}
              {activeTab === 'reports' && (
                <Suspense fallback={<ReportsContentSkeleton />}>
                  <ReportsView />
                </Suspense>
              )}
              {activeTab === 'categories' && (
                <Suspense fallback={<CategoriesGridSkeleton />}>
                  <CategoriesView />
                </Suspense>
              )}
              {activeTab === 'admin' && (
                <Suspense fallback={<AdminUsersListSkeleton />}>
                  <AdminUsersView />
                </Suspense>
              )}
              {activeTab === 'profile' && (
                <Suspense fallback={<DesktopDashboardSkeleton />}>
                  <UserProfileView />
                </Suspense>
              )}
            </motion.div>
          </main>
        </div>

        {/* Floating Action Button (FAB): Mobile Only for secondary tabs */}
        {activeTab !== 'dashboard' && (
          <div className="block md:hidden">
            <DSFab
              onClick={() => setIsFabModalOpen(true)}
              icon={<Plus className="w-6 h-6" />}
              ariaLabel="Registrar nuevo movimiento"
            />
          </div>
        )}

        {/* Quick Add Bottom Sheet / Modal Triggered by FAB on Mobile */}
        <TransactionModal
          isOpen={isFabModalOpen}
          onClose={() => {
            setIsFabModalOpen(false);
            setPrefilledVoiceTx(null);
          }}
          onSave={async (payload) => {
            await createTxMutation.mutateAsync(payload);
          }}
          categories={categories}
          accounts={accounts as any}
          initialTransaction={prefilledVoiceTx}
          defaultType="EXPENSE"
          onOpenVoiceAI={() => {
            setIsFabModalOpen(false);
            setIsVoiceModalOpen(true);
          }}
        />

        {/* Interactive AI Voice Transaction Modal */}
        {isVoiceModalOpen && (
          <Suspense fallback={null}>
            <VoiceTransactionModal
              isOpen={isVoiceModalOpen}
              onClose={() => setIsVoiceModalOpen(false)}
              categories={categories}
              accounts={accounts as any}
              onSaveTransaction={async (payload) => {
                await createTxMutation.mutateAsync(payload);
              }}
              onOpenFullForm={(prefilled) => {
                setPrefilledVoiceTx(prefilled);
                setIsFabModalOpen(true);
              }}
            />
          </Suspense>
        )}

        {/* Fast First-Time Onboarding Modal */}
        {!user.hasCompletedOnboarding && (
          <Suspense fallback={null}>
            <OnboardingModal />
          </Suspense>
        )}

        {/* Non-intrusive Floating Feedback Snackbars/Toasts */}
        <DSToastContainer />

        {/* Mobile Bottom Navigation Bar */}
        <div className="block md:hidden">
          <BottomNavBar activeTab={activeTab} onSelectTab={setActiveTab} />
        </div>
      </div>
    );
  }

  // If not authenticated, render Minimalist Login / Register view
  return (
    <div className="min-h-screen caudal-ambient-bg flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(17,24,28,0.08)] overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-[#EAEDEB]">
        {/* Presentation Column (Desktop/Tablet) */}
        <div className="hidden md:flex md:col-span-5 bg-[#11181C] p-8 text-white flex-col justify-between relative overflow-hidden">
          <div
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(163,247,50,0.22) 0%, transparent 70%)' }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-[#A3F732] flex items-center justify-center text-[#0F1705]">
                <Wallet className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">Caudal</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight leading-snug text-balance">
              Control claro y directo de tu dinero.
            </h1>
            <p className="mt-3 text-[#9BA1A6] text-xs leading-relaxed">
              Registra ingresos, gastos, metas de ahorro y presupuestos sin ruido ni complicaciones.
            </p>
          </div>

          <div className="text-[11px] text-[#687076] relative z-10">
            Caudal · Finanzas Personales
          </div>
        </div>

        {/* Form Column */}
        <div className="p-6 sm:p-8 md:col-span-7 flex flex-col justify-center bg-white">
          <div className="max-w-sm mx-auto w-full">
            <div className="md:hidden flex items-center justify-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-[#A3F732] flex items-center justify-center text-[#0F1705]">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-[#11181C] tracking-tight">
                Caudal
              </span>
            </div>

            <div className="flex p-1 bg-[#F3F5F4] rounded-full mb-6">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 min-h-[42px] py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-white text-[#11181C] shadow-2xs'
                    : 'text-[#687076] hover:text-[#11181C]'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 min-h-[42px] py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-white text-[#11181C] shadow-2xs'
                    : 'text-[#687076] hover:text-[#11181C]'
                }`}
              >
                Registrar Cuenta
              </button>
            </div>

            {authMode === 'login' ? (
              <LoginForm onSwitchToRegister={() => setAuthMode('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setAuthMode('login')} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return <MainAppContent />;
}
