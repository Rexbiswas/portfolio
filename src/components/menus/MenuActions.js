import { useStore, notify, openRunDialog } from '../../store';
import { useSettingsStore } from '../../system/settings/settingsStore';

/**
 * Executes a registered menu item action using real OS state or app-scoped commands.
 */
export const executeMenuAction = (item, appId) => {
  if (!item || item.enabled === false) return;

  const st = useStore.getState();
  const settingsState = useSettingsStore.getState();

  switch (item.action) {
    case 'appCmd':
      window.dispatchEvent(new CustomEvent('portfolio_app_menu_cmd', { detail: { appId, cmd: item.payload } }));
      break;
    case 'openApp':
      st.openWindow(item.payload);
      break;
    case 'openControlApplet':
      settingsState.setActiveApplet(item.payload);
      st.openWindow('controlPanel');
      break;
    case 'openDesktopFile':
      if (item.payload) {
        st.openNotepad({ id: item.payload.id, name: item.payload.name, content: item.payload.content });
      }
      break;
    case 'openFilePicker':
      st.setActiveMenuModal({ type: 'openPicker', appId });
      break;
    case 'openSearchDialog':
      st.setActiveMenuModal({ type: 'search', appId });
      break;
    case 'openPrintPreview':
      st.setActiveMenuModal({ type: 'printPreview', appId });
      break;
    case 'printPage':
      window.print();
      break;
    case 'aboutApp':
      st.setActiveMenuModal({ type: 'about', appId: item.payload || appId });
      break;
    case 'aboutOS':
      st.setActiveMenuModal({ type: 'aboutOS', appId });
      break;
    case 'openRun':
      openRunDialog();
      break;
    case 'closeCurrentWindow':
      st.closeWindow(appId);
      break;
    case 'focusWindow':
      st.focusWindow(item.payload);
      break;
    case 'cascadeWindows':
      st.cascadeWindows();
      break;
    case 'tileHorizontally':
      st.tileWindows('horizontal');
      break;
    case 'tileVertically':
      st.tileWindows('vertical');
      break;
    case 'minimizeAll':
      st.minimizeAllWindows();
      break;
    case 'restoreAll':
      st.restoreAllWindows();
      break;
    case 'toggleFullscreen':
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
      break;
    case 'copySelection': {
      const sel = window.getSelection()?.toString();
      if (sel) {
        navigator.clipboard?.writeText(sel).catch(() => {});
        notify({ type: 'info', title: 'Edit', message: 'Selection copied to clipboard.' });
      } else {
        notify({ type: 'info', title: 'Edit', message: 'Select text first to copy.' });
      }
      break;
    }
    case 'selectAllText': {
      const winEl = document.querySelector(`[data-window-id="${appId}"] .window-content`);
      if (winEl && window.getSelection) {
        const range = document.createRange();
        range.selectNodeContents(winEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      break;
    }
    default:
      break;
  }
};
