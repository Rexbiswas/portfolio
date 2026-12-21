import { SCOPE_PRIORITY } from './shortcutScopes';
import { normalizeCombo } from './shortcutUtils';

/**
 * Resolves the highest-priority handler among matching registrations.
 */
export const resolveShortcutConflict = (matches) => {
  if (!matches || matches.length === 0) return null;
  if (matches.length === 1) return matches[0];

  const sorted = [...matches].sort((a, b) => {
    const prioA = a.priority ?? SCOPE_PRIORITY[a.scope] ?? 0;
    const prioB = b.priority ?? SCOPE_PRIORITY[b.scope] ?? 0;
    return prioB - prioA;
  });
  return sorted[0];
};

/**
 * Audits static registrations for duplicate combos within the same scope.
 */
export const detectScopeConflicts = (registrations) => {
  const seen = new Map();
  const conflicts = [];
  registrations.forEach((entry) => {
    const key = `${entry.scope}::${normalizeCombo(entry.combo)}`;
    if (seen.has(key)) {
      conflicts.push({
        scope: entry.scope,
        combo: entry.combo,
        existingId: seen.get(key),
        duplicateId: entry.id,
      });
    } else {
      seen.set(key, entry.id);
    }
  });
  return conflicts;
};
