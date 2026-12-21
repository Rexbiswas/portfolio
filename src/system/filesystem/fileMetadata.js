import { getFileAssociation, getFileExtension } from './fileAssociations';

/**
 * Generates or normalizes metadata for a virtual filesystem node.
 */
export const buildFileMetadata = (name, node = {}) => {
  const now = new Date().toISOString();
  const isDir = node.type === 'dir';
  const assoc = isDir ? { typeName: 'File Folder' } : getFileAssociation(name);
  const contentLen = typeof node.content === 'string' ? node.content.length : 0;

  return {
    name,
    extension: isDir ? '' : getFileExtension(name),
    typeName: assoc.typeName,
    sizeBytes: isDir ? 0 : node.sizeBytes ?? contentLen,
    createdAt: node.createdAt || now,
    modifiedAt: node.modifiedAt || now,
    hidden: Boolean(node.hidden || name.startsWith('.')),
    readOnly: Boolean(node.readOnly),
  };
};

export const formatFileSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};
