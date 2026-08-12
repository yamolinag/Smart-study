

import type { LucideIcon } from "lucide-react";
import { BookOpen, BrainCircuit, Calculator, Dna, Rocket, Target, Medal, Star, Sparkles, Trophy, BookMarked, Award, Shield, Sun, Moon, Zap, FlaskConical, Landmark, Languages, Brain, Crown, Swords, Atom, Flame, Timer, CheckCircle, Waves, Anchor, LifeBuoy, Wind, GanttChartSquare, Puzzle, Rabbit, Turtle, Leaf, Gem } from "lucide-react";

export type Lesson = {
  id: string;
  lessonId: string;
  title: string;
  topic: string;
  icon: string; // Changed from LucideIcon to string
};

export const availableLessons: Lesson[] = [
  // Matemáticas
  { id: 'm1', lessonId: 'm1', title: 'Introducción al Álgebra', topic: 'Matemáticas', icon: 'Calculator' },
  { id: 'm2', lessonId: 'm2', title: 'Ecuaciones de Primer Grado', topic: 'Matemáticas', icon: 'Calculator' },
  { id: 'm3', lessonId: 'm3', title: 'Fracciones y Decimales', topic: 'Matemáticas', icon: 'Calculator' },
  { id: 'm4', lessonId: 'm4', title: 'Geometría Básica: Áreas', topic: 'Matemáticas', icon: 'Calculator' },
  { id: 'm5', lessonId: 'm5', title: 'Porcentajes en la Vida Diaria', topic: 'Matemáticas', icon: 'Calculator' },

  // Ciencias Naturales
  { id: 's1', lessonId: 's1', title: 'La Célula: Unidad de Vida', topic: 'Ciencias Naturales', icon: 'FlaskConical' },
  { id: 's2', lessonId: 's2', title: 'El Sistema Solar', topic: 'Ciencias Naturales', icon: 'FlaskConical' },
  { id: 's3', lessonId: 's3', title: 'El Ciclo del Agua', topic: 'Ciencias Naturales', icon: 'FlaskConical' },
  { id: 's4', lessonId: 's4', title: 'Ecosistemas y Cadenas Tróficas', topic: 'Ciencias Naturales', icon: 'FlaskConical' },
  { id: 's5', lessonId: 's5', title: 'Introducción a la Genética', topic: 'Ciencias Naturales', icon: 'FlaskConical' },

  // Ciencias Sociales
  { id: 'cs1', lessonId: 'cs1', title: 'La Revolución Industrial', topic: 'Ciencias Sociales', icon: 'Landmark' },
  { id: 'cs2', lessonId: 'cs2', title: 'Civilizaciones Antiguas: Egipto', topic: 'Ciencias Sociales', icon: 'Landmark' },
  { id: 'cs3', lessonId: 'cs3', title: 'La Guerra Fría', topic: 'Ciencias Sociales', icon: 'Landmark' },
  { id: 'cs4', lessonId: 'cs4', title: 'Sistemas de Gobierno', topic: 'Ciencias Sociales', icon: 'Landmark' },
  { id: 'cs5', lessonId: 'cs5', title: 'Globalización y Cultura', topic: 'Ciencias Sociales', icon: 'Landmark' },

  // Español
  { id: 'e1', lessonId: 'e1', title: 'El Realismo Mágico', topic: 'Español', icon: 'BookOpen' },
  { id: 'e2', lessonId: 'e2', title: 'Análisis de "Cien Años de Soledad"', topic: 'Español', icon: 'BookOpen' },
  { id: 'e3', lessonId: 'e3', title: 'Figuras Retóricas', topic: 'Español', icon: 'BookOpen' },
  { id: 'e4', lessonId: 'e4', title: 'Reglas de Acentuación', topic: 'Español', icon: 'BookOpen' },
  { id: 'e5', lessonId: 'e5', title: 'Tipos de Narradores', topic: 'Español', icon: 'BookOpen' },

  // Inglés
  { id: 'en1', lessonId: 'en1', title: 'Present Perfect vs. Past Simple', topic: 'Inglés', icon: 'Languages' },
  { id: 'en2', lessonId: 'en2', title: 'Conditional Sentences', topic: 'Inglés', icon: 'Languages' },
  { id: 'en3', lessonId: 'en3', title: 'Phrasal Verbs Comunes', topic: 'Inglés', icon: 'Languages' },
  { id: 'en4', lessonId: 'en4', title: 'Reported Speech', topic: 'Inglés', icon: 'Languages' },
  { id: 'en5', lessonId: 'en5', title: 'Building Vocabulary: Travel', topic: 'Inglés', icon: 'Languages' },
];


export const gradeLevels = [
    { id: '1', name: '1º Grado' },
    { id: '2', name: '2º Grado' },
    { id: '3', name: '3º Grado' },
    { id: '4', name: '4º Grado' },
    { id: '5', name: '5º Grado' },
    { id: '6', name: '6º Grado' },
    { id: '7', name: '7º Grado' },
    { id: '8', name: '8º Grado' },
    { id: '9', name: '9º Grado' },
    { id: '10', name: '10º Grado' },
    { id: '11', name: '11º Grado' },
];

export type DiagnosticQuestion = {
  text: string;
  answers: string[];
  correct: string;
  topic: string;
  area: string;
};

type QuestionsStructure = {
  [gradeId: string]: DiagnosticQuestion[];
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
};

export const achievements: Achievement[] = [
    // General Milestones
    { id: 'first-steps', title: 'Primeros Pasos', description: 'Completaste tu primera lección. ¡El viaje comienza!', icon: Rocket, color: 'text-sky-500' },
    { id: 'diagnostic-complete', title: 'Sabio Primerizo', description: 'Completaste la prueba de diagnóstico.', icon: BrainCircuit, color: 'text-violet-500' },
    
    // XP Milestones
    { id: 'xp-100', title: 'Principiante', description: 'Has ganado tus primeros 100 XP. ¡Sigue así!', icon: Leaf, color: 'text-green-500' },
    { id: 'xp-500', title: 'Aprendiz', description: 'Has alcanzado 500 XP. ¡Estás en camino!', icon: Award, color: 'text-blue-500' },
    { id: 'xp-1000', title: 'Estudiante Avanzado', description: 'Has acumulado 1,000 XP. ¡Tu conocimiento crece!', icon: Medal, color: 'text-amber-500' },
    { id: 'xp-5000', title: 'Erudito', description: '¡5,000 XP! Eres una inspiración para otros.', icon: Star, color: 'text-yellow-400' },
    { id: 'xp-10000', title: 'Maestro del Saber', description: '¡10,000 XP! Has alcanzado la cima del conocimiento.', icon: Crown, color: 'text-fuchsia-500' },

    // Perfect Streak Milestones
    { id: 'lesson-streak-3', title: 'Mente Enfocada', description: 'Completaste 3 lecciones seguidas sin errores.', icon: Target, color: 'text-amber-500' },
    { id: 'lesson-streak-5', title: 'Virtuoso del Saber', description: 'Completaste 5 lecciones seguidas sin errores.', icon: Sparkles, color: 'text-rose-500' },
    { id: 'lesson-streak-10', title: 'Erudito Impecable', description: 'Completaste 10 lecciones seguidas sin errores.', icon: Trophy, color: 'text-fuchsia-500' },

    // Subject Mastery
    { id: 'mastery-math', title: 'Genio de las Matemáticas', description: 'Completaste todas las lecciones de Matemáticas.', icon: Calculator, color: 'text-lime-500' },
    { id: 'mastery-science', title: 'Titán de la Ciencia', description: 'Completaste todas las lecciones de Ciencias Naturales.', icon: Atom, color: 'text-cyan-500' },
    { id: 'mastery-social', title: 'Maestro Social', description: 'Completaste todas las lecciones de Ciencias Sociales.', icon: Landmark, color: 'text-orange-500' },
    { id: 'mastery-spanish', title: 'Orador Estelar', description: 'Completaste todas las lecciones de Español.', icon: BookOpen, color: 'text-red-500' },
    { id: 'mastery-english', title: 'Lingüista Global', description: 'Completaste todas las lecciones de Inglés.', icon: Languages, color: 'text-blue-500' },
    
    // Game Achievements
    { id: 'polymath-rookie', title: 'Polimata Aprendiz', description: 'Alcanza 10 puntos en el Desafío Polimata.', icon: Rabbit, color: 'text-slate-400' },
    { id: 'polymath-pro', title: 'Polimata Erudito', description: 'Alcanza 20 puntos en el Desafío Polimata.', icon: Zap, color: 'text-yellow-500' },
    { id: 'polymath-master', title: 'Polimata Maestro', description: 'Alcanza 30 puntos en el Desafío Polimata.', icon: BrainCircuit, color: 'text-violet-500' },
    { id: 'polymath-legend', title: 'Polimata Sabio', description: 'Alcanza 50 puntos en el Desafío Polimata.', icon: Gem, color: 'text-cyan-400' },
    { id: 'hanged-victor', title: 'Verdugo de Palabras', description: 'Gana tu primera partida del Reto de Palabras.', icon: Puzzle, color: 'text-orange-500' },
    { id: 'hanged-survivor', title: 'Sobreviviente Experto', description: 'Gana 5 partidas del Reto de Palabras.', icon: LifeBuoy, color: 'text-rose-500' },
    { id: 'hanged-champion', title: 'Campeón del Ahorcado', description: 'Gana 10 partidas del Reto de Palabras.', icon: Trophy, color: 'text-amber-500' },
    { id: 'trivia-initiate', title: 'Iniciado en Trivia', description: 'Juega tu primer Reto Smart Study.', icon: Sparkles, color: 'text-blue-400' },
    { id: 'trivia-expert', title: 'Experto en Trivia', description: 'Acumula 50 respuestas correctas en el Reto Smart Study.', icon: Star, color: 'text-yellow-400' },
    { id: 'trivia-savant', title: 'Sabio de la Trivia', description: 'Acumula 100 respuestas correctas en el Reto Smart Study.', icon: Crown, color: 'text-fuchsia-500' },
];

export const diagnosticQuestions: QuestionsStructure = {
  '1': [
    { area: 'Matemáticas', topic: 'Números y Conteo', text: '¿Qué número va después del 9?', answers: ['8', '10', '11', '7'], correct: '10' },
    { area: 'Matemáticas', topic: 'Formas', text: '¿Cuál de estos es un círculo?', answers: ['Cuadrado', 'Triángulo', 'Círculo', 'Rectángulo'], correct: 'Círculo' },
    { area: 'Español', topic: 'Vocales', text: '¿Cuál de estas letras NO es una vocal?', answers: ['A', 'E', 'P', 'I'], correct: 'P' },
    { area: 'Español', topic: 'Mayúsculas', text: '¿Qué letra se usa al principio de una oración?', answers: ['Cualquiera', 'Minúscula', 'Mayúscula', 'Un número'], correct: 'Mayúscula' },
    { area: 'Ciencias Naturales', topic: 'Seres Vivos', text: '¿Cuál de los siguientes es un ser vivo?', answers: ['Una roca', 'Un perro', 'Una mesa', 'Agua'], correct: 'Un perro' },
    { area: 'Ciencias Naturales', topic: 'Plantas', text: '¿Qué necesitan las plantas para vivir?', answers: ['Solo agua', 'Solo tierra', 'Solo sol', 'Agua, tierra y sol'], correct: 'Agua, tierra y sol' },
    { area: 'Ciencias Sociales', topic: 'Familia', text: '¿Cómo se le llama al papá de tu papá?', answers: ['Tío', 'Primo', 'Abuelo', 'Hermano'], correct: 'Abuelo' },
    { area: 'Inglés', topic: 'Colors', text: 'What color is the sun?', answers: ['Blue', 'Red', 'Yellow', 'Green'], correct: 'Yellow' },
    { area: 'Inglés', topic: 'Animals', text: 'How do you say "perro" in English?', answers: ['Cat', 'Dog', 'Bird', 'Fish'], correct: 'Dog' },
    { area: 'Ciencias Naturales', topic: 'Cuerpo humano', text: '¿Cuáles son los ojos para hacer?', answers: ['Ver y mirar', 'Oír sonidos', 'Caminar', 'Comer'], correct: 'Ver y mirar' },
    { area: 'Ciencias Sociales', topic: 'Familia y comunidad', text: '¿Qué es una comunidad?', answers: ['Un grupo de personas que viven cerca y se relacionan', 'Solo una casa', 'Un libro', 'Una sola persona'], correct: 'Un grupo de personas que viven cerca y se relacionan' },
    { area: 'Español', topic: 'Palabras y frases', text: '¿Qué se escribe con mayúscula al inicio?', answers: ['Un cuento', 'Una oración', 'Una sola sílaba', 'Una fecha sin contexto'], correct: 'Una oración' },
    { area: 'Matemáticas', topic: 'Conteo', text: 'Si cuentas de 2 en 2 empezando en 2, ¿qué número sigue después de 6?', answers: ['7', '8', '9', '10'], correct: '8' },
  ],
  '2': [
    { area: 'Matemáticas', topic: 'Sumas', text: 'Si tienes 5 manzanas y te dan 3 más, ¿cuántas tienes?', answers: ['7', '8', '9', '6'], correct: '8' },
    { area: 'Matemáticas', topic: 'Restas', text: 'Si tienes 10 galletas y te comes 4, ¿cuántas te quedan?', answers: ['5', '6', '7', '8'], correct: '6' },
    { area: 'Español', topic: 'Sílabas', text: '¿Cuántas sílabas tiene la palabra "mariposa"?', answers: ['Dos', 'Tres', 'Cuatro', 'Cinco'], correct: 'Cuatro' },
    { area: 'Español', topic: 'Artículos', text: 'Completa la frase: ___ niña juega.', answers: ['El', 'La', 'Los', 'Las'], correct: 'La' },
    { area: 'Ciencias Naturales', topic: 'Estados del agua', text: 'Cuando el agua se congela, se convierte en...', answers: ['Vapor', 'Lluvia', 'Hielo', 'Nube'], correct: 'Hielo' },
    { area: 'Ciencias Naturales', topic: 'Animales', text: '¿Cuál de estos animales es un mamífero?', answers: ['Pez', 'Serpiente', 'Vaca', 'Mariposa'], correct: 'Vaca' },
    { area: 'Ciencias Sociales', topic: 'Comunidad', text: '¿Quién enseña en la escuela?', answers: ['Doctor', 'Policía', 'Maestro', 'Bombero'], correct: 'Maestro' },
    { area: 'Inglés', topic: 'Numbers', text: 'What number comes after five?', answers: ['Four', 'Six', 'Seven', 'Three'], correct: 'Six' },
    { area: 'Inglés', topic: 'Greetings', text: 'How do you say "hola" in English?', answers: ['Goodbye', 'Please', 'Thank you', 'Hello'], correct: 'Hello' },
    { area: 'Ciencias Naturales', topic: 'Estados del agua', text: '¿Qué forma toma el agua cuando se congela?', answers: ['Vapor', 'Hielo', 'Aire', 'Tierra'], correct: 'Hielo' },
    { area: 'Ciencias Sociales', topic: 'Mapas y ubicación', text: '¿Qué puedes usar para ubicar lugares y rutas?', answers: ['Un mapa', 'Una silla', 'Un juguete', 'Una canción'], correct: 'Un mapa' },
    { area: 'Español', topic: 'Narración', text: '¿Qué es narrar una experiencia?', answers: ['Contar lo que pasó', 'Jugar sin hablar', 'Saltar a otra tarea', 'No escribir nada'], correct: 'Contar lo que pasó' },
    { area: 'Matemáticas', topic: 'Medición', text: '¿Qué se puede medir con una regla?', answers: ['La longitud', 'La lluvia', 'El color', 'El sabor'], correct: 'La longitud' },
  ],
  '3': [
    { area: 'Matemáticas', topic: 'Multiplicación', text: '¿Cuánto es 3 x 4?', answers: ['7', '10', '12', '14'], correct: '12' },
    { area: 'Matemáticas', topic: 'Medidas', text: '¿Qué es más largo, un metro o un centímetro?', answers: ['Un centímetro', 'Un metro', 'Son iguales', 'Depende'], correct: 'Un metro' },
    { area: 'Español', topic: 'Tiempos verbales', text: 'Mañana, yo _____ al cine.', answers: ['fui', 'voy', 'iré', 'ido'], correct: 'iré' },
    { area: 'Español', topic: 'Sustantivos', text: '¿Cuál de estas palabras es un sustantivo común?', answers: ['Juan', 'Madrid', 'Río', 'Lápiz'], correct: 'Lápiz' },
    { area: 'Ciencias Naturales', topic: 'El cuerpo humano', text: '¿Qué órgano bombea la sangre a todo el cuerpo?', answers: ['Cerebro', 'Pulmones', 'Estómago', 'Corazón'], correct: 'Corazón' },
    { area: 'Ciencias Sociales', topic: 'Comunidad', text: '¿Quién apaga los incendios?', answers: ['El doctor', 'El bombero', 'El panadero', 'El maestro'], correct: 'El bombero' },
    { area: 'Ciencias Sociales', topic: 'Geografía', text: '¿Cuál es la capital de Colombia?', answers: ['Medellín', 'Cali', 'Bogotá', 'Cartagena'], correct: 'Bogotá' },
    { area: 'Inglés', topic: 'Family', text: 'What is the brother of your mother called?', answers: ['Father', 'Uncle', 'Cousin', 'Grandfather'], correct: 'Uncle' },
    { area: 'Inglés', topic: 'Food', text: 'How do you say "manzana" in English?', answers: ['Banana', 'Orange', 'Apple', 'Grape'], correct: 'Apple' },
  ],
  '4': [
    { area: 'Matemáticas', topic: 'División', text: 'Si repartes 20 caramelos entre 4 amigos, ¿cuántos le tocan a cada uno?', answers: ['4', '5', '6', '16'], correct: '5' },
    { area: 'Matemáticas', topic: 'Figuras geométricas', text: '¿Cuántos lados tiene un pentágono?', answers: ['4', '5', '6', '8'], correct: '5' },
    { area: 'Español', topic: 'Adjetivos', text: 'En "el coche rojo es rápido", ¿cuál es el adjetivo que indica color?', answers: ['coche', 'rápido', 'rojo', 'el'], correct: 'rojo' },
    { area: 'Español', topic: 'Lectura', text: 'El personaje principal de un cuento es el...', answers: ['Antagonista', 'Protagonista', 'Narrador', 'Autor'], correct: 'Protagonista' },
    { area: 'Ciencias Naturales', topic: 'Sistema Solar', text: '¿Cuál es el planeta más cercano al Sol?', answers: ['Tierra', 'Marte', 'Venus', 'Mercurio'], correct: 'Mercurio' },
    { area: 'Ciencias Naturales', topic: 'Plantas', text: '¿Cómo se llama el proceso por el cual las plantas fabrican su propio alimento?', answers: ['Respiración', 'Fotosíntesis', 'Digestión', 'Transpiración'], correct: 'Fotosíntesis' },
    { area: 'Ciencias Sociales', topic: 'Historia', text: '¿Quién descubrió América en 1492?', answers: ['Simón Bolívar', 'Hernán Cortés', 'Cristóbal Colón', 'Américo Vespucio'], correct: 'Cristóbal Colón' },
    { area: 'Inglés', topic: 'Actions', text: 'What are you doing when you use your legs to go fast?', answers: ['Walking', 'Running', 'Jumping', 'Sleeping'], correct: 'Running' },
    { area: 'Inglés', topic: 'Places', text: 'Where do you go to buy food?', answers: ['Library', 'School', 'Supermarket', 'Hospital'], correct: 'Supermarket' },
  ],
  '5': [
    { area: 'Matemáticas', topic: 'Fracciones', text: '¿Qué fracción es equivalente a 0.5?', answers: ['1/4', '1/3', '1/2', '3/4'], correct: '1/2' },
    { area: 'Matemáticas', topic: 'Ángulos', text: 'Un ángulo de 90 grados se llama...', answers: ['Agudo', 'Obtuso', 'Recto', 'Llano'], correct: 'Recto' },
    { area: 'Español', topic: 'Sujeto y Predicado', text: 'En "Los pájaros cantan por la mañana", ¿cuál es el predicado?', answers: ['Los pájaros', 'por la mañana', 'cantan por la mañana', 'cantan'], correct: 'cantan por la mañana' },
    { area: 'Español', topic: 'Acentuación', text: '¿Cuál de estas palabras es aguda?', answers: ['mesa', 'árbol', 'café', 'lápiz'], correct: 'café' },
    { area: 'Ciencias Naturales', topic: 'Ecosistemas', text: '¿Cuál de estos es un ecosistema acuático?', answers: ['Desierto', 'Bosque', 'Océano', 'Pradera'], correct: 'Océano' },
    { area: 'Ciencias Sociales', topic: 'Mapas', text: '¿Qué representa una línea de puntos en un mapa?', answers: ['Ríos', 'Montañas', 'Carreteras', 'Fronteras'], correct: 'Fronteras' },
    { area: 'Ciencias Sociales', topic: 'Democracia', text: 'En una democracia, ¿quién elige a los gobernantes?', answers: ['Un rey', 'Los militares', 'El pueblo', 'Los más ricos'], correct: 'El pueblo' },
    { area: 'Inglés', topic: 'Past Tense', text: 'What is the past tense of the verb "eat"?', answers: ['Eated', 'Ate', 'Eaten', 'Eating'], correct: 'Ate' },
    { area: 'Inglés', topic: 'Questions', text: 'Which word do you use to ask about a person?', answers: ['What', 'Where', 'When', 'Who'], correct: 'Who' },
  ],
  '6': [
    { area: 'Matemáticas', topic: 'Decimales', text: '¿Cuánto es 1.5 x 2?', answers: ['2.0', '3.0', '3.5', '2.5'], correct: '3.0' },
    { area: 'Matemáticas', topic: 'Estadística', text: '¿Qué es la media (promedio) de 2, 4 y 6?', answers: ['2', '3', '4', '5'], correct: '4' },
    { area: 'Español', topic: 'Sinónimos y Antónimos', text: '¿Cuál es un sinónimo de "contento"?', answers: ['Triste', 'Enojado', 'Alegre', 'Cansado'], correct: 'Alegre' },
    { area: 'Ciencias Naturales', topic: 'Cadenas alimenticias', text: 'En una cadena alimenticia, ¿qué son las plantas?', answers: ['Consumidores', 'Depredadores', 'Productores', 'Descomponedores'], correct: 'Productores' },
    { area: 'Ciencias Naturales', topic: 'Energía', text: '¿Cuál es una fuente de energía renovable?', answers: ['Petróleo', 'Carbón', 'Gas Natural', 'Energía solar'], correct: 'Energía solar' },
    { area: 'Ciencias Sociales', topic: 'Grecia Antigua', text: '¿Dónde se originaron los Juegos Olímpicos?', answers: ['Roma', 'Egipto', 'Grecia', 'China'], correct: 'Grecia' },
    { area: 'Inglés', topic: 'Comparatives', text: 'Which is correct: "An elephant is ___ than a mouse".', answers: ['big', 'bigger', 'the biggest', 'more big'], correct: 'bigger' },
    { area: 'Inglés', topic: 'Vocabulary', text: 'What is the opposite of "hot"?', answers: ['Warm', 'Cold', 'Spicy', 'Sunny'], correct: 'Cold' },
  ],
  '7': [
    { area: 'Matemáticas', topic: 'Porcentajes', text: 'Calcula el 25% de 80.', answers: ['10', '20', '25', '40'], correct: '20' },
    { area: 'Matemáticas', topic: 'Geometría', text: '¿Cómo se llama un polígono de 8 lados?', answers: ['Hexágono', 'Heptágono', 'Octágono', 'Nonágono'], correct: 'Octágono' },
    { area: 'Español', topic: 'Metáfora', text: '¿Qué figura literaria es "Tus ojos son dos luceros"?', answers: ['Símil', 'Hipérbole', 'Metáfora', 'Personificación'], correct: 'Metáfora' },
    { area: 'Ciencias Naturales', topic: 'La Célula', text: '¿Qué parte de la célula contiene la información genética (ADN)?', answers: ['Membrana', 'Citoplasma', 'Núcleo', 'Mitocondria'], correct: 'Núcleo' },
    { area: 'Ciencias Sociales', topic: 'Civilizaciones Antiguas', text: '¿En qué continente floreció la civilización romana?', answers: ['Asia', 'América', 'África', 'Europa'], correct: 'Europa' },
    { area: 'Ciencias Sociales', topic: 'Feudalismo', text: 'En la Edad Media, ¿quiénes eran los dueños de las tierras en el sistema feudal?', answers: ['Los campesinos', 'Los vasallos', 'Los señores feudales', 'Los artesanos'], correct: 'Los señores feudales' },
    { area: 'Inglés', topic: 'Present Continuous', text: 'What are you doing right now?', answers: ['I read a book', 'I am reading a book', 'I was reading a book', 'I will read a book'], correct: 'I am reading a book' },
    { area: 'Inglés', topic: 'Prepositions', text: 'The cat is ___ the table.', answers: ['on', 'in', 'at', 'of'], correct: 'on' },
  ],
  '8': [
    { area: 'Matemáticas', topic: 'Álgebra', text: 'Si 3x + 2 = 11, ¿cuál es el valor de x?', answers: ['2', '3', '4', '5'], correct: '3' },
    { area: 'Matemáticas', topic: 'Teorema de Pitágoras', text: 'En un triángulo rectángulo, los lados que forman el ángulo recto se llaman...', answers: ['Hipotenusas', 'Catetos', 'Vértices', 'Bases'], correct: 'Catetos' },
    { area: 'Español', topic: 'Voz activa y pasiva', text: 'Pasa a voz pasiva: "El gato cazó al ratón"', answers: ['El ratón cazó al gato', 'El ratón es cazado por el gato', 'El gato caza al ratón', 'El ratón fue cazado por el gato'], correct: 'El ratón fue cazado por el gato' },
    { area: 'Ciencias Naturales', topic: 'Genética', text: '¿Quién es considerado el padre de la genética?', answers: ['Charles Darwin', 'Gregor Mendel', 'Louis Pasteur', 'Albert Einstein'], correct: 'Gregor Mendel' },
    { area: 'Ciencias Naturales', topic: 'Tabla Periódica', text: '¿Cuál es el símbolo del elemento Oro?', answers: ['Ag', 'Or', 'Au', 'Fe'], correct: 'Au' },
    { area: 'Ciencias Sociales', topic: 'Revolución Industrial', text: '¿Qué invento fue clave para la Revolución Industrial?', answers: ['El teléfono', 'La máquina de vapor', 'La bombilla', 'El automóvil'], correct: 'La máquina de vapor' },
    { area: 'Inglés', topic: 'Conditionals', text: 'If it rains, I ___ at home.', answers: ['stay', 'will stay', 'stayed', 'would stay'], correct: 'will stay' },
    { area: 'Inglés', topic: 'Adverbs', text: 'How do you describe someone who speaks quietly?', answers: ['He speaks quiet', 'He speaks quietness', 'He speaks quietly', 'He speaks quietful'], correct: 'He speaks quietly' },
  ],
  '9': [
    { area: 'Ciencias Naturales', topic: 'Química', text: '¿Cuál es el símbolo químico del agua?', answers: ['O2', 'CO2', 'H2O', 'NaCl'], correct: 'H2O' },
    { area: 'Ciencias Naturales', topic: 'Física', text: '¿Qué ley de Newton dice que "a toda acción corresponde una reacción"?', answers: ['Primera Ley', 'Segunda Ley', 'Tercera Ley', 'Ley de Gravitación'], correct: 'Tercera Ley' },
    { area: 'Matemáticas', topic: 'Álgebra', text: 'Resuelve el sistema de ecuaciones: x + y = 5, x - y = 1', answers: ['x=2, y=3', 'x=4, y=1', 'x=3, y=2', 'x=5, y=0'], correct: 'x=3, y=2' },
    { area: 'Español', topic: 'Análisis Sintáctico', text: 'En "La casa de mi abuela es grande", ¿cuál es el núcleo del sujeto?', answers: ['La', 'casa', 'abuela', 'grande'], correct: 'casa' },
    { area: 'Ciencias Sociales', topic: 'Primera Guerra Mundial', text: '¿Qué evento desencadenó la Primera Guerra Mundial?', answers: ['El hundimiento del Titanic', 'La invasión de Polonia', 'El asesinato del archiduque Francisco Fernando', 'La crisis de los misiles'], correct: 'El asesinato del archiduque Francisco Fernando' },
    { area: 'Inglés', topic: 'Grammar', text: 'Which sentence is in the present perfect tense?', answers: ['I go to the park', 'I went to the park', 'I have gone to the park', 'I will go to the park'], correct: 'I have gone to the park' },
    { area: 'Inglés', topic: 'Reported Speech', text: 'He said, "I am tired." How do you report this?', answers: ['He said he is tired', 'He said he was tired', 'He said I am tired', 'He said I was tired'], correct: 'He said he was tired' },
  ],
  '10': [
    { area: 'Matemáticas', topic: 'Funciones', text: 'Si f(x) = x² + 1, ¿cuál es el valor de f(3)?', answers: ['7', '9', '10', '6'], correct: '10' },
    { area: 'Matemáticas', topic: 'Trigonometría', text: 'El seno de un ángulo en un triángulo rectángulo es...', answers: ['Cateto adyacente / hipotenusa', 'Cateto opuesto / hipotenusa', 'Cateto opuesto / cateto adyacente', 'Hipotenusa / cateto opuesto'], correct: 'Cateto opuesto / hipotenusa' },
    { area: 'Español', topic: 'Literatura del Siglo de Oro', text: '¿Quién es el autor de "La vida es sueño"?', answers: ['Lope de Vega', 'Miguel de Cervantes', 'Francisco de Quevedo', 'Calderón de la Barca'], correct: 'Calderón de la Barca' },
    { area: 'Español', topic: 'Análisis Literario', text: 'Un texto que narra hechos históricos de forma cronológica es una...', answers: ['Novela', 'Crónica', 'Leyenda', 'Fábula'], correct: 'Crónica' },
    { area: 'Ciencias Naturales', topic: 'Biología', text: '¿Cuál es la función principal de las mitocondrias?', answers: ['Almacenar agua', 'Realizar la fotosíntesis', 'Producir energía (ATP)', 'Contener el ADN'], correct: 'Producir energía (ATP)' },
    { area: 'Ciencias Sociales', topic: 'Revolución Francesa', text: '¿Qué evento es considerado el inicio de la Revolución Francesa?', answers: ['La coronación de Napoleón', 'La toma de la Bastilla', 'La Declaración de Independencia de EE.UU.', 'La batalla de Waterloo'], correct: 'La toma de la Bastilla' },
    { area: 'Ciencias Sociales', topic: 'Economía', text: 'La ley de la oferta y la demanda establece que si la demanda aumenta y la oferta no cambia, el precio...', answers: ['Baja', 'Se mantiene igual', 'Sube', 'Se vuelve cero'], correct: 'Sube' },
    { area: 'Inglés', topic: 'Phrasal Verbs', text: 'What does the phrasal verb "give up" mean?', answers: ['To distribute', 'To surrender or quit', 'To donate', 'To invent'], correct: 'To surrender or quit' },
    { area: 'Inglés', topic: 'Literature', text: 'Who wrote "Romeo and Juliet"?', answers: ['Charles Dickens', 'Jane Austen', 'William Shakespeare', 'Mark Twain'], correct: 'William Shakespeare' },
  ],
  '11': [
    { area: 'Matemáticas', topic: 'Cálculo', text: 'La derivada de una constante es...', answers: ['1', 'La misma constante', '0', 'Infinito'], correct: '0' },
    { area: 'Matemáticas', topic: 'Logaritmos', text: 'Si log₂(8) = x, ¿cuál es el valor de x?', answers: ['2', '3', '4', '8'], correct: '3' },
    { area: 'Español', topic: 'Generación del 27', text: '¿Qué poeta de la Generación del 27 escribió "Poeta en Nueva York"?', answers: ['Rafael Alberti', 'Pedro Salinas', 'Federico García Lorca', 'Vicente Aleixandre'], correct: 'Federico García Lorca' },
    { area: 'Español', topic: 'Filosofía del Lenguaje', text: '¿Qué autor es conocido por su concepto de "deconstrucción"?', answers: ['Michel Foucault', 'Noam Chomsky', 'Jacques Derrida', 'Jürgen Habermas'], correct: 'Jacques Derrida' },
    { area: 'Ciencias Naturales', topic: 'Física Moderna', text: 'La famosa ecuación E=mc² fue propuesta por...', answers: ['Isaac Newton', 'Niels Bohr', 'Max Planck', 'Albert Einstein'], correct: 'Albert Einstein' },
    { area: 'Ciencias Naturales', topic: 'Química Orgánica', text: 'El metano (CH4) es un ejemplo de un...', answers: ['Alqueno', 'Alquino', 'Alcohol', 'Alcano'], correct: 'Alcano' },
    { area: 'Ciencias Sociales', topic: 'Guerra Fría', text: '¿Qué dos superpotencias se enfrentaron principalmente en la Guerra Fría?', answers: ['Reino Unido y Francia', 'China y Japón', 'Estados Unidos y la Unión Soviética', 'Alemania e Italia'], correct: 'Estados Unidos y la Unión Soviética' },
    { area: 'Inglés', topic: 'Idioms', text: 'What does it mean to "hit the books"?', answers: ['To physically hit books', 'To study hard', 'To go to the library', 'To write a book'], correct: 'To study hard' },
    { area: 'Inglés', topic: 'Advanced Grammar', text: 'Which sentence uses the subjunctive mood correctly?', answers: ['If I was you, I would go.', 'I suggest that he goes now.', 'It is important that she be on time.', 'He demanded that she tells the truth.'], correct: 'It is important that she be on time.' },
  ],
};
