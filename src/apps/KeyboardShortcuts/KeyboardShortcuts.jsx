import React, { useState, useMemo, useRef } from 'react';
import { shortcutRegistry } from '../../system/keyboard/shortcutRegistry';
import { SHORTCUT_SCOPES } from '../../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useStore, notify } from '../../store';
import { ShortcutHint } from '../../components/keyboard/ShortcutHint';
import './KeyboardShortcuts.css';

const FILTER_OPTIONS = [
  'All shortcuts',
  'Global OS',
  'Desktop',
  'Window management',
  'File Explorer',
  'Terminal',
  'Applications',
  'Browser conflicts',
  'Restricted shortcuts',
];

export const KeyboardShortcuts = () => {
  const {
    focusedWindow,
    keyboardMode,
    setKeyboardMode,
    isFullscreen,
    focusedKeyboardMode,
    setFocusedKeyboardMode,
  } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All shortcuts');
  const [selectedId, setSelectedId] = useState(shortcutRegistry[0]?.id || null);
  const [showDetails, setShowDetails] = useState(false);
  const searchRef = useRef(null);

  const handleToggleFocusedMode = async () => {
    if (focusedKeyboardMode || isFullscreen) {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch {
        // Ignore
      }
      setFocusedKeyboardMode(false);
      notify({ type: 'info', title: 'Keyboard Mode', message: 'Exited Focused OS Keyboard Mode.' });
      return;
    }
    try {
      await document.documentElement.requestFullscreen?.();
      setKeyboardMode('active');
      setFocusedKeyboardMode(true);
      if (navigator.keyboard?.lock) {
        try {
          await navigator.keyboard.lock(['Escape']);
        } catch {
          // Graceful fallback if Keyboard Lock API is restricted
        }
      }
      notify({
        type: 'success',
        title: 'Focused OS Keyboard Mode',
        message: 'Fullscreen & OS keyboard isolation enabled (OS-reserved keys remain browser-protected).',
      });
    } catch {
      notify({ type: 'warning', title: 'Fullscreen', message: 'Browser declined fullscreen request.' });
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shortcutRegistry.filter((item) => {
      let catOk = true;
      if (category === 'Global OS') catOk = item.scope === SHORTCUT_SCOPES.GLOBAL && item.status !== 'browser-restricted';
      else if (category === 'Desktop') catOk = item.category === 'Windows 98 Desktop';
      else if (category === 'Window management') catOk = item.category === 'Window Management';
      else if (category === 'File Explorer') catOk = item.category === 'File Explorer';
      else if (category === 'Terminal') catOk = item.scope === SHORTCUT_SCOPES.TERMINAL;
      else if (category === 'Applications') catOk = item.category === 'Application-Specific';
      else if (category === 'Browser conflicts') catOk = item.id === 'conflict.browserPrevented';
      else if (category === 'Restricted shortcuts') catOk = item.status === 'browser-restricted';

      if (!catOk) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.windowsBehavior.toLowerCase().includes(q) ||
        item.osSimulation.toLowerCase().includes(q) ||
        item.keys.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const selectedItem = useMemo(
    () => filtered.find((i) => i.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  const handleCopyShortcut = async (item) => {
    if (!item) return;
    const text = item.altKeys ? `${item.keys} (Browser: ${item.altKeys})` : item.keys;
    try {
      await navigator.clipboard.writeText(text);
      notify({ type: 'success', title: 'Keyboard Shortcuts', message: `Copied: ${text}` });
    } catch {
      notify({ type: 'info', title: 'Keyboard Shortcuts', message: text });
    }
  };

  useKeyboardShortcuts(
    [
      {
        combo: 'Ctrl+F',
        scope: SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS,
        allowInEditable: true,
        when: () => focusedWindow === 'keyboardShortcuts',
        handler: () => {
          searchRef.current?.focus();
          searchRef.current?.select();
        },
        label: 'Search Shortcuts',
      },
      {
        combo: 'Ctrl+C',
        scope: SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS,
        when: () => focusedWindow === 'keyboardShortcuts' && Boolean(selectedItem),
        handler: () => handleCopyShortcut(selectedItem),
        label: 'Copy Shortcut',
      },
      {
        combo: 'ArrowDown',
        scope: SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS,
        when: () => focusedWindow === 'keyboardShortcuts' && filtered.length > 0,
        handler: () => {
          const idx = filtered.findIndex((i) => i.id === selectedItem?.id);
          const next = filtered[(idx + 1) % filtered.length];
          if (next) setSelectedId(next.id);
        },
      },
      {
        combo: 'ArrowUp',
        scope: SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS,
        when: () => focusedWindow === 'keyboardShortcuts' && filtered.length > 0,
        handler: () => {
          const idx = filtered.findIndex((i) => i.id === selectedItem?.id);
          const prev = filtered[(idx - 1 + filtered.length) % filtered.length];
          if (prev) setSelectedId(prev.id);
        },
      },
      {
        combo: 'Enter',
        scope: SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS,
        when: () => focusedWindow === 'keyboardShortcuts' && Boolean(selectedItem),
        handler: () => setShowDetails((prev) => !prev),
      },
      {
        combo: 'Escape',
        scope: SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS,
        allowInEditable: true,
        when: () => focusedWindow === 'keyboardShortcuts' && (showDetails || search !== ''),
        handler: () => {
          if (showDetails) setShowDetails(false);
          else setSearch('');
        },
      },
    ],
    [focusedWindow, filtered, selectedItem, showDetails, search]
  );

  return (
    <div className="win98-ks">
      {/* Top Toolbar */}
      <div className="win98-ks-toolbar">
        <input
          ref={searchRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search shortcuts (Ctrl+F)..."
          className="win-border-inset win98-ks-search"
          aria-label="Search keyboard shortcuts"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="win-border-inset win98-ks-select"
          aria-label="Filter by category"
        >
          {FILTER_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <button
          type="button"
          className="win-border-outset win98-ks-btn"
          onClick={handleToggleFocusedMode}
          title="Requests fullscreen on user gesture and activates OS shortcut isolation"
        >
          {focusedKeyboardMode || isFullscreen ? 'Exit Focused Mode' : 'Enable Focused OS Keyboard Mode'}
        </button>
        <button
          type="button"
          className="win-border-outset win98-ks-btn"
          onClick={() => handleCopyShortcut(selectedItem)}
          disabled={!selectedItem}
        >
          Copy (Ctrl+C)
        </button>
      </div>

      {/* Legend */}
      <div className="win98-ks-legend win-border-inset">
        <span><strong>Mode:</strong> {keyboardMode}</span>
        <span><strong>Fullscreen:</strong> {isFullscreen ? 'On' : 'Off'}</span>
        <span><strong>Note:</strong> Host OS/browser-reserved keys (Win+*, Ctrl+Alt+Del) cannot be blocked by websites.</span>
        <span style={{ marginLeft: 'auto', color: '#444' }}>
          {filtered.length} shortcut(s)
        </span>
      </div>

      {/* Table */}
      <div className="win98-ks-list win-border-inset" role="listbox" aria-label="Keyboard shortcuts list">
        {filtered.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#666' }}>
            No shortcuts match "{search}".
          </div>
        ) : (
          filtered.map((item) => {
            const isSel = selectedItem?.id === item.id;
            return (
              <div
                key={item.id}
                role="option"
                aria-selected={isSel}
                className={`win98-ks-row ${isSel ? 'selected' : ''}`}
                onClick={() => setSelectedId(item.id)}
                onDoubleClick={() => setShowDetails(true)}
              >
                <div className="win98-ks-col-name">
                  <div style={{ fontWeight: 'bold' }}>{item.label}</div>
                  <div className="win98-ks-desc">{item.windowsBehavior}</div>
                </div>
                <div className="win98-ks-col-keys">
                  <ShortcutHint keys={item.keys} />
                </div>
                <div className="win98-ks-col-status">
                  <span className={`win98-ks-badge ${item.status}`}>
                    {item.status === 'supported'
                      ? 'Supported'
                      : item.status === 'contextual'
                        ? 'Contextual'
                        : 'Browser/OS restricted'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Details Panel */}
      {selectedItem && (
        <div className="win98-ks-details win-border-inset">
          <div>
            <strong>{selectedItem.label}</strong> — <span>[{selectedItem.category}]</span>
            <div style={{ marginTop: '2px', color: '#222' }}>
              <strong>Portfolio OS:</strong> {selectedItem.osSimulation}
            </div>
          </div>
          <div style={{ color: '#444' }}>
            Scope: <code>{selectedItem.scope}</code>
          </div>
        </div>
      )}
    </div>
  );
};
