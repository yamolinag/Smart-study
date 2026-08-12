'use client';

import { getUserProgressAction, saveUserProgress } from '@/app/actions';
import * as React from 'react';
import { createContext, useContext, ReactNode, useCallback, useEffect, useState, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getEarnedAchievements, type Achievement } from '@/lib/achievements';
import { Trophy } from 'lucide-react';
import { format } from 'date-fns';
import { subscribeToAuthState } from '@/lib/firebase/auth';

export const XP_PER_LEVEL = 500;

const defaultSubjects = ['Ciencias Naturales', 'Ciencias Sociales', 'Español', 'Matemáticas', 'Inglés'];

export type TriviaResult = {
    score: number;
    questionsAnswered: number;
};
export type TriviaStats = {
    gamesPlayed: number;
    totalScore: number;
    totalQuestions: number;
};

export type HangedResult = {
    win: boolean;
    time: number;
    errors: number;
};
export type HangedStats = {
    gamesPlayed: number;
    wins: number;
    totalTime: number;
    totalErrors: number;
};

export type PolymathResult = {
    score: number;
};
export type PolymathStats = {
    gamesPlayed: number;
    highScore: number;
    totalScore: number;
};

export type UserProgress = {
  uid?: string;
  onboardingComplete: boolean;
  diagnosticComplete: boolean;
  userName: string;
  gradeLevel: string;
  subjects: string[];
  completedLessons: string[];
  xp: number;
  level: number;
  diagnosticResults: Record<string, number>;
  perfectStreak: number;
  studyTime: Record<string, number>; // Date (YYYY-MM-DD) -> minutes
  triviaStats?: TriviaStats;
  hangedStats?: HangedStats;
  polymathStats?: PolymathStats;
};

type ProgressContextType = {
  userProgress: UserProgress | null;
  loading: boolean;
  updateUserProgress: (data: Partial<UserProgress>) => void;
  fetchAndSetUser: (userName: string, uid?: string) => Promise<void>;
  persistProgress: (progress: UserProgress) => Promise<void>;
  reloadUserProgress: () => Promise<void>;
  lastSynced: Date | null;
};

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const defaultUserProgress: UserProgress = {
  onboardingComplete: false,
  diagnosticComplete: false,
  userName: '',
  gradeLevel: '',
  subjects: defaultSubjects,
  completedLessons: [],
  xp: 0,
  level: 1,
  diagnosticResults: {},
  perfectStreak: 0,
  studyTime: {},
  triviaStats: { gamesPlayed: 0, totalScore: 0, totalQuestions: 0 },
  hangedStats: { gamesPlayed: 0, wins: 0, totalTime: 0, totalErrors: 0 },
  polymathStats: { gamesPlayed: 0, highScore: 0, totalScore: 0 },
};

const useDebouncedServerSave = (progress: UserProgress | null) => {
    useEffect(() => {
        if (!progress || !(progress.uid || progress.userName)) return;

        const handle = setTimeout(() => {
            const userId = progress.uid || progress.userName;
            saveUserProgress(userId, progress);
        }, 10000); // Save to server every 10 seconds of inactivity

        return () => {
            clearTimeout(handle);
        };
    }, [progress]);
};

export const ProgressProvider = ({ children }: { children: ReactNode }) => {
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const toastQueueRef = useRef<(() => void)[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      if (!firebaseUser) {
        setUserProgress(prev => {
          if (!prev) return prev;
          const next = { ...prev, uid: undefined };
          localStorage.setItem('userProgress', JSON.stringify(next));
          return next;
        });
        return;
      }

      const uid = firebaseUser.uid;
      setUserProgress(prev => {
        if (!prev) return prev;
        const next = { ...prev, uid };
        localStorage.setItem('userProgress', JSON.stringify(next));
        return next;
      });
    });

    return () => unsubscribe();
  }, []);

  // Load progress from localStorage on initial mount
  useEffect(() => {
    try {
      const savedProgressRaw = localStorage.getItem('userProgress');
      if (savedProgressRaw) {
        const savedProgress = JSON.parse(savedProgressRaw);
        setUserProgress({ ...defaultUserProgress, ...savedProgress });
      } else {
        setUserProgress(defaultUserProgress);
      }
    } catch (error) {
        console.error("Failed to parse user progress from localStorage", error);
        setUserProgress(defaultUserProgress);
    } finally {
        setLoading(false);
    }
  }, []);

  // Study time tracking effect
  useEffect(() => {
    const interval = setInterval(() => {
        if (document.visibilityState === 'visible') {
            setUserProgress(prev => {
                if (!prev) return null;
                const today = format(new Date(), 'yyyy-MM-dd');
                const todayTime = (prev.studyTime[today] || 0) + (10 / 60); // Add 10 seconds worth of minutes
                const newProgress = {
                    ...prev,
                    studyTime: {
                        ...prev.studyTime,
                        [today]: todayTime,
                    }
                };
                 // Also save to local storage periodically here
                localStorage.setItem('userProgress', JSON.stringify(newProgress));
                return newProgress;
            });
        }
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, []);

  // Effect to process the toast queue
  useEffect(() => {
    if (toastQueueRef.current.length > 0) {
      const showToasts = () => {
        toastQueueRef.current.forEach(toastFn => toastFn());
        toastQueueRef.current = []; // Clear the queue
      };
      // Use a timeout to ensure toasts are shown after render cycle
      const toastTimer = setTimeout(showToasts, 100);
      return () => clearTimeout(toastTimer);
    }
  }, [userProgress, toast]);

  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  const updateUserProgress = useCallback((data: Partial<UserProgress>) => {
    setUserProgress(prev => {
        if (!prev) return null;

        const previouslyEarned = getEarnedAchievements(prev);
        
        let newProgress = { ...prev, ...data };

        // If specific stats are updated, merge them instead of overwriting
        if (data.triviaStats) newProgress.triviaStats = { ...(prev.triviaStats || defaultUserProgress.triviaStats), ...data.triviaStats };
        if (data.hangedStats) newProgress.hangedStats = { ...(prev.hangedStats || defaultUserProgress.hangedStats), ...data.hangedStats };
        if (data.polymathStats) newProgress.polymathStats = { ...(prev.polymathStats || defaultUserProgress.polymathStats), ...data.polymathStats };


        // If grade level changes, reset subjects to default
        if(data.gradeLevel && data.gradeLevel !== prev.gradeLevel){
            newProgress.subjects = defaultSubjects;
        }
        
        // If XP has changed, check for level up
        if (data.xp && data.xp > prev.xp) {
            const newLevel = Math.floor(newProgress.xp / XP_PER_LEVEL) + 1;
            if (newLevel > newProgress.level) {
                newProgress.level = newLevel;
                // Add level up toast to queue
                toastQueueRef.current.push(() => toast({
                  title: '¡Subiste de Nivel!',
                  description: `¡Felicidades! Has alcanzado el Nivel ${newLevel}.`
                }));
            }
        }
        
        const newlyEarned = getEarnedAchievements(newProgress);
        
        localStorage.setItem('userProgress', JSON.stringify(newProgress));

        const newAchievements = newlyEarned.filter(
            (newAch: Achievement) => !previouslyEarned.some((prevAch: Achievement) => prevAch.id === newAch.id)
        );

        if (newAchievements.length > 0) {
          // Add achievement toasts to queue
          newAchievements.forEach(ach => {
            toastQueueRef.current.push(() => toast({
              title: '¡Nueva Insignia!',
              description: `Has ganado "${ach.title}". ¡Felicidades!`,
            }));
          });
        }
        
        return newProgress;
    });
  }, [toast]);
  
  const fetchAndSetUser = useCallback(async (userName: string, uid?: string) => {
    const storageUserId = uid || userName;
    const existingProgress = await getUserProgressAction(storageUserId);
        if (existingProgress) {
      setUserProgress({ ...defaultUserProgress, ...existingProgress, uid: storageUserId });
      localStorage.setItem('userProgress', JSON.stringify({ ...existingProgress, uid: storageUserId }));
    } else {
      // User does not exist, create new progress
      const newProgress = {
        uid: storageUserId,
        userName: userName,
        onboardingComplete: true,
      };

      updateUserProgress(newProgress);
    }
  }, [updateUserProgress]);

  const persistProgress = useCallback(async (progress: UserProgress) => {
    const userId = progress.uid || progress.userName;
    if (userId) {
      await saveUserProgress(userId, progress);
    }
  }, []);
  
  // Debounced server save
  useDebouncedServerSave(userProgress);

  // --- Sincronización con Firestore (recupera datos actualizados del servidor) ---
  const syncWithServer = useCallback(async () => {
    if (!userProgress || !(userProgress.uid || userProgress.userName)) return;
    const userId = userProgress.uid || userProgress.userName;
    if (!userId) return;
    try {
      const serverProgress = await getUserProgressAction(userId);
      if (serverProgress) {
        setUserProgress(prev => {
          const final = { ...prev, ...serverProgress, uid: prev?.uid ?? userId };
          localStorage.setItem('userProgress', JSON.stringify(final));
          return final;
        });
        setLastSynced(new Date());
      }
    } catch (err) {
      console.error('[ProgressProvider] No se pudo sincronizar con el servidor.', err);
    }
  }, [userProgress]);

  const reloadUserProgress = useCallback(async () => {
    await syncWithServer();
  }, [syncWithServer]);

  // Sincroniza con Firestore cuando el uid o userName están disponibles (pago recargado / login)
  useEffect(() => {
    syncWithServer();
  }, [syncWithServer]);

  return (
    <ProgressContext.Provider value={{ userProgress, loading, updateUserProgress, fetchAndSetUser, persistProgress, reloadUserProgress, lastSynced }}>
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};
