// Design tokens mirrored from DesignSystem.swift

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  none: 0,
  sharp: 4,
  medium: 8,
} as const;

export const borderWidth = {
  thin: 1,
  medium: 2,
  thick: 3,
} as const;

export const heights = {
  buttonLarge: 56,
  buttonMedium: 44,
  buttonSmall: 36,
  inputField: 48,
  setIndicator: 48,
  tabBar: 56,
  restTimerBar: 80,
} as const;

export const duration = {
  quick: 150,
  standard: 250,
  slow: 400,
  celebration: 600,
} as const;

export const typography = {
  displayLarge: 72,
  displayMedium: 48,
  displaySmall: 32,
  headlineLarge: 24,
  headlineMedium: 20,
  bodyLarge: 17,
  bodyMedium: 15,
  caption: 13,
  micro: 11,
} as const;

export const colors = {
  appBg: '#0A0A0B',
  card: '#141416',
  cardLight: '#1E1E21',
  surface: '#252528',
  accent: '#00E676',
  accentLight: '#69F0AE',
  accentDark: '#00C853',
  success: '#00E676',
  warning: '#FFB300',
  error: '#FF1744',
  warmup: '#00BCD4',
  drop: '#7C4DFF',
  chartA: '#00E676',
  chartB: '#A371F7',
  textPrimary: '#FAFAFA',
  textSecondary: '#9E9E9E',
  textTertiary: '#616161',
  textDisabled: '#424242',
  border: '#2A2A2D',
  borderAccent: '#00E676',
  divider: '#1E1E21',
  lift: '#4A4A4D',
} as const;
