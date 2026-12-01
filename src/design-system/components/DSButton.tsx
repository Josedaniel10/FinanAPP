import React, { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { dsTokens } from '../tokens';

export interface DSButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const DSButton = forwardRef<HTMLButtonElement, DSButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-semibold select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98] ' +
      dsTokens.transitions.default;

    const variantStyles = {
      primary:
        'bg-[#A3F732] hover:bg-[#92E81E] active:bg-[#84D814] text-[#0F1705] shadow-2xs focus-visible:ring-[#A3F732]',
      secondary:
        'bg-[#F3F5F4] hover:bg-[#E7EAE8] active:bg-[#DCE0DE] text-[#11181C] focus-visible:ring-[#11181C]/30',
      outline:
        'bg-white border border-[#EAEDEB] hover:border-[#D7DDD9] hover:bg-[#F6F8F7] text-[#11181C] focus-visible:ring-[#11181C]/20',
      ghost:
        'bg-transparent hover:bg-[#F3F5F4] active:bg-[#E7EAE8] text-[#687076] hover:text-[#11181C] focus-visible:ring-[#11181C]/20',
      danger:
        'bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white shadow-2xs focus-visible:ring-rose-500',
    };

    const sizeStyles = {
      sm: 'text-xs px-3.5 py-2 gap-1.5 rounded-full',
      md: 'text-sm px-4 py-2.5 gap-2 rounded-full',
      lg: 'text-sm px-5 py-3 gap-2.5 rounded-full',
    };

    const widthStyle = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span className="truncate">{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

DSButton.displayName = 'DSButton';
