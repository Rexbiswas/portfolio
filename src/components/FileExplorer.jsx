import React, { useState, useEffect, useRef } from 'react';
import { useStore, retroConfirm, retroAlert, retroPrompt, notify } from '../store';
import { Win98Icon } from './os/Win98Icon';
import { useSettingsStore } from '../system/settings/settingsStore';
import { getFileAssociation } from '../system/filesystem/fileAssociations';
import { useFilesystemStore } from '../system/filesystem/filesystemStore';
import { 
  FolderIcon, 
  ComputerIcon, 
  FileTextIcon, 
  ProjectsFolderIcon, 
  SkillsIcon, 
  GlobeIcon,
  PinIcon,
  FxBackIcon,
  FxForwardIcon,
  FxReloadIcon,
  getFileIcon
} from './Icons';

// Initial nested virtual file system matching Rishi's portfolio files and structures
const INITIAL_FS = {
  'C:': {
    type: 'dir',
    label: 'Local Disk (C:)',
    children: {
      'Users': {
        type: 'dir',
        label: 'Users',
        children: {
          'Rishi': {
            type: 'dir',
            label: 'Rishi',
            children: {
              'Desktop': { type: 'dir', label: 'Desktop', children: {} },
              'Documents': { type: 'dir', label: 'Documents', children: {} },
              'Downloads': { type: 'dir', label: 'Downloads', children: {} },
              'Pictures': {
                type: 'dir',
                label: 'Pictures',
                children: {
                  'rishi_biswas_full_stack.jpg': {
                    type: 'file',
                    isImage: true,
                    content: 'https://ik.imagekit.io/c4aufc4vx/rishi_biswas_full_stack.jpg'
                  }
                }
              },
              'Skills': {
                type: 'dir',
                label: 'Skills',
                isSkills: true,
                children: {
                  'Frontend_Skills.txt': { type: 'file', content: 'Skills in Frontend Development:\n- React & Next.js\n- JavaScript (ES6+) & TypeScript\n- HTML5 & CSS3 / Vanilla CSS\n- Responsive Design & Media Queries\n- TailwindCSS & Bootstrap\n- State Management (Zustand, Redux)' },
                  'Backend_Skills.txt': { type: 'file', content: 'Skills in Backend Development:\n- Node.js & Express.js\n- Python & FastAPI / Django\n- RESTful APIs & GraphQL\n- Authentication (JWT, OAuth)\n- Middleware & Server routing' },
                  'Database_Skills.txt': { type: 'file', content: 'Skills in Database Management:\n- PostgreSQL & MySQL\n- MongoDB & Redis\n- ORMs (Prisma, Mongoose, Sequelize)\n- Query optimization & Schema design' },
                  'Cloud_DevOps.txt': { type: 'file', content: 'Skills in Cloud & DevOps:\n- Amazon Web Services (S3, EC2, Lambda)\n- Docker containerization\n- Git, GitHub & GitLab\n- CI/CD Pipelines (GitHub Actions)\n- Hosting (Vercel, Netlify, Heroku)' }
                }
              }
            }
          }
        }
      }
    }
  },
  'F:': {
    type: 'dir',
    label: 'New Volume (F:)',
    children: {
      'Backup': {
        type: 'dir',
        label: 'Backup',
        children: {}
      }
    }
  }
};

// Map path array to Windows path string
const getPathString = (pathArray) => {
  if (pathArray.length === 0) return '';
  if (pathArray[0] === 'Quick access') return 'Quick access';
  if (pathArray[0] === 'Network') return 'Network' + (pathArray.length > 1 ? '\\' + pathArray.slice(1).join('\\') : '');
  if (pathArray[0] === 'This PC') {
    if (pathArray.length === 1) return 'This PC';
    const drive = pathArray[1];
    const rest = pathArray.slice(2);
    return drive + (rest.length > 0 ? '\\' + rest.join('\\') : '\\');
  }
  return pathArray.join('\\');
};

// Parse Windows path string to path array
const parsePathString = (pathString) => {
  const cleanStr = pathString.trim();
  if (!cleanStr) return null;
  
  if (cleanStr.toLowerCase() === 'quick access') {
    return ['Quick access'];
  }
  if (cleanStr.toLowerCase() === 'this pc') {
    return ['This PC'];
  }
  if (cleanStr.toLowerCase() === 'network') {
    return ['Network'];
  }
  if (cleanStr.toLowerCase().startsWith('network\\')) {
    return ['Network', ...cleanStr.split('\\').slice(1)];
  }

  const driveMatch = cleanStr.match(/^([a-zA-Z]:)(.*)$/);
  if (driveMatch) {
    const drive = driveMatch[1].toUpperCase();
    const rest = driveMatch[2];
    const segments = rest.split('\\').filter(Boolean);
    return ['This PC', drive, ...segments];
  }

  return null;
};

// Get dynamic relative location string from path array
const getRelativeLoc = (pathArray) => {
  if (pathArray.length <= 1) return 'Root';
  
  const folderSegments = pathArray.slice(0, -1);
  
  // Otherwise, remove drive prefix ['This PC', '<Drive>:']
  if (folderSegments[0] === 'This PC' && folderSegments.length > 1) {
    const remaining = folderSegments.slice(2);
    return remaining.join('\\');
  }
  
  return folderSegments.join('\\') || 'Root';
};

// Recent files definition
const INITIAL_RECENT_FILES = [
  { name: 'Frontend_Skills.txt', path: ['This PC', 'C:', 'Users', 'Rishi', 'Skills', 'Frontend_Skills.txt'], relativeLoc: 'Users\\Rishi\\Skills' }
];

export const FileExplorer = () => {
  const [fs, setFs] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_fs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.['C:']?.children?.Users?.children?.Rishi?.children) {
          if (parsed['C:'].children.Users.children.Rishi.children.Projects) {
            delete parsed['C:'].children.Users.children.Rishi.children.Projects;
          }
          if (!parsed['C:'].children.Users.children.Rishi.children.Documents) {
            parsed['C:'].children.Users.children.Rishi.children.Documents = {
              type: 'dir',
              label: 'Documents',
              children: {}
            };
          }
        }
        return parsed;
      }
      return INITIAL_FS;
    } catch (err) {
      console.warn('Failed to parse portfolio_fs, resetting to default:', err);
      return INITIAL_FS;
    }
  });
  const [currentPath, setCurrentPath] = useState(['Quick access']);
  const [history, setHistory] = useState([['Quick access']]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [activeTab, setActiveTab] = useState('Home');
  const { settings } = useSettingsStore();
  const folderOpts = settings.folderOptions || {};
  const [viewMode, setViewMode] = useState(folderOpts.defaultView || 'grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState(folderOpts.defaultSort || 'name'); // 'name' | 'type'

  useEffect(() => {
    if (folderOpts.defaultView) setViewMode(folderOpts.defaultView);
    if (folderOpts.defaultSort) setSortBy(folderOpts.defaultSort);
  }, [folderOpts.defaultView, folderOpts.defaultSort]);
  const [clipboard, setClipboard] = useState(null); // { items: [{ name, data }] }
  const [renamingItemName, setRenamingItemName] = useState(null);
  const [feRenameValue, setFeRenameValue] = useState('');
  const feRenameInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const feLastClickRef = useRef({ name: null, time: 0 });
  const openTextFile = useStore((state) => state.openTextFile);
  const moveToRecycleBin = useStore((state) => state.moveToRecycleBin);
  const focusedWindow = useStore((state) => state.focusedWindow);
  const [recentFilesList, setRecentFilesList] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_recent_files');
      const list = saved ? JSON.parse(saved) : INITIAL_RECENT_FILES;
      return Array.isArray(list) ? list.filter(item => !item.path?.includes('Projects')) : INITIAL_RECENT_FILES;
    } catch (err) {
      console.warn('Failed to parse portfolio_recent_files, resetting to default:', err);
      return INITIAL_RECENT_FILES;
    }
  });

  useEffect(() => {
    if (renamingItemName && feRenameInputRef.current) {
      feRenameInputRef.current.focus();
      const val = feRenameInputRef.current.value || '';
      const lastDot = val.lastIndexOf('.');
      if (lastDot > 0) {
        feRenameInputRef.current.setSelectionRange(0, lastDot);
      } else {
        feRenameInputRef.current.select();
      }
    }
  }, [renamingItemName]);

  useEffect(() => {
    const handleFsUpdated = () => {
      try {
        const saved = localStorage.getItem('portfolio_fs');
        if (saved) setFs(JSON.parse(saved));
      } catch (err) {
        console.warn('Failed to reload virtual filesystem:', err);
      }
    };
    window.addEventListener('portfolio_fs_updated', handleFsUpdated);
    return () => window.removeEventListener('portfolio_fs_updated', handleFsUpdated);
  }, []);

  useEffect(() => {
    localStorage.setItem('portfolio_fs', JSON.stringify(fs));
  }, [fs]);

  useEffect(() => {
    localStorage.setItem('portfolio_recent_files', JSON.stringify(recentFilesList));
  }, [recentFilesList]);

  const isPathPrefix = (prefix, fullPath) => {
    if (prefix.length > fullPath.length) return false;
    for (let i = 0; i < prefix.length; i++) {
      if (prefix[i] !== fullPath[i]) return false;
    }
    return true;
  };

  const addToRecentFiles = (name, path) => {
    setRecentFilesList(prev => {
      const filtered = prev.filter(r => r.name !== name || JSON.stringify(r.path) !== JSON.stringify(path));
      const newRecent = {
        name,
        path,
        relativeLoc: getRelativeLoc(path)
      };
      return [newRecent, ...filtered].slice(0, 10);
    });
  };

  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, targetItem: null, type: null });

  // Address Bar Edit States
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [typedPath, setTypedPath] = useState('');

  // Frequent folders definition (Quick Access links)
  const frequentFolders = [
    { name: 'Desktop', path: ['This PC', 'C:', 'Users', 'Rishi', 'Desktop'] },
    { name: 'Downloads', path: ['This PC', 'C:', 'Users', 'Rishi', 'Downloads'] },
    { name: 'Documents', path: ['This PC', 'C:', 'Users', 'Rishi', 'Documents'] },
    { name: 'Pictures', path: ['This PC', 'C:', 'Users', 'Rishi', 'Pictures'] },
    { name: 'Skills', path: ['This PC', 'C:', 'Users', 'Rishi', 'Skills'], isSkills: true },
  ];


  // Resolve directory node
  const resolveNode = (pathArray) => {
    if (pathArray.length === 1 && pathArray[0] === 'Quick access') {
      return { type: 'dir', label: 'Quick access', children: {} };
    }
    if (pathArray.length === 1 && pathArray[0] === 'Network') {
      return { type: 'dir', label: 'Network', children: {} };
    }
    let segments = pathArray;
    if (pathArray[0] === 'This PC') {
      segments = pathArray.slice(1);
    }
    if (segments.length === 0) {
      return { type: 'dir', label: 'This PC', children: fs };
    }
    let current = { children: fs };
    for (let segment of segments) {
      if (current && current.children && current.children[segment]) {
        current = current.children[segment];
      } else {
        return null;
      }
    }
    return current;
  };

  const currentNode = resolveNode(currentPath);

  // Navigate helper
  const navigateTo = (path) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(path);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentPath(path);
    setSelectedItems([]);
    setSearchQuery('');
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentPath(history[historyIndex - 1]);
      setSelectedItems([]);
      setSearchQuery('');
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentPath(history[historyIndex + 1]);
      setSelectedItems([]);
      setSearchQuery('');
    }
  };

  const handleUp = () => {
    if (currentPath.length > 1) {
      const newPath = currentPath.slice(0, currentPath.length - 1);
      navigateTo(newPath);
    } else if (currentPath.length === 1 && currentPath[0] !== 'Quick access') {
      navigateTo(['Quick access']);
    }
  };

  // Click file or folder selection
  const handleItemClick = (name, e) => {
    e.stopPropagation();
    if (e.ctrlKey || e.shiftKey) {
      setSelectedItems(prev => 
        prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
      );
    } else {
      setSelectedItems([name]);
    }
  };

  // Double click logic
  const handleItemDoubleClick = (name, item, e) => {
    e.stopPropagation();
    if (item.type === 'dir') {
      navigateTo([...currentPath, name]);
    } else if (item.type === 'file') {
      openTextFile(name, item.content);
      addToRecentFiles(name, [...currentPath, name]);
    }
  };

  // Tree icon picker
  const getIcon = (name, node) => {
    if (node.isSkills || name === 'Skills') return <SkillsIcon size={32} />;
    if (node.isProjects || name === 'Projects') return <ProjectsFolderIcon size={32} />;
    if (node.type === 'dir') {
      if (name === 'This PC' || name === 'C:' || name === 'F:') return <ComputerIcon size={32} />;
      if (name === 'Network') return <GlobeIcon size={32} />;
      return <FolderIcon size={32} />;
    }
    return getFileIcon(name, 32);
  };

  const isVirtualRoot =
    currentPath.length === 0 ||
    (currentPath.length === 1 &&
      (currentPath[0] === 'Quick access' || currentPath[0] === 'This PC' || currentPath[0] === 'Network'));

  const getCreationTargetPath = () => (
    isVirtualRoot ? ['This PC', 'C:', 'Users', 'Rishi', 'Desktop'] : currentPath
  );

  // Ribbon Operations
  const handleNewFolder = async () => {
    const targetPath = getCreationTargetPath();
    const folderName = await retroPrompt({
      title: 'New Folder',
      message: 'Enter new folder name:',
      defaultValue: 'New Folder',
      iconType: 'question'
    });
    if (!folderName || !folderName.trim()) return;
    const cleanName = folderName.trim();

    setFs(prevFs => {
      const newFs = JSON.parse(JSON.stringify(prevFs));
      let current = { children: newFs };
      const lookupPath = targetPath[0] === 'This PC' ? targetPath.slice(1) : targetPath;
      for (let segment of lookupPath) {
        if (!current?.children?.[segment]) return prevFs;
        current = current.children[segment];
      }
      current.children = current.children || {};
      if (current.children[cleanName]) {
        retroAlert({
          title: 'File Explorer',
          message: 'An item with this name already exists.',
          iconType: 'warning'
        });
        return prevFs;
      }
      current.children[cleanName] = {
        type: 'dir',
        label: cleanName,
        children: {}
      };
      notify({ type: 'success', title: 'File Explorer', message: `Created folder "${cleanName}".` });
      return newFs;
    });

    if (isVirtualRoot) {
      navigateTo(targetPath);
    }
  };

  const collectSelectedClipboardItems = () => {
    if (selectedItems.length === 0) return [];
    const items = [];
    if (searchQuery !== '') {
      selectedItems.forEach((name) => {
        const match = searchResults.find(r => r.name === name);
        if (match && match.item) {
          items.push({ name, data: JSON.parse(JSON.stringify(match.item)), path: match.path });
        }
      });
    } else if (currentNode && currentNode.children) {
      selectedItems.forEach((name) => {
        if (currentNode.children[name]) {
          items.push({
            name,
            data: JSON.parse(JSON.stringify(currentNode.children[name])),
            path: [...currentPath, name]
          });
        }
      });
    }
    return items;
  };

  const handleCopy = () => {
    const copied = collectSelectedClipboardItems();
    if (copied.length === 0) return;
    setClipboard({ items: copied, action: 'copy', sourcePath: currentPath });
    notify({ type: 'info', title: 'Clipboard', message: `Copied ${copied.length} item(s).` });
  };

  const handleCut = () => {
    if (isVirtualRoot) {
      notify({ type: 'warning', title: 'Clipboard', message: 'Cannot cut virtual root items.' });
      return;
    }
    const cutItems = collectSelectedClipboardItems();
    if (cutItems.length === 0) return;
    setClipboard({ items: cutItems, action: 'cut', sourcePath: currentPath });
    notify({ type: 'info', title: 'Clipboard', message: `Cut ${cutItems.length} item(s).` });
  };

  const handlePaste = () => {
    if (!clipboard || !clipboard.items || clipboard.items.length === 0) return;
    if (isVirtualRoot) {
      notify({ type: 'warning', title: 'File Explorer', message: 'Open a folder (such as Desktop or Documents) to paste items.' });
      return;
    }

    const isCut = clipboard.action === 'cut';
    setFs(prevFs => {
      const newFs = JSON.parse(JSON.stringify(prevFs));
      let current = { children: newFs };
      const lookupPath = currentPath[0] === 'This PC' ? currentPath.slice(1) : currentPath;
      for (let segment of lookupPath) {
        if (!current?.children?.[segment]) return prevFs;
        current = current.children[segment];
      }
      current.children = current.children || {};

      const isDesktop =
        currentPath.length >= 4 &&
        currentPath[currentPath.length - 1] === 'Desktop' &&
        currentPath.includes('Users') &&
        currentPath.includes('Rishi');

      clipboard.items.forEach(({ name, data, path: itemFullPath }) => {
        let targetName = name;
        const isSameFolderCut = isCut && clipboard.sourcePath && JSON.stringify(clipboard.sourcePath) === JSON.stringify(currentPath);
        if (!isSameFolderCut && current.children[targetName]) {
          const dotIdx = name.lastIndexOf('.');
          const base = dotIdx > 0 ? name.slice(0, dotIdx) : name;
          const ext = dotIdx > 0 ? name.slice(dotIdx) : '';
          let counter = 2;
          targetName = `${base} - Copy${ext}`;
          while (current.children[targetName]) {
            targetName = `${base} - Copy (${counter})${ext}`;
            counter++;
          }
        }

        if (isCut && !isSameFolderCut && Array.isArray(itemFullPath) && itemFullPath.length > 1) {
          const srcLookup = itemFullPath[0] === 'This PC' ? itemFullPath.slice(1) : itemFullPath;
          const srcName = srcLookup[srcLookup.length - 1];
          let srcParent = { children: newFs };
          for (let i = 0; i < srcLookup.length - 1; i++) {
            if (!srcParent?.children?.[srcLookup[i]]) {
              srcParent = null;
              break;
            }
            srcParent = srcParent.children[srcLookup[i]];
          }
          if (srcParent?.children?.[srcName]) {
            delete srcParent.children[srcName];
          }
          const srcIsDesktop =
            itemFullPath.length >= 5 &&
            itemFullPath[itemFullPath.length - 2] === 'Desktop' &&
            itemFullPath.includes('Users') &&
            itemFullPath.includes('Rishi');
          if (srcIsDesktop && data.type === 'file') {
            const df = useStore.getState().desktopFiles?.find(f => f.name === srcName);
            if (df) useStore.getState().permanentDeleteDesktopFile(df.id);
          }
        }

        current.children[targetName] = JSON.parse(JSON.stringify(data));
        if (isDesktop && data.type === 'file' && !isSameFolderCut) {
          useStore.getState().createDesktopFile(targetName, data.content || '');
        }
      });

      notify({
        type: 'success',
        title: 'File Explorer',
        message: `${isCut ? 'Moved' : 'Pasted'} ${clipboard.items.length} item(s).`
      });
      return newFs;
    });
    if (isCut) setClipboard(null);
  };

  const handleCreateFile = () => {
    const targetPath = getCreationTargetPath();
    const defaultName = 'New Text Document.txt';
    const defaultContent = '';

    setFs(prevFs => {
      const newFs = JSON.parse(JSON.stringify(prevFs));
      let current = { children: newFs };
      const lookupPath = targetPath[0] === 'This PC' ? targetPath.slice(1) : targetPath;
      for (let segment of lookupPath) {
        if (!current?.children?.[segment]) return prevFs;
        current = current.children[segment];
      }
      current.children = current.children || {};

      let finalName = defaultName;
      let counter = 2;
      const extIndex = defaultName.lastIndexOf('.');
      const base = extIndex !== -1 ? defaultName.substring(0, extIndex) : defaultName;
      const ext = extIndex !== -1 ? defaultName.substring(extIndex) : '';
      while (current.children[finalName]) {
        finalName = `${base} (${counter})${ext}`;
        counter++;
      }

      current.children[finalName] = {
        type: 'file',
        content: defaultContent
      };

      // If created in Desktop, also sync into desktopFiles
      const isDesktop = 
        targetPath.length >= 4 &&
        targetPath[targetPath.length - 1] === 'Desktop' &&
        targetPath.includes('Users') &&
        targetPath.includes('Rishi');
      if (isDesktop) {
        useStore.getState().createDesktopFile(finalName, defaultContent);
      }

      notify({ type: 'success', title: 'File Explorer', message: `Created "${finalName}".` });
      return newFs;
    });

    if (isVirtualRoot) {
      navigateTo(targetPath);
    }
  };

  const handleNewTextDocument = () => {
    handleCreateFile('txt');
  };

  const handleDelete = (isPermanent = false) => {
    if (selectedItems.length === 0) return;

    if (searchQuery !== '') {
      const itemsToDelete = [];
      for (let name of selectedItems) {
        const match = searchResults.find(r => r.name === name);
        if (match) {
          const parentPath = match.path.slice(0, -1);
          const isParentRoot = parentPath.length === 1 && (parentPath[0] === 'Quick access' || parentPath[0] === 'This PC' || parentPath[0] === 'Network');
          if (isParentRoot) {
            retroAlert({
              title: 'File Explorer',
              message: 'Cannot delete system drives or virtual elements.',
              iconType: 'warning'
            });
            return;
          }
          itemsToDelete.push({ parentPath, name });
        }
      }
      if (itemsToDelete.length === 0) return;
      const confirmMsg = isPermanent
        ? (itemsToDelete.length === 1
            ? `Are you sure you want to permanently delete '${itemsToDelete[0].name}'?`
            : `Are you sure you want to permanently delete these ${itemsToDelete.length} items?`)
        : (itemsToDelete.length === 1
            ? `Are you sure you want to send '${itemsToDelete[0].name}' to the Recycle Bin?`
            : `Are you sure you want to send these ${itemsToDelete.length} items to the Recycle Bin?`);

      retroConfirm({
        title: itemsToDelete.length === 1 ? 'Confirm File Delete' : 'Confirm Multiple File Delete',
        message: confirmMsg,
        iconType: isPermanent ? 'warning' : 'recycle',
        confirmText: 'Yes',
        cancelText: 'No',
        onConfirm: () => {
          setFs(prevFs => {
            const newFs = JSON.parse(JSON.stringify(prevFs));
            for (let { parentPath, name } of itemsToDelete) {
              let current = { children: newFs };
              const lookupPath = parentPath[0] === 'This PC' ? parentPath.slice(1) : parentPath;
              let ok = true;
              for (let segment of lookupPath) {
                if (current && current.children && current.children[segment]) {
                  current = current.children[segment];
                } else {
                  ok = false;
                  break;
                }
              }
              if (ok && current.children && current.children[name]) {
                const itemData = current.children[name];
                if (!isPermanent) {
                  moveToRecycleBin({
                    name,
                    originalLocation: getPathString(parentPath),
                    size: itemData?.content ? `${Math.max(1, Math.round(itemData.content.length / 1024))} KB` : '4 KB',
                    type: itemData?.type === 'dir' ? 'File Folder' : itemData?.isImage ? 'JPEG Image' : 'Text Document',
                    content: itemData?.content || '',
                    rawItem: itemData,
                    parentPath: parentPath
                  });
                }
                delete current.children[name];
              }
            }
            return newFs;
          });
          setRecentFilesList(prev => prev.filter(r => {
            return !itemsToDelete.some(({ parentPath, name }) => {
              const deletedPath = [...parentPath, name];
              return isPathPrefix(deletedPath, r.path);
            });
          }));
          setSelectedItems([]);
        }
      });
      return;
    }

    if (currentPath[0] === 'Quick access') {
      const recentSelected = selectedItems.filter(name => 
        recentFilesList.some(r => r.name === name)
      );
      if (recentSelected.length > 0) {
        retroConfirm({
          title: 'Recent Files',
          message: `Remove ${recentSelected.length} item(s) from Recent Files?`,
          iconType: 'question',
          confirmText: 'Yes',
          cancelText: 'No',
          onConfirm: () => {
            setRecentFilesList(prev => prev.filter(r => !recentSelected.includes(r.name)));
            setSelectedItems(prev => prev.filter(name => !recentSelected.includes(name)));
          }
        });
        return;
      }
      retroAlert({
        title: 'File Explorer',
        message: 'Cannot delete system drives or virtual elements.',
        iconType: 'warning'
      });
      return;
    }

    const isRoot = currentPath.length === 1 && (currentPath[0] === 'Quick access' || currentPath[0] === 'This PC' || currentPath[0] === 'Network');
    if (isRoot || currentPath.length === 0) {
      retroAlert({
        title: 'File Explorer',
        message: 'Cannot delete system drives or virtual elements.',
        iconType: 'warning'
      });
      return;
    }

    const confirmMsg = isPermanent
      ? (selectedItems.length === 1
          ? `Are you sure you want to permanently delete '${selectedItems[0]}'?`
          : `Are you sure you want to permanently delete these ${selectedItems.length} items?`)
      : (selectedItems.length === 1
          ? `Are you sure you want to send '${selectedItems[0]}' to the Recycle Bin?`
          : `Are you sure you want to send these ${selectedItems.length} items to the Recycle Bin?`);

    retroConfirm({
      title: selectedItems.length === 1 ? 'Confirm File Delete' : 'Confirm Multiple File Delete',
      message: confirmMsg,
      iconType: isPermanent ? 'warning' : 'recycle',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm: () => {
        setFs(prevFs => {
          const newFs = JSON.parse(JSON.stringify(prevFs));
          let current = { children: newFs };
          const lookupPath = currentPath[0] === 'This PC' ? currentPath.slice(1) : currentPath;
          for (let segment of lookupPath) {
            if (!current?.children?.[segment]) return prevFs;
            current = current.children[segment];
          }
          for (let name of selectedItems) {
            if (current.children && current.children[name]) {
              const itemData = current.children[name];
              if (!isPermanent) {
                moveToRecycleBin({
                  name,
                  originalLocation: getPathString(currentPath),
                  size: itemData?.content ? `${Math.max(1, Math.round(itemData.content.length / 1024))} KB` : '4 KB',
                  type: itemData?.type === 'dir' ? 'File Folder' : itemData?.isImage ? 'JPEG Image' : 'Text Document',
                  content: itemData?.content || '',
                  rawItem: itemData,
                  parentPath: currentPath
                });
              }
              delete current.children[name];
            }
          }
          return newFs;
        });
        setRecentFilesList(prev => prev.filter(r => {
          return !selectedItems.some(name => {
            const deletedPath = [...currentPath, name];
            return isPathPrefix(deletedPath, r.path);
          });
        }));
        setSelectedItems([]);
      }
    });
  };

  const startFeRename = (name) => {
    if (!name) return;
    const isRecentFile = currentPath[0] === 'Quick access' && recentFilesList.some(r => r.name === name);
    const isRoot = currentPath.length === 1 && (currentPath[0] === 'Quick access' || currentPath[0] === 'This PC' || currentPath[0] === 'Network');
    if (searchQuery === '' && isRoot && !isRecentFile) {
      retroAlert({
        title: 'File Explorer',
        message: 'Cannot rename system drives or virtual elements.',
        iconType: 'warning'
      });
      return;
    }
    if (name === 'This PC' || name === 'Local Disk (C:)' || name === 'New Volume (F:)' || name === 'Quick access' || name === 'Network' || name === 'C:' || name === 'F:') {
      retroAlert({
        title: 'File Explorer',
        message: 'Cannot rename system drives or virtual elements.',
        iconType: 'warning'
      });
      return;
    }
    setRenamingItemName(name);
    setFeRenameValue(name);
    setSelectedItems([name]);
  };

  const commitFeRename = (oldName, customPath = null) => {
    if (!renamingItemName || renamingItemName !== oldName) return;
    const newName = feRenameValue.trim();

    if (!newName || newName === oldName) {
      setRenamingItemName(null);
      return;
    }

    const illegalCharsRegex = /[\\/:*?"<>|]/;
    if (illegalCharsRegex.test(newName)) {
      retroAlert({
        title: 'Error Renaming File or Folder',
        message: 'A file name cannot contain any of the following characters:\n\\ / : * ? " < > |',
        iconType: 'warning'
      });
      setRenamingItemName(null);
      return;
    }

    let parentPath = currentPath;
    if (searchQuery !== '' || customPath) {
      const match = searchResults.find(r => r.name === oldName) || (customPath ? { path: customPath } : null);
      if (match) {
        parentPath = match.path.slice(0, -1);
      }
    } else if (currentPath[0] === 'Quick access') {
      const recentMatch = recentFilesList.find(r => r.name === oldName);
      if (recentMatch && recentMatch.path) {
        parentPath = recentMatch.path.slice(0, -1);
      }
    }

    const isParentRoot = parentPath.length === 1 && (parentPath[0] === 'Quick access' || parentPath[0] === 'This PC' || parentPath[0] === 'Network');
    if (isParentRoot) {
      retroAlert({
        title: 'File Explorer',
        message: 'Cannot rename system drives or virtual elements.',
        iconType: 'warning'
      });
      setRenamingItemName(null);
      return;
    }

    const parentNode = resolveNode(parentPath);
    if (parentNode && parentNode.children && parentNode.children[newName]) {
      retroAlert({
        title: 'Error Renaming File or Folder',
        message: `A file or folder with the name '${newName}' already exists. Specify a different name.`,
        iconType: 'warning'
      });
      setRenamingItemName(null);
      return;
    }

    const oldPath = [...parentPath, oldName];
    const newPath = [...parentPath, newName];

    setFs(prevFs => {
      const newFs = JSON.parse(JSON.stringify(prevFs));
      let current = { children: newFs };
      const lookupPath = parentPath[0] === 'This PC' ? parentPath.slice(1) : parentPath;
      let ok = true;
      for (let segment of lookupPath) {
        if (current && current.children && current.children[segment]) {
          current = current.children[segment];
        } else {
          ok = false;
          break;
        }
      }
      if (ok && current.children && current.children[oldName]) {
        current.children[newName] = current.children[oldName];
        if (current.children[newName].type === 'dir') {
          current.children[newName].label = newName;
        }
        delete current.children[oldName];
      }
      return newFs;
    });

    setRecentFilesList(prev => prev.map(r => {
      if (isPathPrefix(oldPath, r.path)) {
        const remaining = r.path.slice(oldPath.length);
        const updatedPath = [...newPath, ...remaining];
        const updatedName = remaining.length === 0 ? newName : r.name;
        return {
          ...r,
          name: updatedName,
          path: updatedPath,
          relativeLoc: getRelativeLoc(updatedPath)
        };
      }
      return r;
    }));

    const { renameFileInFs } = useStore.getState();
    if (renameFileInFs) {
      renameFileInFs(parentPath, oldName, newName);
    }

    setSelectedItems([newName]);
    setRenamingItemName(null);
  };

  const cancelFeRename = () => {
    setRenamingItemName(null);
  };

  const handleRename = () => {
    if (selectedItems.length !== 1) return;
    startFeRename(selectedItems[0]);
  };

  const handleProperties = () => {
    if (selectedItems.length !== 1) return;
    const name = selectedItems[0];
    let node = null;
    let locationString = getPathString(currentPath);
    
    if (searchQuery !== '') {
      const match = searchResults.find(r => r.name === name);
      if (match) {
        node = match.item;
        locationString = getPathString(match.path.slice(0, -1));
      }
    } else if (currentPath[0] === 'Quick access') {
      const freq = frequentFolders.find(f => f.name === name);
      if (freq) {
        node = resolveNode(freq.path);
        locationString = getPathString(freq.path.slice(0, -1));
      } else {
        const recent = recentFilesList.find(r => r.name === name);
        if (recent) {
          const fileNode = resolveNode(recent.path);
          node = fileNode;
          locationString = getPathString(recent.path.slice(0, -1));
        }
      }
    } else if (currentNode && currentNode.children) {
      node = currentNode.children[name];
    }

    if (!node) return;

    let details = `Name: ${name}\nType: ${node.type === 'dir' ? 'System Folder' : 'Text File'}\n`;
    if (node.type === 'file') {
      details += `Size: ${node.content ? node.content.length : 0} characters (bytes)\n`;
    } else {
      const childrenCount = node.children ? Object.keys(node.children).length : 0;
      details += `Contains: ${childrenCount} items\n`;
    }
    details += `Location: ${locationString}`;
    retroAlert({
      title: `${name} Properties`,
      message: details,
      iconType: 'info'
    });
  };

  const handleSelectAll = () => {
    let allNames = [];
    if (searchQuery !== '') {
      allNames = searchResults.map(r => r.name);
    } else if (currentPath[0] === 'Quick access') {
      allNames = [...frequentFolders.map(f => f.name), ...recentFilesList.map(r => r.name)];
    } else if (currentNode && currentNode.children) {
      allNames = Object.keys(currentNode.children);
    }

    if (allNames.length === 0) return;

    const areAllSelected = allNames.every(name => selectedItems.includes(name));
    if (areAllSelected) {
      setSelectedItems([]);
    } else {
      setSelectedItems(allNames);
    }
  };

  const handleSelectNone = () => {
    setSelectedItems([]);
  };

  // Get active directory items filtered and sorted
  const getFilteredItems = () => {
    if (!currentNode || !currentNode.children) return [];
    const entries = Object.entries(currentNode.children);
    return entries.sort(([nameA, itemA], [nameB, itemB]) => {
      if (sortBy === 'type') {
        const typeA = itemA.type === 'dir' ? 0 : 1;
        const typeB = itemB.type === 'dir' ? 0 : 1;
        if (typeA !== typeB) return typeA - typeB;
      }
      return nameA.localeCompare(nameB);
    });
  };

  const filteredItems = getFilteredItems();

  // Get recursive search results if search query is entered
  const getSearchResults = (query) => {
    if (!query) return [];
    
    let searchRoots = [];
    if (currentPath.length === 1 && (currentPath[0] === 'Quick access' || currentPath[0] === 'This PC')) {
      if (fs['C:']) searchRoots.push({ node: fs['C:'], basePathArray: ['This PC', 'C:'] });
      if (fs['F:']) searchRoots.push({ node: fs['F:'], basePathArray: ['This PC', 'F:'] });
    } else {
      const node = resolveNode(currentPath);
      if (node) {
        searchRoots.push({ node, basePathArray: currentPath });
      }
    }

    let results = [];
    const searchNode = (node, q, path) => {
      if (!node || !node.children) return;
      Object.entries(node.children).forEach(([name, child]) => {
        const childPath = [...path, name];
        if (name.toLowerCase().includes(q.toLowerCase())) {
          results.push({
            name,
            path: childPath,
            item: child
          });
        }
        if (child.type === 'dir') {
          searchNode(child, q, childPath);
        }
      });
    };

    searchRoots.forEach(({ node, basePathArray }) => {
      searchNode(node, query, basePathArray);
    });

    return results;
  };

  const searchResults = getSearchResults(searchQuery);

  useEffect(() => {
    const handleExplorerKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      if (focusedWindow !== 'fileExplorer' && focusedWindow !== 'myComputer') return;

      const isMod = e.ctrlKey || e.metaKey;
      const keyLower = e.key.toLowerCase();

      if (isMod && keyLower === 'c') {
        if (selectedItems.length > 0) {
          e.preventDefault();
          handleCopy();
        }
        return;
      }

      if (isMod && keyLower === 'x') {
        if (selectedItems.length > 0) {
          e.preventDefault();
          handleCut();
        }
        return;
      }

      if (isMod && keyLower === 'v') {
        if (clipboard?.items?.length > 0) {
          e.preventDefault();
          handlePaste();
        }
        return;
      }

      if (isMod && keyLower === 'a') {
        e.preventDefault();
        handleSelectAll();
        return;
      }

      if (((isMod && e.shiftKey) || e.altKey) && keyLower === 'n') {
        e.preventDefault();
        handleNewFolder();
        return;
      }

      if ((isMod && keyLower === 'l') || (e.altKey && keyLower === 'l')) {
        e.preventDefault();
        setIsEditingPath(true);
        setTypedPath(getPathString(currentPath));
        return;
      }

      if ((isMod && keyLower === 'f') || e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (e.key === 'F5') {
        e.preventDefault();
        navigateTo(currentPath);
        notify({ type: 'info', title: 'File Explorer', message: 'Refreshed.' });
        return;
      }

      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
        return;
      }

      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        handleForward();
        return;
      }

      if (e.altKey && e.key === 'ArrowUp') {
        e.preventDefault();
        handleUp();
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBack();
        return;
      }

      if (e.altKey && e.key === 'Enter') {
        if (selectedItems.length === 1) {
          e.preventDefault();
          handleProperties();
        }
        return;
      }

      if (e.key === 'Enter' && selectedItems.length === 1 && !renamingItemName) {
        const name = selectedItems[0];
        if (searchQuery !== '') {
          const match = searchResults.find(r => r.name === name);
          if (match) {
            e.preventDefault();
            handleItemDoubleClick(match.name, match.item, match.path);
          }
        } else if (currentPath[0] === 'Quick access') {
          const folder = frequentFolders.find(f => f.name === name);
          const recent = recentFilesList.find(r => r.name === name);
          if (folder) {
            e.preventDefault();
            navigateTo(folder.path);
          } else if (recent) {
            e.preventDefault();
            const fileNode = resolveNode(recent.path);
            if (fileNode) {
              openTextFile(recent.name, fileNode.content);
              addToRecentFiles(recent.name, recent.path);
            }
          }
        } else if (currentNode?.children?.[name]) {
          e.preventDefault();
          handleItemDoubleClick(name, currentNode.children[name]);
        }
        return;
      }

      if (e.key === 'Home') {
        e.preventDefault();
        if (currentPath[0] === 'Quick access') {
          const first = frequentFolders[0]?.name || recentFilesList[0]?.name;
          if (first) setSelectedItems([first]);
        } else if (filteredItems.length > 0) {
          setSelectedItems([filteredItems[0][0]]);
        }
        return;
      }

      if (e.key === 'End') {
        e.preventDefault();
        if (currentPath[0] === 'Quick access') {
          const last = recentFilesList[recentFilesList.length - 1]?.name || frequentFolders[frequentFolders.length - 1]?.name;
          if (last) setSelectedItems([last]);
        } else if (filteredItems.length > 0) {
          setSelectedItems([filteredItems[filteredItems.length - 1][0]]);
        }
        return;
      }

      if (e.key === 'F6') {
        e.preventDefault();
        if (document.activeElement === searchInputRef.current) {
          document.querySelector('.fe-sidebar-item')?.focus?.();
        } else {
          searchInputRef.current?.focus();
        }
        return;
      }

      if (e.shiftKey && e.key === 'F10') {
        e.preventDefault();
        if (selectedItems.length === 1) {
          const itemName = selectedItems[0];
          const itemData = currentNode?.children?.[itemName];
          setContextMenu({
            visible: true,
            x: 240,
            y: 180,
            targetItem: itemData ? { name: itemName, item: itemData } : null,
            type: 'item',
          });
        } else {
          setContextMenu({
            visible: true,
            x: 240,
            y: 180,
            targetItem: null,
            type: 'background',
          });
        }
        return;
      }

      if (e.key === 'F2') {
        if (selectedItems.length === 1 && !renamingItemName) {
          e.preventDefault();
          startFeRename(selectedItems[0]);
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Del') {
        if (selectedItems.length === 0) return;
        e.preventDefault();
        handleDelete(e.shiftKey);
      }
    };

    window.addEventListener('keydown', handleExplorerKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleExplorerKeyDown, { capture: true });
  }, [focusedWindow, selectedItems, searchQuery, searchResults, currentPath, recentFilesList, renamingItemName, clipboard, currentNode]);

  const feMenuActionsRef = useRef({});
  feMenuActionsRef.current = {
    handleNewFolder,
    handleNewTextDocument,
    handleCut,
    handleCopy,
    handlePaste,
    handleSelectAll,
    refresh: () => navigateTo(currentPath),
  };

  useEffect(() => {
    const onMenuCmd = (e) => {
      if (e.detail?.appId !== 'fileExplorer' && e.detail?.appId !== 'myComputer') return;
      const cmd = e.detail.cmd;
      const a = feMenuActionsRef.current;
      if (cmd === 'fe:newFolder') a.handleNewFolder();
      else if (cmd === 'fe:newDoc') a.handleNewTextDocument();
      else if (cmd === 'fe:cut') a.handleCut();
      else if (cmd === 'fe:copy') a.handleCopy();
      else if (cmd === 'fe:paste') a.handlePaste();
      else if (cmd === 'fe:selectAll') a.handleSelectAll();
      else if (cmd === 'fe:viewGrid') setViewMode('grid');
      else if (cmd === 'fe:viewList') setViewMode('list');
      else if (cmd === 'fe:sortName') setSortBy('name');
      else if (cmd === 'fe:sortType') setSortBy('type');
      else if (cmd === 'fe:refresh') a.refresh();
      else if (cmd === 'fe:focusSearch') { searchInputRef.current?.focus(); searchInputRef.current?.select(); }
    };
    window.addEventListener('portfolio_app_menu_cmd', onMenuCmd);
    return () => window.removeEventListener('portfolio_app_menu_cmd', onMenuCmd);
  }, []);

  // Address Input Handlers
  const handleAddressBarClick = (e) => {
    if (e.target.classList.contains('fe-address-input-wrapper') || e.target.classList.contains('fe-address-breadcrumbs-empty')) {
      setIsEditingPath(true);
      setTypedPath(getPathString(currentPath));
    }
  };

  const handleAddressInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      const parsedPath = parsePathString(typedPath);
      if (parsedPath) {
        const node = resolveNode(parsedPath);
        if (node) {
          navigateTo(parsedPath);
          setIsEditingPath(false);
        } else {
          retroAlert({
            title: 'Address Bar',
            message: `Windows cannot find '${typedPath}'. Check the spelling and try again.`,
            iconType: 'error'
          });
        }
      } else {
        retroAlert({
          title: 'Address Bar',
          message: `Windows cannot find '${typedPath}'. Check the spelling and try again.`,
          iconType: 'error'
        });
      }
    } else if (e.key === 'Escape') {
      setIsEditingPath(false);
    }
  };

  return (
    <div 
      className="file-explorer-container win-border-inset" 
      onClick={() => { 
        setSelectedItems([]); 
        setIsEditingPath(false); 
        setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
      }}
    >
      {/* Ribbon Tabs Row */}
      <div className="fe-ribbon-tabs">
        <div 
          className={`fe-ribbon-tab ${activeTab === 'Home' ? 'active' : ''}`}
          onClick={() => setActiveTab('Home')}
        >
          Home
        </div>
        <div 
          className={`fe-ribbon-tab ${activeTab === 'Share' ? 'active' : ''}`}
          onClick={() => setActiveTab('Share')}
        >
          Share
        </div>
        <div 
          className={`fe-ribbon-tab ${activeTab === 'View' ? 'active' : ''}`}
          onClick={() => setActiveTab('View')}
        >
          View
        </div>
      </div>

      {/* Ribbon Body View */}
      <div className="fe-ribbon-body">
        {activeTab === 'Home' && (
          <>
            <div className="fe-ribbon-group">
              <div
                className="fe-ribbon-btn"
                onClick={() => navigateTo(['Quick access'])}
                title="Open Quick access"
              >
                <span className="fe-ribbon-icon"><PinIcon size={16} /></span>
                <span className="fe-ribbon-label">Quick Access</span>
              </div>
              <div 
                className={`fe-ribbon-btn ${selectedItems.length === 0 || isVirtualRoot ? 'disabled' : ''}`}
                onClick={handleCut}
                title="Cut (Ctrl+X)"
              >
                <span className="fe-ribbon-icon"><Win98Icon name="file" size={16} /></span>
                <span className="fe-ribbon-label">Cut</span>
              </div>
              <div 
                className={`fe-ribbon-btn ${selectedItems.length === 0 ? 'disabled' : ''}`}
                onClick={handleCopy}
                title="Copy (Ctrl+C)"
              >
                <span className="fe-ribbon-icon"><Win98Icon name="notepad" size={16} /></span>
                <span className="fe-ribbon-label">Copy</span>
              </div>
              <div
                className={`fe-ribbon-btn ${!clipboard || clipboard.items.length === 0 ? 'disabled' : ''}`}
                onClick={handlePaste}
                title="Paste (Ctrl+V)"
              >
                <span className="fe-ribbon-icon"><Win98Icon name="file" size={16} /></span>
                <span className="fe-ribbon-label">Paste</span>
              </div>
            </div>

            <div className="fe-ribbon-group">
              <div 
                className={`fe-ribbon-btn ${selectedItems.length === 0 ? 'disabled' : ''}`}
                onClick={() => handleDelete(false)}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="error" size={16} /></span>
                <span className="fe-ribbon-label">Delete</span>
              </div>
              <div 
                className={`fe-ribbon-btn ${selectedItems.length !== 1 ? 'disabled' : ''}`}
                onClick={handleRename}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="resume" size={16} /></span>
                <span className="fe-ribbon-label">Rename</span>
              </div>
              <div 
                className="fe-ribbon-btn"
                onClick={handleNewFolder}
                title={isVirtualRoot ? 'Create a new folder in Desktop' : 'New Folder'}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="folder" size={16} /></span>
                <span className="fe-ribbon-label">New Folder</span>
              </div>
              <div 
                className="fe-ribbon-btn"
                onClick={handleNewTextDocument}
                title={isVirtualRoot ? 'Create a new document in Desktop' : 'New Document'}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="file" size={16} /></span>
                <span className="fe-ribbon-label">New Document</span>
              </div>
            </div>

            <div className="fe-ribbon-group">
              <div 
                className={`fe-ribbon-btn ${selectedItems.length !== 1 ? 'disabled' : ''}`}
                onClick={handleProperties}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="properties" size={16} /></span>
                <span className="fe-ribbon-label">Properties</span>
              </div>
            </div>

            <div className="fe-ribbon-group">
              <div className="fe-ribbon-btn" onClick={handleSelectAll}>
                <span className="fe-ribbon-icon"><Win98Icon name="file-explorer" size={16} /></span>
                <span className="fe-ribbon-label">Select All</span>
              </div>
              <div className="fe-ribbon-btn" onClick={handleSelectNone}>
                <span className="fe-ribbon-icon"><Win98Icon name="folder" size={16} /></span>
                <span className="fe-ribbon-label">Deselect</span>
              </div>
            </div>
          </>
        )}

        {activeTab === 'Share' && (
          <div className="fe-ribbon-group">
            <div 
              className="fe-ribbon-btn"
              onClick={() => useStore.getState().openWindow('contact')}
            >
              <span className="fe-ribbon-icon"><Win98Icon name="contact" size={16} /></span>
              <span className="fe-ribbon-label">Contact</span>
            </div>
            <div 
              className={`fe-ribbon-btn ${selectedItems.length === 0 ? 'disabled' : ''}`}
              onClick={() => {
                if (selectedItems.length === 0) return;
                notify({ type: 'info', title: 'Export', message: `Selected ${selectedItems.length} item(s): ${selectedItems.join(', ')}` });
              }}
            >
              <span className="fe-ribbon-icon"><Win98Icon name="drive" size={16} /></span>
              <span className="fe-ribbon-label">Export</span>
            </div>
          </div>
        )}

        {activeTab === 'View' && (
          <>
            <div className="fe-ribbon-group">
              <div
                className={`fe-ribbon-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="my-computer" size={16} /></span>
                <span className="fe-ribbon-label">Large Icons</span>
              </div>
              <div
                className={`fe-ribbon-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="file" size={16} /></span>
                <span className="fe-ribbon-label">List Details</span>
              </div>
            </div>
            <div className="fe-ribbon-group">
              <div
                className={`fe-ribbon-btn ${sortBy === 'name' ? 'active' : ''}`}
                onClick={() => setSortBy('name')}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="resume" size={16} /></span>
                <span className="fe-ribbon-label">Sort: Name</span>
              </div>
              <div
                className={`fe-ribbon-btn ${sortBy === 'type' ? 'active' : ''}`}
                onClick={() => setSortBy('type')}
              >
                <span className="fe-ribbon-icon"><Win98Icon name="folder" size={16} /></span>
                <span className="fe-ribbon-label">Sort: Type</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Navigation & Address Bar */}
      <div className="fe-nav-bar" onClick={e => e.stopPropagation()}>
        <button 
          className={`fe-nav-btn ${historyIndex === 0 ? 'disabled' : ''}`}
          onClick={handleBack}
          title="Back"
        >
          <FxBackIcon size={12} color="#000" />
        </button>
        <button 
          className={`fe-nav-btn ${historyIndex === history.length - 1 ? 'disabled' : ''}`}
          onClick={handleForward}
          title="Forward"
        >
          <FxForwardIcon size={12} color="#000" />
        </button>
        <button 
          className="fe-nav-btn"
          onClick={handleUp}
          title="Up to Parent"
        >
          <FolderIcon size={13} />
        </button>
        <button 
          className="fe-nav-btn"
          onClick={() => navigateTo(currentPath)}
          title="Refresh"
        >
          <FxReloadIcon size={12} color="#000" />
        </button>

        {/* Path Breadcrumbs / Address Input */}
        <div 
          className="fe-address-input-wrapper win-border-inset"
          onClick={handleAddressBarClick}
          style={{ cursor: 'text' }}
        >
          <span style={{ marginRight: '4px', display: 'inline-flex', alignItems: 'center' }}>
            <ComputerIcon size={14} />
          </span>
          {isEditingPath ? (
            <input 
              type="text" 
              className="fe-address-input" 
              value={typedPath}
              onChange={(e) => setTypedPath(e.target.value)}
              onKeyDown={handleAddressInputKeyDown}
              onBlur={() => setTimeout(() => setIsEditingPath(false), 200)}
              autoFocus
              onFocus={(e) => e.target.select()}
            />
          ) : (
            <div className="fe-address-breadcrumbs" style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%', overflow: 'hidden' }}>
              {currentPath.map((segment, index) => {
                const segmentPath = currentPath.slice(0, index + 1);
                return (
                  <React.Fragment key={index}>
                    {index > 0 && <span style={{ margin: '0 4px', color: '#808080', fontSize: '9px' }}>▶</span>}
                    <span 
                      className="fe-breadcrumb-segment" 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateTo(segmentPath);
                      }}
                      style={{ cursor: 'pointer', fontSize: '11px' }}
                    >
                      {segment === 'This PC' ? 'This PC' : segment === 'C:' ? 'Local Disk (C:)' : segment === 'F:' ? 'New Volume (F:)' : segment}
                    </span>
                  </React.Fragment>
                );
              })}
              <div className="fe-address-breadcrumbs-empty" style={{ flexGrow: 1, height: '100%', minWidth: '20px' }} />
            </div>
          )}
        </div>

        {/* Search Box */}
        <div className="fe-search-input-wrapper win-border-inset">
          <span style={{ marginRight: '4px', display: 'inline-flex', alignItems: 'center' }}>
            <Win98Icon name="search" size={12} />
          </span>
          <input 
            ref={searchInputRef}
            type="text" 
            className="fe-search-input" 
            placeholder="Search active folder (Ctrl+F)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Main Split pane (Sidebar + Grid Content) */}
      <div className="fe-split-pane" onClick={e => e.stopPropagation()}>
        {/* Sidebar Navigation */}
        <div className="fe-sidebar">
          {/* Quick Access Section */}
          <div className="fe-sidebar-section">
            <div 
              className={`fe-sidebar-item ${currentPath.length === 1 && currentPath[0] === 'Quick access' ? 'active' : ''}`}
              onClick={() => navigateTo(['Quick access'])}
            >
              <span className="fe-sidebar-icon"><PinIcon size={14} /></span>
              <span>Quick access</span>
            </div>
            
            {/* Quick Access Indented shortcuts */}
            {frequentFolders.slice(0, 6).map(f => (
              <div 
                key={f.name}
                className={`fe-sidebar-item ${currentPath.join('\\') === f.path.join('\\') ? 'active' : ''}`}
                onClick={() => navigateTo(f.path)}
                style={{ paddingLeft: '28px' }}
              >
                <span className="fe-sidebar-icon">
                  {f.name === 'Skills' ? <SkillsIcon size={14} /> : f.name === 'Projects' ? <ProjectsFolderIcon size={14} /> : <FolderIcon size={14} />}
                </span>
                <span>{f.name}</span>
              </div>
            ))}
          </div>



          {/* This PC Section */}
          <div className="fe-sidebar-section">
            <div 
              className={`fe-sidebar-item ${currentPath.join('\\') === 'This PC' ? 'active' : ''}`}
              onClick={() => navigateTo(['This PC'])}
            >
              <span className="fe-sidebar-icon"><ComputerIcon size={14} /></span>
              <span>This PC</span>
            </div>

            {/* C: Drive */}
            <div 
              className={`fe-sidebar-item ${currentPath.join('\\') === 'This PC\\C:' ? 'active' : ''}`}
              onClick={() => navigateTo(['This PC', 'C:'])}
              style={{ paddingLeft: '28px' }}
            >
              <span className="fe-sidebar-icon"><Win98Icon name="drive" size={14} /></span>
              <span>Local Disk (C:)</span>
            </div>

            {/* F: Drive */}
            <div 
              className={`fe-sidebar-item ${currentPath.join('\\') === 'This PC\\F:' ? 'active' : ''}`}
              onClick={() => navigateTo(['This PC', 'F:'])}
              style={{ paddingLeft: '28px' }}
            >
              <span className="fe-sidebar-icon"><Win98Icon name="drive" size={14} /></span>
              <span>New Volume (F:)</span>
            </div>
          </div>

          {/* Network Section */}
          <div className="fe-sidebar-section">
            <div 
              className={`fe-sidebar-item ${currentPath.join('\\') === 'Network' ? 'active' : ''}`}
              onClick={() => navigateTo(['Network'])}
            >
              <span className="fe-sidebar-icon"><GlobeIcon size={14} /></span>
              <span>Network</span>
            </div>
          </div>
        </div>

        {/* Main Grid display area */}
        <div
          className="fe-main-pane"
          onClick={() => setSelectedItems([])}
          onWheel={(e) => {
            if (e.ctrlKey) {
              e.preventDefault();
              setViewMode(e.deltaY < 0 ? 'grid' : 'list');
            }
          }}
          onContextMenu={(e) => {
            if (e.target.closest('.fe-grid-item') || e.target.closest('.fe-recent-row')) return;
            e.preventDefault();
            e.stopPropagation();
            setSelectedItems([]);
            setContextMenu({
              visible: true,
              x: e.clientX,
              y: e.clientY,
              targetItem: null,
              type: 'background',
            });
          }}
        >
          {searchQuery !== '' ? (
            <div className="fe-search-results-container">
              <div className="fe-search-results-title">
                Search Results in "{getPathString(currentPath)}" for "{searchQuery}"
              </div>
              {searchResults.length === 0 ? (
                <div style={{ padding: '20px', fontSize: '11px', color: '#808080' }}>
                  No items match your search.
                </div>
              ) : (
                <div className="fe-recent-list fe-search-list">
                  <div className="fe-recent-header">
                    <div className="fe-recent-header-col" style={{ flex: 2 }}>Name</div>
                    <div className="fe-recent-header-col" style={{ flex: 3 }}>Location</div>
                    <div className="fe-recent-header-col" style={{ flex: 1.5 }}>Type</div>
                    <div className="fe-recent-header-col" style={{ flex: 1 }}>Size</div>
                  </div>
                  {searchResults.map(result => {
                    const isSelected = selectedItems.includes(result.name);
                    const folderPath = getPathString(result.path.slice(0, -1));
                    const fileType = result.item.type === 'dir' ? 'File folder' : 'Text Document';
                    const fileSize = result.item.type === 'file' ? `${result.item.content ? result.item.content.length : 0} bytes` : '';
                    
                    return (
                      <div 
                        key={result.path.join('\\')}
                        className={`fe-recent-row ${isSelected ? 'selected' : ''}`}
                        onClick={(e) => handleItemClick(result.name, e)}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          if (result.item.type === 'dir') {
                            navigateTo(result.path);
                          } else {
                            openTextFile(result.name, result.item.content);
                            addToRecentFiles(result.name, result.path);
                          }
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedItems([result.name]);
                          setContextMenu({
                            visible: true,
                            x: e.clientX,
                            y: e.clientY,
                            targetItem: { name: result.name, item: result.item, path: result.path },
                            type: 'grid'
                          });
                        }}
                      >
                        <div className="fe-col-name" style={{ flex: 2 }}>
                          <span style={{ marginRight: '6px', display: 'inline-flex', alignItems: 'center' }}>
                            {result.item.type === 'dir' ? <FolderIcon size={16} /> : getFileIcon(result.name, 16)}
                          </span>
                          {renamingItemName === result.name ? (
                            <input
                              ref={feRenameInputRef}
                              type="text"
                              className="fe-list-rename-input"
                              value={feRenameValue}
                              onChange={(e) => setFeRenameValue(e.target.value)}
                              onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === 'Enter') {
                                  commitFeRename(result.name, result.path);
                                } else if (e.key === 'Escape') {
                                  cancelFeRename();
                                }
                              }}
                              onBlur={() => commitFeRename(result.name, result.path)}
                              onClick={(e) => e.stopPropagation()}
                              onDoubleClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <span
                              onClick={(e) => {
                                if (selectedItems.length === 1 && selectedItems[0] === result.name) {
                                  const now = Date.now();
                                  if (feLastClickRef.current && now - feLastClickRef.current.time > 400 && now - feLastClickRef.current.time < 2500 && feLastClickRef.current.name === result.name) {
                                    e.stopPropagation();
                                    startFeRename(result.name);
                                    return;
                                  }
                                }
                                feLastClickRef.current = { name: result.name, time: Date.now() };
                              }}
                            >
                              {result.name}
                            </span>
                          )}
                        </div>
                        <div className="fe-col-path" style={{ flex: 3 }}>{folderPath}</div>
                        <div className="fe-col-type" style={{ flex: 1.5 }}>{fileType}</div>
                        <div className="fe-col-size" style={{ flex: 1 }}>{fileSize}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : currentPath.length === 1 && currentPath[0] === 'Quick access' ? (
            <>
              {/* Frequent folders group */}
              <div className="fe-grid-group">
                <div className="fe-grid-title">Frequent folders ({frequentFolders.length})</div>
                <div className="fe-grid-items">
                  {frequentFolders.map(folder => (
                    <div 
                      key={folder.name}
                      className={`fe-item ${selectedItems.includes(folder.name) ? 'selected' : ''}`}
                      onClick={(e) => handleItemClick(folder.name, e)}
                      onDoubleClick={() => navigateTo(folder.path)}
                    >
                      <div className="fe-item-icon">
                        {folder.name === 'Skills' ? <SkillsIcon size={32} /> : folder.name === 'Projects' ? <ProjectsFolderIcon size={32} /> : folder.name.includes('Disk') || folder.name.includes('Volume') ? <ComputerIcon size={32} /> : <FolderIcon size={32} />}
                      </div>
                      <div className="fe-item-name">{folder.name}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent files list group */}
              <div className="fe-grid-group">
                <div className="fe-grid-title">Recent files ({recentFilesList.length})</div>
                <div className="fe-recent-list">
                  <div className="fe-recent-header">
                    <div className="fe-recent-header-col" style={{ flex: 2 }}>Name</div>
                    <div className="fe-recent-header-col" style={{ flex: 3 }}>Location</div>
                  </div>
                  {recentFilesList.map(file => (
                    <div 
                      key={file.name}
                      className={`fe-recent-row ${selectedItems.includes(file.name) ? 'selected' : ''}`}
                      onClick={(e) => handleItemClick(file.name, e)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        const fileNode = resolveNode(file.path);
                        if (fileNode) {
                          openTextFile(file.name, fileNode.content);
                          addToRecentFiles(file.name, file.path);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedItems([file.name]);
                        setContextMenu({
                          visible: true,
                          x: e.clientX,
                          y: e.clientY,
                          targetItem: file,
                          type: 'recent'
                        });
                      }}
                    >
                      <div className="fe-col-name" style={{ display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px', marginRight: '6px', display: 'inline-flex', alignItems: 'center' }}>
                          {getFileIcon(file.name, 16)}
                        </span>
                        {renamingItemName === file.name ? (
                          <input
                            ref={feRenameInputRef}
                            type="text"
                            className="fe-list-rename-input"
                            value={feRenameValue}
                            onChange={(e) => setFeRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                              e.stopPropagation();
                              if (e.key === 'Enter') {
                                commitFeRename(file.name, file.path);
                              } else if (e.key === 'Escape') {
                                cancelFeRename();
                              }
                            }}
                            onBlur={() => commitFeRename(file.name, file.path)}
                            onClick={(e) => e.stopPropagation()}
                            onDoubleClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <span>{file.name}</span>
                        )}
                      </div>
                      <div className="fe-col-path">{file.relativeLoc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : viewMode === 'list' ? (
            /* List Details folder rendering */
            <div className="fe-recent-list" style={{ padding: '4px' }}>
              <div className="fe-recent-header">
                <div className="fe-recent-header-col" style={{ flex: 2 }}>Name</div>
                <div className="fe-recent-header-col" style={{ flex: 1.2 }}>Type</div>
                <div className="fe-recent-header-col" style={{ flex: 1 }}>Size</div>
              </div>
              {currentNode && currentNode.children && Object.keys(currentNode.children).length > 0 ? (
                filteredItems.map(([name, item]) => {
                  const isSelected = selectedItems.includes(name);
                  const fileType = item.type === 'dir' ? 'File folder' : 'Text Document';
                  const fileSize = item.type === 'file' ? `${item.content ? item.content.length : 0} bytes` : '';
                  return (
                    <div
                      key={name}
                      className={`fe-recent-row ${isSelected ? 'selected' : ''}`}
                      onClick={(e) => handleItemClick(name, e)}
                      onDoubleClick={(e) => handleItemDoubleClick(name, item, e)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedItems([name]);
                        setContextMenu({
                          visible: true,
                          x: e.clientX,
                          y: e.clientY,
                          targetItem: { name, item },
                          type: 'grid'
                        });
                      }}
                    >
                      <div className="fe-col-name" style={{ flex: 2, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {getIcon(name, item)}
                        <span>{name}</span>
                      </div>
                      <div className="fe-col-type" style={{ flex: 1.2 }}>{fileType}</div>
                      <div className="fe-col-size" style={{ flex: 1 }}>{fileSize}</div>
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: '20px', fontSize: '11px', color: '#808080' }}>
                  This folder is empty.
                </div>
              )}
            </div>
          ) : (
            /* Standard folder browser rendering */
            <div className="fe-grid-items">
              {currentNode && currentNode.children && Object.keys(currentNode.children).length > 0 ? (
                filteredItems.map(([name, item]) => {
                  const isThisRenaming = renamingItemName === name;
                  return (
                    <div 
                      key={name}
                      className={`fe-item ${selectedItems.includes(name) ? 'selected' : ''}`}
                      onClick={(e) => handleItemClick(name, e)}
                      onDoubleClick={(e) => {
                        if (!isThisRenaming) handleItemDoubleClick(name, item, e);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedItems([name]);
                        setContextMenu({
                          visible: true,
                          x: e.clientX,
                          y: e.clientY,
                          targetItem: { name, item },
                          type: 'grid'
                        });
                      }}
                    >
                      <div className="fe-item-icon">
                        {getIcon(name, item)}
                      </div>
                      {isThisRenaming ? (
                        <input
                          ref={feRenameInputRef}
                          type="text"
                          className="fe-item-rename-input"
                          value={feRenameValue}
                          onChange={(e) => setFeRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === 'Enter') {
                              commitFeRename(name);
                            } else if (e.key === 'Escape') {
                              cancelFeRename();
                            }
                          }}
                          onBlur={() => commitFeRename(name)}
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <div 
                          className="fe-item-name"
                          onClick={(e) => {
                            if (selectedItems.length === 1 && selectedItems[0] === name) {
                              const now = Date.now();
                              if (feLastClickRef.current && now - feLastClickRef.current.time > 400 && now - feLastClickRef.current.time < 2500 && feLastClickRef.current.name === name) {
                                e.stopPropagation();
                                startFeRename(name);
                                return;
                              }
                            }
                            feLastClickRef.current = { name, time: Date.now() };
                          }}
                        >
                          {name}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: '20px', fontSize: '11px', color: '#808080' }}>
                  This folder is empty.
                </div>
              )}
            </div>
          )}


        </div>
      </div>

      {/* Status Bar */}
      <div className="fe-status-bar" onClick={e => e.stopPropagation()}>
        <div className="fe-status-left">
          <span>
            {searchQuery !== ''
              ? `${searchResults.length} search result(s) found`
              : currentPath[0] === 'Quick access' 
                ? `${frequentFolders.length + recentFilesList.length} items` 
                : `${filteredItems.length} items`}
          </span>
          {selectedItems.length > 0 && (
            <span style={{ color: '#005a9c', fontWeight: 'bold' }}>
              {selectedItems.length} item(s) selected
            </span>
          )}
        </div>
      </div>
      {/* File Explorer Custom Context Menu */}
      {contextMenu.visible && (
        <div 
          className="win-border-outset fe-context-menu"
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 10000,
            backgroundColor: '#d4d0c8',
            padding: '2px',
            width: '180px',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.type === 'background' ? (
            <>
              <div
                className="context-menu-item"
                onClick={() => {
                  setViewMode(viewMode === 'grid' ? 'list' : 'grid');
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                }}
              >
                <span>View: {viewMode === 'grid' ? 'Switch to List Details' : 'Switch to Large Icons'}</span>
              </div>
              <div
                className="context-menu-item"
                onClick={() => {
                  setSortBy(sortBy === 'name' ? 'type' : 'name');
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                }}
              >
                <span>Sort by: {sortBy === 'name' ? 'Type' : 'Name'}</span>
              </div>
              <div
                className="context-menu-item"
                onClick={() => {
                  navigateTo(currentPath);
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                }}
              >
                <span>Refresh (F5)</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div
                className={`context-menu-item ${!clipboard || clipboard.items.length === 0 ? 'disabled' : ''}`}
                style={!clipboard || clipboard.items.length === 0 ? { opacity: 0.45, pointerEvents: 'none' } : undefined}
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handlePaste();
                }}
              >
                <span>Paste (Ctrl+V)</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleNewFolder();
                }}
              >
                <span>New Folder (Ctrl+Shift+N)</span>
              </div>
              <div
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleNewTextDocument();
                }}
              >
                <span>New Text Document</span>
              </div>
            </>
          ) : contextMenu.type === 'recent' ? (
            <>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const target = contextMenu.targetItem;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (target) {
                    const fileNode = resolveNode(target.path);
                    if (fileNode) {
                      openTextFile(target.name, fileNode.content);
                      addToRecentFiles(target.name, target.path);
                    }
                  }
                }}
              >
                <strong>Open</strong>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const targetName = contextMenu.targetItem?.name;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (targetName) startFeRename(targetName);
                }}
              >
                <span>Rename</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCut();
                }}
              >
                <span>Cut (Ctrl+X)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCopy();
                }}
              >
                <span>Copy (Ctrl+C)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const target = contextMenu.targetItem;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (target && target.item?.type !== 'dir') {
                    useFilesystemStore.getState().openAssociatedFile(target.name, target.item);
                  }
                }}
              >
                <span>Open With Default App ({contextMenu.targetItem ? getFileAssociation(contextMenu.targetItem.name).typeName : 'App'})</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setRecentFilesList(prev => prev.filter(r => r.name !== contextMenu.targetItem.name));
                  setSelectedItems([]);
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                }}
              >
                <span>Remove from recent files</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCut();
                }}
              >
                <span>Cut (Ctrl+X)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCopy();
                }}
              >
                <span>Copy (Ctrl+C)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const target = contextMenu.targetItem;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (target && target.item?.type !== 'dir') {
                    useFilesystemStore.getState().openAssociatedFile(target.name, target.item);
                  }
                }}
              >
                <span>Open With Default App ({contextMenu.targetItem ? getFileAssociation(contextMenu.targetItem.name).typeName : 'App'})</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleProperties();
                }}
              >
                <span>Properties</span>
              </div>
            </>
          ) : (
            <>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const target = contextMenu.targetItem;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (target) {
                    if (target.item?.type === 'dir') {
                      navigateTo(target.path || [...currentPath, target.name]);
                    } else {
                      openTextFile(target.name, target.item?.content);
                      addToRecentFiles(target.name, target.path || [...currentPath, target.name]);
                    }
                  }
                }}
              >
                <strong>Open</strong>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCut();
                }}
              >
                <span>Cut (Ctrl+X)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCopy();
                }}
              >
                <span>Copy (Ctrl+C)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const target = contextMenu.targetItem;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (target && target.item?.type !== 'dir') {
                    useFilesystemStore.getState().openAssociatedFile(target.name, target.item);
                  }
                }}
              >
                <span>Open With Default App ({contextMenu.targetItem ? getFileAssociation(contextMenu.targetItem.name).typeName : 'App'})</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleRename();
                }}
              >
                <span>Rename</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleDelete(false);
                }}
              >
                <span>Delete</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleDelete(true);
                }}
              >
                <span>Delete Permanently</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCut();
                }}
              >
                <span>Cut (Ctrl+X)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleCopy();
                }}
              >
                <span>Copy (Ctrl+C)</span>
              </div>
              <div 
                className="context-menu-item"
                onClick={() => {
                  const target = contextMenu.targetItem;
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  if (target && target.item?.type !== 'dir') {
                    useFilesystemStore.getState().openAssociatedFile(target.name, target.item);
                  }
                }}
              >
                <span>Open With Default App ({contextMenu.targetItem ? getFileAssociation(contextMenu.targetItem.name).typeName : 'App'})</span>
              </div>
              <div className="context-menu-divider" style={{ height: '1px', backgroundColor: '#808080', margin: '4px 2px' }} />
              <div 
                className="context-menu-item"
                onClick={() => {
                  setContextMenu({ visible: false, x: 0, y: 0, targetItem: null, type: null });
                  handleProperties();
                }}
              >
                <span>Properties</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
