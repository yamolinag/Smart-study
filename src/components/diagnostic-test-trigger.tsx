// src/components/diagnostic-test-trigger.tsx
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useProgress } from '@/lib/hooks/use-progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

export function DiagnosticTestTrigger() {
  const { userProgress } = useProgress();
  const hasUserName = !!userProgress?.userName && userProgress.userName.trim().length > 2;

  if (!hasUserName) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={0}>
              <Button disabled>Iniciar Prueba de Diagnóstico</Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>Por favor, guarda un nombre en tu perfil para poder realizar la prueba.</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Button asChild>
      <Link href="/dashboard/diagnostic">Iniciar Prueba de Diagnóstico</Link>
    </Button>
  );
}
