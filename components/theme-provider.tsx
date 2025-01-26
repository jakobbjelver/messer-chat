'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ThemeProviderProps } from 'next-themes/dist/types';

export const themes = [
  'light',
  'dark',
  'light-clarity',
  'light-velocity',
  'light-depth',
  'light-ascend',
  'light-evolve',
  'light-luminous',
  'light-nexus',
  'light-solace',
  'light-precision',
  'dark-clarity',
  'dark-velocity',
  'dark-depth',
  'dark-ascend',
  'dark-evolve',
  'dark-luminous',
  'dark-nexus',
  'dark-solace',
  'dark-precision',
]

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider themes={themes} {...props}>{children}</NextThemesProvider>;
}
