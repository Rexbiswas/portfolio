import React, { useState, useEffect } from 'react';
import { MenuItem } from './MenuItem';

export const MenuDropdown = ({ items, onActivate, onClose }) => {
  const selectableIndices = items
    .map((it, idx) => (it.type !== 'separator' && it.enabled !== false ? idx : -1))
    .filter((i) => i !== -1);

  const [focusedIndex, setFocusedIndex] = useState(selectableIndices[0] ?? -1);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (selectableIndices.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const curPos = selectableIndices.indexOf(focusedIndex);
        const nextPos = curPos === -1 ? 0 : (curPos + 1) % selectableIndices.length;
        setFocusedIndex(selectableIndices[nextPos]);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const curPos = selectableIndices.indexOf(focusedIndex);
        const prevPos = curPos === -1 ? selectableIndices.length - 1 : (curPos - 1 + selectableIndices.length) % selectableIndices.length;
        setFocusedIndex(selectableIndices[prevPos]);
      } else if (e.key === 'Enter') {
        const item = items[focusedIndex];
        if (item && item.type !== 'separator' && item.enabled !== false && !item.submenu) {
          e.preventDefault();
          onActivate(item);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedIndex, items, selectableIndices, onActivate, onClose]);

  return (
    <div className="win98-menu-dropdown win-border-outset" role="menu" onMouseDown={(e) => e.stopPropagation()}>
      {items.map((item, idx) => (
        <MenuItem
          key={item.id || `sep-${idx}`}
          item={item}
          isFocused={focusedIndex === idx}
          onHover={() => {
            if (item.type !== 'separator' && item.enabled !== false) setFocusedIndex(idx);
          }}
          onActivate={onActivate}
        />
      ))}
    </div>
  );
};
