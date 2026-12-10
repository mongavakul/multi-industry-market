import { Platform } from 'react-native';

export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const Colors = {
  // Core brand — disciplined midnight navy & cobalt blue
  navy: '#0A192F',
  navyLight: '#132B4D',
  blue: '#1E40AF',
  blueBright: '#2563EB',
  blueSoft: '#EEF4FF',
  blueBorder: '#D5E3FF',

  // Backgrounds & surfaces
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F4F9',
  surfaceMuted: '#E4E9F2',

  // Text hierarchy
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textLight: '#94A3B8',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#B8C4D9',

  // Hairline borders
  border: '#E6EAF2',
  borderLight: '#F1F4F9',

  // Status semantics (restrained, high-legibility)
  success: '#047857',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#B45309',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  danger: '#B91C1C',
  dangerSoft: '#FEF2F2',
  dangerBorder: '#FECACA',
  info: '#0369A1',
  infoSoft: '#F0F9FF',
  purple: '#6D28D9',
  purpleSoft: '#F5F3FF',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 9999,
} as const;

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#0A192F',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.045,
      shadowRadius: 16,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#0A192F',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.045,
      shadowRadius: 16,
    },
  }),
  elevated: Platform.select({
    ios: {
      shadowColor: '#0A192F',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.1,
      shadowRadius: 24,
    },
    android: {
      elevation: 5,
    },
    default: {
      shadowColor: '#0A192F',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.1,
      shadowRadius: 24,
    },
  }),
};

export const Typography = {
  heroTitle: {
    fontFamily: FontFamily.extrabold,
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.7,
    lineHeight: 34,
  },
  h1: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  h3: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: Colors.text,
    letterSpacing: -0.1,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  bodyMedium: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.text,
  },
  caption: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  micro: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.textMuted,
    letterSpacing: 0.6,
  },
};
