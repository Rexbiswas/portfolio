/**
 * File Association Registry for Portfolio OS.
 * Maps virtual file extensions to registered Portfolio OS applications.
 */
export const FILE_ASSOCIATIONS = {
  '.pdf': {
    typeName: 'PDF Document',
    defaultApp: 'resume',
    handlers: ['resume'],
  },
  '.txt': {
    typeName: 'Text Document',
    defaultApp: 'notepad',
    handlers: ['notepad', 'aboutMe'],
  },
  '.md': {
    typeName: 'Markdown Document',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.html': {
    typeName: 'HTML Document',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.css': {
    typeName: 'CSS Stylesheet',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.js': {
    typeName: 'JavaScript File',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.jsx': {
    typeName: 'React JSX File',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.json': {
    typeName: 'JSON Data File',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.exe': {
    typeName: 'Portfolio OS Application',
    defaultApp: 'fileExplorer',
    handlers: ['fileExplorer'],
  },
  '.url': {
    typeName: 'Internet Shortcut',
    defaultApp: 'githubExplorer',
    handlers: ['githubExplorer', 'notepad'],
  },
  '.png': {
    typeName: 'PNG Image',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
  '.jpg': {
    typeName: 'JPEG Image',
    defaultApp: 'notepad',
    handlers: ['notepad'],
  },
};

export const getFileExtension = (fileName = '') => {
  const idx = String(fileName).lastIndexOf('.');
  if (idx <= 0) return '';
  return String(fileName).slice(idx).toLowerCase();
};

export const getFileAssociation = (fileName = '') => {
  const ext = getFileExtension(fileName);
  return (
    FILE_ASSOCIATIONS[ext] || {
      typeName: ext ? `${ext.slice(1).toUpperCase()} File` : 'File',
      defaultApp: 'notepad',
      handlers: ['notepad'],
    }
  );
};
