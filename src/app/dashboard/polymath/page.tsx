// src/app/dashboard/polymath/page.tsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProgress } from '@/lib/hooks/use-progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Zap } from 'lucide-react';
import { SmartStudyLogo } from '@/components/shared/logo';
import { savePolymathResultAction } from '@/app/actions';
import { polymathConcepts, type PolymathConcept } from '@/lib/polymath-data';

const TIME_PER_QUESTION = 5;
const SUBJECTS = ['Ciencias Naturales', 'Ciencias Sociales', 'Español', 'Matemáticas', 'Inglés'];

type GameStatus = 'loading' | 'playing' | 'finished';

function shuffle<T>(array: T[]): T[] {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

// Function to get a random concept, ensuring it's not the same as the last one
function getRandomConcept(concepts: PolymathConcept[], lastConcept: string | null): PolymathConcept {
    let newConcept: PolymathConcept;
    do {
        newConcept = concepts[Math.floor(Math.random() * concepts.length)];
    } while (newConcept.concept === lastConcept);
    return newConcept;
}

export default function PolymathPage() {
  const { userProgress, loading: progressLoading, updateUserProgress } = useProgress();
  const router = useRouter();

  const [status, setStatus] = useState<GameStatus>('loading');
  const [currentConcept, setCurrentConcept] = useState<PolymathConcept | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [finishReason, setFinishReason] = useState<'mistake' | 'timeout' | null>(null);

  const shuffledSubjects = React.useMemo(() => shuffle([...SUBJECTS]), []);
  const hasSavedResult = useRef(false);

  const allConcepts = React.useMemo(() => {
    return Object.values(polymathConcepts).flat();
  }, []);

  const endGame = useCallback((reason: 'timeout' | 'mistake') => {
    setStatus('finished');
    setFinishReason(reason);
  }, []);

  const startNewGame = useCallback(() => {
    setStatus('loading');
    hasSavedResult.current = false;
    setScore(0);
    setCurrentConcept(getRandomConcept(allConcepts, null));
    setTimeLeft(TIME_PER_QUESTION);
    setStatus('playing');
  }, [allConcepts]);

  useEffect(() => {
    if (!progressLoading) {
        startNewGame();
    }
  }, [progressLoading, startNewGame]);

  // Timer effect
  useEffect(() => {
    if (status !== 'playing') return;

    if (timeLeft <= 0) {
      endGame('timeout');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [status, timeLeft, endGame]);

  // Save result effect
  useEffect(() => {
    if (status === 'finished' && !hasSavedResult.current && userProgress?.userName) {
      if (score > 0) {
        updateUserProgress({
          polymathStats: {
            gamesPlayed: (userProgress?.polymathStats?.gamesPlayed || 0) + 1,
            highScore: Math.max(userProgress?.polymathStats?.highScore || 0, score),
            totalScore: (userProgress?.polymathStats?.totalScore || 0) + score,
          }
        });
        savePolymathResultAction(userProgress.userName, { score });
      }
      hasSavedResult.current = true;
    }
  }, [status, score, userProgress, updateUserProgress]);

  const handleAnswerSelect = (selectedSubject: string) => {
    if (status !== 'playing' || !currentConcept) return;

    const isCorrect = selectedSubject === currentConcept.subject;

    if (isCorrect) {
      setScore(prev => prev + 1);
      setCurrentConcept(getRandomConcept(allConcepts, currentConcept.concept));
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      endGame('mistake');
    }
  };


  if (progressLoading || status === 'loading' || !currentConcept) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Preparando el desafío Polimata...</p>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center p-4 bg-muted/30">
      <div className="absolute top-4 left-4"><SmartStudyLogo /></div>
      
      <div className="w-full max-w-2xl">
        {status === 'playing' ? (
          <Card className="shadow-2xl">
            <CardHeader className="items-center">
              <div className="flex items-center gap-2 text-primary font-bold">
                <Zap />
                <CardTitle className="font-headline text-center text-3xl">Desafío Polimata</CardTitle>
              </div>
              <CardDescription>Clasifica el concepto en el área correcta. ¡El juego termina si te equivocas!</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
              <div className="w-full flex justify-between items-center px-2">
                 <div className="flex items-center justify-center text-6xl font-bold text-primary">
                  {timeLeft}
                </div>
                <p className="font-bold text-lg">Puntos: {score}</p>
              </div>
              <div className="p-6 rounded-lg bg-background border-2 w-full text-center min-h-[100px] flex items-center justify-center">
                  <p className="text-2xl font-bold">{currentConcept.concept}</p>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                {shuffledSubjects.map(subject => (
                  <Button 
                    key={subject}
                    variant="outline"
                    size="lg"
                    className="h-auto py-4 text-base"
                    onClick={() => handleAnswerSelect(subject)}
                  >
                    {subject}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="w-full max-w-md animate-in fade-in text-center">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">
                {finishReason === 'timeout' ? "¡Se acabó el tiempo!" : "¡Juego Terminado!"}
              </CardTitle>
              <CardDescription>
                Clasificaste conceptos como un verdadero Polimata.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <Alert>
                <AlertTitle className="text-center text-lg">Tu Puntuación Final</AlertTitle>
                <AlertDescription className="text-center text-6xl font-bold text-primary">
                  {score}
                </AlertDescription>
              </Alert>
              {userProgress && (
                <p className="text-muted-foreground">Tu récord anterior: {userProgress.polymathStats?.highScore || 0}</p>
              )}
              <div className="flex gap-4 mt-4">
                <Button onClick={startNewGame}>Jugar de Nuevo</Button>
                <Button variant="outline" onClick={() => router.push('/')}>Volver al Inicio</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
