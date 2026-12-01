import React, { forwardRef, SelectHTMLAttributes, ReactNode } from 'react';
import { dsTokens } from '../tokens';

export interface DSOption {
  value: string;
  label: string;
}

export interface DSSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options?: DSOption[];
  leftIcon?: ReactNode;
  isRequired?: boolean;
}

export const DSSelect = forwardRef<HTMLSelectElement, DSSelectProps>(
  (
    {
      label,
      error,
      options,
      children,
      leftIcon,
      isRequired,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const baseSelectStyles =
      'w-full bg-[#F6F8F7] border text-[#11181C] text-sm focus:outline-none focus:bg-white focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ' +
      dsTokens.radius.md +
      ' ' +
      dsTokens.transitions.default;

    const stateStyles = error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/30'
      : 'border-[#EAEDEB] hover:border-[#D7DDD9] focus:border-[#11181C] focus:ring-[#A3F732]/40';

    const paddingStyles = `${leftIcon ? 'pl-10' : 'pl-3.5'} pr-8 py-2.5`;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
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
          <select
            ref={ref}
            id={selectId}
            className={`${baseSelectStyles} ${stateStyles} ${paddingStyles} ${className}`}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
        </div>
        {error && (
          <p className="mt-1 text-xs text-rose-600 font-medium flex items-center gap-1">
            <span>•</span> {error}
          </p>
        )}
      </div>
    );
  }
);

DSSelect.displayName = 'DSSelect';
