
# Prompt Maestro para la Creación de la App "Smart Study"

## 1. Visión General del Proyecto

**Nombre de la Aplicación:** Smart Study

**Concepto Central:** Crear una aplicación web de aprendizaje adaptativo, gamificada y atractiva para estudiantes de primaria (grados 1 a 11). La aplicación debe ofrecer una experiencia de aprendizaje personalizada, utilizando inteligencia artificial para generar contenido, evaluar el progreso y asistir al estudiante. La interfaz debe ser moderna, limpia, intuitiva y completamente en **español**.

**Pilares Fundamentales:**
1.  **Personalización:** El contenido se adapta al grado y rendimiento del estudiante.
2.  **Gamificación:** Se utilizan puntos (XP), niveles, insignias y juegos para motivar.
3.  **Inteligencia Artificial:** La IA es el motor para la generación de contenido, feedback y asistencia.
4.  **Simplicidad:** La interfaz debe ser fácil de usar para un niño, con una navegación clara y un diseño amigable.

---

## 2. Stack Tecnológico y Estructura

*   **Framework:** Next.js con App Router.
*   **Lenguaje:** TypeScript.
*   **UI Components:** Utilizar **ShadCN UI** como base para todos los componentes (Botones, Cards, Diálogos, etc.).
*   **Estilo:** Tailwind CSS.
*   **Iconos:** `lucide-react`.
*   **IA Generativa:** Google Genkit.
*   **Persistencia de Datos (Cliente):** `localStorage` para guardar el progreso del usuario de forma local.

---

## 3. Guía de Estilo Visual y Diseño (UI/UX)

*   **Tema:** La aplicación debe soportar un modo claro y un modo oscuro, con un selector en el perfil del usuario.
*   **Paleta de Colores (Tema Claro):**
    *   **Primario:** Un azul vibrante (`hsl(180 80% 40%)`). Usado para botones principales, enlaces y elementos activos.
    *   **Fondo:** Blanco o un gris muy claro.
    *   **Cartas/Componentes:** Blanco con sombras sutiles.
    *   **Texto:** Un gris oscuro, no negro puro.
*   **Tipografía:**
    *   **Títulos y Encabezados (`font-headline`):** "Plus Jakarta Sans".
    *   **Cuerpo de Texto (`font-body`):** "Inter".
*   **Diseño General:** Minimalista, con buen uso de espacios en blanco. Los componentes deben tener bordes redondeados (`rounded-lg`).
*   **Logo:** Un cerebro estilizado dentro de un cuadro con color primario, acompañado del texto "Smart Study".

---

## 4. Flujo de Usuario y Funcionalidades Detalladas

### 4.1. Onboarding (Primera Experiencia)
1.  **Página de Bienvenida:** Al abrir la app por primera vez (sin datos en `localStorage`), se muestra una pantalla para seleccionar el **grado escolar** (de 1º a 11º).
2.  **Página de Nombre:** Tras seleccionar el grado, se pide al usuario que ingrese su **nombre**. El nombre debe tener al menos 3 caracteres.
3.  **Guardado Inicial:** Al confirmar el nombre, se crea el objeto `UserProgress` en `localStorage`, se marca `onboardingComplete` como `true`, y el usuario es redirigido a la página principal.

### 4.2. Prueba de Diagnóstico
*   El usuario puede realizar una prueba de diagnóstico desde su perfil.
*   **Estructura:** La prueba consta de **15 preguntas** aleatorias de diferentes materias, adaptadas al grado escolar del usuario.
*   **Tiempo:** No hay límite de tiempo por pregunta.
*   **Generación de Feedback:** Al finalizar, se utiliza un flujo de IA (`personalizedDiagnosticFeedback`) que recibe los resultados y genera un texto de feedback personalizado, destacando fortalezas y áreas de oportunidad.
*   **Guardado de Resultados:** Los resultados se guardan en el perfil del usuario para visualizarlos en gráficos.

### 4.3. Dashboard Principal (`/`)
*   Es la página de inicio para usuarios que han completado el onboarding.
*   **Sección de "Áreas de Estudio":** Muestra tarjetas para cada materia (Matemáticas, Ciencias, etc.).
    *   Cada tarjeta muestra el progreso de compleción de esa materia.
    *   Al hacer clic, se abre un diálogo (`Dialog`) que lista las lecciones disponibles para esa materia y el grado del usuario, indicando cuáles están completadas y cuáles no. Desde aquí, se puede navegar a una lección.
*   **Sección de "Juegos":** Muestra tarjetas para acceder a los diferentes juegos educativos.

### 4.4. Lecciones Generadas por IA
*   Al entrar a una lección, se llama a un flujo de IA (`generateLesson`) con el tema y el grado del usuario.
*   **Estructura de la Lección:** La lección se presenta en pasos secuenciales: Conceptos → Ejemplos → Datos Curiosos → Quiz Final.
    1.  `concepts`: Texto explicativo y un mini-quiz de validación de una pregunta.
    2.  `examples`: Texto con ejemplos prácticos y otro mini-quiz de una pregunta.
    3.  `funFacts`: Texto con datos curiosos y un mini-quiz de una pregunta.
    4.  `quiz`: Un quiz final de **5 preguntas** de opción múltiple.
*   **Jugabilidad:**
    *   El usuario no puede avanzar al siguiente paso sin completar el mini-quiz de la sección actual.
    *   **Tiempo:** No hay límite de tiempo durante la lección.
    *   **Funcionalidad Texto-a-Voz:** Cada sección de texto tiene un botón para escuchar el contenido, utilizando un flujo de IA (`textToSpeech`).
*   **Finalización y Recompensa:** Al completar el quiz final, se marcan la lección como completada, se otorgan **100 XP** y se actualiza el progreso del usuario.

### 4.5. Juegos Educativos

#### a) Reto Smart Study (Trivia)
*   **Generación:** Se llama a un flujo de IA (`generateTriviaQuestions`) para crear **10 preguntas** de opción múltiple (2 por cada una de las 5 materias), basadas en el grado del usuario.
*   **Jugabilidad:** El usuario responde las 10 preguntas una por una.
*   **Tiempo:** El usuario tiene **10 segundos** para responder cada pregunta.
*   **Finalización:** Al final, se muestra la puntuación y un resumen de las respuestas correctas e incorrectas. Se guardan las estadísticas.

#### b) Reto de Palabras (Ahorcado)
*   **Generación:** Se llama a un flujo de IA (`generateHangedWord`) para obtener una palabra (en minúsculas y sin acentos) y una pista.
*   **Jugabilidad:** El usuario adivina letras usando un teclado en pantalla. Tiene un máximo de **6 errores**.
*   **Tiempo:** No hay límite de tiempo, pero se registra el tiempo total tardado en ganar o perder.
*   **Finalización:** Se muestra si ganó o perdió, la palabra correcta y el tiempo tardado. Se guardan las estadísticas (victorias, tiempo, errores).

#### c) Desafío Polimata (Clasificación Rápida)
*   **Generación:** Se llama a un flujo de IA (`generatePolymathChallenge`) para crear un lote de **20 conceptos** de pensamiento rápido.
*   **Jugabilidad:** Es un juego de ritmo rápido.
    *   Aparece un concepto en el centro de la pantalla.
    *   El usuario tiene **5 segundos** para hacer clic en el botón de la materia correcta.
    *   Si acierta, suma un punto y el temporizador se reinicia para el siguiente concepto.
    *   Si falla o se acaba el tiempo, el juego termina.
*   **Finalización:** Se muestra la puntuación final. Se guarda la puntuación más alta.

### 4.6. Nexo Tutor (Asistente de IA)
*   Es una página con una interfaz de chat.
*   El usuario puede escribir cualquier pregunta académica.
*   Se llama a un flujo de IA (`getNexoAssistance`) que recibe la pregunta y el nivel del estudiante.
*   La IA responde como un tutor amigable y educativo llamado "Nexo". La conversación mantiene un historial.

### 4.7. Perfil de Usuario (`/dashboard/profile`)
*   **Estadísticas Principales:** Muestra el **Nivel** actual, los **XP** y una barra de progreso hacia el siguiente nivel (cada nivel son 500 XP). También muestra el total de lecciones completadas.
*   **Gráficos de Estudio:**
    *   Un gráfico de barras con la calificación de la prueba de diagnóstico por materia.
    *   Un gráfico de barras con el rendimiento actual por materia (basado en lecciones completadas).
    *   Un gráfico de barras que muestra los minutos de estudio en los últimos 7 días.
*   **Insignias Ganadas (Logros):** Muestra una galería de insignias. Una insignia se muestra a color si ha sido desbloqueada, y en escala de grises si no. Los criterios de desbloqueo son los siguientes:

| Insignia (ID)               | Título                  | Descripción                                                               | Criterio de Desbloqueo                               |
| --------------------------- | ----------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------- |
| `first-steps`               | Primeros Pasos          | Completaste tu primera lección. ¡El viaje comienza!                       | Completar 1 lección.                                 |
| `diagnostic-complete`       | Sabio Primerizo         | Completaste la prueba de diagnóstico.                                     | Completar la prueba de diagnóstico una vez.          |
| `xp-100`                    | Principiante            | Has ganado tus primeros 100 XP. ¡Sigue así!                             | Alcanzar 100 XP.                                     |
| `xp-500`                    | Aprendiz                | Has alcanzado 500 XP. ¡Estás en camino!                                   | Alcanzar 500 XP.                                     |
| `xp-1000`                   | Estudiante Avanzado     | Has acumulado 1,000 XP. ¡Tu conocimiento crece!                           | Alcanzar 1,000 XP.                                   |
| `xp-5000`                   | Erudito                 | ¡5,000 XP! Eres una inspiración para otros.                               | Alcanzar 5,000 XP.                                   |
| `xp-10000`                  | Maestro del Saber       | ¡10,000 XP! Has alcanzado la cima del conocimiento.                       | Alcanzar 10,000 XP.                                  |
| `lesson-streak-3`           | Mente Enfocada          | Completaste 3 lecciones seguidas sin errores.                             | Lograr una racha de 3 lecciones perfectas.           |
| `lesson-streak-5`           | Virtuoso del Saber      | Completaste 5 lecciones seguidas sin errores.                             | Lograr una racha de 5 lecciones perfectas.           |
| `lesson-streak-10`          | Erudito Impecable       | Completaste 10 lecciones seguidas sin errores.                            | Lograr una racha de 10 lecciones perfectas.          |
| `mastery-math`              | Genio de las Matemáticas| Completaste todas las lecciones de Matemáticas.                           | Completar todas las lecciones de la materia "Matemáticas". |
| `mastery-science`           | Titán de la Ciencia     | Completaste todas las lecciones de Ciencias Naturales.                    | Completar todas las lecciones de "Ciencias Naturales". |
| `mastery-social`            | Maestro Social          | Completaste todas las lecciones de Ciencias Sociales.                     | Completar todas las lecciones de "Ciencias Sociales".  |
| `mastery-spanish`           | Orador Estelar          | Completaste todas las lecciones de Español.                               | Completar todas las lecciones de la materia "Español".   |
| `mastery-english`           | Lingüista Global        | Completaste todas las lecciones de Inglés.                                | Completar todas las lecciones de la materia "Inglés".    |
| `polymath-rookie`           | Polimata Aprendiz       | Alcanza 10 puntos en el Desafío Polimata.                                 | Obtener una puntuación >= 10 en Desafío Polimata.   |
| `polymath-pro`              | Polimata Erudito        | Alcanza 20 puntos en el Desafío Polimata.                                 | Obtener una puntuación >= 20 en Desafío Polimata.   |
| `polymath-master`           | Polimata Maestro        | Alcanza 30 puntos en el Desafío Polimata.                                 | Obtener una puntuación >= 30 en Desafío Polimata.   |
| `polymath-legend`           | Polimata Sabio          | Alcanza 50 puntos en el Desafío Polimata.                                 | Obtener una puntuación >= 50 en Desafío Polimata.   |
| `hanged-victor`             | Verdugo de Palabras     | Gana tu primera partida del Reto de Palabras.                             | Ganar 1 partida de Reto de Palabras.                 |
| `hanged-survivor`           | Sobreviviente Experto   | Gana 5 partidas del Reto de Palabras.                                     | Ganar 5 partidas de Reto de Palabras.                |
| `hanged-champion`           | Campeón del Ahorcado    | Gana 10 partidas del Reto de Palabras.                                    | Ganar 10 partidas de Reto de Palabras.               |
| `trivia-initiate`           | Iniciado en Trivia      | Juega tu primer Reto Smart Study.                                         | Jugar 1 partida de Reto Smart Study.                 |
| `trivia-expert`             | Experto en Trivia       | Acumula 50 respuestas correctas en el Reto Smart Study.                   | Acumular un total de 50 puntos en Reto Smart Study.  |
| `trivia-savant`             | Sabio de la Trivia      | Acumula 100 respuestas correctas en el Reto Smart Study.                  | Acumular un total de 100 puntos en Reto Smart Study. |

*   **Configuración:**
    *   Cambiar el nombre de usuario.
    *   Cambiar el grado escolar.
    *   Cambiar el tema (claro/oscuro).
    *   Botón para **Restablecer Progreso** (con un diálogo de confirmación muy claro sobre la irreversibilidad de la acción).

---

## 5. Lógica del Backend y Estado

*   **Gestión de Estado del Cliente:** Utilizar `React Context` y `localStorage` para manejar el estado del progreso del usuario (`UserProgress`).
    *   El hook `useProgress` debe proveer el estado `userProgress`, una función `updateUserProgress`, y el estado de `loading`.
    *   Cualquier cambio en el progreso del usuario (ganar XP, completar una lección) debe actualizar el estado a través de `updateUserProgress` y persistir inmediatamente en `localStorage`.

*   **Acciones del Servidor (Server Actions):** Toda la comunicación con los flujos de Genkit se debe realizar a través de Server Actions en el archivo `src/app/actions.ts`.

*   **Manejo de Errores en Flujos de IA:** Todos los flujos de IA deben implementar una lógica de **reintentos** (especialmente para el error 503) para manejar fallos temporales del servicio. Si después de varios intentos el flujo sigue fallando, debe lanzar un error controlado para que la interfaz pueda gestionarlo adecuadamente.

*   **Origen del Contenido:**
    *   **Lecciones:** Los temas de las lecciones disponibles por materia están predefinidos en el array `availableLessons` en `src/lib/data.ts`. Sin embargo, el contenido detallado de cada lección (conceptos, ejemplos, quiz) es generado dinámicamente por el flujo de IA `generateLesson` en el momento en que el usuario accede a ella. Los temas disponibles son:
| Materia              | Temas                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Matemáticas**      | Introducción al Álgebra, Ecuaciones de Primer Grado, Fracciones y Decimales, Geometría Básica: Áreas, Porcentajes en la Vida Diaria.                                                                                                                                                                                                                                       |
| **Ciencias Naturales** | La Célula: Unidad de Vida, El Sistema Solar, El Ciclo del Agua, Ecosistemas y Cadenas Tróficas, Introducción a la Genética.                                                                                                                                                                                                                                              |
| **Ciencias Sociales** | La Revolución Industrial, Civilizaciones Antiguas: Egipto, La Guerra Fría, Sistemas de Gobierno, Globalización y Cultura.                                                                                                                                                                                                                                                 |
| **Español**          | El Realismo Mágico, Análisis de "Cien Años de Soledad", Figuras Retóricas, Reglas de Acentuación, Tipos de Narradores.                                                                                                                                                                                                                                                        |
| **Inglés**           | Present Perfect vs. Past Simple, Conditional Sentences, Phrasal Verbs Comunes, Reported Speech, Building Vocabulary: Travel.                                                                                                                                                                                                                                                   |
    *   **Prueba de Diagnóstico:** Las preguntas están predefinidas en el objeto `diagnosticQuestions` en `src/lib/data.ts`. Este objeto contiene un conjunto de preguntas estáticas para cada grado escolar, cubriendo las 5 materias principales. Al iniciar la prueba, se seleccionan 15 preguntas al azar del conjunto correspondiente al grado del usuario.
    *   **Juegos Educativos:** El contenido para todos los juegos es generado dinámicamente por flujos de IA específicos:
        *   `generateTriviaQuestions` para el "Reto Smart Study".
        *   `generateHangedWord` para el "Reto de Palabras".
        *   `generatePolymathChallenge` para el "Desafío Polimata".
        Estos flujos toman como entrada el grado del usuario para adaptar la dificultad del contenido generado.

    