'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Check, Video, Wand, X } from 'lucide-react';
import { type Lesson } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProgress, type UserProgress } from '@/lib/hooks/use-progress';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { cn } from '@/lib/utils';
import Confetti from 'react-confetti';
import type { ReactElement } from 'react';
import { saveUserProgress } from '@/app/actions';

type LessonClientProps = {
  lesson: Lesson;
};

const quizQuestions = [
    { id: 'q1', text: '¿Qué representa la "x" en álgebra?', correctAnswer: 'Una variable' },
    { id: 'q2', text: 'Si 2x = 10, ¿cuál es el valor de x?', correctAnswer: '5' },
    { id: 'q3', text: '¿Un término como "3y" es un ejemplo de?', correctAnswer: 'Expresión algebraica' },
];
const quizOptions = ['Una variable', 'Un número fijo', '5', 'Expresión algebraica', 'Una ecuación'];


export function LessonClient({ lesson }: LessonClientProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { userProgress, updateUserProgress } = useProgress();
  const router = useRouter();

  const completedLessons = userProgress?.completedLessons || [];
  const isLessonCompleted = completedLessons.includes(lesson.id);

  const completeLesson = (lessonId: string) => {
    if (userProgress) {
        if (userProgress.completedLessons.includes(lessonId)) {
            return;
        }
        const newProgress = {
            completedLessons: [...userProgress.completedLessons, lessonId],
            xp: userProgress.xp + 100,
        };
        updateUserProgress(newProgress);

                if (userProgress.userName || userProgress.uid) {
                    const fullProgress = { ...userProgress, ...newProgress };
                    const saveId = userProgress.uid || userProgress.userName;
                    saveUserProgress(saveId, fullProgress).catch(err => console.error("Failed to save lesson progress", err));
                }
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const correctAnswers = quizQuestions.filter(q => answers[q.id] === q.correctAnswer).length;
    if (correctAnswers === quizQuestions.length) {
        if (!isLessonCompleted) {
            completeLesson(lesson.id);
            setShowConfetti(true);
        }
    }
  };

  const score = submitted ? quizQuestions.filter(q => answers[q.id] === q.correctAnswer).length : 0;

  return (
    <div className="container mx-auto">
      {showConfetti && <Confetti recycle={false} onConfettiComplete={() => setShowConfetti(false)} />}
      <div className="space-y-2 mb-8">
        <p className="text-primary font-semibold">{lesson.topic}</p>
        <h1 className="text-3xl md:text-4xl font-bold font-headline">{lesson.title}</h1>
      </div>

      <Tabs defaultValue="video" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="video"><Video className="mr-2 h-4 w-4"/>Video</TabsTrigger>
          <TabsTrigger value="practice"><Wand className="mr-2 h-4 w-4"/>Práctica</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
        </TabsList>
        <TabsContent value="video" className="mt-6">
            <Card>
                <CardContent className="p-4">
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                        <Image src="https://picsum.photos/seed/video1/1280/720" alt="Video thumbnail" width={1280} height={720} className="rounded-md" data-ai-hint="math chalkboard" />
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="practice" className="mt-6">
            <Card>
                <CardContent className="p-6">
                    <h3 className="text-xl font-headline mb-4">Ejercicio Interactivo</h3>
                    <p className="text-muted-foreground mb-6">Arrastra la respuesta correcta. (Simulación)</p>
                     <div className="flex flex-col md:flex-row items-center justify-around gap-8 p-8 border-2 border-dashed rounded-lg">
                        <div className="p-4 bg-background border rounded-md">
                            <p className="text-2xl font-mono">5x + 3 = 18</p>
                        </div>
                        <p className="text-2xl font-bold text-muted-foreground">=</p>
                        <div className="p-4 bg-primary/10 border border-primary rounded-md cursor-pointer">
                            <p className="text-2xl font-mono">x = 3</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="quiz" className="mt-6">
            <Card>
                <CardContent className="p-6">
                    <h3 className="text-xl font-headline mb-4">Valida tu Comprensión</h3>
                    {submitted && (
                        <Alert variant={score === quizQuestions.length ? "default" : "destructive"} className={cn("mb-6 bg-opacity-20", score === quizQuestions.length ? 'bg-green-500' : 'bg-red-500')}>
                            <AlertTitle>Resultado: {score} de {quizQuestions.length} correctas</AlertTitle>
                            <AlertDescription>
                                {score === quizQuestions.length ? "¡Excelente trabajo! Has dominado esta lección." : "No te preocupes. ¡Revisa el material y vuelve a intentarlo!"}
                            </AlertDescription>
                        </Alert>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {quizQuestions.map((q, qIndex) => (
                            <div key={q.id}>
                                <p className="font-semibold mb-4">{qIndex + 1}. {q.text}</p>
                                <RadioGroup value={answers[q.id]} onValueChange={(val) => setAnswers(prev => ({ ...prev, [q.id]: val }))} disabled={submitted}>
                                    {quizOptions.map(opt => (
                                        <div key={opt} className="flex items-center space-x-2">
                                            <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                                            <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                                            {submitted && (
                                                q.correctAnswer === opt ? <Check className="h-4 w-4 text-green-500" /> : answers[q.id] === opt && <X className="h-4 w-4 text-red-500" />
                                            )}
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>
                        ))}
                        {!submitted && <Button type="submit" disabled={Object.keys(answers).length !== quizQuestions.length}>Entregar Quiz</Button>}
                        {submitted && <Button onClick={() => router.push('/')}>Volver a Inicio</Button>}
                    </form>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
