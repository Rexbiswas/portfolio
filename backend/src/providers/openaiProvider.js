import { ProviderError } from './geminiProvider.js';

export function isOpenAiConfigured() {
  const key = (process.env.OPENAI_API_KEY || '').trim();
  return Boolean(key && key !== 'your_openai_api_key');
}

/**
 * OpenAI provider adapter placeholder — matches streamGeminiResponse contract
 * so OpenAI can be enabled later via OPENAI_API_KEY without changing the SSE protocol.
 */
export async function streamOpenAiResponse() {
  throw new ProviderError(
    'OpenAI provider adapter is not active in this deployment; using Gemini provider.',
    'PROVIDER_UNAVAILABLE',
    503
  );
}
