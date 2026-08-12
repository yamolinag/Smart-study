// src/app/dashboard/lesson/[id]/lesson-content.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { generateLesson } from '@/ai/flows/generate-lesson';
import { type GenerateLessonOutput } from '@/ai/flows/generate-lesson';
import { type Lesson } from '@/lib/data';
import { useProgress, type UserProgress } from '@/lib/hooks/use-progress';
import { Loader2, Check, X as IconX, Play, StopCircle, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useRouter } from 'next/navigation';
import { getTextToSpeechAction, saveUserProgress } from '@/app/actions';
import { cn } from '@/lib/utils';

type LessonContentProps = {
  lesson: Lesson;
};

type AudioState = {
  playingSection: string | null;
  audioUrl: string | null;
  audioCache: Record<string, string | null>;
  loadingSections: Record<string, boolean>;
  error: string | null;
};

const lessonSections = ['concepts', 'examples', 'funFacts', 'quiz'] as const;
type LessonSectionType = (typeof lessonSections)[number];

const LessonSection = ({
  title,
  content,
  audioState,
  onPlay,
  onNext,

}: {
  title: string;
  content: { text: string; validationQuiz: any };
  audioState: AudioState;
  onPlay: (section: string, text: string) => void;
  onNext: () => void;
}) =>{
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const isPlaying = audioState.playingSection === title;
  const isLoading = !!audioState.loadingSections?.[title];
  const isCorrect = submitted && answer === content.validationQuiz.correctAnswer;

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <CardContent className="p-6 space-y-6">
      <div className="prose dark:prose-invert max-w-full">
        <p>{content.text}</p>
        <Button
          onClick={() => onPlay(title, content.text)}
          disabled={isLoading}
          variant="outline"
          size="sm"
          className="mt-4"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : isPlaying ? <StopCircle className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
          {isLoading ? 'Generando...' : isPlaying ? 'Detener' : 'Escuchar'}
        </Button>
      </div>

      <div className="border-t pt-6">
        <form onSubmit={handleQuizSubmit}>
          <h4 className="font-semibold text-lg mb-4">Comprueba tu conocimiento</h4>
          <p className="font-medium mb-4">{content.validationQuiz.question}</p>
          <RadioGroup value={answer} onValueChange={setAnswer} disabled={submitted} className="space-y-2 mb-4">
            {content.validationQuiz.options.map((opt: string) => (
              <div
                key={opt}
                className={cn(
                  'flex items-center space-x-3 p-3 rounded-lg border transition-all',
                  submitted && content.validationQuiz.correctAnswer === opt && 'border-green-500 bg-green-500/10',
                  submitted && answer === opt && content.validationQuiz.correctAnswer !== opt && 'border-red-500 bg-red-500/10'
                )}
              >
                <RadioGroupItem value={opt} id={`${title}-${opt}`} />
                <Label htmlFor={`${title}-${opt}`} className="flex-1 cursor-pointer">{opt}</Label>
                {submitted && content.validationQuiz.correctAnswer === opt && <Check className="h-5 w-5 text-green-500" />}
                {submitted && answer === opt && content.validationQuiz.correctAnswer !== opt && <IconX className="h-5 w-5 text-red-500" />}
              </div>
            ))}
          </RadioGroup>

          {!submitted && <Button type="submit" disabled={!answer}>Comprobar</Button>}
        </form>

        {submitted && (
          <div className="mt-4 text-center p-4 rounded-lg bg-muted">
            <h5 className={`font-bold text-lg ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
              {isCorrect ? '¡Correcto!' : 'Respuesta incorrecta.'}
            </h5>
            {!isCorrect && <p className="text-sm text-muted-foreground">La respuesta correcta era: "{content.validationQuiz.correctAnswer}"</p>}
            <Button onClick={onNext} className="mt-4">
              Siguiente <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        )}
      </div>
    </CardContent>
  );
}

export function LessonContent({ lesson }: LessonContentProps) {
  const [lessonContent, setLessonContent] = useState<GenerateLessonOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [audioState, setAudioState] = useState<AudioState>({ playingSection: null, audioUrl: null, audioCache: {}, loadingSections: {}, error: null });

  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [lessonFinished, setLessonFinished] = useState(false);
  const { userProgress, updateUserProgress } = useProgress();
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const currentSection: LessonSectionType = lessonSections[currentStep];

  const sectionTitles: Record<LessonSectionType, string> = {
    concepts: 'Conceptos Clave',
    examples: 'Ejemplos Prácticos',
    funFacts: 'Datos Curiosos',
    quiz: 'Quiz Final',
  };

  useEffect(() => {
    async function fetchLesson() {
      if (!userProgress?.gradeLevel) return;
      try {
        setLoading(true);
        const content = await generateLesson({
          topic: lesson.title,
          grade: userProgress.gradeLevel,
          studentName: userProgress.userName,
          subjects: userProgress.subjects,
          diagnosticResults: userProgress.diagnosticResults,
          completedLessons: userProgress.completedLessons,
        });
        setLessonContent(content);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'No se pudo generar la lección. Por favor, intenta de nuevo más tarde.');
      } finally {
        setLoading(false);
      }
    }
    if (userProgress?.gradeLevel) {
        fetchLesson();
    }
  }, [lesson.title, userProgress?.gradeLevel]);
  
  // Prevent accidental reloads
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // If the lesson is finished, don't show the prompt.
      if (lessonFinished) return;

      e.preventDefault();
      e.returnValue = ''; // Required for legacy browsers.
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [lessonFinished]);


  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (audioState.playingSection) {
      const url = audioState.audioCache[audioState.playingSection] || audioState.audioUrl;
      if (url) {
        audioEl.src = url;
        audioEl.play().catch(() => setAudioState(s => ({ ...s, error: 'Playback failed.' })));
      }
    } else {
      audioEl.pause();
      audioEl.src = '';
    }

    const handleAudioEnd = () => setAudioState(s => ({ ...s, playingSection: null, audioUrl: null }));
    audioEl.addEventListener('ended', handleAudioEnd);
    return () => {
      audioEl.removeEventListener('ended', handleAudioEnd);
    };
  }, [audioState.playingSection, audioState.audioUrl, audioState.audioCache]);

  const handlePlayAudio = async (section: string, text: string) => {
    if (audioState.playingSection === section) {
      setAudioState({ playingSection: null, audioUrl: null, audioCache: audioState.audioCache, loadingSections: audioState.loadingSections, error: null });
      return;
    }

    // If we already have a cached audio for this section, play immediately
    const cached = audioState.audioCache[section];
    if (cached) {
      setAudioState(s => ({ ...s, playingSection: section, audioUrl: null, error: null }));
      return;
    }

    // Otherwise, generate on demand (fallback)
    setAudioState(s => ({ ...s, loadingSections: { ...s.loadingSections, [section]: true }, error: null }));
    try {
      const { audio, error } = await getTextToSpeechAction(text);
      if (error || !audio) {
        throw new Error(error || 'Audio data is missing.');
      }
      setAudioState(s => ({ ...s, playingSection: section, audioUrl: audio, loadingSections: { ...s.loadingSections, [section]: false }, audioCache: { ...s.audioCache, [section]: audio }, error: null }));
    } catch (e: any) {
      setAudioState(s => ({ ...s, playingSection: null, audioUrl: null, loadingSections: { ...s.loadingSections, [section]: false }, error: e.message, audioCache: s.audioCache }));
    }
  };

  // Preload audio for lesson sections once lesson content is available
  useEffect(() => {
    if (!lessonContent) return;

    const sectionsToPreload: LessonSectionType[] = ['concepts', 'examples', 'funFacts'];

    (async () => {
      await Promise.all(sectionsToPreload.map(async (sec) => {
        try {
          // Skip if already cached
          if (audioState.audioCache && audioState.audioCache[sec]) return;
          const text = (lessonContent as any)[sec]?.text;
          if (!text) return;
          setAudioState(s => ({ ...s, loadingSections: { ...s.loadingSections, [sec]: true } }));
          const { audio, error } = await getTextToSpeechAction(text);
          if (audio) {
            setAudioState(s => ({ ...s, audioCache: { ...s.audioCache, [sec]: audio }, loadingSections: { ...s.loadingSections, [sec]: false } }));
          } else {
            setAudioState(s => ({ ...s, loadingSections: { ...s.loadingSections, [sec]: false } }));
            console.warn('TTS preload failed for', sec, error);
          }
        } catch (err) {
          setAudioState(s => ({ ...s, loadingSections: { ...s.loadingSections, [sec]: false }, error: 'Failed to preload audio.' }));
        }
      }));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonContent]);

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuizSubmitted(true);
  };

  const handleNextStep = () => {
    if (currentStep < lessonSections.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const finishLesson = async () => {
    if (!userProgress || !lessonContent) return;
    
    setLessonFinished(true); // Mark lesson as finished to disable unload prompt

    const score = lessonContent.quiz.questions.filter(
      (q) => quizAnswers[q.question] === q.correctAnswer
    ).length;
    const isPerfect = score === lessonContent.quiz.questions.length;
    
    const wasCompleted = userProgress.completedLessons.includes(lesson.id);

    let updatedProgress = { ...userProgress };

    if (!wasCompleted) {
        const newPerfectStreak = isPerfect ? (userProgress.perfectStreak || 0) + 1 : 0;
        
        const progressChanges: Partial<UserProgress> = {
            completedLessons: [...userProgress.completedLessons, lesson.id],
            xp: (userProgress.xp || 0) + 100,
            perfectStreak: newPerfectStreak,
        };
        
        updateUserProgress(progressChanges); // Update local state
        updatedProgress = { ...updatedProgress, ...progressChanges };
    }

    // Save to Firestore (prefer uid, fallback to userName)
    const saveId = updatedProgress.uid || updatedProgress.userName;
    if (saveId) {
      await saveUserProgress(saveId, updatedProgress);
    }

    // Use a short delay before navigating to allow state to settle
    router.push('/');
  };


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h1 className="text-2xl font-headline mt-4">Nexo está preparando tu clase sobre "{lesson.title}"...</h1>
        <p className="text-muted-foreground mt-2">Esto puede tomar un momento. ¡Gracias por tu paciencia!</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <IconX className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!lessonContent) {
    return null;
  }

  const score = quizSubmitted ? lessonContent.quiz.questions.filter(q => quizAnswers[q.question] === q.correctAnswer).length : 0;

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">{lesson.title}</h1>
        <p className="text-muted-foreground text-lg">{sectionTitles[currentSection]}</p>
        <div className="flex justify-center items-center gap-2 mt-4">
          {lessonSections.map((sec, index) => (
            <div
              key={sec}
              className={`h-2.5 w-8 rounded-full transition-colors ${
                index <= currentStep ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </div>

      {audioState.error && (
        <Alert variant="destructive" className="mb-4">
          <IconX className="h-4 w-4" />
          <AlertTitle>Error de Audio</AlertTitle>
          <AlertDescription>{audioState.error}</AlertDescription>
        </Alert>
      )}

      <div className="min-h-[300px] flex items-center justify-center">
        <Card className="w-full">
          {currentSection === 'concepts' && (
            <LessonSection
              title="concepts"
              content={lessonContent.concepts}
              audioState={audioState}
              onPlay={handlePlayAudio}
              onNext={handleNextStep}
            />
          )}
          {currentSection === 'examples' && (
            <LessonSection
              title="examples"
              content={lessonContent.examples}
              audioState={audioState}
              onPlay={handlePlayAudio}
              onNext={handleNextStep}
            />
          )}
          {currentSection === 'funFacts' && (
            <LessonSection
              title="funFacts"
              content={lessonContent.funFacts}
              audioState={audioState}
              onPlay={handlePlayAudio}
              onNext={handleNextStep}
            />
          )}

          {currentSection === 'quiz' && (
            <CardContent className="p-6">
              {quizSubmitted && (
                <Alert
                  variant={score === lessonContent.quiz.questions.length ? 'default' : 'destructive'}
                  className="mb-6"
                >
                  <AlertTitle>Resultado: {score} de {lessonContent.quiz.questions.length} correctas</AlertTitle>
                  <AlertDescription>
                    {score === lessonContent.quiz.questions.length
                      ? '¡Excelente trabajo! Has dominado esta lección.'
                      : 'No te preocupes. ¡La racha de lecciones perfectas se ha reiniciado, pero puedes volver a intentarlo!'}
                  </AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleQuizSubmit} className="space-y-8">
                {lessonContent.quiz.questions.map((q, qIndex) => (
                  <div key={q.question}>
                    <p className="font-semibold mb-4">{qIndex + 1}. {q.question}</p>
                    <RadioGroup
                      value={quizAnswers[q.question]}
                      onValueChange={val => setQuizAnswers(prev => ({ ...prev, [q.question]: val }))}
                      disabled={quizSubmitted}
                      className="space-y-2"
                    >
                      {q.options.map(opt => (
                        <div
                          key={opt}
                          className="flex items-center space-x-3 p-3 rounded-lg border border-transparent transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                        >
                          <RadioGroupItem value={opt} id={`${qIndex}-${opt}`} />
                          <Label htmlFor={`${qIndex}-${opt}`} className="flex-1 cursor-pointer">{opt}</Label>
                          {quizSubmitted && q.correctAnswer === opt && <Check className="h-5 w-5 text-green-500" />}
                          {quizSubmitted && quizAnswers[q.question] === opt && q.correctAnswer !== opt && <IconX className="h-5 w-5 text-red-500" />}
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}
                <div className="flex justify-center mt-8">
                  {!quizSubmitted ? (
                    <Button
                      type="submit"
                      size="lg"
                      disabled={Object.keys(quizAnswers).length !== lessonContent.quiz.questions.length}
                    >
                      Entregar Quiz
                    </Button>
                  ) : (
                    <Button type="button" size="lg" onClick={finishLesson}>
                      Finalizar Clase
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          )}
        </Card>
      </div>

      <audio ref={audioRef} className="hidden" />
    </div>
  );
}
