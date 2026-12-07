
import '@/global.css';

import { Platform } from 'react-native';

/**
 * UT-VL Design System
 *
 * Visual direction:
 * Premium, minimal, professional and accessible.
 *
 * Dark mode: Deep neutral surfaces and white typography.
 * Light mode: Clean white surfaces and dark typography.
 * Accent: Restrained professional blue.
 */

export const Colors = {
  light: {
    // Main surfaces
    background: '#FFFFFF',
    backgroundElement: '#F8F9FA',
    backgroundSelected: '#E8F0FE',
    inputBackground: '#F8F9FA',

    // Typography
    text: '#202124',
    textSecondary: '#5F6368',
    textTertiary: '#80868B',

    // Interactive elements
    primary: '#1A73E8',
    primaryPressed: '#1558B0',
    onPrimary: '#FFFFFF',

    // Structure
    border: '#DADCE0',
    divider: '#E8EAED',

    // Status
    success: '#188038',
    warning: '#B06000',
    danger: '#D93025',

    // Utility
    disabled: '#9AA0A6',
    overlay: 'rgba(32, 33, 36, 0.48)',
  },

  dark: {
    // Main surfaces
    background: '#0B0D10',
    backgroundElement: '#15181E',
    backgroundSelected: '#202A3A',
    inputBackground: '#15181E',

    // Typography
    text: '#FFFFFF',
    textSecondary: '#BDC1C6',
    textTertiary: '#9AA0A6',

    // Interactive elements
    primary: '#A8C7FA',
    primaryPressed: '#8AB4F8',
    onPrimary: '#062E6F',

    // Structure
    border: '#30343B',
    divider: '#242830',

    // Status
    success: '#81C995',
    warning: '#FDD663',
    danger: '#F28B82',

    // Utility
    disabled: '#6F7782',
    overlay: 'rgba(0, 0, 0, 0.68)',
  },
} as const;

export type ThemeColor =
  keyof typeof Colors.light &
  keyof typeof Colors.dark;

/**
 * Platform typography
 */
export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },

  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },

  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/**
 * Consistent spacing scale.
 * Existing values are preserved for compatibility.
 */
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/**
 * Platform layout configuration.
 */
export const BottomTabInset = Platform.select({
  ios: 50,
  android: 80,
}) ?? 0;

/**
 * Maximum content width for responsive layouts.
 */
export const MaxContentWidth = 800;
