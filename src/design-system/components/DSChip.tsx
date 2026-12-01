import React, { ReactNode } from 'react';
import { dsTokens } from '../tokens';

export interface DSChipProps {
  label: ReactNode;
  isActive?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  count?: number;
  className?: string;
}

export const DSChip: React.FC<DSChipProps> = ({
  label,
  isActive = false,
  onClick,
  icon,
  count,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[40px] px-3.5 py-2 inline-flex items-center gap-2 text-xs font-semibold select-none cursor-pointer border ${dsTokens.radius.full} transition-all shrink-0 active:scale-95 ${
        isActive
          ? 'bg-[#11181C] text-white border-[#11181C]'
          : 'bg-white text-[#687076] border-[#EAEDEB] hover:border-[#D7DDD9] hover:text-[#11181C]'
      } ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`text-[11px] px-1.5 py-0.5 rounded-full tabular-nums ${
            isActive ? 'bg-[#A3F732] text-[#0F1705] font-bold' : 'bg-[#F3F5F4] text-[#687076]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};
