import React from 'react';
import { useStore } from '../store';
import { SHORTCUT_SCOPES } from '../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { DisplayPropertiesApplet } from '../apps/ControlPanel/applets/DisplayProperties';
import '../apps/ControlPanel/ControlPanel.css';

export const DisplayProperties = () => {
  const focusedWindow = useStore((s) => s.focusedWindow);
  const closeWindow = useStore((s) => s.closeWindow);

  useKeyboardShortcuts(
    [
      {
        combo: 'Escape',
        scope: SHORTCUT_SCOPES.DISPLAY_PROPERTIES,
        when: () => focusedWindow === 'displayProperties',
        handler: () => closeWindow('displayProperties'),
      },
    ],
    [focusedWindow]
  );

  return (
    <div className="win98-cp" style={{ height: '100%' }}>
      <DisplayPropertiesApplet
        onBack={() => closeWindow('displayProperties')}
        onPreviewScreenSaver={() =>
          window.dispatchEvent(new CustomEvent('portfolio_preview_screensaver'))
        }
      />
    </div>
  );
};
