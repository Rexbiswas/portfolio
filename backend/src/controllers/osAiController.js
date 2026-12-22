import crypto from 'node:crypto';
import { getProviderStatus, streamOsAiChat } from '../services/osAiService.js';

function writeSseEvent(res, event, data) {
  if (res.writableEnded || res.destroyed) return false;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  return true;
}

export function handleOsAiHealth(req, res) {
  const status = getProviderStatus();
  return res.json({
    ok: true,
    provider: status.provider,
    configured: status.configured,
  });
}

export async function handleOsAiStream(req, res) {
  const { configured } = getProviderStatus();
  if (!configured) {
    return res.status(503).json({
      error: 'Persona AI provider API key is not configured.',
      code: 'MISSING_KEY',
    });
  }

  const { message, history } = req.validatedOsAi;
  const requestId = crypto.randomUUID();
  const abortController = new AbortController();

  res.on('close', () => {
    if (!res.writableEnded) {
      abortController.abort('CLIENT_DISCONNECTED');
    }
  });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  writeSseEvent(res, 'start', { requestId });

  try {
    const result = await streamOsAiChat({
      message,
      history,
      signal: abortController.signal,
      onToken: (text) => {
        writeSseEvent(res, 'token', { text });
      },
    });

    if (!abortController.signal.aborted) {
      writeSseEvent(res, 'done', { finishReason: result?.finishReason || 'stop' });
    }
  } catch (err) {
    if (!abortController.signal.aborted && err?.code !== 'CLIENT_DISCONNECTED') {
      writeSseEvent(res, 'error', {
        message: err?.message || 'Unable to complete Persona AI response.',
        code: err?.code || 'UPSTREAM_ERROR',
      });
    }
  } finally {
    if (!res.writableEnded && !res.destroyed) {
      res.end();
    }
  }
}
