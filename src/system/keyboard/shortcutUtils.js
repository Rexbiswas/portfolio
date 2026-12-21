/**
 * Utilities for normalizing and matching keyboard shortcut combinations.
 */

const KEY_ALIASES = {
  esc: 'escape',
  del: 'delete',
  ins: 'insert',
  pgup: 'pageup',
  pgdn: 'pagedown',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  return: 'enter',
  spacebar: ' ',
  space: ' ',
  plus: '=',
  minus: '-',
  win: 'meta',
};

export const normalizeKeyName = (rawKey) => {
  if (!rawKey) return '';
  const lower = String(rawKey).toLowerCase();
  return KEY_ALIASES[lower] || lower;
};

/**
 * Converts a combo string like "Ctrl+Shift+Esc" into a canonical token string.
 */
export const normalizeCombo = (combo) => {
  if (!combo) return '';
  if (combo === '+') return '+';
  const raw = String(combo).trim();
  const hasTrailingPlus = raw.endsWith('++') || raw === '+';
  const parts = raw
    .split('+')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  const hasCtrl = parts.includes('ctrl') || parts.includes('control');
  const hasAlt = parts.includes('alt');
  const hasShift = parts.includes('shift');
  const hasMeta = parts.includes('meta') || parts.includes('win') || parts.includes('cmd');

  const keyPart = hasTrailingPlus
    ? '+'
    : parts.find((p) => !['ctrl', 'control', 'alt', 'shift', 'meta', 'win', 'cmd'].includes(p));

  const mods = [];
  if (hasCtrl) mods.push('ctrl');
  if (hasAlt) mods.push('alt');
  if (hasShift) mods.push('shift');
  if (hasMeta) mods.push('meta');

  const normalizedKey = normalizeKeyName(keyPart || '');
  return [...mods, normalizedKey].filter(Boolean).join('+');
};

/**
 * Checks whether a KeyboardEvent matches a shortcut combo string.
 */
export const matchesCombo = (event, combo) => {
  if (!event || !combo) return false;
  const canonical = normalizeCombo(combo);
  const parts = canonical.split('+');
  const expectedKey = parts[parts.length - 1];

  const needCtrl = parts.includes('ctrl');
  const needAlt = parts.includes('alt');
  const needShift = parts.includes('shift');
  const needMeta = parts.includes('meta');

  const actualCtrl = Boolean(event.ctrlKey);
  const actualAlt = Boolean(event.altKey);
  const actualShift = Boolean(event.shiftKey);
  const actualMeta = Boolean(event.metaKey);

  if (needCtrl !== actualCtrl) return false;
  if (needAlt !== actualAlt) return false;
  if (needMeta !== actualMeta) return false;
  // Allow Shift for single-character shifted symbols like '+', '*', '%', '^', '@'
  const isShiftedSymbol = !needCtrl && !needAlt && !needMeta && !needShift && ['+', '*', '%', '^', '@', '(', ')'].includes(expectedKey);
  if (!isShiftedSymbol && needShift !== actualShift) return false;

  const eventKey = normalizeKeyName(event.key);
  if (eventKey === expectedKey) return true;

  // Handle shifted symbol keys like '+' on '=' key
  if (expectedKey === '=' && (event.key === '+' || event.code === 'Equal')) return true;
  if (expectedKey === '-' && (event.key === '_' || event.code === 'Minus')) return true;
  if (expectedKey === 'space' && event.code === 'Space') return true;

  return false;
};

/**
 * Returns true when focus is inside a text-editing control.
 */
export const isEditableTarget = (target) => {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
};

/**
 * Detects whether a modal dialog or blocking overlay owns focus.
 */
export const isModalActive = () => {
  return Boolean(
    document.querySelector('[data-retro-modal="true"]') ||
      document.querySelector('.retro-dialog-overlay')
  );
};
