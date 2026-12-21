import { buildOsAiSystemPrompt } from '../prompts/osAiSystemPrompt.js';
import { isGeminiConfigured, streamGeminiResponse, ProviderError } from '../providers/geminiProvider.js';
import { isOpenAiConfigured, streamOpenAiResponse } from '../providers/openaiProvider.js';

export function getProviderStatus() {
  const preferred = (process.env.OS_AI_PROVIDER || 'gemini').trim().toLowerCase();
  if (preferred === 'openai') {
    return { provider: 'openai', configured: isOpenAiConfigured() };
  }
  return { provider: 'gemini', configured: isGeminiConfigured() };
}

export async function streamOsAiChat({ message, history, signal, onToken }) {
  const systemPrompt = buildOsAiSystemPrompt();
  const { provider, configured } = getProviderStatus();

  if (!configured) {
    throw new ProviderError('LLM provider API key is not configured.', 'MISSING_KEY', 503);
  }

  if (provider === 'openai') {
    return streamOpenAiResponse({ systemPrompt, history, message, signal, onToken });
  }

  return streamGeminiResponse({ systemPrompt, history, message, signal, onToken });
}
