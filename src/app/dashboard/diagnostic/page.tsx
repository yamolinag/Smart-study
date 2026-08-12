// src/app/dashboard/diagnostic/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { DiagnosticTest } from '@/components/diagnostic-test';
import { useProgress } from '@/lib/hooks/use-progress';
import { Loader2 } from 'lucide-react';
import { SmartStudyLogo } from '@/components/shared/logo';

export default function DiagnosticTestPage() {
  const { userProgress, loading, updateUserProgress } = useProgress();
  const [feedback, setFeedback] = useState('');
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [isTestFinished, setIsTestFinished] = useState(false);
  const router = useRouter();

  const handleTestFinish = (generatedFeedback: string) => {
    setFeedback(generatedFeedback);
    setIsTestFinished(true);
    // Mark diagnostic as complete. If onboarding isn't complete, this is the final step.
    updateUserProgress({ 
        diagnosticComplete: true,
        // Onboarding is handled separately now. Only mark diagnostic as complete.
    });
  };

  const handleGoToDashboard = () => {
    router.push('/');
    router.refresh();
  };


  if (loading || !userProgress) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <SmartStudyLogo />
      </div>
      
      <div className="w-full max-w-2xl">
        {!isTestFinished ? (
          <DiagnosticTest
            gradeId={userProgress.gradeLevel}
            userName={userProgress.userName}
            userProgress={userProgress}
            updateUserProgress={updateUserProgress}
            onFinish={handleTestFinish}
            isGeneratingFeedback={isGeneratingFeedback}
            setIsGeneratingFeedback={setIsGeneratingFeedback}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center animate-in fade-in">
            <h1 className="font-headline text-3xl font-bold">¡Diagnóstico Completo!</h1>
            <p className="text-muted-foreground mt-2">Aquí tienes un feedback personalizado para empezar tu senda.</p>
            <div className="prose dark:prose-invert rounded-md border bg-muted/50 p-4 mt-6 text-sm max-h-80 overflow-y-auto w-full text-left">
              {feedback.split('\n').map((line, i) => <p key={i}>{line}</p>)}
            </div>
            <Button onClick={handleGoToDashboard} className="mt-8">
              Ir al Inicio
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
