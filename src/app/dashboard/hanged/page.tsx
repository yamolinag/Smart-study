'use client';

import React, { useEffect, useReducer, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProgress } from '@/lib/hooks/use-progress';
import { getHangedWord, saveHangedResultAction } from '@/app/actions';
import { SmartStudyLogo } from '@/components/shared/logo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, Clock, XCircle, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

const MAX_ERRORS = 6;
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

type GameStatus = 'loading' | 'playing' | 'won' | 'lost';

interface GameState {
  status: GameStatus;
  word: string;
  hint: string;
  guessedLetters: Set<string>;
  startTime: number;
  endTime: number;
}

type GameAction =
  | { type: 'START_GAME'; payload: { word: string; hint: string } }
  | { type: 'GUESS_LETTER'; payload: { letter: string } }
  | { type: 'RESTART' };

function getErrors(word: string, guessedLetters: Set<string>): number {
  return [...guessedLetters].filter(letter => !word.includes(letter)).length;
}

function isWordGuessed(word: string, guessedLetters: Set<string>): boolean {
  return word.split('').every(letter => guessedLetters.has(letter));
}

const initialState: GameState = {
  status: 'loading',
  word: '',
  hint: '',
  guessedLetters: new Set(),
  startTime: 0,
  endTime: 0,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...initialState,
        status: 'playing',
        word: action.payload.word,
        hint: action.payload.hint,
        startTime: Date.now(),
      };
    case 'GUESS_LETTER': {
      if (state.status !== 'playing') return state;

      const newGuessedLetters = new Set(state.guessedLetters).add(action.payload.letter);
      const errors = getErrors(state.word, newGuessedLetters);
      const wordGuessed = isWordGuessed(state.word, newGuessedLetters);

      let newStatus: GameStatus = state.status;
      let endTime = state.endTime;

      if (wordGuessed) {
        newStatus = 'won';
        endTime = Date.now();
      } else if (errors >= MAX_ERRORS) {
        newStatus = 'lost';
        endTime = Date.now();
      }
      
      return { ...state, guessedLetters: newGuessedLetters, status: newStatus, endTime };
    }
    case 'RESTART':
        return { ...initialState, status: 'loading' };
    default:
      return state;
  }
}


export default function HangedPage() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { userProgress, loading: progressLoading, updateUserProgress } = useProgress();
  const router = useRouter();
  const hasSavedResult = useRef(false);

  const fetchNewWord = useCallback(async () => {
    if (!userProgress || !userProgress.gradeLevel || !userProgress.subjects) {
      // Handle case where user progress is not loaded yet or incomplete
      return;
    }

    dispatch({ type: 'RESTART' });
    hasSavedResult.current = false;
    try {
      const { word, hint } = await getHangedWord(userProgress.gradeLevel, userProgress.subjects);
      dispatch({ type: 'START_GAME', payload: { word, hint } });
    } catch (error) {
      console.error("Failed to fetch new word for Hanged game:", error);
      // Optionally, set an error state to show in the UI
      router.push('/'); // Or redirect to an error page
    }
  }, [userProgress, router]);

  // Initial fetch when the component mounts and userProgress is available
  useEffect(() => {
    if (!progressLoading) {
      fetchNewWord();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressLoading]); // Only run when progress loading state changes.

  useEffect(() => {
    if ((state.status === 'won' || state.status === 'lost') && !hasSavedResult.current && userProgress?.userName) {
      const result = {
        win: state.status === 'won',
        time: (state.endTime - state.startTime) / 1000,
        errors: getErrors(state.word, state.guessedLetters),
      };
      
      // Call server action to save the result.
      saveHangedResultAction(userProgress.userName, result);

      // Update local state for immediate feedback in UI (optional but good UX)
      updateUserProgress({ 
          hangedStats: {
              gamesPlayed: (userProgress.hangedStats?.gamesPlayed || 0) + 1,
              wins: (userProgress.hangedStats?.wins || 0) + (result.win ? 1 : 0),
              totalTime: (userProgress.hangedStats?.totalTime || 0) + result.time,
              totalErrors: (userProgress.hangedStats?.totalErrors || 0) + result.errors,
          }
      });
      
      hasSavedResult.current = true;
    }
  }, [state.status, state.word, state.guessedLetters, state.startTime, state.endTime, userProgress, updateUserProgress]);


  const handleGuess = (letter: string) => {
    dispatch({ type: 'GUESS_LETTER', payload: { letter } });
  };
  
  if (progressLoading || state.status === 'loading') {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Cargando Reto de Palabras...</p>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <SmartStudyLogo />
      </div>

      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle className="font-headline text-center text-3xl">Reto de Palabras</CardTitle>
          <CardDescription className="text-center">Adivina la palabra oculta. ¡Tienes {MAX_ERRORS} intentos!</CardDescription>
        </CardHeader>
        <CardContent>
{(['playing', 'loading'] as GameStatus[]).includes(state.status) && <GameView state={state} onGuess={handleGuess} />}
      {(['won', 'lost'] as GameStatus[]).includes(state.status) && <ResultView state={state} onPlayAgain={fetchNewWord} />}
        </CardContent>
      </Card>
    </div>
  );
}

// --- Sub-components for different views ---

function GameView({ state, onGuess }: { state: GameState, onGuess: (letter: string) => void }) {
  const errors = getErrors(state.word, state.guessedLetters);
  
  if (state.status === 'loading' || !state.word) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Generando palabra...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Word display */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-4">
        {state.word.split('').map((letter, i) => (
          <div
            key={i}
            className="flex h-10 w-10 items-center justify-center rounded-md border-b-4 bg-muted text-2xl font-bold uppercase md:h-14 md:w-14"
          >
            {state.guessedLetters.has(letter) ? letter : ''}
          </div>
        ))}
      </div>
      
      {/* Hint */}
      <p className="text-center text-muted-foreground italic">Pista: {state.hint}</p>

      {/* Errors */}
      <p>Errores: {errors} / {MAX_ERRORS}</p>

      {/* Keyboard */}
      <div className="flex flex-wrap justify-center gap-2">
        {ALPHABET.map(letter => (
          <Button
            key={letter}
            variant={state.guessedLetters.has(letter) ? 'secondary' : 'outline'}
            onClick={() => onGuess(letter)}
            disabled={state.guessedLetters.has(letter)}
            className="w-10 h-10 text-lg uppercase"
          >
            {letter}
          </Button>
        ))}
      </div>
    </div>
  );
}

function ResultView({ state, onPlayAgain }: { state: GameState, onPlayAgain: () => void }) {
  const router = useRouter();
  const timeTaken = ((state.endTime - state.startTime) / 1000).toFixed(1);
  const errors = getErrors(state.word, state.guessedLetters);

  return (
    <div className="flex flex-col items-center gap-4 text-center animate-in fade-in">
        <Alert variant={state.status === 'won' ? 'default' : 'destructive'} className={cn(state.status === 'won' ? 'bg-green-500/10 border-green-500/50' : '')}>
            <div className="flex items-center justify-center gap-3">
                {state.status === 'won' ? <Trophy className="h-6 w-6 text-yellow-500" /> : <XCircle className="h-6 w-6" />}
                <AlertTitle className="text-2xl font-bold font-headline">
                    {state.status === 'won' ? '¡Has Ganado!' : '¡Perdiste!'}
                </AlertTitle>
            </div>
            <AlertDescription className="mt-2 text-lg">
                La palabra era: <span className="font-bold uppercase tracking-widest">{state.word}</span>
            </AlertDescription>
        </Alert>

        <div className="flex gap-4 text-muted-foreground mt-4">
            <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span>Tiempo: {timeTaken}s</span>
            </div>
            <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5" />
                <span>Errores: {errors}</span>
            </div>
        </div>

        <div className="mt-6 flex gap-4">
            <Button onClick={() => router.push('/')}>Volver al Inicio</Button>
            <Button variant="outline" onClick={onPlayAgain}>Jugar de Nuevo</Button>
        </div>
    </div>
  );
}

    