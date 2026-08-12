export const AI_PROVIDER = process.env.AI_PROVIDER?.toLowerCase() ?? 'openrouter';

export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY ?? process.env.OPENAI_API_KEY ?? '';
export const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1';

export const GOOGLE_GENAI_API_KEY = process.env.GOOGLE_GENAI_API_KEY ?? process.env.GOOGLE_API_KEY ?? '';

/**
 * Determines the effective provider based on configured env vars.
 * If OPENROUTER_API_KEY exists → OpenRouter.
 * Else if GOOGLE_GENAI_API_KEY exists → Google AI.
 * Otherwise falls back to AI_PROVIDER (default 'openrouter').
 */
export function getEffectiveProvider(): 'openrouter' | 'googleai' {
  if (OPENROUTER_API_KEY) return 'openrouter';
  if (GOOGLE_GENAI_API_KEY) return 'googleai';
  return AI_PROVIDER === 'googleai' ? 'googleai' : 'openrouter';
}

/**
 * Returns the model identifier with the provider prefix that Genkit expects.
 * OpenRouter models use the 'openAI' plugin name (registered in genkit.ts),
 * while Google models use the 'googleai' prefix.
 */
export function getDefaultModel() {
  const model = process.env.AI_MODEL ?? 'gpt-4o-mini';
  return getEffectiveProvider() === 'googleai'
    ? `googleai/${model}`
    : `openAI/${model}`;
}

export function getDefaultTtsModel() {
  const model = process.env.AI_TTS_MODEL ?? 'gpt-4o-mini-tts';
  return getEffectiveProvider() === 'googleai'
    ? `googleai/${model}`
    : `openAI/${model}`;
}

export function useOpenRouter() {
  return getEffectiveProvider() === 'openrouter';
}