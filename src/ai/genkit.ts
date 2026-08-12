import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import openAI from '@genkit-ai/compat-oai';
import {
  OPENROUTER_API_KEY,
  OPENROUTER_BASE_URL,
  GOOGLE_GENAI_API_KEY,
  getEffectiveProvider,
} from '@/ai/config';

const plugins = [];

if (getEffectiveProvider() === 'openrouter' && OPENROUTER_API_KEY) {
  plugins.push(
    openAI({
      name: 'openAI',
      apiKey: OPENROUTER_API_KEY,
      baseURL: OPENROUTER_BASE_URL,
    }),
  );
} else if (GOOGLE_GENAI_API_KEY) {
  plugins.push(googleAI({ apiKey: GOOGLE_GENAI_API_KEY }));
}

export const ai = genkit({
  plugins,
});