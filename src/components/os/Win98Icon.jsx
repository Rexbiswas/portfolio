import React, { useState } from 'react';
import {
  ComputerIcon,
  FolderIcon,
  FileTextIcon,
  NotepadIcon,
  TerminalIcon,
  ContactBotIcon,
  GitHubIcon,
  SettingsIcon,
  FileExplorerIcon,
  RecycleBinIcon,
  HelpIconSvg,
  BriefcaseIcon,
  SkillsIcon,
  UserFolderIcon,
  ExecutableIcon,
  GlobeIcon,
  AddressBookIcon,
  DriveIcon,
  SearchWinIcon,
  RetroInfoIcon,
  RetroWarningIcon,
  RetroErrorIcon,
} from '../Icons';

const OsAiIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ shapeRendering: 'crispEdges' }}>
    {/* Antenna */}
    <rect x="15" y="2" width="2" height="4" fill="#808080" />
    <rect x="14" y="1" width="4" height="2" fill="#ffcc00" stroke="#000" strokeWidth="0.7" />
    {/* Ears / side pins */}
    <rect x="3" y="13" width="3" height="6" fill="#808080" stroke="#000" strokeWidth="1" />
    <rect x="26" y="13" width="3" height="6" fill="#808080" stroke="#000" strokeWidth="1" />
    {/* Main Robot Head Chassis */}
    <rect x="6" y="6" width="20" height="19" fill="#c0c0c0" stroke="#000" strokeWidth="1" />
    <line x1="7" y1="7" x2="25" y2="7" stroke="#fff" strokeWidth="1" />
    <line x1="7" y1="7" x2="7" y2="24" stroke="#fff" strokeWidth="1" />
    <line x1="25" y1="7" x2="25" y2="24" stroke="#808080" strokeWidth="1" />
    <line x1="7" y1="24" x2="25" y2="24" stroke="#808080" strokeWidth="1" />
    {/* Glowing Visor */}
    <rect x="9" y="10" width="14" height="7" fill="#001f3f" stroke="#000" strokeWidth="1" />
    <rect x="11" y="12" width="3" height="3" fill="#00ffff" />
    <rect x="18" y="12" width="3" height="3" fill="#00ffff" />
    {/* Voice Grill / AI Core */}
    <rect x="10" y="19" width="12" height="3" fill="#0a246a" />
    <rect x="12" y="20" width="2" height="1" fill="#00ff80" />
    <rect x="15" y="20" width="2" height="1" fill="#00ff80" />
    <rect x="18" y="20" width="2" height="1" fill="#00ff80" />
    {/* Base Stand */}
    <rect x="11" y="25" width="10" height="3" fill="#808080" stroke="#000" strokeWidth="1" />
    <rect x="8" y="28" width="16" height="2" fill="#c0c0c0" stroke="#000" strokeWidth="1" />
  </svg>
);

const CalculatorIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ shapeRendering: 'crispEdges' }}>
    <rect x="5" y="2" width="22" height="28" fill="#c0c0c0" stroke="#000" strokeWidth="1" />
    <line x1="6" y1="3" x2="26" y2="3" stroke="#fff" strokeWidth="1" />
    <line x1="6" y1="3" x2="6" y2="29" stroke="#fff" strokeWidth="1" />
    <line x1="26" y1="3" x2="26" y2="29" stroke="#808080" strokeWidth="1" />
    <line x1="6" y1="29" x2="26" y2="29" stroke="#808080" strokeWidth="1" />
    <rect x="8" y="5" width="16" height="6" fill="#004040" stroke="#808080" strokeWidth="1" />
    <rect x="19" y="7" width="3" height="2" fill="#00ff80" />
    <rect x="8" y="13" width="3" height="3" fill="#800000" />
    <rect x="13" y="13" width="3" height="3" fill="#000080" />
    <rect x="17" y="13" width="3" height="3" fill="#000080" />
    <rect x="21" y="13" width="3" height="3" fill="#800000" />
    <rect x="8" y="18" width="3" height="3" fill="#800000" />
    <rect x="13" y="18" width="3" height="3" fill="#000080" />
    <rect x="17" y="18" width="3" height="3" fill="#000080" />
    <rect x="21" y="18" width="3" height="3" fill="#800000" />
    <rect x="8" y="23" width="3" height="3" fill="#800000" />
    <rect x="13" y="23" width="3" height="3" fill="#000080" />
    <rect x="17" y="23" width="3" height="3" fill="#000080" />
    <rect x="21" y="23" width="3" height="3" fill="#000080" />
  </svg>
);

const ICON_MAP = {
  'my-computer': (size) => <ComputerIcon size={size} />,
  'my-documents': (size) => <UserFolderIcon size={size} />,
  'recycle-bin': (size, isFull) => <RecycleBinIcon size={size} isFull={!!isFull} />,
  'network-neighborhood': (size) => <GlobeIcon size={size} />,
  'control-panel': (size) => <SettingsIcon size={size} />,
  'internet-explorer': (size) => <SkillsIcon size={size} />,
  'file-explorer': (size) => <FileExplorerIcon size={size} />,
  'notepad': (size) => <NotepadIcon size={size} />,
  'msdos-prompt': (size) => <TerminalIcon size={size} />,
  'terminal': (size) => <TerminalIcon size={size} />,
  'projects': (size) => <ExecutableIcon size={size} />,
  'resume': (size) => <FileTextIcon size={size} />,
  'skills': (size) => <SkillsIcon size={size} />,
  'experience': (size) => <BriefcaseIcon size={size} />,
  'about-me': (size) => <UserFolderIcon size={size} />,
  'contact': (size) => <AddressBookIcon size={size} />,
  'github-explorer': (size) => <GitHubIcon size={size} color="#111111" />,
  'os-ai': (size) => <OsAiIcon size={size} />,
  'orian-ai': (size) => <OsAiIcon size={size} />,
  'calculator': (size) => <CalculatorIcon size={size} />,
  'help': (size) => <HelpIconSvg size={size} />,
  'folder': (size) => <FolderIcon size={size} />,
  'file': (size) => <FileTextIcon size={size} />,
  'drive': (size) => <DriveIcon size={size} />,
  'search': (size) => <SearchWinIcon size={size} />,
  'properties': (size) => <RetroInfoIcon size={size} />,
  'warning': (size) => <RetroWarningIcon size={size} />,
  'error': (size) => <RetroErrorIcon size={size} />,
  'info': (size) => <RetroInfoIcon size={size} />,
};

const VALID_SIZES = [16, 32, 48, 64];

const getNearestAssetSize = (size) => {
  return VALID_SIZES.reduce((prev, curr) =>
    Math.abs(curr - size) < Math.abs(prev - size) ? curr : prev
  );
};

/**
 * Reusable Windows 98 Icon Component
 * Supports optional bitmap assets in /icons/win98/{size}x{size}/{name}.png
 * with automatic fallback to crisp pixel-styled Win98 SVG icons.
 */
export const Win98Icon = ({
  name = 'file',
  size = 32,
  alt = '',
  className = '',
  isFull = false,
  useBitmapAsset = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const bucket = getNearestAssetSize(size);
  const assetName = name === 'recycle-bin' ? (isFull ? 'recycle-bin-full' : 'recycle-bin-empty') : name;
  const assetPath = `/icons/win98/${bucket}x${bucket}/${assetName}.png`;

  if (useBitmapAsset && !imgError) {
    return (
      <img
        src={assetPath}
        width={size}
        height={size}
        alt={alt || name}
        className={`win98-icon-img ${className}`.trim()}
        style={{ imageRendering: 'pixelated', display: 'block' }}
        onError={() => setImgError(true)}
      />
    );
  }

  const renderer = ICON_MAP[name] || ICON_MAP.file;
  return (
    <span
      className={`win98-icon-wrap ${className}`.trim()}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
        imageRendering: 'pixelated',
        flexShrink: 0,
      }}
    >
      {renderer(size, isFull)}
    </span>
  );
};
