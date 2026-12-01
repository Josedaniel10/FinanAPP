import React, { useState } from 'react';
import {
  useAdminUsersQuery,
  useAdminStatsQuery,
  useUnlockUserMutation,
  useDeleteUserMutation,
} from '../hooks/useAdminUsersQuery';
import { useAuth } from '../../auth/hooks/useAuth';
import {
  ShieldCheck,
  Users,
  Lock,
  Unlock,
  Search,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  ArrowLeftRight,
  Trash2,
  Crown,
  Info,
} from 'lucide-react';
import { DSButton, DSChip, DSCard, DSModal, DSInput } from '../../../design-system';
import { showToast } from '../../../stores/toastStore';
import { KpiCardsSkeleton, AdminUsersListSkeleton } from '../../../shared/components/PageSkeletons';

export const AdminUsersView: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { data: users = [], isLoading } = useAdminUsersQuery();
  const { data: stats } = useAdminStatsQuery();
  const unlockMutation = useUnlockUserMutation();
  const deleteMutation = useDeleteUserMutation();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'LOCKED' | 'ADMIN'>('ALL');
  const [userToDelete, setUserToDelete] = useState<any | null>(null);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'LOCKED') return u.isLocked;
    if (filter === 'ADMIN') return u.role === 'ADMIN';
    return true;
  });

  const handleUnlock = async (userId: string, email: string) => {
    try {
      await unlockMutation.mutateAsync(userId);
      showToast({
        type: 'success',
        message: `Cuenta de ${email} desbloqueada exitosamente.`,
      });
    } catch {
      showToast({
        type: 'error',
        message: 'No se pudo desbloquear la cuenta.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteMutation.mutateAsync(userToDelete.id);
      showToast({
        type: 'success',
        message: `Usuario ${userToDelete.email} eliminado permanentemente.`,
      });
      setUserToDelete(null);
    } catch (err: any) {
      showToast({
        type: 'error',
        message: err?.message || 'Error al eliminar el usuario.',
      });
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-[26px] font-bold text-[#11181C] tracking-tight">
          Administración de Usuarios
        </h1>
        <p className="text-xs sm:text-sm text-[#687076] mt-0.5">
          Control de acceso, gestión de cuentas y depuración del sistema
        </p>
      </div>

      {/* Sole Administrator Notice Banner */}
      <div className="bg-[#11181C] text-white rounded-3xl p-4 sm:p-5 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#A3F732] text-[#0F1705] flex items-center justify-center shrink-0">
          <Crown className="w-5 h-5" />
        </div>
        <div className="text-xs space-y-0.5 min-w-0">
          <p className="font-bold text-white flex items-center gap-1.5 flex-wrap">
            <span>Administrador Único del Sistema:</span>
            <span className="font-mono bg-[#A3F732] text-[#0F1705] px-2 py-0.5 rounded-full font-bold">
              demo@finanapp.com
            </span>
          </p>
          <p className="text-white/70 leading-relaxed text-[11px]">
            Por directriz de seguridad de Caudal, esta es la única cuenta con privilegios de Administrador. Como admin, puedes gestionar las categorías predeterminadas globales, desbloquear cuentas y eliminar usuarios del sistema.
          </p>
        </div>
      </div>

      {/* Metric Cards Row */}
      {isLoading ? (
        <KpiCardsSkeleton count={4} columnsClass="grid-cols-2 sm:grid-cols-4 gap-3" />
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">Total Usuarios</p>
          <p className="text-xl font-bold tabular-nums text-[#11181C] mt-1">
            {stats?.totalUsers ?? users.length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">Administrador</p>
          <p className="text-xl font-bold tabular-nums text-[#16A34A] mt-1 flex items-center gap-1.5">
            <span>1</span>
            <span className="text-[10px] font-bold bg-[#ECFCCB] text-[#3F6212] px-2 py-0.5 rounded-full">
              Único
            </span>
          </p>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-amber-600">Cuentas Bloqueadas</p>
          <p className="text-xl font-bold tabular-nums text-amber-700 mt-1">
            {users.filter((u) => u.isLocked).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
          <p className="text-[11px] font-medium text-[#687076]">Transacciones Totales</p>
          <p className="text-xl font-bold tabular-nums text-[#11181C] mt-1">
            {stats?.totalTransactions ?? '—'}
          </p>
        </div>
      </div>
      )}

      {/* Search Input */}
      <DSInput
        placeholder="Buscar por nombre o correo..."
        leftIcon={<Search className="w-4 h-4 text-[#9BA1A6]" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <DSChip
          label="Todos los Usuarios"
          isActive={filter === 'ALL'}
          onClick={() => setFilter('ALL')}
          count={users.length}
        />
        <DSChip
          label="Administrador"
          isActive={filter === 'ADMIN'}
          onClick={() => setFilter('ADMIN')}
          icon={<Crown className="w-3.5 h-3.5" />}
          count={users.filter((u) => u.email === 'demo@finanapp.com').length}
        />
        <DSChip
          label="Bloqueados"
          isActive={filter === 'LOCKED'}
          onClick={() => setFilter('LOCKED')}
          icon={<AlertTriangle className="w-3.5 h-3.5" />}
          count={users.filter((u) => u.isLocked).length}
        />
      </div>

      {/* User Cards Feed */}
      {isLoading ? (
        <AdminUsersListSkeleton />
      ) : filteredUsers.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-[#EAEDEB]">
          <p className="text-sm font-semibold text-[#11181C]">Sin usuarios coincidentes</p>
          <p className="text-xs text-[#687076] mt-1">
            No se encontraron usuarios para los filtros seleccionados.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((u) => {
            const isSoleAdmin = u.email === 'demo@finanapp.com';

            return (
              <div
                key={u.id}
                className={`bg-white border rounded-3xl p-4 shadow-[0_1px_2px_rgba(17,24,28,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  isSoleAdmin
                    ? 'border-[#11181C]/20 ring-1 ring-[#A3F732]/40'
                    : 'border-[#EAEDEB] hover:border-[#D0D7D4]'
                }`}
              >
                {/* Left: User Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      isSoleAdmin
                        ? 'bg-[#11181C] text-[#A3F732]'
                        : 'bg-[#F3F5F4] text-[#11181C]'
                    }`}
                  >
                    {isSoleAdmin ? (
                      <Crown className="w-5 h-5" />
                    ) : (
                      u.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#11181C] truncate">{u.name}</p>
                      {isSoleAdmin ? (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212] flex items-center gap-1">
                          <Crown className="w-3 h-3" /> Administrador Único
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F3F5F4] text-[#687076]">
                          Usuario
                        </span>
                      )}
                      {u.isLocked && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Bloqueado
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#687076] truncate mt-0.5">{u.email}</p>
                    <div className="flex items-center gap-2 text-[11px] text-[#9BA1A6] mt-1">
                      <span>{u.accountCount || 1} cuenta(s)</span>
                      <span>·</span>
                      <span>{u.transactionCount || 0} movimientos</span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F3F5F4] shrink-0">
                  {u.isLocked && (
                    <DSButton
                      size="sm"
                      variant="outline"
                      className="min-h-[42px] flex-1 sm:flex-none text-[#3F6212] border-[#A3F732] hover:bg-[#ECFCCB]"
                      leftIcon={<Unlock className="w-3.5 h-3.5" />}
                      onClick={() => handleUnlock(u.id, u.email)}
                      isLoading={unlockMutation.isPending}
                    >
                      Desbloquear
                    </DSButton>
                  )}

                  {isSoleAdmin ? (
                    <div className="px-3 py-1.5 rounded-full bg-[#F6F8F7] text-[11px] font-medium text-[#687076] select-none">
                      Cuenta Protegida
                    </div>
                  ) : (
                    <DSButton
                      size="sm"
                      variant="danger"
                      className="min-h-[42px] flex-1 sm:flex-none"
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      onClick={() => setUserToDelete(u)}
                    >
                      Eliminar
                    </DSButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <DSModal
          isOpen={Boolean(userToDelete)}
          onClose={() => setUserToDelete(null)}
          title="Eliminar Cuenta de Usuario"
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-rose-950 text-sm">¿Confirmas la eliminación permanente?</p>
                <p className="mt-1 leading-relaxed text-rose-800">
                  Esta acción es irreversible y eliminará definitivamente a{' '}
                  <strong className="font-bold text-rose-950">{userToDelete.name}</strong> ({userToDelete.email}),
                  así como sus{' '}
                  <strong>{userToDelete.accountCount || 1} cuenta(s)</strong> y{' '}
                  <strong>{userToDelete.transactionCount || 0} movimiento(s)</strong> asociados.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <DSButton
                type="button"
                variant="outline"
                size="md"
                onClick={() => setUserToDelete(null)}
                disabled={deleteMutation.isPending}
              >
                Cancelar
              </DSButton>

              <DSButton
                type="button"
                variant="danger"
                size="md"
                isLoading={deleteMutation.isPending}
                leftIcon={<Trash2 className="w-4 h-4" />}
                onClick={handleConfirmDelete}
              >
                Eliminar Permanentemente
              </DSButton>
            </div>
          </div>
        </DSModal>
      )}
    </div>
  );
};
