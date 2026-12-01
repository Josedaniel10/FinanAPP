import React from 'react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useUIStore, AppTab } from '../../stores/uiStore';
import {
  Wallet,
  LayoutDashboard,
  History,
  CreditCard,
  Tag,
  Target,
  PiggyBank,
  BarChart3,
  ShieldCheck,
  User,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab }) => {
  const { user, logout } = useAuth();
  const { isSidebarOpen, setSidebarOpen } = useUIStore();
  const isAdmin = user?.role === 'ADMIN';

  const navItems: { id: AppTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'accounts', label: 'Cuentas', icon: CreditCard },
    { id: 'reports', label: 'Reportes', icon: BarChart3 },
    { id: 'budgets', label: 'Presupuestos', icon: Target },
    { id: 'savings', label: 'Metas de Ahorro', icon: PiggyBank },
    { id: 'history', label: 'Movimientos', icon: History },
    { id: 'categories', label: 'Categorías', icon: Tag },
    ...(isAdmin
      ? [{ id: 'admin' as AppTab, label: 'Administración', icon: ShieldCheck }]
      : []),
  ];

  const handleNavClick = (tab: AppTab) => {
    onSelectTab(tab);
    setSidebarOpen(false);
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <>
      {/* Desktop Floating Minimalist Icon Rail (Locked in place across pages) */}
      <aside
        aria-label="Barra lateral de accesos"
        className="hidden md:flex flex-col items-center justify-between py-6 pr-1 h-full shrink-0 z-20 select-none"
      >
        {/* Top Floating Pill: Primary Navigation Icons */}
        <div className="bg-white/95 backdrop-blur-md border border-[#EAEDEB] rounded-full p-2 shadow-[0_2px_12px_rgba(17,24,28,0.04)] flex flex-col items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-[#11181C] text-[#A3F732] shadow-sm'
                    : 'text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] stroke-[2]" />
              </button>
            );
          })}
        </div>

        {/* Bottom Floating Pill: Profile & Sign Out */}
        <div className="bg-white/95 backdrop-blur-md border border-[#EAEDEB] rounded-full p-2 shadow-[0_2px_12px_rgba(17,24,28,0.04)] flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            title="Mi Perfil"
            aria-label="Mi Perfil"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 ${
              activeTab === 'profile'
                ? 'bg-[#11181C] text-[#A3F732] shadow-sm'
                : 'text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4]'
            }`}
          >
            <User className="w-[18px] h-[18px] stroke-[2]" />
          </button>

          <button
            type="button"
            onClick={() => logout()}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#687076] hover:text-rose-600 hover:bg-rose-50 transition-all duration-150 cursor-pointer active:scale-95"
          >
            <LogOut className="w-[18px] h-[18px] stroke-[2]" />
          </button>
        </div>
      </aside>

      {/* Mobile Slide-out Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#11181C]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl z-10 flex flex-col justify-between p-4 animate-in slide-in-from-left duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EAEDEB]">
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className="flex items-center gap-2.5 cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#A3F732] flex items-center justify-center text-[#0F1705]">
                    <Wallet className="w-4.5 h-4.5 stroke-[2.2]" />
                  </div>
                  <span className="text-lg font-extrabold tracking-tight text-[#11181C]">
                    Caudal
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4] rounded-full cursor-pointer"
                  aria-label="Cerrar menú"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#11181C] text-white'
                          : 'text-[#687076] hover:text-[#11181C] hover:bg-[#F3F5F4]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#A3F732]' : ''}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAEDEB] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="flex-1 flex items-center gap-2.5 p-2 rounded-2xl hover:bg-[#F3F5F4] text-left cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#11181C] text-[#A3F732] font-bold text-xs flex items-center justify-center shrink-0">
                  {userInitial}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#11181C] truncate">{user?.name}</p>
                  <p className="text-[11px] text-[#687076] truncate">Mi perfil</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => logout()}
                className="p-2.5 rounded-full text-[#687076] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                aria-label="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
