/**
 * Design Tokens for Voice AI Transaction Modal
 * Matching Caudal Electric Lime & Obsidian theme
 */

export const voiceTokens = {
  colors: {
    primary: '#A3F732', // Electric Lime
    primaryHover: '#92E81E',
    primaryLight: '#ECFCCB',
    primaryGlow: 'rgba(163, 247, 50, 0.25)',
    income: '#16A34A',
    incomeBg: '#ECFCCB',
    incomeBorder: '#A3F732',
    expense: '#E11D48',
    expenseBg: '#FFF1F2',
    expenseBorder: '#FECDD3',
    transfer: '#0284C7',
    transferBg: '#F0F9FF',
    transferBorder: '#BAE6FD',
    neutralDark: '#11181C',
    neutralGray: '#687076',
    neutralLight: '#F6F8F7',
    surface: '#FFFFFF',
    border: '#EAEDEB',
  },
  radii: {
    sheetTop: '24px',
    card: '16px',
    button: '9999px',
    pill: '9999px',
  },
  shadows: {
    sheet: '0 -10px 40px rgba(17, 24, 28, 0.08)',
    buttonPrimary: '0 4px 14px rgba(163, 247, 50, 0.28)',
    card: '0 1px 3px rgba(17, 24, 28, 0.04)',
  },
  transitions: {
    fast: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
    normal: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

/**
 * Format currency in Colombian Pesos (COP) with thousands separator
 * Example: 15000 -> "$ 15.000"
 * Example: 1500000 -> "$ 1.500.000"
 */
export function formatCOP(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '$ 0';
  }
  const hasDecimals = amount % 1 !== 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount).replace('COP', '').trim();
}

/**
 * Mobile subtle haptic feedback
 */
export function triggerHaptic(type: 'start' | 'confirm' | 'tap' = 'tap') {
  if (typeof window !== 'undefined' && 'navigator' in window && window.navigator.vibrate) {
    try {
      if (type === 'start') {
        window.navigator.vibrate([15]);
      } else if (type === 'confirm') {
        window.navigator.vibrate([20, 40, 20]);
      } else {
        window.navigator.vibrate([10]);
      }
    } catch {
      // Haptics not allowed or supported on this device
    }
  }
}
