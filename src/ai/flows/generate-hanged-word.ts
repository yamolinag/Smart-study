'use server';

/**
 * @fileOverview A static JSON-like vocabulary bank for the hangman game.
 *
 * - generateHangedWord - Selects a word and a hint from the local bank.
 */

import {z} from 'genkit';

const GenerateHangedWordInputSchema = z.object({
  grade: z.string().describe("El grado escolar del estudiante (ej. '1', '5', '9')."),
  subjects: z.array(z.string()).describe("Una lista de materias que el estudiante está cursando (ej. ['Matemáticas', 'Ciencias Naturales'])."),
});
export type GenerateHangedWordInput = z.infer<typeof GenerateHangedWordInputSchema>;

const GenerateHangedWordOutputSchema = z.object({
  word: z.string().describe("La palabra a adivinar, en español y en minúsculas."),
  hint: z.string().describe("Una pista concisa y útil sobre la palabra."),
});
export type GenerateHangedWordOutput = z.infer<typeof GenerateHangedWordOutputSchema>;

const hangedWordBank: Record<string, Array<{ word: string; hint: string }>> = {
  'Matemáticas': [
    { word: 'algoritmo', hint: 'Serie de pasos para resolver un problema.' },
    { word: 'geometria', hint: 'Rama de las matemáticas que estudia formas y medidas.' },
    { word: 'fraccion', hint: 'Parte de un todo expresada con numerador y denominador.' },
    { word: 'suma', hint: 'Operación que combina cantidades.' },
    { word: 'potencia', hint: 'Resultado de multiplicar un número por sí mismo varias veces.' },
  ],
  'Ciencias Naturales': [
    { word: 'ecosistema', hint: 'Comunidad de seres vivos y su entorno.' },
    { word: 'celula', hint: 'Unidad básica de los seres vivos.' },
    { word: 'atomo', hint: 'Unidad mínima de la materia.' },
    { word: 'energia', hint: 'Capacidad de hacer trabajo o producir cambios.' },
    { word: 'meteorito', hint: 'Fragmento rocoso que llega desde el espacio.' },
  ],
  'Ciencias Sociales': [
    { word: 'historia', hint: 'Estudio de los hechos del pasado.' },
    { word: 'comunidad', hint: 'Grupo de personas que viven juntas.' },
    { word: 'ciudad', hint: 'Conjunto de casas y edificios donde vive gente.' },
    { word: 'gobierno', hint: 'Institución que organiza una sociedad.' },
    { word: 'leyenda', hint: 'Historia tradicional que se transmite oralmente.' },
  ],
  'Español': [
    { word: 'cuento', hint: 'Texto breve con personajes y una historia.' },
    { word: 'sustantivo', hint: 'Palabra que nombra personas, animales, lugares o cosas.' },
    { word: 'adjetivo', hint: 'Palabra que describe una cualidad.' },
    { word: 'letra', hint: 'Signo con el que se escriben las palabras.' },
    { word: 'poesia', hint: 'Texto escrito con ritmo, musicalidad y belleza.' },
  ],
  'Inglés': [
    { word: 'language', hint: 'System of words used by people to communicate.' },
    { word: 'teacher', hint: 'Person who helps students learn.' },
    { word: 'school', hint: 'Place where students go to learn.' },
    { word: 'student', hint: 'Person who learns in a classroom.' },
    { word: 'vocabulary', hint: 'Set of words known by a person.' },
  ],
};

export async function generateHangedWord(input: GenerateHangedWordInput): Promise<GenerateHangedWordOutput> {
  const randomSubject = input.subjects[Math.floor(Math.random() * input.subjects.length)] ?? 'Matemáticas';
  const pool = hangedWordBank[randomSubject] ?? hangedWordBank['Matemáticas'];
  const selected = pool[Math.floor(Math.random() * pool.length)];

  return {
    word: selected.word,
    hint: selected.hint,
  };
}
