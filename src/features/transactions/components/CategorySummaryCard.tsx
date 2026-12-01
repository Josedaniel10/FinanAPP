import React, { useState } from 'react';
import { CategoryBreakdownItem, TransactionType } from '../types';
import { PieChart, TrendingDown, TrendingUp } from 'lucide-react';

interface CategorySummaryCardProps {
  breakdown: CategoryBreakdownItem[];
}

export const CategorySummaryCard: React.FC<CategorySummaryCardProps> = ({
  breakdown,
}) => {
  const [activeTab, setActiveTab] = useState<TransactionType>('EXPENSE');

  const filteredItems = breakdown.filter((item) => item.type === activeTab);

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <h2 className="text-base font-bold text-[#11181C] flex items-center gap-2">
          <PieChart className="w-4 h-4 text-[#16A34A]" />
          <span>Distribución por Categorías</span>
        </h2>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-[#F3F5F4] border border-[#EAEDEB] p-1 rounded-full w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('EXPENSE')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'EXPENSE'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-[#687076] hover:text-[#11181C]'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Gastos</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('INCOME')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'INCOME'
                ? 'bg-[#A3F732] text-[#0F1705] shadow-xs'
                : 'text-[#687076] hover:text-[#11181C]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Ingresos</span>
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="py-8 text-center text-[#9BA1A6] text-xs">
          No hay movimientos de {activeTab === 'EXPENSE' ? 'gastos' : 'ingresos'} para calcular la distribución.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredItems.map((item) => (
            <div key={item.categoryId} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.categoryColor || '#84CC16' }}
                  />
                  <span className="font-medium text-[#11181C]">
                    {item.categoryName}
                  </span>
                  <span className="text-[10px] text-[#9BA1A6]">
                    ({item.count} {item.count === 1 ? 'mov.' : 'movs.'})
                  </span>
                </div>
                <div className="text-right font-semibold text-[#11181C] tabular-nums">
                  ${item.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="ml-1 text-[11px] font-normal text-[#9BA1A6]">
                    ({item.percentage}%)
                  </span>
                </div>
              </div>
              {/* Progress bar */}
              <div className="w-full h-2 bg-[#F3F5F4] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(item.percentage, 100)}%`,
                    backgroundColor: item.categoryColor || (activeTab === 'EXPENSE' ? '#F43F5E' : '#A3F732'),
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
