import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  POPULAR_CURRENCIES,
  getCurrencyInfo,
  getCurrencyGuidance,
  getLocaleSeparators,
  formatRawMoneyForDisplay,
  formatMoney,
} from '../constants/currencies';
import { Check, ChevronDown, Search, X, Globe } from 'lucide-react';
import { authService } from '../../features/auth/services/auth.service';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { showToast } from '../../stores/toastStore';

export interface CurrencyAmountInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  currency?: string;
  onCurrencyChange?: (currencyCode: string) => void;
  allowPreferredCurrencySwitch?: boolean;
  showPresets?: boolean;
  placeholder?: string;
  required?: boolean;
  min?: number;
  autoFocus?: boolean;
  id?: string;
  helperText?: string;
  className?: string;
}

export const CurrencyAmountInput: React.FC<CurrencyAmountInputProps> = ({
  label = 'Monto',
  value,
  onChange,
  currency = 'USD',
  onCurrencyChange,
  allowPreferredCurrencySwitch = false,
  showPresets = true,
  placeholder,
  required = true,
  min = 0,
  autoFocus = false,
  id,
  helperText,
  className = '',
}) => {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();

  const currencyInfo = getCurrencyInfo(currency);
  const guidance = getCurrencyGuidance(currency);
  const { decimal: decimalSep } = getLocaleSeparators(currencyInfo.locale);

  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const [trailingDecimal, setTrailingDecimal] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [isSavingCountry, setIsSavingCountry] = useState(false);

  const canSwitchCurrency = Boolean(onCurrencyChange) || allowPreferredCurrencySwitch;

  // Close country picker on outside click
  useEffect(() => {
    if (!isPickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isPickerOpen]);

  // Reset trailing decimal flag if currency changes or value clears externally
  useEffect(() => {
    if (!value || value.includes('.')) {
      setTrailingDecimal(false);
    }
  }, [value, currency]);

  const parsed = parseFloat(value);
  const hasValue = value.trim() !== '' && !isNaN(parsed);
  const isPositive = hasValue && parsed > 0;

  const displayValue = useMemo(
    () => formatRawMoneyForDisplay(value, currency, trailingDecimal),
    [value, currency, trailingDecimal]
  );

  const filteredCurrencies = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return POPULAR_CURRENCIES;
    return POPULAR_CURRENCIES.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const handleSelectCurrency = async (code: string) => {
    setIsPickerOpen(false);
    setCountrySearch('');

    if (onCurrencyChange) {
      onCurrencyChange(code);
      return;
    }

    if (allowPreferredCurrencySwitch) {
      setIsSavingCountry(true);
      try {
        const res = await authService.updateProfile({ preferredCurrency: code });
        if (res.data?.user) {
          setUser(res.data.user);
        }
        queryClient.invalidateQueries({ queryKey: ['accounts'] });
        queryClient.invalidateQueries({ queryKey: ['financial-analytics'] });
        queryClient.invalidateQueries({ queryKey: ['budgets'] });
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
        const chosen = getCurrencyInfo(code);
        showToast({
          type: 'success',
          message: `Moneda actualizada a ${chosen.flag} ${chosen.code} (${chosen.country})`,
        });
      } catch {
        showToast({
          type: 'error',
          message: 'No se pudo cambiar la moneda predeterminada.',
        });
      } finally {
        setIsSavingCountry(false);
      }
    }
  };

  const countMeaningfulBefore = (str: string, cursorPos: number, isDecimalEnabled: boolean) => {
    let count = 0;
    for (let i = 0; i < Math.min(cursorPos, str.length); i++) {
      const ch = str[i];
      if (/\d/.test(ch) || (isDecimalEnabled && ch === decimalSep)) {
        count++;
      }
    }
    return count;
  };

  const findCursorPosForMeaningfulCount = (
    formatted: string,
    targetCount: number,
    isDecimalEnabled: boolean
  ) => {
    if (targetCount <= 0) return 0;
    let seen = 0;
    for (let i = 0; i < formatted.length; i++) {
      const ch = formatted[i];
      if (/\d/.test(ch) || (isDecimalEnabled && ch === decimalSep)) {
        seen++;
        if (seen === targetCount) {
          return i + 1;
        }
      }
    }
    return formatted.length;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawTyped = e.target.value;
    const cursorPos = e.target.selectionStart ?? rawTyped.length;

    if (!rawTyped.trim()) {
      setTrailingDecimal(false);
      onChange('');
      return;
    }

    const isDecimalEnabled = currencyInfo.decimals > 0;
    const meaningfulBefore = countMeaningfulBefore(rawTyped, cursorPos, isDecimalEnabled);

    // Strip everything except digits and decimal separator
    let normalized = '';
    if (!isDecimalEnabled) {
      normalized = rawTyped.replace(/\D/g, '');
      setTrailingDecimal(false);
    } else {
      // If user typed locale decimal separator
      const decIndex = rawTyped.indexOf(decimalSep);
      if (decIndex !== -1) {
        const intDigits = rawTyped.slice(0, decIndex).replace(/\D/g, '');
        const decDigits = rawTyped
          .slice(decIndex + 1)
          .replace(/\D/g, '')
          .slice(0, currencyInfo.decimals);
        const safeInt = intDigits || '0';
        if (decDigits.length > 0) {
          normalized = `${safeInt}.${decDigits}`;
          setTrailingDecimal(false);
        } else {
          normalized = safeInt;
          setTrailingDecimal(true);
        }
      } else {
        normalized = rawTyped.replace(/\D/g, '');
        setTrailingDecimal(false);
      }
    }

    // Prevent leading zeros like "005" -> "5" (keep single "0")
    if (normalized && !normalized.includes('.')) {
      normalized = normalized.replace(/^0+(?=\d)/, '');
    }

    const nextTrailing =
      isDecimalEnabled &&
      rawTyped.includes(decimalSep) &&
      !normalized.includes('.');
    const nextFormatted = formatRawMoneyForDisplay(normalized, currency, nextTrailing);

    onChange(normalized);

    requestAnimationFrame(() => {
      if (inputRef.current) {
        const nextCursor = findCursorPosForMeaningfulCount(
          nextFormatted,
          meaningfulBefore,
          isDecimalEnabled
        );
        inputRef.current.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').trim();
    if (!pasted) return;
    e.preventDefault();

    // Smartly parse pasted money strings like "$ 150.000,50" or "$1,500.50"
    let cleaned = pasted.replace(/[^0-9.,]/g, '');
    if (!cleaned) return;

    if (currencyInfo.decimals === 0) {
      const digits = cleaned.replace(/[.,]/g, '');
      setTrailingDecimal(false);
      onChange(digits);
      return;
    }

    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');
    let finalNum = '';

    if (lastComma > lastDot) {
      // Comma is decimal if followed by <=2 digits
      const after = cleaned.slice(lastComma + 1).replace(/\D/g, '');
      if (after.length <= 2) {
        const intPart = cleaned.slice(0, lastComma).replace(/\D/g, '') || '0';
        finalNum = after ? `${intPart}.${after}` : intPart;
      } else {
        finalNum = cleaned.replace(/\D/g, '');
      }
    } else if (lastDot > lastComma) {
      const after = cleaned.slice(lastDot + 1).replace(/\D/g, '');
      if (after.length <= 2) {
        const intPart = cleaned.slice(0, lastDot).replace(/\D/g, '') || '0';
        finalNum = after ? `${intPart}.${after}` : intPart;
      } else {
        finalNum = cleaned.replace(/\D/g, '');
      }
    } else {
      finalNum = cleaned.replace(/\D/g, '');
    }

    setTrailingDecimal(false);
    onChange(finalNum);
  };

  const handleApplyPreset = (presetAmount: number) => {
    const currentVal = hasValue ? parsed : 0;
    const nextVal = Math.round((currentVal + presetAmount) * 100) / 100;
    setTrailingDecimal(false);
    onChange(String(nextVal));
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setTrailingDecimal(false);
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className={`space-y-2 ${className}`} ref={pickerRef}>
      {/* Label + Country Indicator Row */}
      <div className="flex items-center justify-between gap-2">
        {label ? (
          <label
            htmlFor={id}
            className="text-xs font-semibold text-[#11181C]"
          >
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        ) : (
          <span />
        )}

        <span className="text-[11px] text-[#687076] truncate">
          {currencyInfo.flag} {currencyInfo.name}
        </span>
      </div>

      {/* Hero Money Container */}
      <div className="relative">
        <div className="min-h-[64px] px-4 py-3 bg-[#F6F8F7] border border-[#EAEDEB] rounded-2xl focus-within:bg-white focus-within:border-[#11181C] focus-within:ring-2 focus-within:ring-[#A3F732]/40 transition-all flex items-center gap-2.5">
          {/* Currency Symbol */}
          <span className="text-xl sm:text-2xl font-extrabold text-[#11181C] select-none shrink-0 leading-none">
            {currencyInfo.symbol}
          </span>

          {/* Formatted Numeric Input */}
          <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode={currencyInfo.decimals === 0 ? 'numeric' : 'decimal'}
            required={required}
            autoFocus={autoFocus}
            value={displayValue}
            onChange={handleInputChange}
            onPaste={handlePaste}
            placeholder={placeholder || guidance.placeholder}
            aria-label={label || 'Monto'}
            className="w-full min-w-0 bg-transparent text-2xl sm:text-[26px] font-extrabold text-[#11181C] tabular-nums tracking-tight focus:outline-none placeholder:text-[#C5CBC8] leading-none"
          />

          {/* Clear button */}
          {value !== '' && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Borrar monto"
              className="w-7 h-7 rounded-full bg-[#EAEDEB]/80 hover:bg-[#DFE4E1] text-[#687076] hover:text-[#11181C] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Country / Currency Badge or Interactive Selector */}
          {canSwitchCurrency ? (
            <button
              type="button"
              onClick={() => setIsPickerOpen((prev) => !prev)}
              disabled={isSavingCountry}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAEDEB] hover:border-[#11181C] text-[#11181C] text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs"
              title="Cambiar país o moneda"
            >
              <span className="text-sm leading-none">{currencyInfo.flag}</span>
              <span>{currencyInfo.code}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#687076] transition-transform ${
                  isPickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAEDEB]/70 text-[#11181C] text-xs font-bold shrink-0 select-none">
              <span className="text-sm leading-none">{currencyInfo.flag}</span>
              <span>{currencyInfo.code}</span>
            </div>
          )}
        </div>

        {/* Inline Country / Currency Selector Popover */}
        {isPickerOpen && canSwitchCurrency && (
          <div className="absolute right-0 top-full mt-2 w-full sm:w-80 bg-white border border-[#EAEDEB] rounded-2xl shadow-xl z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-2.5 border-b border-[#EAEDEB] bg-[#F6F8F7]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9BA1A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Buscar país o moneda (ej. Colombia, COP)..."
                  autoFocus
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#EAEDEB] rounded-xl text-[#11181C] placeholder:text-[#9BA1A6] focus:outline-none focus:border-[#11181C]"
                />
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-[#F3F5F4] p-1">
              {filteredCurrencies.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#9BA1A6] flex flex-col items-center gap-1.5">
                  <Globe className="w-4 h-4" />
                  <span>No encontramos ese país o divisa</span>
                </div>
              ) : (
                filteredCurrencies.map((c) => {
                  const isSelected = c.code === currencyInfo.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleSelectCurrency(c.code)}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#ECFCCB] text-[#11181C]'
                          : 'hover:bg-[#F6F8F7] text-[#11181C]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg shrink-0 leading-none">{c.flag}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{c.country}</p>
                          <p className="text-[11px] text-[#687076] truncate">
                            {c.name} · {c.symbol}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] font-mono font-bold text-[#687076]">
                          {c.code}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#16A34A] stroke-[3]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Country-Scaled Amount Chips */}
      {showPresets && guidance.presets.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          {guidance.presets.map((preset) => (
            <button
              key={preset.amount}
              type="button"
              onClick={() => handleApplyPreset(preset.amount)}
              className="px-3 py-1.5 rounded-full bg-[#F3F5F4] hover:bg-[#ECFCCB] border border-transparent hover:border-[#A3F732] text-[#11181C] text-[11px] font-semibold tabular-nums transition-colors cursor-pointer active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Local Format Helper / Live Formatted Confirmation */}
      <div className="flex items-center justify-between text-[11px] px-0.5 text-[#687076]">
        {isPositive ? (
          <span className="flex items-center gap-1.5 text-[#3F6212] font-medium">
            <Check className="w-3.5 h-3.5 text-[#16A34A] stroke-[3] shrink-0" />
            <span>
              Total:{' '}
              <strong className="font-bold text-[#11181C] tabular-nums">
                {formatMoney(parsed, currencyInfo.code, { showCode: true })}
              </strong>
            </span>
          </span>
        ) : (
          <span className="text-[#9BA1A6]">{helperText || guidance.hint}</span>
        )}

        <span className="text-[10px] text-[#9BA1A6] tabular-nums shrink-0">
          Ej: {guidance.typicalAmount}
        </span>
      </div>
    </div>
  );
};
