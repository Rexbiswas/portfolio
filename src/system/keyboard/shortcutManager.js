import { SHORTCUT_SCOPES } from './shortcutScopes';
import { matchesCombo, isEditableTarget, isModalActive } from './shortcutUtils';
import { resolveShortcutConflict } from './shortcutConflicts';

const BROWSER_CONFLICT_COMBOS = [
  'Ctrl+S',
  'Ctrl+P',
  'Ctrl+O',
  'Ctrl+F',
  'Ctrl+R',
  'Ctrl+Shift+R',
  'Ctrl+L',
  'Ctrl+W',
  'Ctrl+N',
  'Ctrl+T',
  'Ctrl+Shift+T',
  'F5',
];

class ShortcutManager {
  constructor() {
    this.handlers = new Map(); // id -> registration
    this.listenerAttached = false;
    this.mode = 'active'; // 'inactive' | 'active' | 'locked' | 'suspended'
    this.activeScopeResolver = null;
    this.onTriggerCallback = null;
    this.onBrowserConflictAction = null;
    this.nextId = 1;
    this.boundHandleKeyDown = this.handleKeyDown.bind(this);
  }

  setMode(nextMode) {
    this.mode = nextMode;
    if (nextMode === 'inactive') {
      this.detachListener();
    } else if (this.handlers.size > 0) {
      this.ensureListener();
    }
  }

  getMode() {
    return this.mode;
  }

  setScopeResolver(fn) {
    this.activeScopeResolver = fn;
  }

  setOnTrigger(fn) {
    this.onTriggerCallback = fn;
  }

  setBrowserConflictHandler(fn) {
    this.onBrowserConflictAction = fn;
  }

  ensureListener() {
    if (this.mode === 'inactive' || this.listenerAttached || typeof window === 'undefined') return;
    window.addEventListener('keydown', this.boundHandleKeyDown, { capture: true });
    this.listenerAttached = true;
  }

  detachListener() {
    if (this.listenerAttached && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.boundHandleKeyDown, { capture: true });
      this.listenerAttached = false;
    }
  }

  cleanupIfEmpty() {
    if (this.handlers.size === 0) {
      this.detachListener();
    }
  }

  register({
    combo,
    scope = SHORTCUT_SCOPES.GLOBAL,
    priority,
    allowInEditable = false,
    allowInModal = false,
    when,
    handler,
    label = '',
  }) {
    const id = `sc_${this.nextId++}`;
    this.handlers.set(id, {
      id,
      combo,
      scope,
      priority,
      allowInEditable,
      allowInModal,
      when,
      handler,
      label,
    });
    this.ensureListener();
    return () => {
      this.handlers.delete(id);
      this.cleanupIfEmpty();
    };
  }

  handleKeyDown(event) {
    if (event.defaultPrevented) return;
    if (this.mode === 'inactive' || this.mode === 'suspended') return;

    // In locked mode, only allow Lock Screen Enter/Escape
    if (this.mode === 'locked') {
      return;
    }

    const modalOpen = isModalActive();
    const editable = isEditableTarget(event.target);
    const activeScopes = this.activeScopeResolver ? this.activeScopeResolver() : [SHORTCUT_SCOPES.GLOBAL];

    const matching = [];
    this.handlers.forEach((reg) => {
      if (modalOpen && !reg.allowInModal && reg.scope !== SHORTCUT_SCOPES.MODAL) return;
      if (editable && !reg.allowInEditable) return;
      if (!activeScopes.includes(reg.scope) && reg.scope !== SHORTCUT_SCOPES.GLOBAL) return;
      if (reg.when && !reg.when(event)) return;
      if (matchesCombo(event, reg.combo)) {
        matching.push(reg);
      }
    });

    if (matching.length > 0) {
      const winner = resolveShortcutConflict(matching);
      if (winner) {
        const result = winner.handler(event);
        if (result !== false) {
          event.preventDefault();
          event.stopPropagation();
          if (this.onTriggerCallback && winner.label) {
            this.onTriggerCallback({ combo: winner.combo, label: winner.label });
          }
          return;
        }
      }
    }

    // Browser Conflict Isolation (only when active in Desktop OS, not inside text inputs/modals)
    if (!modalOpen && !editable && this.onBrowserConflictAction) {
      const matchedConflict = BROWSER_CONFLICT_COMBOS.find((c) => matchesCombo(event, c));
      if (matchedConflict) {
        const handled = this.onBrowserConflictAction(matchedConflict, event);
        if (handled) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
    }
  }
}

export const shortcutManager = new ShortcutManager();
