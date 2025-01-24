'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ThemeProviderProps } from 'next-themes/dist/types';

export const themes = [
  'light',
  'dark',
  'light-crimson',
  'light-tahiti',
  'light-midnight',
  'light-urban',
  'light-zen',
  'light-neon',
  'dark-crimson',
  'dark-tahiti',
  'dark-midnight',
  'dark-urban',
  'dark-zen',
  'dark-neon',
]

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider themes={themes} {...props}>{children}</NextThemesProvider>;
}
