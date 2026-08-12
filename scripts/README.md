# Scripts de Seed (Carga de datos a Firestore)

Estos scripts cargan contenido a Firestore desde archivos JSON locales para que la app (frontend e IA) los use.

## 📦 Contenido que cargan

| Colección | Descripción | Archivo fuente |
|---|---|---|
| `questionBank` | Banco de preguntas para trivia, diagnóstico y juegos | `docs/question-bank/*.json` |
| `topicCatalog` | Catálogo de tópicos con descripciones para que la IA personalice clases | `docs/topic-catalog/seed-topics.json` |

## 🚀 Uso

### 1. Conexión a Firestore

Necesitas una **cuenta de servicio** de Firebase en una de estas 3 opciones:

```bash
# Opción 1: Variable de entorno con ruta al archivo
export GOOGLE_APPLICATION_CREDENTIALS=/ruta/al/serviceAccountKey.json

# Opción 2: Variable de entorno con el contenido JSON
export FIREBASE_SERVICE_ACCOUNT='{...contenido del JSON...}'

# Opción 3: Archivo local (por defecto)
# Coloca el archivo como: ./serviceAccountKey.json
```

> 💡 Obtén tu cuenta de servicio: consola de Firebase → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada.

### 2. Modo emulador (desarrollo local)

Si estás usando el emulador de Firestore local:

```bash
# Inicia el emulador (desde otra terminal)
npx firebase emulators:start --only firestore

# Luego ejecuta los seeds con --emulator
npm run seed:questions:emulator
```

### 3. Scripts disponibles

| Script | Descripción |
|---|---|
| `npm run seed:questions` | Sube las 75 preguntas del banco (seed-batch-01.json) |
| `npm run seed:questions:clear` | Sube preguntas y elimina las existentes primero |
| `npm run seed:questions:emulator` | Sube preguntas al emulador local |
| `npm run seed:topics` | Sube el catálogo de tópicos con descripciones |
| `npm run seed:topics:clear` | Sube tópicos y elimina los existentes primero |
| `npm run seed:topics:emulator` | Sube tópicos al emulador local |
| `npm run seed:all` | Sube preguntas y tópicos |
| `npm run seed:all:clear` | Sube todo y limpia primero |
| `npm run seed:all:emulator` | Sube todo al emulador local |

### 4. Subir más lotes de preguntas

Para agregar más preguntas (cientos o miles), sigue estos pasos:

1. Crea un archivo JSON en `docs/question-bank/` con la misma estructura (`.json`).
2. Ejecuta:

```bash
npm run seed:questions -- --file docs/question-bank/seed-batch-02.json
```

3. El script genera IDs determinísticos basados en el contenido, así que **no duplica** preguntas ya subidas.

### 5. Agregar más tópicos al catálogo

Para que la IA tenga descripción de nuevos tópicos:

1. Edita `docs/topic-catalog/seed-topics.json` agregando el nuevo objeto:

```json
{
  "grade": "1",
  "area": "Matemáticas",
  "subject": "Números del 0 al 100",
  "topic": "Conteo",
  "description": "Descripción breve de qué trata el tópico...",
  "keywords": ["palabra1", "palabra2"],
  "difficulty": "easy"
}
```

2. Ejecuta:

```bash
npm run seed:topics
```

## 🧠 Cómo lo usa la IA

Cuando un estudiante tiene una falencia en un tópico (ej: "Conteo"), la IA puede:

1. Consultar `topicCatalog` para obtener la descripción breve del tópico.
2. Usar esa descripción como contexto en el prompt de `generateLesson` o `ai-tutor-assistance`.
3. Consultar `questionBank` para las preguntas del diagnóstico o refuerzo.

Esto permite que las clases generadas por la IA sean **personalizadas y contextuales**.