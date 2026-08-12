'use server';

/**
 * @fileOverview A Genkit flow for providing AI tutor assistance.
 *
 * - getNexoAssistance - A function that provides a structured response to a student's query.
 * - AITutorAssistanceInput - The input type for the getNexoAssistance function.
 * - AITutorAssistanceOutput - The return type for the getNexoAssistance function.
 */

import {ai} from '@/ai/genkit';
import { getDefaultModel, OPENROUTER_API_KEY, GOOGLE_GENAI_API_KEY, useOpenRouter } from '@/ai/config';
import { NEXO_TUTOR_PROMPT_ES } from '@/ai/prompts';
import {z} from 'genkit';

const AITutorAssistanceInputSchema = z.object({
  query: z.string().describe("The student's current question or message."),
  studentLevel: z.string().describe('The academic grade level of the student.'),
  studentName: z.string().optional().describe("The student's name."),
  subjects: z.array(z.string()).optional().describe('The subjects the student is taking.'),
  diagnosticResults: z.record(z.number()).optional().describe('The diagnostic scores by subject.'),
  completedLessons: z.array(z.string()).optional().describe('Lesson IDs the student has completed.'),
});
export type AITutorAssistanceInput = z.infer<typeof AITutorAssistanceInputSchema>;

const AITutorAssistanceOutputSchema = z.object({
  response: z.string().describe('The AI tutor\'s response.'),
});
export type AITutorAssistanceOutput = z.infer<typeof AITutorAssistanceOutputSchema>;


const nexoAssistanceFlow = ai.defineFlow(
  {
    name: 'nexoAssistanceFlow',
    inputSchema: AITutorAssistanceInputSchema,
    outputSchema: AITutorAssistanceOutputSchema,
  },
  async (input) => {
    const hasAiCredentials = useOpenRouter()
      ? Boolean(OPENROUTER_API_KEY)
      : Boolean(GOOGLE_GENAI_API_KEY);

    if (!hasAiCredentials) {
      console.error(`[Nexo] No credentials configured. useOpenRouter=${useOpenRouter()} openrouter=${Boolean(OPENROUTER_API_KEY)} googleai=${Boolean(GOOGLE_GENAI_API_KEY)}`);
      return {
        response: `¡Hola! Soy Nexo y todavía estoy preparado para ayudarte.\n\nNo puedo consultar el proveedor de IA en este momento porque la clave de API no está configurada en el entorno.\n\nPuedes hacerme tu pregunta y te daré una respuesta guiada con lógica de estudio paso a paso: ${input.query}`,
      };
    }

    console.log(`[Nexo] Using model: ${getDefaultModel()}`);

    const fallbackResponse = `No pude contactar al proveedor de IA en este momento por límite de cuota o servicio externo.\n\nPuedes seguir con tu pregunta y la voy a resolver con una estrategia paso a paso:\n\n${input.query}`;

    // Build the structured student context expected by NEXO_TUTOR_PROMPT_ES.
    const diagnosticAreas = input.diagnosticResults ?? {};
    const diagnosticEntries = Object.entries(diagnosticAreas);
    const average = diagnosticEntries.length
      ? diagnosticEntries.reduce((sum, [, s]) => sum + s, 0) / diagnosticEntries.length
      : null;

    const studentContext = {
      estudiante: {
        grado_escolar: input.studentLevel,
        userName: input.studentName || '',
        materia: input.subjects?.join(', ') || '',
        completadas: input.completedLessons || [],
        diagnostico: {
          puntaje_general: average !== null ? average.toFixed(1) : null,
          por_area: diagnosticAreas,
        },
      },
      consulta_del_estudiante: input.query,
    };

    // Include the student JSON when there is data; otherwise send the query.
    const studentContextJson = Object.keys(studentContext.estudiante.diagnostico.por_area).length > 0
      ? JSON.stringify(studentContext, null, 2)
      : null;

    const finalPrompt = studentContextJson
      ? `Contexto del estudiante:\n${studentContextJson}\n\nConsulta del estudiante:\n${input.query}`
      : input.query;

    let attempts = 0;
    const maxAttempts = 3;
    
    while (attempts < maxAttempts) {
        try {
            const { text } = await ai.generate({
              model: getDefaultModel(),
              system: NEXO_TUTOR_PROMPT_ES,
              prompt: finalPrompt,
            });
            
            if (!text) {
                throw new Error("La IA no generó una respuesta válida.");
            }
            
            return { response: text }; // Success

        } catch (error) {
            attempts++;
            console.error(`[Nexo] Attempt ${attempts}/${maxAttempts} failed. Error details:`, error);
            if (attempts >= maxAttempts) {
                return { response: fallbackResponse };
            }
            console.log(`[Nexo] Attempt ${attempts} failed. Retrying in 1 second...`);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait before retrying
        }
    }

    return { response: fallbackResponse };
  }
);

export async function getNexoAssistance(input: AITutorAssistanceInput): Promise<AITutorAssistanceOutput> {
    return nexoAssistanceFlow(input);
}