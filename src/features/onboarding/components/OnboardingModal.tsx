import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../auth/hooks/useAuth';
import { authService } from '../../auth/services/auth.service';
import { POPULAR_CURRENCIES } from '../../../shared/constants/currencies';
import { showToast } from '../../../stores/toastStore';
import { useQueryClient } from '@tanstack/react-query';
import {
  Sparkles,
  ArrowRight,
  Check,
  CheckCircle2,
  TrendingUp,
  Search,
} from 'lucide-react';
import { DSButton, DSInput } from '../../../design-system';
import { CurrencyAmountInput } from '../../../shared/components/CurrencyAmountInput';

export const OnboardingModal: React.FC = () => {
  const { user, setUser, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [selectedCurrency, setSelectedCurrency] = useState<string>(
    user?.preferredCurrency || 'COP'
  );
  const [countrySearch, setCountrySearch] = useState('');
  const [accountName, setAccountName] = useState('Cuenta Principal');
  const [initialBalance, setInitialBalance] = useState<string>('');
  const [step, setStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // If user has already completed onboarding, don't show
  if (!user || user.hasCompletedOnboarding) {
    return null;
  }

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      const parsedBalance = parseFloat(initialBalance.replace(/,/g, '')) || 0;
      const res = await authService.completeOnboarding({
        preferredCurrency: selectedCurrency,
        accountName: accountName.trim() || 'Cuenta Principal',
        initialBalance: parsedBalance,
      });

      if (res.data?.user) {
        setUser(res.data.user);
      } else {
        await refreshUser();
      }

      // Invalidate relevant React Query caches
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['financial-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });

      showToast({
        type: 'success',
        message: `¡Bienvenido! Tu cuenta ha sido configurada en ${selectedCurrency}.`,
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        message: err.message || 'Error al completar la configuración inicial.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCurrencyObj =
    POPULAR_CURRENCIES.find((c) => c.code === selectedCurrency) || POPULAR_CURRENCIES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#11181C]/70 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#EAEDEB] overflow-hidden my-8"
      >
        {/* Header Banner */}
        <div className="bg-[#11181C] p-6 sm:p-8 text-white relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#A3F732]/15 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-36 h-36 bg-[#A3F732]/10 rounded-full blur-xl pointer-events-none" />

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#A3F732] text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Configuración Rápida de Bienvenida</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                ¡Hola, {user.name.split(' ')[0]}!
              </h2>
              <p className="text-white/70 text-xs sm:text-sm mt-1 max-w-md">
                Personalicemos tu experiencia financiera en segundos para que todos tus balances,
                cuentas y reportes hablen tu mismo idioma.
              </p>
            </div>
            <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/10 border border-white/15 items-center justify-center text-[#A3F732] shrink-0">
              <TrendingUp className="w-7 h-7" />
            </div>
          </div>

          {/* Stepper Dots */}
          <div className="flex items-center gap-2 mt-6 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
                step === 1
                  ? 'bg-[#A3F732] text-[#0F1705]'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  step === 1 ? 'bg-[#11181C] text-[#A3F732]' : 'bg-white/20 text-white'
                }`}
              >
                1
              </span>
              <span>País y moneda</span>
            </button>
            <div className="w-4 h-[1px] bg-white/25" />
            <button
              type="button"
              onClick={() => setStep(2)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
                step === 2
                  ? 'bg-[#A3F732] text-[#0F1705]'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  step === 2 ? 'bg-[#11181C] text-[#A3F732]' : 'bg-white/20 text-white'
                }`}
              >
                2
              </span>
              <span>Tu primera cuenta</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#11181C]">
                      Selecciona tu país o divisa
                    </label>
                    <p className="text-xs text-[#687076]">
                      Adaptaremos los formatos numéricos y montos rápidos a tu país.
                    </p>
                  </div>
                  <div className="relative sm:w-52">
                    <Search className="w-3.5 h-3.5 text-[#9BA1A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder="Buscar país..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-[#F6F8F7] border border-[#EAEDEB] rounded-full text-[#11181C] placeholder:text-[#9BA1A6] focus:outline-none focus:border-[#11181C]"
                    />
                  </div>
                </div>

                {/* Currency Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {filteredCurrencies.map((c) => {
                    const isSelected = selectedCurrency === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setSelectedCurrency(c.code)}
                        className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#11181C] bg-[#ECFCCB]/60 text-[#11181C] ring-2 ring-[#A3F732] shadow-xs'
                            : 'border-[#EAEDEB] hover:border-[#11181C]/30 hover:bg-[#F6F8F7] text-[#11181C]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0" role="img" aria-label={c.country}>
                            {c.flag}
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-xs tracking-tight truncate">
                              {c.country}
                            </p>
                            <p className="text-[10px] text-[#687076] truncate">
                              {c.code} ({c.symbol})
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#11181C] text-[#A3F732] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Currency Summary Card */}
                <div className="bg-[#F6F8F7] rounded-2xl p-3.5 border border-[#EAEDEB] flex items-center gap-3 text-xs text-[#687076]">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDEB] flex items-center justify-center font-bold text-[#16A34A] shrink-0">
                    {selectedCurrencyObj.symbol}
                  </div>
                  <div>
                    <span className="font-bold text-[#11181C]">
                      {selectedCurrencyObj.flag} {selectedCurrencyObj.country} · {selectedCurrencyObj.name}
                    </span>
                    <p className="text-[11px] text-[#687076]">
                      Formato activo en{' '}
                      <strong className="font-mono text-[#16A34A]">
                        {selectedCurrencyObj.code}
                      </strong>{' '}
                      · Compatible con cuentas multidivisa.
                    </p>
                  </div>
                </div>

                {/* Step 1 Actions */}
                <div className="pt-2 flex justify-end">
                  <DSButton
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => setStep(2)}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Continuar al paso 2
                  </DSButton>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-bold text-[#11181C] mb-1">
                    Tu cuenta principal de inicio
                  </label>
                  <p className="text-xs text-[#687076]">
                    Configura el nombre y el saldo inicial en{' '}
                    <span className="font-bold text-[#16A34A]">
                      {selectedCurrencyObj.flag} {selectedCurrencyObj.code} ({selectedCurrencyObj.country})
                    </span>
                    .
                  </p>
                </div>

                <div className="space-y-4 bg-white p-1 rounded-2xl">
                  <DSInput
                    label="Nombre de tu primera cuenta"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Ej: Billetera Diaria, Nequi, Cuenta de Ahorros..."
                    helperText="Puedes agregar más cuentas bancarias o de efectivo en cualquier momento."
                  />

                  <CurrencyAmountInput
                    label="Saldo inicial"
                    value={initialBalance}
                    onChange={setInitialBalance}
                    currency={selectedCurrency}
                    onCurrencyChange={setSelectedCurrency}
                    min={0}
                    required={false}
                    helperText="Si inicias desde cero puedes dejarlo vacío."
                  />
                </div>

                {/* Step 2 Actions */}
                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-[#687076] hover:text-[#11181C] py-2 px-3 rounded-full hover:bg-[#F3F5F4] transition-colors cursor-pointer"
                  >
                    Volver a moneda
                  </button>

                  <DSButton
                    type="button"
                    variant="primary"
                    size="md"
                    isLoading={isSubmitting}
                    onClick={handleComplete}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Comenzar a Administrar Mis Finanzas
                  </DSButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
