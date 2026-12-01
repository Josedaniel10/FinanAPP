import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../auth/hooks/useAuth';
import { authService } from '../../auth/services/auth.service';
import { useAccountsQuery } from '../../accounts/hooks/useAccountsQuery';
import { useSavingsGoalsQuery } from '../../savings/hooks/useSavingsQuery';
import {
  User,
  ShieldCheck,
  Mail,
  Calendar,
  Lock,
  LogOut,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  PiggyBank,
  Wallet,
  UserCheck,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { DSButton, DSInput, DSCard, DSSkeleton } from '../../../design-system';
import { showToast } from '../../../stores/toastStore';
import { useUIStore } from '../../../stores/uiStore';
import { POPULAR_CURRENCIES, getCurrencyInfo } from '../../../shared/constants/currencies';
import { useQueryClient } from '@tanstack/react-query';
import { Coins } from 'lucide-react';

export const UserProfileView: React.FC = () => {
  const { user, logout, refreshUser, setUser } = useAuth();
  const { setActiveTab } = useUIStore();
  const queryClient = useQueryClient();
  const { data: accounts = [], isLoading: isLoadingAccounts } = useAccountsQuery();
  const { data: savingsGoals = [], isLoading: isLoadingSavings } = useSavingsGoalsQuery();

  // Name update form
  const [name, setName] = useState(user?.name || '');
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Currency preference form
  const [preferredCurrency, setPreferredCurrency] = useState(user?.preferredCurrency || 'USD');
  const [isUpdatingCurrency, setIsUpdatingCurrency] = useState(false);

  // Password update form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleUpdateCurrency = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingCurrency(true);
    try {
      const res = await authService.updateProfile({ preferredCurrency });
      if (res.data?.user) {
        setUser(res.data.user);
      } else {
        await refreshUser();
      }
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['financial-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      showToast({
        type: 'success',
        message: `Moneda principal actualizada exitosamente a ${preferredCurrency}.`,
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        message: err.message || 'Error al actualizar la moneda.',
      });
    } finally {
      setIsUpdatingCurrency(false);
    }
  };

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast({ type: 'warning', message: 'El nombre no puede estar vacío.' });
      return;
    }
    setIsUpdatingName(true);
    try {
      await authService.updateProfile(name.trim());
      await refreshUser();
      showToast({ type: 'success', message: 'Nombre de usuario actualizado con éxito.' });
    } catch (err: any) {
      showToast({ type: 'error', message: err.message || 'Error al actualizar el nombre.' });
    } finally {
      setIsUpdatingName(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast({ type: 'warning', message: 'Ingresa tu contraseña actual.' });
      return;
    }
    if (newPassword.length < 6) {
      showToast({ type: 'warning', message: 'La nueva contraseña debe tener al menos 6 caracteres.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({ type: 'warning', message: 'Las nuevas contraseñas no coinciden.' });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast({ type: 'success', message: 'Contraseña actualizada con éxito.' });
    } catch (err: any) {
      showToast({ type: 'error', message: err.message || 'Error al cambiar contraseña.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Reciente';

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="w-full space-y-6 max-w-4xl mx-auto"
    >
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#687076] hover:text-[#11181C] transition-colors cursor-pointer py-1.5 px-3 rounded-full hover:bg-[#F3F5F4]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Dashboard</span>
        </button>
        <span className="text-xs text-[#3F6212] bg-[#ECFCCB] px-3 py-1 rounded-full font-semibold">
          Cuenta Verificada
        </span>
      </div>

      {/* Main Profile Hero Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-3xl bg-[#11181C] text-[#A3F732] font-bold text-4xl flex items-center justify-center">
              {userInitial}
            </div>
            {user?.role === 'ADMIN' && (
              <div
                className="absolute -bottom-2 -right-2 bg-[#A3F732] text-[#0F1705] p-1.5 rounded-xl border-2 border-white"
                title="Cuenta Administradora"
              >
                <ShieldCheck className="w-4 h-4" />
              </div>
            )}
          </div>

          {/* User Details */}
          <div className="flex-1 text-center sm:text-left space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h1 className="text-2xl font-bold text-[#11181C] tracking-tight">
                {user?.name}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold self-center sm:self-auto ${
                  user?.role === 'ADMIN'
                    ? 'bg-[#ECFCCB] text-[#3F6212]'
                    : 'bg-[#F3F5F4] text-[#687076]'
                }`}
              >
                {user?.role === 'ADMIN' ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Administrador del Sistema</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Usuario Estándar</span>
                  </>
                )}
              </span>
            </div>

            <p className="text-sm text-[#687076] flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-4 h-4 text-[#9BA1A6]" />
              <span>{user?.email}</span>
            </p>

            <p className="text-xs text-[#9BA1A6] flex items-center justify-center sm:justify-start gap-1.5 pt-1">
              <Calendar className="w-3.5 h-3.5 text-[#9BA1A6]" />
              <span>Miembro activo desde {formattedDate}</span>
            </p>
          </div>
        </div>

        {/* User Account Snapshot Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#F3F5F4]">
          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-[#687076] text-xs mb-1">
              <CreditCard className="w-3.5 h-3.5 text-[#11181C]" />
              <span>Cuentas</span>
            </div>
            {isLoadingAccounts ? (
              <DSSkeleton className="h-6 w-20 mt-1" variant="text" />
            ) : (
              <p className="text-lg font-bold text-[#11181C] tabular-nums">
                {accounts.length} <span className="text-xs font-normal text-[#9BA1A6]">activas</span>
              </p>
            )}
          </div>

          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-[#687076] text-xs mb-1">
              <PiggyBank className="w-3.5 h-3.5 text-[#3F6212]" />
              <span>Metas Ahorro</span>
            </div>
            {isLoadingSavings ? (
              <DSSkeleton className="h-6 w-20 mt-1" variant="text" />
            ) : (
              <p className="text-lg font-bold text-[#11181C] tabular-nums">
                {savingsGoals.length} <span className="text-xs font-normal text-[#9BA1A6]">metas</span>
              </p>
            )}
          </div>

          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-[#687076] text-xs mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>Estado</span>
            </div>
            <p className="text-sm font-bold text-[#16A34A] mt-0.5">
              Verificado & Activo
            </p>
          </div>

          <div className="bg-[#F6F8F7] p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-[#687076] text-xs mb-1">
              <Lock className="w-3.5 h-3.5 text-[#11181C]" />
              <span>Seguridad</span>
            </div>
            <p className="text-sm font-bold text-[#11181C] mt-0.5">
              Sesión Encriptada
            </p>
          </div>
        </div>
      </div>

      {/* Currency Preference Section */}
      <div className="bg-white rounded-3xl p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#11181C]">
            <Coins className="w-5 h-5 text-[#16A34A]" />
            <h3 className="font-bold text-base">Moneda Principal Preferida</h3>
          </div>
          <span className="text-xs text-[#687076]">
            Adaptación global para formularios, balances y reportes
          </span>
        </div>
        <p className="text-xs text-[#687076]">
          Elige la divisa por defecto que Caudal utilizará para presentar tus saldos totales,
          crear nuevas transacciones, calcular presupuestos y generar resúmenes financieros.
        </p>

        <form onSubmit={handleUpdateCurrency} className="space-y-4 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {POPULAR_CURRENCIES.map((c) => {
              const isSelected = preferredCurrency === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setPreferredCurrency(c.code)}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'border-[#11181C] bg-[#ECFCCB] text-[#0F1705] ring-2 ring-[#A3F732]/50 font-bold'
                      : 'border-[#EAEDEB] hover:border-[#D0D7D4] hover:bg-[#F6F8F7] text-[#11181C]'
                  }`}
                >
                  <span className="text-2xl" role="img" aria-label={c.name}>
                    {c.flag}
                  </span>
                  <div className="text-xs leading-tight min-w-0 w-full">
                    <span className="font-bold block truncate">{c.country}</span>
                    <span className="text-[#687076] font-mono text-[11px] block">
                      {c.code} · {c.symbol}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#F3F5F4]">
            <div className="text-xs text-[#687076] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#A3F732]" />
              <span>
                Moneda seleccionada:{' '}
                <strong className="text-[#11181C] font-bold">
                  {getCurrencyInfo(preferredCurrency).name} ({getCurrencyInfo(preferredCurrency).code} -{' '}
                  {getCurrencyInfo(preferredCurrency).symbol})
                </strong>
              </span>
            </div>

            <DSButton
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isUpdatingCurrency}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Guardar Moneda Preferida
            </DSButton>
          </div>
        </form>
      </div>

      {/* Account Settings Forms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Info Form */}
        <div className="bg-white rounded-3xl p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4">
          <div className="flex items-center gap-2 text-[#11181C]">
            <User className="w-5 h-5 text-[#11181C]" />
            <h3 className="font-bold text-base">Información Personal</h3>
          </div>
          <p className="text-xs text-[#687076]">
            Modifica tu nombre visible en la plataforma y reportes financieros.
          </p>

          <form onSubmit={handleUpdateName} className="space-y-4">
            <DSInput
              label="Nombre Completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre completo"
            />

            <div>
              <label className="block text-xs font-semibold text-[#11181C] mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#EAEDEB] bg-[#F3F5F4] text-[#687076] text-xs cursor-not-allowed select-none"
              />
              <p className="text-[10px] text-[#9BA1A6] mt-1">
                El correo electrónico está vinculado a tu cuenta y no puede modificarse.
              </p>
            </div>

            <DSButton
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              isLoading={isUpdatingName}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Guardar Cambios
            </DSButton>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white rounded-3xl p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4">
          <div className="flex items-center gap-2 text-[#11181C]">
            <KeyRound className="w-5 h-5 text-[#11181C]" />
            <h3 className="font-bold text-base">Seguridad & Contraseña</h3>
          </div>
          <p className="text-xs text-[#687076]">
            Actualiza tus credenciales de acceso para mantener la cuenta resguardada.
          </p>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <DSInput
              label="Contraseña Actual"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
            />

            <DSInput
              label="Nueva Contraseña"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
            />

            <DSInput
              label="Confirmar Nueva Contraseña"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la nueva contraseña"
            />

            <DSButton
              type="submit"
              variant="outline"
              size="md"
              className="w-full"
              isLoading={isUpdatingPassword}
              leftIcon={<Lock className="w-4 h-4 text-[#11181C]" />}
            >
              Actualizar Contraseña
            </DSButton>
          </form>
        </div>
      </div>

      {/* Dedicated Logout Section (Transferred from header) */}
      <div className="bg-rose-50/70 border border-rose-200 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <LogOut className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-rose-950">
              Cerrar Sesión Segura
            </h4>
            <p className="text-xs text-rose-700/90 mt-0.5">
              Finaliza la sesión actual en este navegador. Tus cuentas, metas y movimientos permanecerán seguros y respaldados.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            showToast({ type: 'info', message: 'Has cerrado sesión exitosamente.' });
            logout();
          }}
          className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer shrink-0 min-h-[44px]"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </motion.div>
  );
};
