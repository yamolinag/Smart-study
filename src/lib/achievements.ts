// src/lib/achievements.ts

import { achievements, availableLessons, type Achievement } from './data';
import type { UserProgress } from './hooks/use-progress';

export { type Achievement };

/**
 * Calculates which achievements have been earned based on user progress.
 * @param userProgress The user's progress object.
 * @returns An array of earned achievement objects.
 */
export function getEarnedAchievements(userProgress: UserProgress | null): Achievement[] {
  if (!userProgress) {
    return [];
  }

  const completedLessons = userProgress.completedLessons || [];
  const diagnosticResults = userProgress.diagnosticResults || {};
  const perfectStreak = userProgress.perfectStreak || 0;
  const xp = userProgress.xp || 0;
  const polymathHighScore = userProgress.polymathStats?.highScore || 0;
  const hangedWins = userProgress.hangedStats?.wins || 0;
  const triviaTotalScore = userProgress.triviaStats?.totalScore || 0;


  return achievements.filter(ach => {
    switch (ach.id) {
        // General Milestones
        case 'first-steps': return completedLessons.length > 0;
        case 'diagnostic-complete': return userProgress.diagnosticComplete;

        // XP Milestones
        case 'xp-100': return xp >= 100;
        case 'xp-500': return xp >= 500;
        case 'xp-1000': return xp >= 1000;
        case 'xp-5000': return xp >= 5000;
        case 'xp-10000': return xp >= 10000;

        // Perfect Streak Milestones
        case 'lesson-streak-3': return perfectStreak >= 3;
        case 'lesson-streak-5': return perfectStreak >= 5;
        case 'lesson-streak-10': return perfectStreak >= 10;

        // Subject Mastery
        case 'mastery-math': {
            const mathLessons = availableLessons.filter(l => l.topic === 'Matemáticas').map(l => l.id);
            if (mathLessons.length === 0) return false;
            return mathLessons.every(l => completedLessons.includes(l));
        }
        case 'mastery-science': {
            const scienceLessons = availableLessons.filter(l => l.topic === 'Ciencias Naturales').map(l => l.id);
            if (scienceLessons.length === 0) return false;
            return scienceLessons.every(l => completedLessons.includes(l));
        }
        case 'mastery-social': {
            const socialLessons = availableLessons.filter(l => l.topic === 'Ciencias Sociales').map(l => l.id);
            if (socialLessons.length === 0) return false;
            return socialLessons.every(l => completedLessons.includes(l));
        }
        case 'mastery-spanish': {
            const spanishLessons = availableLessons.filter(l => l.topic === 'Español').map(l => l.id);
            if (spanishLessons.length === 0) return false;
            return spanishLessons.every(l => completedLessons.includes(l));
        }
        case 'mastery-english': {
            const englishLessons = availableLessons.filter(l => l.topic === 'Inglés').map(l => l.id);
            if (englishLessons.length === 0) return false;
            return englishLessons.every(l => completedLessons.includes(l));
        }

        // Overall Mastery
        case 'mastery-polymath': {
            if (availableLessons.length === 0) return false;
            return availableLessons.every(l => completedLessons.includes(l.id));
        }

        // Diagnostic Excellence
        case 'diagnostic-perfect-math': return diagnosticResults['Matemáticas'] === 10;
        case 'diagnostic-perfect-science': return diagnosticResults['Ciencias Naturales'] === 10;
        case 'diagnostic-perfect-social': return diagnosticResults['Ciencias Sociales'] === 10;
        case 'diagnostic-perfect-spanish': return diagnosticResults['Español'] === 10;
        case 'diagnostic-perfect-english': return diagnosticResults['Inglés'] === 10;
        case 'diagnostic-mastermind': return Object.keys(diagnosticResults).length >= 5 && Object.values(diagnosticResults).every(score => score === 10);
        
        // Game achievements
        case 'polymath-rookie': return polymathHighScore >= 10;
        case 'polymath-pro': return polymathHighScore >= 20;
        case 'polymath-master': return polymathHighScore >= 30;
        case 'polymath-legend': return polymathHighScore >= 50;
        case 'hanged-victor': return hangedWins >= 1;
        case 'hanged-survivor': return hangedWins >= 5;
        case 'hanged-champion': return hangedWins >= 10;
        case 'trivia-initiate': return (userProgress.triviaStats?.gamesPlayed || 0) > 0;
        case 'trivia-expert': return triviaTotalScore >= 50;
        case 'trivia-savant': return triviaTotalScore >= 100;

        default: return false;
    }
  });
}
