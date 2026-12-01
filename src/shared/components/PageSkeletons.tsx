import React from 'react';
import { DSSkeleton } from '../../design-system';

export const KpiCardsSkeleton: React.FC<{ count?: number; columnsClass?: string }> = ({
  count = 4,
  columnsClass = 'grid-cols-2 sm:grid-cols-4 gap-3.5',
}) => (
  <div className={`grid ${columnsClass}`} aria-busy="true" aria-label="Cargando métricas">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white p-4 sm:p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-3"
      >
        <div className="flex items-center justify-between">
          <DSSkeleton className="h-3 w-20" variant="text" />
          <DSSkeleton className="w-7 h-7 rounded-xl" />
        </div>
        <DSSkeleton className="h-6 sm:h-7 w-28" variant="text" />
        <DSSkeleton className="h-2.5 w-16" variant="text" />
      </div>
    ))}
  </div>
);

export const DesktopDashboardSkeleton: React.FC = () => (
  <div className="space-y-5" aria-busy="true" aria-label="Cargando dashboard">
    {/* Greeting + Search Row */}
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-2">
        <DSSkeleton className="h-7 w-56" variant="text" />
        <DSSkeleton className="h-3.5 w-64" variant="text" />
      </div>
      <div className="flex items-center gap-2.5">
        <DSSkeleton className="h-9 w-64" variant="pill" />
        <DSSkeleton className="h-9 w-24" variant="pill" />
      </div>
    </div>

    {/* Main 2-Column Workspace */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 8 cols */}
      <div className="lg:col-span-8 space-y-5">
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#EAEDEB] rounded-3xl p-4 sm:p-5 space-y-4 shadow-[0_1px_2px_rgba(17,24,28,0.03)]"
            >
              <div className="flex items-center justify-between">
                <DSSkeleton className="w-8 h-8 rounded-xl" />
                <DSSkeleton className="w-5 h-2 rounded-full" />
              </div>
              <div className="space-y-2">
                <DSSkeleton className="h-3 w-16" variant="text" />
                <DSSkeleton className="h-6 w-28" variant="text" />
                <DSSkeleton className="h-2.5 w-20" variant="text" />
              </div>
            </div>
          ))}
        </div>

        {/* Cash Flow Chart Card */}
        <div className="bg-white border border-[#EAEDEB] rounded-3xl p-6 shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <DSSkeleton className="h-3.5 w-24" variant="text" />
              <DSSkeleton className="h-8 w-44" variant="text" />
            </div>
            <DSSkeleton className="h-8 w-28" variant="pill" />
          </div>

          <div className="flex items-center gap-2">
            <DSSkeleton className="h-7 w-20" variant="pill" />
            <DSSkeleton className="h-7 w-20" variant="pill" />
            <DSSkeleton className="h-7 w-20" variant="pill" />
          </div>

          <div className="pt-4">
            <div className="h-56 flex items-end gap-2 sm:gap-3">
              {[42, 65, 50, 78, 60, 92, 54, 70, 84, 48, 66, 74].map((pct, idx) => (
                <div key={idx} className="flex-1 h-full flex flex-col justify-end items-center gap-2">
                  <div
                    className="w-full max-w-[36px] rounded-xl skeleton-shimmer"
                    style={{ height: `${pct}%` }}
                  />
                  <DSSkeleton className="h-2.5 w-6" variant="text" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right 4 cols */}
      <div className="lg:col-span-4 space-y-5">
        {/* Accounts Strip */}
        <div className="bg-white border border-[#EAEDEB] rounded-3xl p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <DSSkeleton className="h-4 w-24" variant="text" />
              <DSSkeleton className="h-2.5 w-40" variant="text" />
            </div>
            <DSSkeleton className="h-3.5 w-16" variant="text" />
          </div>
          <div className="flex items-center gap-3 pt-1">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <DSSkeleton className="w-11 h-11" variant="circle" />
                <DSSkeleton className="h-2.5 w-10" variant="text" />
              </div>
            ))}
          </div>
        </div>

        {/* Obsidian Card + Actions */}
        <div className="bg-white border border-[#EAEDEB] rounded-3xl p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4">
          <div className="rounded-2xl bg-[#11181C] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <DSSkeleton className="w-8 h-6 rounded-md" dark />
              <DSSkeleton className="h-3 w-16" variant="text" dark />
            </div>
            <DSSkeleton className="h-4 w-32" variant="text" dark />
            <div className="flex items-end justify-between">
              <div className="space-y-1.5">
                <DSSkeleton className="h-2.5 w-20" variant="text" dark />
                <DSSkeleton className="h-3.5 w-28" variant="text" dark />
              </div>
              <div className="space-y-1.5 flex flex-col items-end">
                <DSSkeleton className="h-2.5 w-12" variant="text" dark />
                <DSSkeleton className="h-4 w-24" variant="text" dark />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <DSSkeleton className="h-10 w-full" variant="pill" />
            <DSSkeleton className="h-10 w-full" variant="pill" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <DSSkeleton key={i} className="h-16 w-full rounded-2xl" />
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-[#EAEDEB] rounded-3xl p-5 shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-3">
          <div className="flex items-center justify-between">
            <DSSkeleton className="h-4 w-32" variant="text" />
            <DSSkeleton className="h-3 w-14" variant="text" />
          </div>
          <div className="space-y-3 pt-1">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-1">
                  <DSSkeleton className="w-8 h-8 shrink-0" variant="circle" />
                  <div className="space-y-1.5 flex-1">
                    <DSSkeleton className="h-3.5 w-3/4" variant="text" />
                    <DSSkeleton className="h-2.5 w-1/2" variant="text" />
                  </div>
                </div>
                <DSSkeleton className="h-3.5 w-16 shrink-0" variant="text" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const MobileDashboardSkeleton: React.FC = () => (
  <div className="w-full space-y-5 pb-6" aria-busy="true" aria-label="Cargando dashboard móvil">
    {/* Obsidian Hero Card */}
    <div className="rounded-[2rem] bg-[#11181C] pt-5 pb-5 px-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <DSSkeleton className="w-9 h-9" variant="circle" dark />
          <div className="space-y-1.5">
            <DSSkeleton className="h-2.5 w-10" variant="text" dark />
            <DSSkeleton className="h-3.5 w-20" variant="text" dark />
          </div>
        </div>
        <DSSkeleton className="w-10 h-10" variant="circle" dark />
      </div>

      <div className="flex flex-col items-center space-y-2 py-2">
        <DSSkeleton className="h-3 w-24" variant="text" dark />
        <DSSkeleton className="h-9 w-44" variant="text" dark />
        <DSSkeleton className="h-6 w-28" variant="pill" dark />
      </div>

      <div className="rounded-2xl p-4 bg-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <DSSkeleton className="h-4 w-32" variant="text" dark />
          <DSSkeleton className="h-4 w-20" variant="text" dark />
        </div>
        <div className="flex items-center justify-between">
          <DSSkeleton className="h-3 w-20" variant="text" dark />
          <DSSkeleton className="h-3 w-14" variant="text" dark />
        </div>
      </div>
    </div>

    {/* Quick Actions */}
    <div className="space-y-2.5">
      <div className="flex items-center gap-2.5">
        <DSSkeleton className="h-12 flex-1" variant="pill" />
        <DSSkeleton className="w-12 h-12 shrink-0" variant="circle" />
        <DSSkeleton className="h-12 flex-1" variant="pill" />
      </div>
      <DSSkeleton className="h-11 w-full" variant="pill" />
    </div>

    {/* Recent Activity */}
    <div className="bg-white rounded-3xl p-4 border border-[#EAEDEB] space-y-3">
      <div className="flex items-center justify-between">
        <DSSkeleton className="h-4 w-36" variant="text" />
        <DSSkeleton className="h-3 w-14" variant="text" />
      </div>
      <div className="divide-y divide-[#F1F3F2]">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <DSSkeleton className="w-9 h-9 shrink-0" variant="circle" />
              <div className="space-y-1.5 flex-1">
                <DSSkeleton className="h-3.5 w-2/3" variant="text" />
                <DSSkeleton className="h-2.5 w-1/2" variant="text" />
              </div>
            </div>
            <DSSkeleton className="h-3.5 w-16 shrink-0" variant="text" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const HistoryListSkeleton: React.FC = () => (
  <div aria-busy="true" aria-label="Cargando historial">
    {/* Mobile List */}
    <div className="block md:hidden divide-y divide-[#EAEDEB]">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1">
            <DSSkeleton className="w-10 h-10 shrink-0" variant="circle" />
            <div className="space-y-1.5 flex-1">
              <DSSkeleton className="h-3.5 w-3/4" variant="text" />
              <DSSkeleton className="h-2.5 w-1/2" variant="text" />
            </div>
          </div>
          <DSSkeleton className="h-4 w-20 shrink-0" variant="text" />
        </div>
      ))}
    </div>

    {/* Desktop Table */}
    <div className="hidden md:block p-4 space-y-3">
      <div className="grid grid-cols-12 gap-4 px-3 py-2 border-b border-[#EAEDEB]">
        <DSSkeleton className="col-span-2 h-3" variant="text" />
        <DSSkeleton className="col-span-4 h-3" variant="text" />
        <DSSkeleton className="col-span-2 h-3" variant="text" />
        <DSSkeleton className="col-span-2 h-3" variant="text" />
        <DSSkeleton className="col-span-1 h-3" variant="text" />
        <DSSkeleton className="col-span-1 h-3" variant="text" />
      </div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="grid grid-cols-12 gap-4 items-center px-3 py-3 border-b border-[#F3F5F4] last:border-b-0">
          <DSSkeleton className="col-span-2 h-3.5 w-20" variant="text" />
          <div className="col-span-4 flex items-center gap-2.5">
            <DSSkeleton className="w-8 h-8 shrink-0" variant="circle" />
            <DSSkeleton className="h-3.5 w-40" variant="text" />
          </div>
          <DSSkeleton className="col-span-2 h-6 w-24" variant="pill" />
          <DSSkeleton className="col-span-2 h-3.5 w-24" variant="text" />
          <DSSkeleton className="col-span-1 h-4 w-16 ml-auto" variant="text" />
          <div className="col-span-1 flex justify-end gap-1.5">
            <DSSkeleton className="w-7 h-7 rounded-lg" />
            <DSSkeleton className="w-7 h-7 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const AccountsGridSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Cargando cuentas">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <DSSkeleton className="w-11 h-11 rounded-2xl" />
            <div className="space-y-1.5">
              <DSSkeleton className="h-4 w-28" variant="text" />
              <DSSkeleton className="h-3 w-20" variant="text" />
            </div>
          </div>
          <DSSkeleton className="h-5 w-14" variant="pill" />
        </div>
        <div className="pt-2 space-y-1.5">
          <DSSkeleton className="h-2.5 w-20" variant="text" />
          <DSSkeleton className="h-7 w-36" variant="text" />
        </div>
        <div className="pt-3 border-t border-[#F3F5F4] flex items-center justify-between gap-2">
          <DSSkeleton className="h-8 flex-1" variant="pill" />
          <DSSkeleton className="h-8 w-16" variant="pill" />
        </div>
      </div>
    ))}
  </div>
);

export const BudgetsGridSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Cargando presupuestos">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <DSSkeleton className="w-10 h-10 rounded-2xl" />
            <div className="space-y-1.5">
              <DSSkeleton className="h-4 w-28" variant="text" />
              <DSSkeleton className="h-3 w-16" variant="text" />
            </div>
          </div>
          <DSSkeleton className="h-5 w-16" variant="pill" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <DSSkeleton className="h-3 w-20" variant="text" />
            <DSSkeleton className="h-3 w-20" variant="text" />
          </div>
          <DSSkeleton className="h-2.5 w-full" variant="pill" />
        </div>
        <div className="pt-3 border-t border-[#F3F5F4] flex items-center justify-between gap-2">
          <DSSkeleton className="h-8 w-24" variant="pill" />
          <div className="flex gap-1.5">
            <DSSkeleton className="w-8 h-8 rounded-full" />
            <DSSkeleton className="w-8 h-8 rounded-full" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const SavingsGridSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Cargando metas de ahorro">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="bg-white p-5 rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <DSSkeleton className="w-11 h-11 rounded-2xl" />
            <div className="space-y-1.5">
              <DSSkeleton className="h-4 w-32" variant="text" />
              <DSSkeleton className="h-3 w-24" variant="text" />
            </div>
          </div>
          <DSSkeleton className="h-5 w-14" variant="pill" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <DSSkeleton className="h-5 w-24" variant="text" />
            <DSSkeleton className="h-4 w-20" variant="text" />
          </div>
          <DSSkeleton className="h-3 w-full" variant="pill" />
        </div>
        <div className="pt-3 border-t border-[#F3F5F4] flex items-center gap-2">
          <DSSkeleton className="h-9 flex-1" variant="pill" />
          <DSSkeleton className="w-9 h-9 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export const CategoriesGridSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" aria-busy="true" aria-label="Cargando categorías">
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <div
        key={i}
        className="bg-white rounded-3xl p-4 sm:p-5 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <DSSkeleton className="w-10 h-10 rounded-xl" />
          <DSSkeleton className="h-5 w-14" variant="pill" />
        </div>
        <div className="space-y-2">
          <DSSkeleton className="h-4 w-3/4" variant="text" />
          <DSSkeleton className="h-3 w-1/2" variant="text" />
        </div>
        <div className="pt-3 border-t border-[#F3F5F4] flex items-center justify-end gap-2">
          <DSSkeleton className="w-8 h-8 rounded-full" />
          <DSSkeleton className="w-8 h-8 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export const ReportsContentSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Cargando reportes">
    <KpiCardsSkeleton count={4} columnsClass="grid-cols-2 sm:grid-cols-4 gap-3.5" />

    {/* Cash Flow Chart Skeleton */}
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <DSSkeleton className="h-4 w-44" variant="text" />
          <DSSkeleton className="h-3 w-56" variant="text" />
        </div>
        <div className="flex gap-2">
          <DSSkeleton className="h-8 w-24" variant="pill" />
          <DSSkeleton className="h-8 w-24" variant="pill" />
        </div>
      </div>
      <div className="h-52 flex items-end gap-3 pt-4">
        {[48, 72, 60, 86, 65, 92, 58, 76, 80, 52].map((pct, i) => (
          <div key={i} className="flex-1 h-full flex items-end gap-1 justify-center">
            <div className="w-3 sm:w-4 rounded-t-lg skeleton-shimmer" style={{ height: `${pct}%` }} />
            <div className="w-3 sm:w-4 rounded-t-lg skeleton-shimmer" style={{ height: `${Math.max(20, pct - 24)}%` }} />
          </div>
        ))}
      </div>
    </div>

    {/* Category Donut Skeleton */}
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex justify-center py-4">
          <div className="w-44 h-44 rounded-full border-[22px] border-[#ECEFEF] flex items-center justify-center">
            <DSSkeleton className="h-5 w-20" variant="text" />
          </div>
        </div>
        <div className="md:col-span-7 space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1">
                <DSSkeleton className="w-3 h-3" variant="circle" />
                <DSSkeleton className="h-3.5 w-32" variant="text" />
              </div>
              <DSSkeleton className="h-3.5 w-20" variant="text" />
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Insight Cards Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-3xl bg-[#11181C] p-6 space-y-4">
        <DSSkeleton className="h-3 w-36" variant="text" dark />
        <DSSkeleton className="h-6 w-48" variant="text" dark />
        <DSSkeleton className="h-3 w-40" variant="text" dark />
        <div className="pt-3 border-t border-white/10 flex justify-between items-center">
          <DSSkeleton className="h-3 w-16" variant="text" dark />
          <DSSkeleton className="h-6 w-28" variant="text" dark />
        </div>
      </div>
      <div className="bg-white rounded-3xl p-6 border border-[#EAEDEB] space-y-4">
        <DSSkeleton className="h-3.5 w-44" variant="text" />
        <div className="grid grid-cols-2 gap-3">
          <DSSkeleton className="h-20 rounded-2xl" />
          <DSSkeleton className="h-20 rounded-2xl" />
        </div>
        <DSSkeleton className="h-4 w-full" variant="text" />
      </div>
    </div>
  </div>
);

export const AdminUsersListSkeleton: React.FC = () => (
  <div className="space-y-3 py-1" aria-busy="true" aria-label="Cargando usuarios">
    {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="p-4 bg-white rounded-3xl border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 flex-1">
          <DSSkeleton className="w-11 h-11 rounded-2xl shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <DSSkeleton className="h-4 w-36" variant="text" />
              <DSSkeleton className="h-4 w-16" variant="pill" />
            </div>
            <DSSkeleton className="h-3 w-48" variant="text" />
            <DSSkeleton className="h-2.5 w-32" variant="text" />
          </div>
        </div>
        <DSSkeleton className="h-9 w-24 shrink-0" variant="pill" />
      </div>
    ))}
  </div>
);

export const AppShellSkeleton: React.FC = () => (
  <div
    className="min-h-screen md:h-screen md:overflow-hidden overflow-x-clip caudal-ambient-bg flex flex-col"
    aria-busy="true"
    aria-label="Cargando aplicación"
  >
    {/* Top Header Skeleton (Desktop) */}
    <div className="hidden md:flex h-16 shrink-0 items-center">
      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <DSSkeleton className="w-9 h-9 rounded-xl" />
          <DSSkeleton className="h-5 w-20" variant="text" />
        </div>
        <div className="flex items-center gap-2">
          <DSSkeleton className="w-9 h-9" variant="circle" />
          <DSSkeleton className="w-9 h-9" variant="circle" />
          <DSSkeleton className="w-9 h-9" variant="circle" />
        </div>
      </div>
    </div>

    {/* Body Shell */}
    <div className="flex-1 min-h-0 flex w-full max-w-[1440px] mx-auto md:px-6 lg:px-8">
      {/* Desktop Rail Skeleton */}
      <div className="hidden md:flex flex-col items-center justify-between py-6 pr-1 h-full shrink-0">
        <div className="bg-white/90 border border-[#EAEDEB] rounded-full p-2 flex flex-col gap-2">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <DSSkeleton key={i} className="w-10 h-10" variant="circle" />
          ))}
        </div>
        <div className="bg-white/90 border border-[#EAEDEB] rounded-full p-2 flex flex-col gap-2">
          <DSSkeleton className="w-10 h-10" variant="circle" />
          <DSSkeleton className="w-10 h-10" variant="circle" />
        </div>
      </div>

      {/* Main Content Skeleton */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 md:pl-5 md:pr-2 py-4 sm:py-6 pb-28 md:pb-10">
        <div className="block md:hidden">
          <MobileDashboardSkeleton />
        </div>
        <div className="hidden md:block">
          <DesktopDashboardSkeleton />
        </div>
      </main>
    </div>
  </div>
);
