import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

/** Light/dark theme with the system preference as the default. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem storageKey="tutti_theme" disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
