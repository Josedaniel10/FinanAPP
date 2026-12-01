import React, { useEffect, useRef, ReactNode } from 'react';
import { X } from 'lucide-react';

export interface DSBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxHeight?: '50' | '65' | '75' | '85' | '90';
  size?: 'md' | 'lg' | 'xl';
}

export const DSBottomSheet: React.FC<DSBottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxHeight = '90',
  size = 'lg',
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const heightClasses = {
    '50': 'max-h-[55dvh]',
    '65': 'max-h-[75dvh]',
    '75': 'max-h-[85dvh]',
    '85': 'max-h-[90dvh]',
    '90': 'max-h-[92dvh]',
  };

  const sizeClasses = {
    md: 'md:max-w-lg',
    lg: 'md:max-w-xl',
    xl: 'md:max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:justify-center md:items-center p-0 md:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#11181C]/45 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Container: Spacious Bottom Sheet on mobile, comfortable centered dialog on desktop */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${sizeClasses[size]} mx-auto bg-white rounded-t-[28px] md:rounded-3xl shadow-2xl border-t md:border border-[#EAEDEB] z-10 flex flex-col ${heightClasses[maxHeight]} md:max-h-[88dvh] overflow-hidden animate-in slide-in-from-bottom md:zoom-in-95 duration-200 ease-out`}
      >
        {/* Visual Drag Handle: Mobile Only */}
        <div
          className="pt-3 pb-1 flex md:hidden justify-center cursor-grab active:cursor-grabbing select-none shrink-0"
          onClick={onClose}
          aria-label="Cerrar deslizando"
        >
          <div className="w-10 h-1 bg-[#DCE0DE] rounded-full" />
        </div>

        {/* Sheet Header */}
        {(title || subtitle) && (
          <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-[#EAEDEB] flex items-center justify-between gap-4 shrink-0 bg-white">
            <div className="min-w-0 flex-1">
              {title && (
                <h3 className="text-lg font-extrabold text-[#11181C] tracking-tight truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-[#687076] mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-[#F6F8F7] hover:bg-[#EAEDEB] text-[#687076] hover:text-[#11181C] transition-colors cursor-pointer shrink-0"
              aria-label="Cerrar modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable Sheet Content */}
        <div className="px-5 sm:px-7 py-5 sm:py-6 overflow-y-auto overscroll-contain flex-1">
          {children}
        </div>

        {/* Action Footer */}
        {footer && (
          <div className="px-5 sm:px-7 py-4 bg-[#F6F8F7]/80 border-t border-[#EAEDEB] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
