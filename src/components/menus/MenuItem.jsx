import React, { useState } from 'react';
import { MenuShortcutHint } from './MenuShortcutHint';
import { MenuSeparator } from './MenuSeparator';

export const MenuItem = ({ item, isFocused, onActivate, onHover }) => {
  const [subOpen, setSubOpen] = useState(false);

  if (item.type === 'separator') {
    return <MenuSeparator />;
  }

  const hasSubmenu = Array.isArray(item.submenu) && item.submenu.length > 0;
  const isDisabled = item.enabled === false;

  return (
    <div
      role="menuitem"
      aria-disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      className={`win98-menu-item ${isDisabled ? 'disabled' : ''} ${isFocused ? 'focused' : ''} ${item.checked ? 'checked' : ''}`}
      onMouseEnter={() => {
        onHover?.();
        if (hasSubmenu && !isDisabled) setSubOpen(true);
      }}
      onMouseLeave={() => {
        if (hasSubmenu) setSubOpen(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (isDisabled || hasSubmenu) return;
        onActivate(item);
      }}
    >
      <span className="win98-menu-check">{item.checked ? '✓' : ''}</span>
      <span className="win98-menu-label">{item.label}</span>
      {hasSubmenu ? (
        <span className="win98-menu-arrow">▶</span>
      ) : (
        <MenuShortcutHint shortcut={item.shortcut} />
      )}

      {hasSubmenu && subOpen && !isDisabled && (
        <div className="win98-menu-dropdown win98-submenu win-border-outset" role="menu">
          {item.submenu.map((sub, sIdx) => (
            <MenuItem
              key={sub.id || `sub-${sIdx}`}
              item={sub}
              isFocused={false}
              onActivate={onActivate}
            />
          ))}
        </div>
      )}
    </div>
  );
};
