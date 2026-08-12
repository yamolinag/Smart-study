'use server';

/**
 * @fileOverview This file defines the Genkit flow for generating a personalized learning path for a student.
 *
 * The flow takes the student's learning history and current performance as input
 * and generates a sequence of lessons tailored to their needs.
 *
 * @fileOverview
 * - adaptiveLearningPath - A function that handles the generation of the adaptive learning path.
 * - AdaptiveLearningPathInput - The input type for the adaptiveLearningPath function.
 * - AdaptiveLearningPathOutput - The return type for the adaptiveLearningPath function.
 */

import {ai} from '@/ai/genkit';
import { getDefaultModel } from '@/ai/config';
import { GLOBAL_PROMPT_EN } from '@/ai/prompts';
import {z} from 'genkit';

const AdaptiveLearningPathInputSchema = z.object({
  studentId: z.string().describe('The unique identifier for the student.'),
  learningHistory: z
    .array(z.object({
      lessonId: z.string().describe('The unique identifier for the lesson.'),
      score: z.number().min(0).max(100).describe("The student's score on the lesson (0-100)."),
      timeSpent: z.number().describe('The time spent on the lesson in seconds.'),
    }))
    .describe("The student's learning history, including scores and time spent on each lesson."),
  currentPerformance: z
    .object({
      topic: z.string().describe('The topic the student is currently studying.'),
      score: z.number().min(0).max(100).describe("The student's current score on the topic (0-100)."),
    })
    .describe('The student\'s current performance in the topic they are studying.'),
  availableLessons: z.array(z.object({
    lessonId: z.string().describe('The unique identifier for the lesson.'),
    topic: z.string().describe('The topic of the lesson.'),
    difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty level of the lesson.'),
  })).describe('A list of available lessons to include in the learning path.'),
  numberOfLessons: z.number().int().min(1).max(20).default(5).describe('The number of lessons to include in the learning path.'),
});

export type AdaptiveLearningPathInput = z.infer<typeof AdaptiveLearningPathInputSchema>;

const AdaptiveLearningPathOutputSchema = z.object({
  lessons: z.array(z.object({
    lessonId: z.string().describe('The unique identifier for the lesson.'),
    topic: z.string().describe('The topic of the lesson.'),
    reason: z.string().describe('The AI\'s reasoning for including this lesson in the path.'),
  })).describe('A list of lessons in the personalized learning path.'),
});

export type AdaptiveLearningPathOutput = z.infer<typeof AdaptiveLearningPathOutputSchema>;

const adaptiveLearningPathFlow = ai.defineFlow(
  {
    name: 'adaptiveLearningPathFlow',
    inputSchema: AdaptiveLearningPathInputSchema,
    outputSchema: AdaptiveLearningPathOutputSchema,
  },
  async input => {
    const prompt = `You are an AI learning path generator. You will generate a personalized learning path for a student based on their learning history and current performance.

      Student ID: ${input.studentId}
      Learning History:
      ${input.learningHistory.map(h => `- Lesson ID: ${h.lessonId}, Score: ${h.score}, Time Spent: ${h.timeSpent} seconds`).join('\n')}
      
      Current Performance: Topic: ${input.currentPerformance.topic}, Score: ${input.currentPerformance.score}
      
      Available Lessons:
      ${input.availableLessons.map(l => `- Lesson ID: ${l.lessonId}, Topic: ${l.topic}, Difficulty: ${l.difficulty}`).join('\n')}

      Based on this information, create a learning path with exactly ${input.numberOfLessons} most appropriate lessons for the student. Explain why you chose each lesson.

      Respond with a single JSON object matching this exact structure:
      {
        "lessons": [
          {
            "lessonId": "string",
            "topic": "string",
            "reason": "string"
          }
        ]
      }
    `;

    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        const {output} = await ai.generate({
          model: getDefaultModel(),
          system: GLOBAL_PROMPT_EN,
          prompt,
          output: { schema: AdaptiveLearningPathOutputSchema },
        });

        if (!output) {
          throw new Error("Failed to generate learning path: empty output.");
        }
        return output; // Success
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) {
          console.error("Failed to generate learning path after multiple attempts:", error);
          throw error; // Rethrow after final attempt
        }
        console.log(`Attempt ${attempts} failed. Retrying in 1 second...`);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait before retrying
      }
    }

    // This part should not be reachable, but as a fallback:
    throw new Error("Failed to generate learning path after all attempts.");
  }
);


export async function adaptiveLearningPath(input: AdaptiveLearningPathInput): Promise<AdaptiveLearningPathOutput> {
  return adaptiveLearningPathFlow(input);
}
