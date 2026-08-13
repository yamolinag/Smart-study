export const OLLAMA_SERVER_URL = process.env.OLLAMA_SERVER_URL ?? 'http://127.0.0.1:11434';
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'llama3.2:1b';

export const GOOGLE_GENAI_API_KEY = process.env.GOOGLE_GENAI_API_KEY ?? process.env.GOOGLE_API_KEY ?? '';

/**
 * Modelo de texto plano: Ollama local (vía ngrok o red local).
 */
export function getDefaultModel() {
  const model = process.env.AI_MODEL ?? OLLAMA_MODEL;
  return model.includes('/') ? model : `ollama/${model}`;
}

/**
 * Modelo de voz (TTS): Google Gemini. No cambia con Ollama.
 */
export function getDefaultTtsModel() {
  const model = process.env.AI_TTS_MODEL ?? 'gemini-2.5-flash-preview-tts';
  return model.includes('/') ? model : `googleai/${model}`;
}

export function hasTextAiConfig() {
  return Boolean(OLLAMA_SERVER_URL);
}

export function hasTtsCredentials() {
  return Boolean(GOOGLE_GENAI_API_KEY);
}

/**
 * Convierte errores del proveedor de IA en mensajes claros para el usuario.
 */
export function getFriendlyAIError(err: unknown): string {
  const status = (err as any)?.status;
  const message = String((err as any)?.message || err || '');
  const isQuota =
    status === 429 ||
    /quota|rate.?limit|429|per.?day|exceeded/gi.test(message);

  if (isQuota) {
    return (
      'La cuota gratuita del proveedor de IA se agotó por hoy. ' +
      'Vuelve a intentarlo más tarde (o configura una clave con plan de pago).'
    );
  }

  if (/unauth|invalid.?api.?key|401|403|permission/gi.test(message)) {
    return (
      'No se pudo autenticar con el proveedor de IA. Revisa la clave de API ' +
      'configurada en las variables de entorno.'
    );
  }

  if (/model.*not.*found|not.*registered|404/gi.test(message)) {
    return (
      'El modelo de IA configurado no está disponible en este momento. ' +
      'Revisa la variable de entorno AI_MODEL u OLLAMA_MODEL.'
    );
  }

  if (/ECONNREFUSED|fetch failed|network|ollama|connect/gi.test(message)) {
    return (
      'No se pudo conectar con el servidor Ollama local. Verifica que Ollama esté ' +
      'en ejecución y que OLLAMA_SERVER_URL apunte a la URL correcta (p. ej. tu túnel ngrok).'
    );
  }

  return 'No se pudo contactar al proveedor de IA en este momento. Inténtalo de nuevo en unos segundos.';
}
