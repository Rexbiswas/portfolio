import { useEffect, useRef } from 'react';
import { shortcutManager } from '../system/keyboard/shortcutManager';

/**
 * Registers an array of shortcut definitions with the centralized shortcutManager.
 * Automatically unregisters on unmount or when dependencies change.
 *
 * Each item: { combo, scope, priority, allowInEditable, allowInModal, when, handler, label }
 */
export const useKeyboardShortcuts = (shortcuts = [], deps = []) => {
  const latestShortcutsRef = useRef(shortcuts);
  latestShortcutsRef.current = shortcuts;

  useEffect(() => {
    const unregisters = (latestShortcutsRef.current || []).map((sc, idx) =>
      shortcutManager.register({
        ...sc,
        handler: (event) => {
          const current = latestShortcutsRef.current?.[idx];
          return current?.handler?.(event);
        },
        when: sc.when
          ? (event) => {
              const current = latestShortcutsRef.current?.[idx];
              return current?.when ? current.when(event) : true;
            }
          : undefined,
      })
    );

    return () => {
      unregisters.forEach((unreg) => unreg());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};
