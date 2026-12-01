import React, { useState } from 'react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useUIStore, AppTab } from '../../stores/uiStore';
import { Bell, Mic, Wallet } from 'lucide-react';
import { NotificationsModal } from './NotificationsModal';

interface AppHeaderProps {
  onOpenProfile: () => void;
  onOpenVoiceAI?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onOpenProfile, onOpenVoiceAI }) => {
  const { user } = useAuth();
  const { activeTab, setActiveTab } = useUIStore();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const tabLabels: Record<AppTab, string> = {
    dashboard: 'Dashboard',
    history: 'Movimientos',
    accounts: 'Cuentas',
    categories: 'Categorías',
    budgets: 'Presupuestos',
    savings: 'Metas de Ahorro',
    reports: 'Reportes',
    admin: 'Administración',
    profile: 'Mi Perfil',
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <>
      <header
        className={`sticky top-0 z-30 shrink-0 h-14 md:h-16 bg-[#F6F8F7]/85 backdrop-blur-md items-center justify-between select-none ${
          activeTab === 'dashboard' ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* MOBILE VIEW (md:hidden) */}
        <div className="flex md:hidden items-center justify-between w-full gap-2 px-4 sm:px-6">
          <button
            type="button"
            onClick={onOpenProfile}
            className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
            aria-label="Abrir mi perfil"
          >
            <div className="w-8.5 h-8.5 rounded-full bg-[#11181C] text-[#A3F732] font-bold text-xs flex items-center justify-center">
              {userInitial}
            </div>
          </button>

          <h2 className="text-sm font-bold text-[#11181C] tracking-tight text-center truncate flex-1">
            {tabLabels[activeTab] || 'Caudal'}
          </h2>

          <button
            type="button"
            onClick={() => setIsNotifOpen(true)}
            className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
            aria-label="Ver notificaciones"
          >
            <div className="w-8.5 h-8.5 rounded-full bg-white border border-[#EAEDEB] text-[#11181C] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* DESKTOP VIEW: Minimalist Left Brand + Right Utilities (Navigation lives in Left Rail) */}
        <div className="hidden md:flex items-center justify-between w-full gap-8 max-w-[1440px] mx-auto px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#A3F732] text-[#0F1705] flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
              <Wallet className="w-[18px] h-[18px] stroke-[2.2]" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#11181C]">
              Caudal
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenVoiceAI && (
              <button
                type="button"
                onClick={onOpenVoiceAI}
                title="Registro por voz"
                aria-label="Registro por voz"
                className="w-9 h-9 rounded-full bg-white border border-[#EAEDEB] hover:border-[#D7DDD9] text-[#11181C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsNotifOpen(true)}
              title="Notificaciones"
              aria-label="Ver notificaciones"
              className="w-9 h-9 rounded-full bg-white border border-[#EAEDEB] hover:border-[#D7DDD9] text-[#11181C] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              title={user?.name || 'Mi Perfil'}
              aria-label="Abrir mi perfil"
              className={`w-9 h-9 rounded-full font-extrabold text-xs flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#A3F732] text-[#0F1705] ring-2 ring-[#11181C]'
                  : 'bg-[#11181C] text-[#A3F732]'
              }`}
            >
              {userInitial}
            </button>
          </div>
        </div>
      </header>

      <NotificationsModal
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
      />
    </>
  );
};
