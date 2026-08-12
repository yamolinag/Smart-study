'use client';

import { useProgress } from '@/lib/hooks/use-progress';
import { ReactNode, useState, useEffect } from 'react';
import { Loader2, Home, Bot, User, LogOut } from 'lucide-react';
import GradeSelectorPage from './dashboard/onboarding/grade-selector-page';
import NameSelectorPage from './dashboard/onboarding/name-selector-page';
import { SmartStudyLogo } from '@/components/shared/logo';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { logoutFromApp } from '@/lib/firebase/auth';

export default function AppContent({ children }: { children: ReactNode }) {
  const { userProgress, loading, reloadUserProgress } = useProgress();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();

  // Sincroniza con Firestore al montar para asegurar datos actualizados
  useEffect(() => {
    reloadUserProgress();
  }, [reloadUserProgress]);

  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  // Onboarding Logic
  if (userProgress && !userProgress.onboardingComplete) {
    if (!userProgress.gradeLevel) {
      return <GradeSelectorPage />;
    }
    if (!userProgress.userName) {
      return <NameSelectorPage />;
    }
  }

  // Don't show header/nav on game or lesson pages
  const isGameOrLessonPage = pathname.startsWith('/dashboard/lesson/') || pathname.startsWith('/dashboard/trivia') || pathname.startsWith('/dashboard/hanged') || pathname.startsWith('/dashboard/polymath') || pathname.startsWith('/dashboard/diagnostic');

  if (isGameOrLessonPage) {
    return <main>{children}</main>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/30">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <SmartStudyLogo />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" asChild className={cn(pathname === '/' && 'bg-accent')}>
            <Link href="/">
              <Home className="h-5 w-5 md:mr-2" />
              <span className="hidden md:inline">Inicio</span>
            </Link>
          </Button>
          <Button variant="ghost" asChild className={cn(pathname === '/dashboard/nexo' && 'bg-accent')}>
            <Link href="/dashboard/nexo">
              <Bot className="h-5 w-5 md:mr-2" />
               <span className="hidden md:inline">Nexo Tutor</span>
            </Link>
          </Button>
          <Button variant="ghost" asChild className={cn(pathname === '/dashboard/profile' && 'bg-accent')}>
            <Link href="/dashboard/profile">
              <User className="h-5 w-5 md:mr-2" />
               <span className="hidden md:inline">Perfil</span>
            </Link>
          </Button>
          <Button
            variant="ghost"
            onClick={async () => {
              setIsLoggingOut(true);
              try {
                await logoutFromApp();
                // The auth state listener and reloadUserProgress will handle cleanup
              } catch (err) {
                console.error('Error al cerrar sesión:', err);
              } finally {
                setIsLoggingOut(false);
              }
            }}
            disabled={isLoggingOut}
          >
            <LogOut className="h-5 w-5 md:mr-2" />
            <span className="hidden md:inline">{isLoggingOut ? 'Cerrando...' : 'Salir'}</span>
          </Button>
        </div>
      </header>
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
