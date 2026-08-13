import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {ollama} from 'genkitx-ollama';
import {
  OLLAMA_SERVER_URL,
  OLLAMA_MODEL,
  GOOGLE_GENAI_API_KEY,
  getDefaultTtsModel,
} from '@/ai/config';

const plugins = [];

// Texto plano: Ollama en máquina local (accesible vía ngrok o red local).
plugins.push(
  ollama({
    serverAddress: OLLAMA_SERVER_URL,
    models: [{name: OLLAMA_MODEL, type: 'chat'}],
    // ngrok muestra una página de advertencia la primera vez; esta cabecera la omite.
    requestHeaders: async () => ({
      'ngrok-skip-browser-warning': 'true',
    }),
  }),
);

// Voz (TTS): Google Gemini — sin cambios respecto a la configuración anterior.
if (GOOGLE_GENAI_API_KEY) {
  const ttsModelName = getDefaultTtsModel().split('/').pop();
  plugins.push(
    googleAI({
      apiKey: GOOGLE_GENAI_API_KEY,
      models: ttsModelName ? [ttsModelName] : undefined,
    }),
  );
}

export const ai = genkit({
  plugins,
});
