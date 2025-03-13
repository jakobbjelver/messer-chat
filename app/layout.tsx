import type { Metadata, Viewport } from 'next';
import { Toaster } from 'sonner';
import NextTopLoader from 'nextjs-toploader';

import { ThemeProvider } from '@/components/theme-provider';

import './globals.css';

import 'tailwind-scrollbar'
import { VersionChecker } from '@/components/version-checker';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  title: 'MesserChat',
  description: 'Chat like a Messer',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  minimumScale: 1,
  colorScheme: 'dark light'
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html
      lang="en"
      // `next-themes` injects an extra classname to the body element to avoid
      // visual flicker before hydration. Hence the `suppressHydrationWarning`
      // prop is necessary to avoid the React hydration mismatch warning.
      // https://github.com/pacocoursey/next-themes?tab=readme-ov-file#with-app
      suppressHydrationWarning
    >
      <body className="antialiased">

          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <NextTopLoader
              color={`hsl(var(--primary))`}
              showSpinner={false}
            />
            <Toaster position="bottom-right" closeButton/>
            <VersionChecker/>
            {children}
          </ThemeProvider>
      </body>
    </html>
  );
}
