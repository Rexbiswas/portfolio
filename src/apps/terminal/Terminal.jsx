import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../../store';
import { executeTerminalCommand } from './terminalCommands';
import './terminal.css';

export const Terminal = () => {
  const openWindow = useStore((s) => s.openWindow);
  const closeWindow = useStore((s) => s.closeWindow);
  const [cwd, setCwd] = useState(['C:', 'Users', 'Rishi']);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [lines, setLines] = useState([
    'Rishi Portfolio OS [Version 2.0.1998]',
    '(C) Rishi Biswas. Portfolio Simulation Terminal.',
    'Type "help" for available commands.',
    '',
  ]);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [lines]);

  useEffect(() => {
    const onMenuCmd = (e) => {
      if (e.detail?.appId !== 'terminal') return;
      if (e.detail.cmd === 'term:clear') setLines([]);
      if (e.detail.cmd === 'term:scrollBottom') bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    window.addEventListener('portfolio_app_menu_cmd', onMenuCmd);
    return () => window.removeEventListener('portfolio_app_menu_cmd', onMenuCmd);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const raw = input;
    const trimmed = raw.trim();

    if (trimmed) {
      setCmdHistory((prev) => [...prev, trimmed]);
    }
    setHistoryIdx(-1);

    const promptLabel = cwd.length === 1 ? 'C:\\>' : `${cwd.join('\\')}>`;
    let cleared = false;
    const output = executeTerminalCommand(raw, {
      openWindow,
      closeWindow,
      cwd,
      setCwd,
      cmdHistory,
      clearHistory: () => {
        cleared = true;
        setLines([]);
      },
    });

    if (!cleared) {
      setLines((prev) => [...prev, `${promptLabel}${raw}`, ...(output || []), '']);
    }
    setInput('');
  };

  const handleKeyDown = (e) => {
    const isMod = e.ctrlKey || e.metaKey;
    const keyLower = e.key.toLowerCase();

    if (isMod && keyLower === 'c') {
      const sel = window.getSelection()?.toString();
      if (!sel) {
        e.preventDefault();
        setLines((prev) => [...prev, `C:\\PORTFOLIO>${input}^C`, '']);
        setInput('');
      }
      return;
    }
    if (isMod && keyLower === 'l') {
      e.preventDefault();
      setLines([]);
      return;
    }
    if (isMod && keyLower === 'a') {
      e.preventDefault();
      inputRef.current?.setSelectionRange(0, 0);
      return;
    }
    if (isMod && keyLower === 'e') {
      e.preventDefault();
      const len = input.length;
      inputRef.current?.setSelectionRange(len, len);
      return;
    }
    if (isMod && keyLower === 'u') {
      e.preventDefault();
      setInput('');
      return;
    }
    if (isMod && keyLower === 'k') {
      e.preventDefault();
      const pos = inputRef.current?.selectionStart ?? input.length;
      setInput(input.slice(0, pos));
      return;
    }
    if (isMod && keyLower === 'w') {
      e.preventDefault();
      const pos = inputRef.current?.selectionStart ?? input.length;
      const before = input.slice(0, pos).replace(/\s*\S+\s*$/, '');
      setInput(before + input.slice(pos));
      return;
    }
    if ((isMod && keyLower === 'p') || e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIdx === -1 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
      return;
    }
    if ((isMod && keyLower === 'n') || e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx >= cmdHistory.length - 1) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
      return;
    }
    if (e.shiftKey && e.key === 'PageUp') {
      e.preventDefault();
      if (containerRef.current) containerRef.current.scrollTop -= 160;
      return;
    }
    if (e.shiftKey && e.key === 'PageDown') {
      e.preventDefault();
      if (containerRef.current) containerRef.current.scrollTop += 160;
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const cmds = [
        'help', 'dir', 'ls', 'cd ', 'pwd', 'tree', 'type ', 'cat ',
        'mkdir ', 'touch ', 'del ', 'find ', 'about', 'whoami',
        'skills', 'projects', 'experience', 'education', 'contact',
        'github', 'date', 'time', 'clear', 'cls', 'ver', 'neofetch',
        'systeminfo', 'echo ', 'history', 'exit',
        'open projects', 'open resume', 'open skills', 'open contact',
        'open github', 'open explorer', 'open controlpanel', 'open ai',
      ];
      const val = input.trim().toLowerCase();
      if (!val) return;
      const match = cmds.find((c) => c.startsWith(val));
      if (match) setInput(match);
    }
  };

  return (
    <div
      ref={containerRef}
      className="win98-terminal win-border-inset"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="win98-terminal-output">
        {lines.map((line, i) => (
          <div key={i} className="win98-terminal-line">
            {line || '\u00A0'}
          </div>
        ))}
        <form onSubmit={handleSubmit} className="win98-terminal-prompt-row">
          <span className="win98-terminal-prefix">{cwd.length === 1 ? 'C:\\>' : `${cwd.join('\\')}>`}</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="win98-terminal-input"
            aria-label="Terminal command input"
            autoFocus
            spellCheck={false}
          />
        </form>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
