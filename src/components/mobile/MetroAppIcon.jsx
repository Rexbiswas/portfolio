import React from 'react';
import {
  User,
  FolderGit2,
  FileText,
  Code2,
  GraduationCap,
  Mail,
  Bot,
  FolderOpen,
  Terminal,
  Settings,
  Info,
  Calculator,
  AppWindow,
  CloudSun,
  Flashlight,
} from 'lucide-react';
import { GitHubIcon } from '../Icons';

export const MetroAppIcon = ({ appId, size = 28 }) => {
  switch (appId) {
    case 'aboutMe':
      return <User size={size} />;
    case 'projectShowcase':
      return <FolderGit2 size={size} />;
    case 'resume':
      return <FileText size={size} />;
    case 'skills':
      return <Code2 size={size} />;
    case 'experience':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4V6H9V4Z" fill="currentColor" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3 8C3 6.89543 3.89543 6 5 6H19C20.1046 6 21 6.89543 21 8V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V8ZM5 8H19V11H14V10C14 9.44772 13.5523 9 13 9H11C10.4477 9 10 9.44772 10 10V11H5V8ZM19 13H14V14C14 14.5523 13.5523 15 13 15H11C10.4477 15 10 14.5523 10 14V13H5V19H19V13Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'education':
      return <GraduationCap size={size} />;
    case 'contact':
      return <Mail size={size} />;
    case 'githubExplorer':
      return <GitHubIcon size={size} color="currentColor" />;
    case 'orianAI':
      return <Bot size={size} />;
    case 'fileExplorer':
      return <FolderOpen size={size} />;
    case 'terminal':
      return <Terminal size={size} />;
    case 'controlPanel':
    case 'displayProperties':
      return <Settings size={size} />;
    case 'help':
      return <Info size={size} />;
    case 'calculator':
      return <Calculator size={size} />;
    case 'weather':
      return <CloudSun size={size} />;
    case 'torch':
      return <Flashlight size={size} />;
    default:
      return <AppWindow size={size} />;
  }
};
