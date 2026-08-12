'use server';

/**
 * @fileOverview Diagnostic feedback now derives from the score map locally.
 *
 * The old GenAI orchestration is unnecessary because the UI already stores
 * the scores and the message can be rendered from a deterministic template.
 */

import {z} from 'genkit';

const PersonalizedDiagnosticFeedbackInputSchema = z.object({
  testResults: z
    .string()
    .describe(
      'Un objeto JSON que contiene los resultados detallados de la prueba.'
    ),
  studentName: z.string().describe('El nombre del estudiante.'),
  gradeLevel: z.string().describe('El grado escolar del estudiante (e.g., 1º Grado).'),
});
export type PersonalizedDiagnosticFeedbackInput = z.infer<
  typeof PersonalizedDiagnosticFeedbackInputSchema
>;

export async function personalizedDiagnosticFeedback(
  input: PersonalizedDiagnosticFeedbackInput
): Promise<string> {
  try {
    const parsed = JSON.parse(input.testResults || '{}') as Record<string, any>;
    const topics = Object.values(parsed).flatMap((area: any) => Object.values(area?.topics ?? {}));
    const total = topics.length || 1;
    const correct = topics.filter((topic: any) => topic?.correct >= (topic?.total ?? 0)).length;

    const score = Math.round(((correct / total) * 10) * 10) / 10;

    return `¡Excelente trabajo, ${input.studentName}! Tu calificación general es de ${score.toFixed(1)} sobre 10.\n\nTu diagnóstico está en curso y el análisis se puede reforzar con la ruta de aprendizaje recomendada.\n\nSigue con constancia y revisa las áreas con menor rendimiento para seguir avanzando.`;
  } catch {
    return `¡Buen avance, ${input.studentName}!\n\nTu diagnóstico está listo y puedes usar el perfil para revisar tu progreso y continuar aprendiendo.`;
  }
}

const FeedbackFromScoresInputSchema = z.object({
    scores: z.record(z.number()).describe('Un objeto con las calificaciones por área. Ej: {"Matemáticas": 7.5, "Ciencias": 8.0}'),
    studentName: z.string().describe('El nombre del estudiante.'),
    gradeLevel: z.string().describe('El grado escolar del estudiante.'),
});

export async function getFeedbackFromScores(input: z.infer<typeof FeedbackFromScoresInputSchema>): Promise<string> {
  const areas = Object.entries(input.scores);
  const average = areas.length
    ? areas.reduce((sum, [, score]) => sum + score, 0) / areas.length
    : 0;

  const strongest = [...areas]
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([area]) => area);

  const weakest = [...areas]
    .sort(([, a], [, b]) => a - b)
    .slice(0, 2)
    .map(([area]) => area);

  const general = `¡Hola, ${input.studentName}! He analizado tus resultados del diagnóstico. Tu calificación promedio es de ${average.toFixed(1)} sobre 10, lo cual es genial!`;
  const strengths = strongest.length > 0
    ? `Tus mayores fortalezas están en:\n- ${strongest.join('\n- ')}`
    : 'Tus mayores fortalezas están por descubrir con el próximo diagnóstico.';

  const opportunities = weakest.length > 0
    ? `Para seguir mejorando, te recomendamos repasar estas áreas:\n- ${weakest.join('\n- ')}`
    : 'No hay áreas con baja nota para priorizar en este momento.';

  return `${general}\n\n${strengths}\n\n${opportunities}\n\n¡Sigue esforzándote, vas por un excelente camino y tienes un gran potencial!`;
}
