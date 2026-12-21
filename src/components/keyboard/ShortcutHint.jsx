import React from 'react';

/**
 * Renders a subtle Windows 98-style keyboard shortcut keycap hint.
 * Automatically hidden on touch/mobile viewports via CSS media query.
 */
export const ShortcutHint = ({ keys, className = '' }) => {
  if (!keys) return null;
  const parts = String(keys).split('+').map((p) => p.trim()).filter(Boolean);

  return (
    <span className={`win98-shortcut-hint ${className}`} aria-hidden="true">
      {parts.map((part, idx) => (
        <React.Fragment key={`${part}-${idx}`}>
          {idx > 0 && <span className="win98-keycap-plus">+</span>}
          <kbd className="win98-keycap">{part}</kbd>
        </React.Fragment>
      ))}
    </span>
  );
};
