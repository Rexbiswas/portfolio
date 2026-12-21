import React from 'react';

export const MenuShortcutHint = ({ shortcut }) => {
  if (!shortcut) return null;
  return <span className="win98-menu-shortcut">{shortcut}</span>;
};
