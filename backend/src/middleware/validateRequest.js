const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_ITEMS = 20;
const MAX_HISTORY_TEXT_LENGTH = 4000;
const ALLOWED_ROLES = new Set(['user', 'assistant']);

export function validateOsAiRequest(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      error: 'Invalid request body. Expected JSON object.',
      code: 'INVALID_BODY',
    });
  }

  // Reject client-controlled system prompts
  if ('systemPrompt' in body || 'system' in body) {
    return res.status(400).json({
      error: 'Client-supplied system prompts are not permitted.',
      code: 'FORBIDDEN_FIELD',
    });
  }

  if (typeof body.message !== 'string') {
    return res.status(400).json({
      error: 'Message must be a non-empty string.',
      code: 'INVALID_MESSAGE',
    });
  }

  const trimmed = body.message.trim();
  if (!trimmed) {
    return res.status(400).json({
      error: 'Message cannot be empty.',
      code: 'EMPTY_MESSAGE',
    });
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
      code: 'MESSAGE_TOO_LONG',
    });
  }

  let sanitizedHistory = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return res.status(400).json({
        error: 'History must be an array.',
        code: 'INVALID_HISTORY',
      });
    }
    if (body.history.length > MAX_HISTORY_ITEMS) {
      return res.status(400).json({
        error: `Conversation history cannot exceed ${MAX_HISTORY_ITEMS} messages.`,
        code: 'HISTORY_TOO_LONG',
      });
    }

    for (const item of body.history) {
      if (!item || typeof item !== 'object') {
        return res.status(400).json({
          error: 'Each history entry must be an object.',
          code: 'INVALID_HISTORY_ENTRY',
        });
      }
      if (!ALLOWED_ROLES.has(item.role)) {
        return res.status(400).json({
          error: 'History role must be "user" or "assistant".',
          code: 'INVALID_HISTORY_ROLE',
        });
      }
      if (typeof item.text !== 'string' || !item.text.trim()) {
        return res.status(400).json({
          error: 'History entry text must be a non-empty string.',
          code: 'INVALID_HISTORY_TEXT',
        });
      }
      sanitizedHistory.push({
        role: item.role,
        text: item.text.slice(0, MAX_HISTORY_TEXT_LENGTH),
      });
    }
  }

  req.validatedOsAi = {
    message: trimmed,
    history: sanitizedHistory,
  };
  return next();
}
