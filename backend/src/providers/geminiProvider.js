const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
const REQUEST_TIMEOUT_MS = 25000;

export class ProviderError extends Error {
  constructor(message, code, status = 502) {
    super(message);
    this.name = 'ProviderError';
    this.code = code;
    this.status = status;
  }
}

export function isGeminiConfigured() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'your_gemini_api_key');
}

export async function streamGeminiResponse({ systemPrompt, history, message, signal, onToken }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!isGeminiConfigured()) {
    throw new ProviderError('Gemini API key is not configured on the server.', 'MISSING_KEY', 503);
  }

  const model = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:streamGenerateContent?alt=sse`;

  const contents = [
    ...(history || []).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort('TIMEOUT'), REQUEST_TIMEOUT_MS);

  const onCallerAbort = () => timeoutController.abort('CLIENT_DISCONNECTED');
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new ProviderError('Client disconnected.', 'CLIENT_DISCONNECTED', 499);
    }
    signal.addEventListener('abort', onCallerAbort, { once: true });
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
      }),
      signal: timeoutController.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onCallerAbort);
    if (timeoutController.signal.reason === 'TIMEOUT') {
      throw new ProviderError('LLM provider request timed out.', 'TIMEOUT', 504);
    }
    if (timeoutController.signal.reason === 'CLIENT_DISCONNECTED' || err?.name === 'AbortError') {
      throw new ProviderError('Request aborted.', 'CLIENT_DISCONNECTED', 499);
    }
    throw new ProviderError('Unable to reach the LLM provider.', 'PROVIDER_UNAVAILABLE', 503);
  }

  if (!response.ok) {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onCallerAbort);
    if (response.status === 401 || response.status === 403) {
      throw new ProviderError('LLM provider authentication failed.', 'INVALID_KEY', 502);
    }
    if (response.status === 429) {
      throw new ProviderError('LLM provider rate limit reached.', 'RATE_LIMIT', 429);
    }
    if (response.status === 404) {
      throw new ProviderError('Configured Gemini model is unavailable.', 'MODEL_UNAVAILABLE', 502);
    }
    throw new ProviderError('LLM provider returned an upstream error.', 'UPSTREAM_ERROR', 502);
  }

  if (!response.body) {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onCallerAbort);
    throw new ProviderError('Empty stream body from LLM provider.', 'EMPTY_RESPONSE', 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let tokenCount = 0;
  let finishReason = 'stop';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let boundary;
      while ((boundary = buffer.indexOf('\n\n')) !== -1 || (boundary = buffer.indexOf('\r\n\r\n')) !== -1) {
        const sepLen = buffer.startsWith('\r\n\r\n', boundary) ? 4 : 2;
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + sepLen);

        const dataLines = rawEvent
          .split(/\r?\n/)
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trim());

        if (dataLines.length === 0) continue;
        const payloadStr = dataLines.join('\n');
        if (payloadStr === '[DONE]') continue;

        let parsed;
        try {
          parsed = JSON.parse(payloadStr);
        } catch {
          continue;
        }

        const candidate = parsed?.candidates?.[0];
        if (candidate?.finishReason) {
          finishReason = String(candidate.finishReason).toLowerCase();
        }
        const parts = candidate?.content?.parts || [];
        for (const part of parts) {
          if (typeof part?.text === 'string' && part.text.length > 0) {
            tokenCount += 1;
            onToken(part.text);
          }
        }
      }
    }

    // Flush any remaining buffered lines
    const remaining = (buffer + decoder.decode()).trim();
    if (remaining) {
      const dataLines = remaining
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trim());
      if (dataLines.length > 0) {
        try {
          const parsed = JSON.parse(dataLines.join('\n'));
          const parts = parsed?.candidates?.[0]?.content?.parts || [];
          for (const part of parts) {
            if (typeof part?.text === 'string' && part.text.length > 0) {
              tokenCount += 1;
              onToken(part.text);
            }
          }
        } catch {
          // Ignore trailing partial fragment
        }
      }
    }
  } catch (err) {
    if (timeoutController.signal.reason === 'TIMEOUT') {
      throw new ProviderError('LLM stream timed out.', 'TIMEOUT', 504);
    }
    if (timeoutController.signal.reason === 'CLIENT_DISCONNECTED' || err?.name === 'AbortError') {
      throw new ProviderError('Client disconnected.', 'CLIENT_DISCONNECTED', 499);
    }
    throw new ProviderError('Stream interrupted by upstream provider.', 'STREAM_INTERRUPTED', 502);
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onCallerAbort);
    reader.releaseLock?.();
  }

  if (tokenCount === 0) {
    throw new ProviderError('LLM provider returned an empty response.', 'EMPTY_RESPONSE', 502);
  }

  return { finishReason };
}
