import React, { HTMLAttributes, ReactNode } from 'react';
import { dsTokens } from '../tokens';

export interface DSCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  noPadding?: boolean;
}

export const DSCard: React.FC<DSCardProps> = ({
  children,
  title,
  subtitle,
  action,
  footer,
  noPadding = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-white border border-[#EAEDEB] shadow-[0_1px_2px_rgba(17,24,28,0.03)] ${dsTokens.radius.lg} overflow-hidden ${className}`}
      {...props}
    >
      {(title || action || subtitle) && (
        <div className="px-6 py-4 border-b border-[#F1F3F2] flex items-center justify-between gap-4">
          <div>
            {title && (
              <h3 className="font-semibold text-[#11181C] text-sm tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-[#687076] mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>{children}</div>
      {footer && (
        <div className="px-6 py-3.5 bg-[#F6F8F7] border-t border-[#F1F3F2] text-xs text-[#687076]">
          {footer}
        </div>
      )}
    </div>
  );
};
