'use server';

/**
 * @fileOverview A static JSON-style content provider for the Smart Study trivia game.
 *
 * The quiz bank is grade-driven and loaded from the existing diagnostic data model,
 * so AI generation is not required to produce an answerable question set.
 */

import {z} from 'genkit';
import { diagnosticQuestions } from '@/lib/data';

const GenerateTriviaQuestionsInputSchema = z.object({
  grade: z.string().describe("El grado escolar del estudiante (ej. '1', '5', '9')."),
});
export type GenerateTriviaQuestionsInput = z.infer<typeof GenerateTriviaQuestionsInputSchema>;

const TriviaQuestionSchema = z.object({
    text: z.string().describe('La pregunta de trivia.'),
    answers: z.array(z.string()).length(4).describe('Un array de 4 posibles respuestas.'),
    correct: z.string().describe('La respuesta correcta de las 4 opciones.'),
    topic: z.string().describe('El tema o materia de la pregunta (ej. "Matemáticas").'),
    area: z.string().describe('El área curricular de la pregunta (ej. "Matemáticas").'),
});

const GenerateTriviaQuestionsOutputSchema = z.object({
  questions: z.array(TriviaQuestionSchema).describe("Un array de preguntas de trivia obtenido de la base estática."),
});
export type GenerateTriviaQuestionsOutput = z.infer<typeof GenerateTriviaQuestionsOutputSchema>;

function shuffle<T>(array: T[]): T[] {
  const copy = [...array];
  let currentIndex = copy.length;
  let randomIndex;

  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [copy[currentIndex], copy[randomIndex]] = [copy[randomIndex], copy[currentIndex]];
  }

  return copy;
}

export async function generateTriviaQuestions(input: GenerateTriviaQuestionsInput): Promise<GenerateTriviaQuestionsOutput> {
  const gradeQuestions = diagnosticQuestions[input.grade] ?? diagnosticQuestions['1'];

  const combinedBank = [...gradeQuestions];
  Object.values(diagnosticQuestions)
    .flat()
    .forEach((question) => {
      const alreadyExists = combinedBank.some((entry) => entry.text === question.text);
      if (!alreadyExists) {
        combinedBank.push(question);
      }
    });

  const questions = shuffle(combinedBank)
    .slice(0, 10)
    .map((question) => ({
      text: question.text,
      answers: question.answers,
      correct: question.correct,
      topic: question.topic,
      area: question.area,
    }));

  return { questions };
}
