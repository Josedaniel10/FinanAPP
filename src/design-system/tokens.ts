/**
 * Caudal Design System - Minimalist Electric Lime & Obsidian Tokens
 * Centraliza la identidad visual, paleta semántica, tipografía y radios.
 */

export const dsTokens = {
  colors: {
    brand: {
      primary: '#A3F732', // Electric Lime
      primaryHover: '#92E81E',
      primaryLight: '#ECFCCB',
      primaryInk: '#0F1705',
      obsidian: '#11181C',
      primaryFocusRing: 'rgba(163, 247, 50, 0.35)',
    },
    neutral: {
      canvas: '#F6F8F7',
      surface: '#FFFFFF',
      surfaceMuted: '#F3F5F4',
      border: '#EAEDEB',
      borderHover: '#D7DDD9',
      textPrimary: '#11181C',
      textSecondary: '#687076',
      textMuted: '#9BA1A6',
    },
    semantic: {
      success: '#16A34A',
      successSurface: '#ECFDF5',
      warning: '#F59E0B',
      warningSurface: '#FFFBEB',
      danger: '#F43F5E',
      dangerSurface: '#FFF1F2',
      info: '#0EA5E9',
      infoSurface: '#F0F9FF',
    },
  },
  radius: {
    sm: 'rounded-xl',
    md: 'rounded-2xl',
    lg: 'rounded-3xl',
    full: 'rounded-full',
  },
  typography: {
    fontDisplay: 'font-sans font-bold tracking-tight text-[#11181C]',
    fontBody: 'font-sans text-sm text-[#687076] leading-relaxed',
    fontNumeric: 'font-sans tabular-nums',
  },
  transitions: {
    default: 'transition-all duration-150 ease-out',
  },
} as const;

export type DSTokens = typeof dsTokens;
