'use client';

import { useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { diagnosticQuestions } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { type UserProgress } from '@/lib/hooks/use-progress';
import { getDiagnosticFeedback, saveUserProgress } from '@/app/actions';

type DiagnosticTestProps = {
  gradeId: string;
  userName: string;
  onFinish: (feedback: string) => void;
  isGeneratingFeedback: boolean;
  setIsGeneratingFeedback: (isGenerating: boolean) => void;
  userProgress: UserProgress | null;
  updateUserProgress: (data: Partial<UserProgress>) => void;
};

type ResultsByArea = Record<string, { correct: number; total: number; topics: Record<string, { correct: number; total: number }> }>;


// Helper function to shuffle an array
function shuffle<T>(array: T[]): T[] {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

export function DiagnosticTest({
  gradeId,
  userName,
  onFinish,
  isGeneratingFeedback,
  setIsGeneratingFeedback,
  userProgress,
  updateUserProgress,
}: DiagnosticTestProps) {
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const quiz = useMemo(() => {
    const allQuestionsForGrade = diagnosticQuestions[gradeId as keyof typeof diagnosticQuestions] || [];
    return shuffle([...allQuestionsForGrade]).slice(0, 15);
  }, [gradeId]);


  const handleQuizNext = async () => {
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      if (!userName || !userProgress?.gradeLevel) {
        onFinish("Error: No se pudo encontrar el nombre o el grado del usuario.");
        return;
      }

      setIsGeneratingFeedback(true);
      try {
        const resultsByArea: ResultsByArea = quiz.reduce((acc, q, index) => {
          const isCorrect = quizAnswers[index] === q.correct;
          if (!acc[q.area]) {
            acc[q.area] = { correct: 0, total: 0, topics: {} };
          }
          if (!acc[q.area].topics[q.topic]) {
            acc[q.area].topics[q.topic] = { correct: 0, total: 0 };
          }

          acc[q.area].total++;
          acc[q.area].topics[q.topic].total++;
          if (isCorrect) {
            acc[q.area].correct++;
            acc[q.area].topics[q.topic].correct++;
          }
          return acc;
        }, {} as ResultsByArea);
        
        const areaScores: Record<string, number> = {};
        for(const area in resultsByArea) {
            const { correct, total } = resultsByArea[area];
            const score = total > 0 ? parseFloat(((10 / total) * correct).toFixed(1)) : 0;
            areaScores[area] = score;
        }
        
        const updatedProgressData = { 
          diagnosticResults: areaScores,
          diagnosticComplete: true, 
          onboardingComplete: true
        };
        
        // Update local progress state immediately for UI consistency
        updateUserProgress(updatedProgressData);

        // Prepare the complete progress object to be saved to the server
        const progressToSave: UserProgress = {
            ...(userProgress || {}),
            ...updatedProgressData,
            gradeLevel: gradeId,
            userName: userName,
        } as UserProgress;

        // Save progress to server first. Prefer uid if available to keep consistency.
        const saveId = userProgress?.uid || progressToSave.userName;
        if (saveId) {
          await saveUserProgress(saveId, progressToSave);
        }
        
        // Now generate feedback with the saved data
        const feedbackResult = await getDiagnosticFeedback(
          JSON.stringify(resultsByArea),
          userName,
          progressToSave.gradeLevel
        );

        onFinish(feedbackResult);

      } catch (error) {
        console.error("Error getting feedback:", error);
        onFinish("Hubo un error al generar tu feedback. ¡No te preocupes! Puedes intentarlo de nuevo más tarde o continuar a tu senda.");
      } finally {
        setIsGeneratingFeedback(false);
      }
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setQuizAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: answer,
    }));
  };

  const question = quiz[currentQuestionIndex];
  
  if (!gradeId || quiz.length === 0) {
    return (
      <Card>
        <CardHeader>
             <CardTitle className="font-headline text-2xl">Prueba no disponible</CardTitle>
        </CardHeader>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">No hay una prueba de diagnóstico disponible para tu grado o no se ha seleccionado un grado.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full">
      <CardHeader className="px-0 text-center">
        <CardTitle className="font-headline text-2xl">Prueba de Diagnóstico</CardTitle>
        <CardDescription>¡Es hora de empezar! Veamos qué tanto sabes.</CardDescription>
        <Progress value={((currentQuestionIndex + 1) / quiz.length) * 100} className="mt-4" />
      </CardHeader>
      <CardContent className="px-0 mt-6">
        <div className="text-center mb-6">
            <p className="text-sm font-semibold text-primary">{question.area}</p>
            <p className="text-lg font-semibold mt-1">{question.text}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.answers.map(answer => (
            <Button 
                key={answer} 
                variant={quizAnswers[currentQuestionIndex] === answer ? 'default' : 'outline'} 
                size="lg" 
                className="h-auto whitespace-normal min-h-11 py-3"
                onClick={() => handleAnswerSelect(answer)}
            >
              {answer}
            </Button>
          ))}
        </div>
        <div className="flex justify-center mt-8">
          <Button onClick={handleQuizNext} disabled={!quizAnswers[currentQuestionIndex] || isGeneratingFeedback} size="lg">
            {isGeneratingFeedback ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analizando...
              </>
            ) : currentQuestionIndex < quiz.length - 1 ? (
              'Siguiente'
            ) : (
              'Finalizar y ver resultados'
            )}
          </Button>
        </div>
      </CardContent>
    </div>
  );
}
