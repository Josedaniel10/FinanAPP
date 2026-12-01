export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  country: string;
  flag: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: Record<string, CurrencyInfo> = {
  COP: {
    code: 'COP',
    symbol: '$',
    name: 'Peso Colombiano',
    country: 'Colombia',
    flag: '🇨🇴',
    locale: 'es-CO',
    decimals: 2,
  },
  MXN: {
    code: 'MXN',
    symbol: '$',
    name: 'Peso Mexicano',
    country: 'México',
    flag: '🇲🇽',
    locale: 'es-MX',
    decimals: 2,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'Dólar Estadounidense',
    country: 'Estados Unidos',
    flag: '🇺🇸',
    locale: 'en-US',
    decimals: 2,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    country: 'España / Europa',
    flag: '🇪🇺',
    locale: 'es-ES',
    decimals: 2,
  },
  ARS: {
    code: 'ARS',
    symbol: '$',
    name: 'Peso Argentino',
    country: 'Argentina',
    flag: '🇦🇷',
    locale: 'es-AR',
    decimals: 2,
  },
  CLP: {
    code: 'CLP',
    symbol: '$',
    name: 'Peso Chileno',
    country: 'Chile',
    flag: '🇨🇱',
    locale: 'es-CL',
    decimals: 0,
  },
  PEN: {
    code: 'PEN',
    symbol: 'S/',
    name: 'Sol Peruano',
    country: 'Perú',
    flag: '🇵🇪',
    locale: 'es-PE',
    decimals: 2,
  },
  BRL: {
    code: 'BRL',
    symbol: 'R$',
    name: 'Real Brasileño',
    country: 'Brasil',
    flag: '🇧🇷',
    locale: 'pt-BR',
    decimals: 2,
  },
  UYU: {
    code: 'UYU',
    symbol: '$U',
    name: 'Peso Uruguayo',
    country: 'Uruguay',
    flag: '🇺🇾',
    locale: 'es-UY',
    decimals: 2,
  },
  DOP: {
    code: 'DOP',
    symbol: 'RD$',
    name: 'Peso Dominicano',
    country: 'Rep. Dominicana',
    flag: '🇩🇴',
    locale: 'es-DO',
    decimals: 2,
  },
  CRC: {
    code: 'CRC',
    symbol: '₡',
    name: 'Colón Costarricense',
    country: 'Costa Rica',
    flag: '🇨🇷',
    locale: 'es-CR',
    decimals: 2,
  },
  GTQ: {
    code: 'GTQ',
    symbol: 'Q',
    name: 'Quetzal Guatemalteco',
    country: 'Guatemala',
    flag: '🇬🇹',
    locale: 'es-GT',
    decimals: 2,
  },
  BOB: {
    code: 'BOB',
    symbol: 'Bs',
    name: 'Boliviano',
    country: 'Bolivia',
    flag: '🇧🇴',
    locale: 'es-BO',
    decimals: 2,
  },
  PYG: {
    code: 'PYG',
    symbol: '₲',
    name: 'Guaraní Paraguayo',
    country: 'Paraguay',
    flag: '🇵🇾',
    locale: 'es-PY',
    decimals: 0,
  },
  VES: {
    code: 'VES',
    symbol: 'Bs.',
    name: 'Bolívar Venezolano',
    country: 'Venezuela',
    flag: '🇻🇪',
    locale: 'es-VE',
    decimals: 2,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'Libra Esterlina',
    country: 'Reino Unido',
    flag: '🇬🇧',
    locale: 'en-GB',
    decimals: 2,
  },
  CAD: {
    code: 'CAD',
    symbol: '$',
    name: 'Dólar Canadiense',
    country: 'Canadá',
    flag: '🇨🇦',
    locale: 'en-CA',
    decimals: 2,
  },
};

export const POPULAR_CURRENCIES: CurrencyInfo[] = Object.values(CURRENCIES);

export function getCurrencyInfo(code?: string): CurrencyInfo {
  const normalized = (code || 'USD').toUpperCase().trim();
  return (
    CURRENCIES[normalized] || {
      code: normalized,
      symbol: '$',
      name: normalized,
      country: normalized,
      flag: '🌐',
      locale: 'es-ES',
      decimals: 2,
    }
  );
}

const COMMA_DECIMAL_LOCALES = new Set([
  'es-CO',
  'es-AR',
  'es-CL',
  'es-ES',
  'pt-BR',
  'es-UY',
  'es-VE',
  'es-CR',
  'es-BO',
  'es-PY',
]);

export function getLocaleSeparators(locale: string): {
  group: '.' | ',';
  decimal: ',' | '.';
} {
  if (COMMA_DECIMAL_LOCALES.has(locale)) {
    return { group: '.', decimal: ',' };
  }
  return { group: ',', decimal: '.' };
}

export function formatRawMoneyForDisplay(
  rawValue: string,
  currencyCode?: string,
  trailingDecimal = false
): string {
  if (!rawValue) return '';
  const info = getCurrencyInfo(currencyCode);
  const { group, decimal } = getLocaleSeparators(info.locale);

  const sanitized = rawValue.replace(/[^0-9.]/g, '');
  if (!sanitized) return '';

  const [intRaw = '', decRaw] = sanitized.split('.');
  const cleanInt = intRaw.replace(/^0+(?=\d)/, '') || (intRaw ? '0' : '');
  const groupedInt = cleanInt.replace(/\B(?=(\d{3})+(?!\d))/g, group);

  if (info.decimals === 0) {
    return groupedInt;
  }

  if (decRaw !== undefined) {
    return `${groupedInt}${decimal}${decRaw.slice(0, info.decimals)}`;
  }

  if (trailingDecimal) {
    return `${groupedInt}${decimal}`;
  }

  return groupedInt;
}

export function formatMoney(
  amount: number,
  currencyCode?: string,
  options?: {
    showCode?: boolean;
    showSign?: boolean;
  }
): string {
  const curr = getCurrencyInfo(currencyCode);
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  const isNegative = safeAmount < 0;
  const absoluteAmount = Math.abs(safeAmount);

  const formattedNum = absoluteAmount.toLocaleString(curr.locale, {
    minimumFractionDigits: curr.decimals,
    maximumFractionDigits: curr.decimals,
  });

  const sign = isNegative ? '-' : options?.showSign && safeAmount > 0 ? '+' : '';
  const codeSuffix = options?.showCode ? ` ${curr.code}` : '';

  return `${sign}${curr.symbol} ${formattedNum}${codeSuffix}`;
}

export interface CurrencyPreset {
  label: string;
  amount: number;
}

export interface CurrencyGuidance {
  decimals: number;
  step: string;
  placeholder: string;
  hint: string;
  typicalAmount: string;
  presets: CurrencyPreset[];
}

export function getCurrencyGuidance(currencyCode?: string): CurrencyGuidance {
  const info = getCurrencyInfo(currencyCode);
  const { group, decimal } = getLocaleSeparators(info.locale);

  if (info.code === 'COP') {
    return {
      decimals: 2,
      step: '100',
      placeholder: '50.000',
      hint: `Miles con (${group}) · Centavos con (${decimal})`,
      typicalAmount: formatMoney(50000, info.code),
      presets: [
        { label: '+10 mil', amount: 10000 },
        { label: '+50 mil', amount: 50000 },
        { label: '+100 mil', amount: 100000 },
        { label: '+500 mil', amount: 500000 },
      ],
    };
  }

  if (info.code === 'CLP') {
    return {
      decimals: 0,
      step: '100',
      placeholder: '25.000',
      hint: `Sin centavos · Miles con (${group})`,
      typicalAmount: formatMoney(25000, info.code),
      presets: [
        { label: '+5 mil', amount: 5000 },
        { label: '+10 mil', amount: 10000 },
        { label: '+50 mil', amount: 50000 },
        { label: '+100 mil', amount: 100000 },
      ],
    };
  }

  if (info.code === 'PYG') {
    return {
      decimals: 0,
      step: '1000',
      placeholder: '150.000',
      hint: `Sin centavos · Miles con (${group})`,
      typicalAmount: formatMoney(150000, info.code),
      presets: [
        { label: '+50 mil', amount: 50000 },
        { label: '+100 mil', amount: 100000 },
        { label: '+500 mil', amount: 500000 },
        { label: '+1 M', amount: 1000000 },
      ],
    };
  }

  if (info.code === 'ARS') {
    return {
      decimals: 2,
      step: '100',
      placeholder: '15.000',
      hint: `Miles con (${group}) · Centavos con (${decimal})`,
      typicalAmount: formatMoney(15000, info.code),
      presets: [
        { label: '+5 mil', amount: 5000 },
        { label: '+10 mil', amount: 10000 },
        { label: '+50 mil', amount: 50000 },
        { label: '+100 mil', amount: 100000 },
      ],
    };
  }

  if (info.code === 'CRC') {
    return {
      decimals: 2,
      step: '100',
      placeholder: '25.000',
      hint: `Miles con (${group}) · Centavos con (${decimal})`,
      typicalAmount: formatMoney(25000, info.code),
      presets: [
        { label: '+5 mil', amount: 5000 },
        { label: '+10 mil', amount: 10000 },
        { label: '+25 mil', amount: 25000 },
        { label: '+50 mil', amount: 50000 },
      ],
    };
  }

  if (info.code === 'MXN' || info.code === 'UYU' || info.code === 'DOP') {
    return {
      decimals: 2,
      step: '1',
      placeholder: info.code === 'UYU' ? '1.500' : '500.00',
      hint: `Miles con (${group}) · Centavos con (${decimal})`,
      typicalAmount: formatMoney(500, info.code),
      presets: [
        { label: `+${info.symbol}100`, amount: 100 },
        { label: `+${info.symbol}500`, amount: 500 },
        { label: `+${info.symbol}1${group}000`, amount: 1000 },
        { label: `+${info.symbol}5${group}000`, amount: 5000 },
      ],
    };
  }

  return {
    decimals: info.decimals,
    step: '0.01',
    placeholder: decimal === ',' ? '150,00' : '150.00',
    hint: `Miles con (${group}) · Centavos con (${decimal})`,
    typicalAmount: formatMoney(150, info.code),
    presets: [
      { label: `+${info.symbol}10`, amount: 10 },
      { label: `+${info.symbol}50`, amount: 50 },
      { label: `+${info.symbol}100`, amount: 100 },
      { label: `+${info.symbol}500`, amount: 500 },
    ],
  };
}
