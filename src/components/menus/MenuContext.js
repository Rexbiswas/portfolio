import { createContext, useContext } from 'react';

export const MenuContext = createContext({
  appId: null,
  activeMenu: null,
  setActiveMenu: () => {},
  closeAllMenus: () => {},
  executeAction: () => {},
});

export const useMenuContext = () => useContext(MenuContext);
