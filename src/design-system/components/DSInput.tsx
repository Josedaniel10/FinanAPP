import React, { forwardRef, InputHTMLAttributes, ReactNode } from 'react';
import { dsTokens } from '../tokens';

export interface DSInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isRequired?: boolean;
}

export const DSInput = forwardRef<HTMLInputElement, DSInputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      isRequired,
      className = '',
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const baseInputStyles =
      'w-full bg-[#F6F8F7] border text-[#11181C] text-sm placeholder:text-[#9BA1A6] focus:outline-none focus:bg-white focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ' +
      dsTokens.radius.md +
      ' ' +
      dsTokens.transitions.default;

    const stateStyles = error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/30'
      : 'border-[#EAEDEB] hover:border-[#D7DDD9] focus:border-[#11181C] focus:ring-[#A3F732]/40';

    const paddingStyles = `${leftIcon ? 'pl-10' : 'pl-3.5'} ${
      rightIcon ? 'pr-10' : 'pr-3.5'
    } py-2.5`;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[#11181C] mb-1.5"
          >
            {label}
            {isRequired && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9BA1A6]">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={`${baseInputStyles} ${stateStyles} ${paddingStyles} ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#9BA1A6]">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="mt-1 text-xs text-rose-600 font-medium flex items-center gap-1">
            <span>•</span> {error}
          </p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-xs text-[#9BA1A6]">{helperText}</p>
        )}
      </div>
    );
  }
);

DSInput.displayName = 'DSInput';
