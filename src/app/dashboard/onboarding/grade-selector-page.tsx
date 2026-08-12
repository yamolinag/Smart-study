// src/app/dashboard/onboarding/grade-selector-page.tsx
'use client';

import { useState } from 'react';
import { gradeLevels } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useProgress } from '@/lib/hooks/use-progress';
import { SmartStudyLogo } from '@/components/shared/logo';

export default function GradeSelectorPage() {
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const { updateUserProgress } = useProgress();

  const handleContinue = () => {
    if (selectedGrade) {
      updateUserProgress({ gradeLevel: selectedGrade });
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8">
        <SmartStudyLogo />
      </div>
      <Card className="w-full max-w-md animate-in fade-in">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <h1 className="font-headline text-3xl font-bold text-center">¡Bienvenido a Smart Study!</h1>
          <p className="text-muted-foreground mt-2 text-center">Para empezar, por favor selecciona tu grado escolar.</p>
          <div className="flex flex-col gap-4 my-8 w-full max-w-sm">
            {gradeLevels.map(grade => (
              <button
                key={grade.id}
                onClick={() => setSelectedGrade(grade.id)}
                className={cn(
                  'p-4 rounded-lg border-2 text-lg font-semibold transition-all',
                  selectedGrade === grade.id
                    ? 'bg-primary/10 border-primary'
                    : 'bg-muted/50 hover:border-primary/50'
                )}
              >
                {grade.name}
              </button>
            ))}
          </div>
          <Button size="lg" onClick={handleContinue} disabled={!selectedGrade}>
            Siguiente
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
