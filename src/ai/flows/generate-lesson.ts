// src/ai/flows/generate-lesson.ts
'use server';

/**
 * @fileOverview A Genkit flow for generating a complete, structured lesson on a given topic.
 *
 * - generateLesson - A function that creates lesson content including concepts, examples, fun facts, and a quiz.
 * - GenerateLessonInput - The input type for the generateLesson function.
 * - GenerateLessonOutput - The return type for the generateLesson function.
 */

import {ai} from '@/ai/genkit';
import { getDefaultModel } from '@/ai/config';
import { LESSON_GENERATION_PROMPT_ES } from '@/ai/prompts';
import {z} from 'genkit';

const GenerateLessonInputSchema = z.object({
  topic: z.string().describe('The topic for the lesson.'),
  grade: z.string().describe('The student\'s grade level (e.g., "1", "2", "9").'),
  studentName: z.string().optional().describe("The student's name."),
  subjects: z.array(z.string()).optional().describe('The subjects the student is taking.'),
  diagnosticResults: z.record(z.number()).optional().describe('The diagnostic scores by subject.'),
  completedLessons: z.array(z.string()).optional().describe('Lesson IDs the student has completed.'),
});
export type GenerateLessonInput = z.infer<typeof GenerateLessonInputSchema>;

const SingleQuizQuestionSchema = z.object({
    question: z.string().describe('The validation question.'),
    options: z.array(z.string()).length(4).describe('An array of 4 possible answers.'),
    correctAnswer: z.string().describe('The correct answer from the options.'),
});

const LessonSectionSchema = z.object({
  text: z.string().describe('The educational text for this section, written in Spanish.'),
  validationQuiz: SingleQuizQuestionSchema.describe('A single multiple-choice question to validate understanding of the text.'),
});

const MainQuizQuestionSchema = z.object({
    question: z.string().describe('The quiz question.'),
    options: z.array(z.string()).length(4).describe('An array of 4 possible answers.'),
    correctAnswer: z.string().describe('The correct answer from the options.'),
});

const GenerateLessonOutputSchema = z.object({
  concepts: LessonSectionSchema.describe("The core concepts of the topic."),
  examples: LessonSectionSchema.describe("Real-life examples related to the topic."),
  funFacts: LessonSectionSchema.describe("At least three interesting fun facts about the topic."),
  quiz: z.object({
    questions: z.array(MainQuizQuestionSchema).length(5).describe("An array of 5 quiz questions.")
  }),
});

export type GenerateLessonOutput = z.infer<typeof GenerateLessonOutputSchema>;


const generateLessonFlow = ai.defineFlow(
  {
    name: 'generateLessonFlow',
    inputSchema: GenerateLessonInputSchema,
    outputSchema: GenerateLessonOutputSchema,
  },
  async (input) => {
    const gradeMap: Record<string, string> = {
        '1': 'Primer Grado', '2': 'Segundo Grado', '3': 'Tercer Grado',
        '4': 'Cuarto Grado', '5': 'Quinto Grado', '6': 'Sexto Grado',
        '7': 'Séptimo Grado', '8': 'Octavo Grado', '9': 'Noveno Grado',
        '10': 'Décimo Grado', '11': 'Onceavo Grado',
    };
    const gradeName = gradeMap[input.grade] || `${input.grade}° Grado`;

    // Build the structured student context expected by LESSON_GENERATION_PROMPT_ES.
    const studentContext = {
      estudiante: {
        grado_escolar: `${input.grade}° (${gradeName})`,
        studentName: input.studentName || '',
        materia: input.subjects?.join(', ') || '',
        diagnostico: {
          por_area: input.diagnosticResults ?? {},
        },
        historial_de_aprendizaje: {
          lecciones_completadas: input.completedLessons || [],
        },
      },
      clase_solicitada: {
        tema_principal: input.topic,
        grado_escolar: `${input.grade}° (${gradeName})`,
      },
    };

    const prompt = `Contexto del estudiante:\n${JSON.stringify(studentContext, null, 2)}\n\nGenera la lección sobre "${input.topic}" para un estudiante de ${gradeName}.`;
    
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
        try {
            const { output } = await ai.generate({
              model: getDefaultModel(),
              system: LESSON_GENERATION_PROMPT_ES,
              prompt,
              output: { schema: GenerateLessonOutputSchema },
            });

            if (!output) {
                throw new Error("Failed to generate the lesson: empty output.");
            }
            return output; // Success
        } catch (error) {
            attempts++;
            if (attempts >= maxAttempts) {
                console.error("Failed to generate lesson after multiple attempts:", error);
                throw error; // Rethrow after final attempt
            }
            console.log(`Attempt ${attempts} failed. Retrying in 1 second...`);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait before retrying
        }
    }
    
    // This part should not be reachable, but as a fallback:
    throw new Error("Failed to generate lesson after all attempts.");
  }
);

export async function generateLesson(input: GenerateLessonInput): Promise<GenerateLessonOutput> {
  return generateLessonFlow(input);
}
