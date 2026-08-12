'use server';

import { textToSpeech } from '@/ai/flows/text-to-speech';
import { db } from '@/lib/firebase/config';
import type { HangedResult, PolymathResult, TriviaResult, UserProgress } from '@/lib/hooks/use-progress';
import { z } from 'zod';
import { getFeedbackFromScores, personalizedDiagnosticFeedback } from '@/ai/flows/personalized-diagnostic-feedback';
import { AITutorAssistanceInput, AITutorAssistanceOutput, getNexoAssistance } from '@/ai/flows/ai-tutor-assistance';
import { generateTriviaQuestions } from '@/ai/flows/generate-trivia-questions';
import { generateHangedWord } from '@/ai/flows/generate-hanged-word';
import { generateLesson } from '@/ai/flows/generate-lesson';
import { doc, getDoc, updateDoc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';


export async function generateLessonAction(topic: string, grade: string) {
    return await generateLesson({ topic, grade });
}

export async function getTriviaQuestionsAction(grade: string) {
    try {
        const bankRef = collection(db, 'questionBank');
        const q = query(bankRef, where('grade', '==', grade));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
            const rows = snapshot.docs.map((item) => item.data());
            const shuffled = [...rows];

            for (let i = shuffled.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }

            const selected = shuffled.slice(0, 10);

            return selected.map((question: any) => ({
                text: question.text,
                answers: question.answers ?? [],
                correct: question.correct,
                topic: question.topic,
                area: question.area,
            }));
        }
    } catch (error) {
        console.warn('Falling back to local Smart Study question bank:', error);
    }

    const result = await generateTriviaQuestions({ grade });
    return result.questions;
}

export async function getHangedWord(grade: string, subjects: string[]) {
    const result = await generateHangedWord({ grade, subjects });
    return result;
}

export async function saveTriviaResultAction(userId: string, result: TriviaResult) {
  if (!userId) return;
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    if (!userDoc.exists()) {
      await setDoc(userDocRef, {}, { merge: true });
    }

    const currentProgress = (await getDoc(userDocRef)).data() as UserProgress | undefined;
    const newStats = {
      ...(currentProgress?.triviaStats || { gamesPlayed: 0, totalScore: 0, totalQuestions: 0 }),
      gamesPlayed: (currentProgress?.triviaStats?.gamesPlayed || 0) + 1,
      totalScore: (currentProgress?.triviaStats?.totalScore || 0) + result.score,
      totalQuestions: (currentProgress?.triviaStats?.totalQuestions || 0) + result.questionsAnswered,
    };

    await updateDoc(userDocRef, { 'triviaStats': newStats });
  } catch (e) {
    console.error("Failed to save trivia result:", e);
  }
}

export async function saveHangedResultAction(userId: string, result: HangedResult) {
    if (!userId) return;
    try {
        const userDocRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
            await setDoc(userDocRef, {}, { merge: true });
        }

        const currentProgress = (await getDoc(userDocRef)).data() as UserProgress | undefined;
        const newStats = {
            gamesPlayed: (currentProgress?.hangedStats?.gamesPlayed || 0) + 1,
            wins: (currentProgress?.hangedStats?.wins || 0) + (result.win ? 1 : 0),
            totalTime: (currentProgress?.hangedStats?.totalTime || 0) + result.time,
            totalErrors: (currentProgress?.hangedStats?.totalErrors || 0) + result.errors,
        };
        await updateDoc(userDocRef, { 'hangedStats': newStats });
    } catch (e) {
        console.error("Failed to save hanged result: ", e);
    }
}

export async function savePolymathResultAction(userId: string, result: PolymathResult) {
  if (!userId) return;
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    if (!userDoc.exists()) {
      await setDoc(userDocRef, {}, { merge: true });
    }

    const currentProgress = (await getDoc(userDocRef)).data() as UserProgress | undefined;
    const newStats = {
      ...(currentProgress?.polymathStats || { gamesPlayed: 0, highScore: 0, totalScore: 0 }),
      gamesPlayed: (currentProgress?.polymathStats?.gamesPlayed || 0) + 1,
      highScore: Math.max(currentProgress?.polymathStats?.highScore || 0, result.score),
      totalScore: (currentProgress?.polymathStats?.totalScore || 0) + result.score,
    };
    await updateDoc(userDocRef, { 'polymathStats': newStats });
  } catch (e) {
      console.error("Failed to save polymath result: ", e);
  }
}


export async function getNexoAssistanceAction(input: AITutorAssistanceInput): Promise<{response: string}> {
    return getNexoAssistance(input);
}


export async function getDiagnosticFeedback(
  testResults: string,
  studentName: string,
  gradeLevel: string
): Promise<string> {
  try {
    const result = await personalizedDiagnosticFeedback({
      testResults,
      studentName,
      gradeLevel,
    });
    return result;
  } catch (error) {
    console.error('Error getting diagnostic feedback:', error);
    return 'Hubo un error al generar tu feedback. ¡No te preocupes! Puedes intentarlo de nuevo más tarde o continuar a tu senda.';
  }
}

export async function saveUserProgress(
  userId: string,
  progress: Partial<UserProgress>
): Promise<{ success: boolean; error?: string }> {
  if (!userId) {
    return { success: false, error: 'User ID is required.' };
  }
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, { uid: userId, ...progress }, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('Error saving user progress to Firestore:', error);
    return { success: false, error: 'Failed to save progress to database.' };
  }
}

export async function getUserProgressAction(
    userId: string
): Promise<UserProgress | null> {
    if (!userId) {
        return null;
    }
    try {
        const userDocRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            const data = userDoc.data() as UserProgress;
            return {
              ...data,
              uid: userId,
            };
        }
        return null;
    } catch (error) {
        console.error('Error fetching user progress:', error);
        return null;
    }
}


export async function getTextToSpeechAction(
    text: string
): Promise<{ audio?: string, error?: string }> {
    if (!text) {
        return { error: 'No text provided.' };
    }
    try {
        const result = await textToSpeech(text);
        return { audio: result.media };
    } catch (error) {
        console.error('Error generating audio:', error);
        return { error: 'Failed to generate audio.' };
    }
}

type FeedbackFromScoresInput = {
    scores: Record<string, number>;
    studentName: string;
    gradeLevel: string;
};

export async function getFeedbackFromScoresAction(input: FeedbackFromScoresInput): Promise<string> {
    return await getFeedbackFromScores(input);
}
