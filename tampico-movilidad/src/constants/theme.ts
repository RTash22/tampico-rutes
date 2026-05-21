// Design System — Tampico Movilidad Inteligente
export const Colors = {
  // Primary palette – vibrant teal/cyan inspired by Tampico's coastal identity
  primary: '#00B4D8',
  primaryDark: '#0096C7',
  primaryLight: '#90E0EF',
  primaryGhost: 'rgba(0, 180, 216, 0.08)',

  // Accent – warm amber for CTAs and highlights
  accent: '#FF9F1C',
  accentDark: '#E08700',
  accentLight: '#FFBF69',

  // Semantic
  success: '#06D6A0',
  successDark: '#05B384',
  warning: '#FFD166',
  danger: '#EF476F',
  dangerDark: '#D63A5E',
  info: '#118AB2',

  // Neutrals
  white: '#FFFFFF',
  background: '#F8FAFE',
  surface: '#FFFFFF',
  surfaceElevated: '#F1F5FB',
  border: '#E2E8F0',
  borderLight: '#F0F4F8',
  textPrimary: '#1A2138',
  textSecondary: '#5A6785',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',

  // Dark mode (for future use)
  darkBg: '#0F1729',
  darkSurface: '#1A2744',
  darkBorder: '#2D3F5F',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#00B4D8', '#0096C7', '#0077B6'] as const,
  gradientAccent: ['#FF9F1C', '#F77F00'] as const,
  gradientDark: ['#1A2138', '#0F1729'] as const,
  gradientHero: ['#00B4D8', '#0096C7', '#023E8A'] as const,
  gradientSuccess: ['#06D6A0', '#05B384'] as const,
};

export const Fonts = {
  regular: 'System',
  medium: 'System',
  semiBold: 'System',
  bold: 'System',
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    hero: 40,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
};

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 64,
};

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#1A2138',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#1A2138',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1A2138',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  colored: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  }),
};
