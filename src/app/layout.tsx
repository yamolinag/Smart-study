'use client';
// src/app/layout.tsx
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { ProgressProvider } from '@/lib/hooks/use-progress';
import { ThemeProvider } from '@/components/theme-provider';
import AppContent from './app-content';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <title>Smart Study: Tu conocimiento, a tu ritmo.</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ProgressProvider>
            <AppContent>
              {children}
            </AppContent>
          </ProgressProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
