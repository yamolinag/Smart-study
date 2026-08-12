# Firestore schema para Smart Study

## Colecciones principales

### users/{uid}

Guardar todo el progreso del usuario autenticado por UID.

```ts
interface UserDocument {
  uid: string;
  userName: string;
  gradeLevel: string;
  subjects: string[];
  createdAt: string;
  updatedAt: string;
  profile: {
    name: string;
    grade: string;
    role: string;
    avatar?: string;
  };

  diagnostic: {
    completedAt?: string;
    gradeLevel: string;
    score: number;
    answers: Array<{
      questionId: string;
      selectedAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
      area: string;
      topic: string;
    }>;
    feedback?: string;
    feedbackCreatedAt?: string;
  };

  lessons: {
    [lessonId: string]: {
      title: string;
      topic: string;
      completedAt?: string;
      status: 'completed' | 'active' | 'locked';
      score?: number;
      quizScore?: number;
      lessonFeedback?: string;
      generatedByAi?: boolean;
      generatedAt?: string;
    };
  };

  learningPath?: {
    generatedAt?: string;
    lessons: Array<{
      lessonId: string;
      topic: string;
      reason: string;
    }>;
  };

  triviaStats: {
    gamesPlayed: number;
    totalScore: number;
    totalQuestions: number;
  };

  hangedStats: {
    gamesPlayed: number;
    wins: number;
    totalTime: number;
    totalErrors: number;
  };

  polymathStats: {
    gamesPlayed: number;
    highScore: number;
    totalScore: number;
  };

  lastSession?: {
    lastCourseId?: string;
    lastGrade?: string;
    lastLoggedInAt?: string;
  };
}
```

### questionBank/{questionId}

Banco del Smart Study y diagnóstico.

```ts
interface QuestionBankRecord {
  grade: string;
  area: string;
  subject: string;
  topic: string;
  level: 'easy' | 'medium' | 'hard';
  text: string;
  answers: string[];
  correct: string;
  metadata?: {
    source: string;
    curriculum: string;
    tags: string[];
  };
  createdAt: string;
  updatedAt: string;
}
```

### topicCatalog/{topicId}

Catálogo de tópicos con descripciones breves para que la IA los use como contexto cuando el estudiante tenga falencias en un tópico.

```ts
interface TopicCatalogRecord {
  grade: string;
  area: string;
  subject: string;
  topic: string;
  description: string;
  keywords: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  createdAt: string;
  updatedAt: string;
}
```

### lessonBank/{lessonId}

Catalogo de lecciones reutilizable por el frontend y por la IA.

```ts
interface LessonBankRecord {
  lessonId: string;
  title: string;
  topic: string;
  area: string;
  grade: string;
  difficulty: 'easy' | 'medium' | 'hard';
  contents: {
    concepts: string;
    examples: string;
    funFacts: string;
  };
  quiz: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
  }>;
}
```

### aiSessions/{sessionId}

Para conversaciones y resultados generados.

```ts
interface AiSessionDocument {
  userId: string;
  type: 'nexo' | 'lesson' | 'diagnostic' | 'adaptive-path';
  input: Record<string, unknown>;
  output: string | Record<string, unknown>;
  createdAt: string;
  status: 'completed' | 'error' | 'fallback';
}
```

### feedbackHistory/{feedbackId}

Historial de feedbacks del estudiante.

```ts
interface FeedbackHistoryRecord {
  userId: string;
  type: 'diagnostic' | 'lesson' | 'path';
  createdAt: string;
  content: string;
  linkedLessonId?: string;
}
```

## Reglas de acceso

- La capa cliente solo debe consumir server actions.
- Las acciones server son las únicas que escriben en Firestore.
- User progress se guarda con `uid` y no con el `userName` como clave primaria.
- La recuperación del perfil debe filtrar por `uid`.

## Cómo se usan en esta app

- [src/app/actions.ts](src/app/actions.ts) exporta `saveUserProgress`, `getUserProgressAction`, `saveTriviaResultAction`, `saveHangedResultAction`, `savePolymathResultAction` y `getNexoAssistanceAction`.
- La UI de preguntas y juegos debe llamar a esas server actions para recuperar o guardar contenido
- La IA puede generar clases con el contexto de `userProgress` y el `uid` del cliente.
- El resultado generado debe ir a Firestore y luego refrescar a la interfaz.
