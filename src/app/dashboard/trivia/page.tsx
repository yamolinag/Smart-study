'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProgress } from '@/lib/hooks/use-progress';
import { type DiagnosticQuestion } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, ArrowRight, Check, X as IconX } from 'lucide-react';
import { SmartStudyLogo } from '@/components/shared/logo';
import { cn } from '@/lib/utils';
import { getTriviaQuestionsAction, saveTriviaResultAction } from '@/app/actions';

const TIME_PER_QUESTION = 7;
const TOTAL_QUESTIONS_REQUIRED = 10;
const MAX_FETCH_ATTEMPTS = 3;

type TriviaResult = {
  question: string;
  userAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
};

export default function TriviaPage() {
  const { userProgress, loading: progressLoading, updateUserProgress } = useProgress();
  const router = useRouter();

  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [results, setResults] = useState<TriviaResult[]>([]);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [errorLoading, setErrorLoading] = useState<string | null>(null);
  
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasSavedResult = useRef(false);

  const fetchQuestions = useCallback(async () => {
    if (!userProgress?.gradeLevel) {
        if (!progressLoading) {
            setErrorLoading("No se ha seleccionado un grado escolar. Ve a tu perfil para seleccionarlo.");
            setLoadingQuestions(false);
        }
        return;
    }
    
    setLoadingQuestions(true);
    setErrorLoading(null);
    hasSavedResult.current = false;
    
    let attempts = 0;
    while (attempts < MAX_FETCH_ATTEMPTS) {
        attempts++;
        try {
              const newQuestions = await getTriviaQuestionsAction(userProgress.gradeLevel);

          if (newQuestions && newQuestions.length >= TOTAL_QUESTIONS_REQUIRED) {
              const normalizedQuestions: DiagnosticQuestion[] = newQuestions.slice(0, TOTAL_QUESTIONS_REQUIRED).map((question) => ({
                  ...question,
                  area: question.area || question.topic || 'General',
              }));
              setQuestions(normalizedQuestions);
              setIsFinished(false);
              setCurrentQuestionIndex(0);
              setResults([]);
              setSelectedAnswer(null);
              setTimeLeft(TIME_PER_QUESTION);
              setLoadingQuestions(false);
              return;
          }
          console.warn(`Attempt ${attempts}: Fetched ${newQuestions?.length || 0} questions, required ${TOTAL_QUESTIONS_REQUIRED}. Retrying...`);
        } catch (error: any) {
          console.error(`Attempt ${attempts} failed:`, error.message);
        }
    }
    
    // If loop finishes without success
    setErrorLoading("No se pudieron cargar las preguntas después de varios intentos. Inténtalo de nuevo.");
    setLoadingQuestions(false);

  }, [userProgress?.gradeLevel, progressLoading]);

  // Initial fetch - runs only once
  useEffect(() => {
    if(!progressLoading) {
      fetchQuestions();
    }
  }, [progressLoading, fetchQuestions]);

  const handleFinish = useCallback(() => {
    setIsFinished(true);
    if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
    }
  }, []);

  const handleNextQuestion = useCallback(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return;

    const isCorrect = selectedAnswer === currentQuestion.correct;
    
    const newResult: TriviaResult = {
        question: currentQuestion.text,
        userAnswer: selectedAnswer,
        correctAnswer: currentQuestion.correct,
        isCorrect: isCorrect,
    };
    
    setResults(prevResults => [...prevResults, newResult]);
    setSelectedAnswer(null);
    

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      handleFinish();
    }
  }, [selectedAnswer, currentQuestionIndex, questions, handleFinish]);


  // Timer effect
  useEffect(() => {
    if (isFinished || loadingQuestions || questions.length === 0) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleNextQuestion();
          return TIME_PER_QUESTION;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isFinished, loadingQuestions, questions.length, handleNextQuestion]);
  
  // Effect to save results when game is finished
  useEffect(() => {
    if (isFinished && !hasSavedResult.current && results.length > 0 && userProgress?.userName) {
      const score = results.filter(r => r.isCorrect).length;

      updateUserProgress({
        triviaStats: {
          gamesPlayed: (userProgress.triviaStats?.gamesPlayed || 0) + 1,
          totalScore: (userProgress.triviaStats?.totalScore || 0) + score,
          totalQuestions: (userProgress.triviaStats?.totalQuestions || 0) + results.length,
        },
      });
      
      saveTriviaResultAction(userProgress.userName, { score, questionsAnswered: results.length });
      hasSavedResult.current = true;
    }
  }, [isFinished, results, userProgress, updateUserProgress]);


  const currentQuestion = questions[currentQuestionIndex];
  const score = results.filter(r => r.isCorrect).length;

  if (loadingQuestions) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Generando un nuevo reto para ti...</p>
      </div>
    );
  }
  
  if (errorLoading) {
    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center p-4">
             <div className="absolute top-4 left-4">
                <SmartStudyLogo />
            </div>
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">¡Ups! Hubo un problema</CardTitle>
                    <CardDescription>{errorLoading}</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center gap-4">
                    <Button onClick={() => router.push('/')}>Volver al Inicio</Button>
                    <Button variant="outline" onClick={fetchQuestions}>Volver a intentar</Button>
                </CardContent>
            </Card>
        </div>
    )
  }
  
  const totalQuestionsInGame = questions.length;

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <SmartStudyLogo />
      </div>
      
      <div className="w-full max-w-2xl">
        {!isFinished && currentQuestion ? (
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-center text-3xl">Reto Smart Study</CardTitle>
                    <div className="flex items-center justify-between gap-4 pt-4">
                        <div className="text-lg font-bold">
                           {currentQuestionIndex + 1}/{totalQuestionsInGame}
                        </div>
                        <div className="text-4xl font-bold text-primary">
                            {timeLeft}
                        </div>
                        <div className="text-lg font-bold">
                            Puntos: {score}
                        </div>
                    </div>
                     <Progress value={(timeLeft / TIME_PER_QUESTION) * 100} className="mt-2 h-2" />
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                    <>
                      <p className="text-lg font-semibold mt-6 text-center min-h-[56px]">{currentQuestion.text}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 w-full">
                          {currentQuestion.answers.map(answer => (
                              <Button 
                                  key={answer} 
                                  variant={selectedAnswer === answer ? 'default' : 'outline'} 
                                  size="lg" 
                                  className="h-auto whitespace-normal min-h-11 py-3"
                                  onClick={() => setSelectedAnswer(answer)}
                                  disabled={selectedAnswer !== null}
                              >
                                  {answer}
                              </Button>
                          ))}
                      </div>
                    </>
                    <div className="w-full flex justify-end mt-8">
                        <Button onClick={handleNextQuestion} disabled={!selectedAnswer}>
                            {currentQuestionIndex === questions.length - 1 ? 'Finalizar' : 'Siguiente'}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        ) : (
          <Card className="w-full max-w-3xl animate-in fade-in">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-3xl">
                    ¡Reto Terminado!
                </CardTitle>
                <CardDescription>
                    Respondiste {results.length} de {totalQuestionsInGame} preguntas.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <Alert className="mb-6">
                    <AlertTitle className="text-center text-lg">Tu calificación</AlertTitle>
                    <AlertDescription className="text-center text-4xl font-bold">
                        {score}/{results.length}
                    </AlertDescription>
                </Alert>
                <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                    {results.map((result, index) => (
                        <div key={index} className="p-3 rounded-md border">
                            <p className="font-semibold">{index + 1}. {result.question}</p>
                            <div className="mt-2 text-sm space-y-1">
                                <p className={cn(result.isCorrect ? 'text-green-600' : 'text-red-600')}>
                                    {result.isCorrect ? <Check className="inline h-4 w-4 mr-2" /> : <IconX className="inline h-4 w-4 mr-2" />}
                                    Tu respuesta: {result.userAnswer || '(No respondida)'}
                                </p>
                                {!result.isCorrect && (
                                    <p className="text-blue-600">
                                        <Check className="inline h-4 w-4 mr-2" />
                                        Respuesta correcta: {result.correctAnswer}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
                 <div className="text-center mt-6 flex justify-center gap-4">
                    <Button onClick={() => router.push('/')}>Volver al Inicio</Button>
                    <Button variant="outline" onClick={fetchQuestions}>Jugar de Nuevo</Button>
                </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
