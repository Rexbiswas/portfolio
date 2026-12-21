import React, { useState, useEffect, useRef } from 'react';
import { useStore, retroConfirm, retroAlert, retroPrompt } from '../store';
import { NotepadIcon } from './Icons';

export const Notepad = () => {
  const {
    windows,
    desktopFiles,
    closeWindow,
    saveNotepadFile,
    setNotepadContent,
    openNotepad,
    updateDesktopFile,
  } = useStore();

  const notepadState = windows.notepad || {};
  const [content, setContent] = useState(notepadState.content || '');
  const [wordWrap, setWordWrap] = useState(true);
  const [fontFamily, setFontFamily] = useState('Consolas, "Courier New", monospace');
  const [fontSize, setFontSize] = useState(13);
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [activeMenu, setActiveMenu] = useState(null);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [saveStatus, setSaveStatus] = useState(''); // '' | 'saving' | 'saved'
  const [aboutModal, setAboutModal] = useState(false);
  const [openModal, setOpenModal] = useState(false);

  // Find & Replace bar
  const [showFindBar, setShowFindBar] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');

  const textareaRef = useRef(null);
  const autoSaveTimerRef = useRef(null);

  // Sync content when a different file is opened or renamed externally
  useEffect(() => {
    setContent(notepadState.content || '');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [notepadState.fileId, notepadState.fileName]);

  // Real-time auto-save when editing a named/saved file
  useEffect(() => {
    const isSavedFile = Boolean(notepadState.fileId) || (notepadState.fileName && notepadState.fileName !== 'Untitled.txt');
    if (!isSavedFile || !notepadState.isDirty) return;

    setSaveStatus('saving');
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);

    autoSaveTimerRef.current = setTimeout(() => {
      saveNotepadFile(content);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 1800);
    }, 350);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [content, notepadState.fileId, notepadState.fileName, notepadState.isDirty, saveNotepadFile]);

  // Track cursor position (Line, Column)
  const updateCursorPos = () => {
    if (!textareaRef.current) return;
    const text = textareaRef.current.value;
    const selStart = textareaRef.current.selectionStart;
    const textBefore = text.substring(0, selStart);
    const lines = textBefore.split('\n');
    setCursorPos({
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    });
  };

  const handleTextChange = (e) => {
    const newText = e.target.value;
    setContent(newText);
    setNotepadContent(newText, true);
    updateCursorPos();
  };

  const handleSave = async () => {
    setActiveMenu(null);
    const isUntitled = !notepadState.fileId && (!notepadState.fileName || notepadState.fileName === 'Untitled.txt');
    if (isUntitled) {
      await handleSaveAs();
      return;
    }
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    saveNotepadFile(content);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus(''), 2000);
  };

  const handleSaveAs = async () => {
    setActiveMenu(null);
    const currentName = notepadState.fileName || 'Untitled.txt';
    const newName = await retroPrompt({
      title: 'Save As',
      message: 'Save As filename:',
      defaultValue: currentName,
      iconType: 'question',
    });
    if (newName && newName.trim()) {
      let validName = newName.trim();
      if (!validName.includes('.')) validName += '.txt';
      const illegalCharsRegex = /[\\/:*?"<>|]/;
      if (illegalCharsRegex.test(validName)) {
        retroAlert({
          title: 'Error Saving File',
          message: 'A file name cannot contain any of the following characters:\n\\ / : * ? " < > |',
          iconType: 'warning',
        });
        return;
      }
      saveNotepadFile(content, validName);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 2000);
    }
  };

  const handleRenameNotepad = async () => {
    setActiveMenu(null);
    const currentName = notepadState.fileName || 'Untitled.txt';
    const newName = await retroPrompt({
      title: 'Rename File',
      message: 'Enter new name for this file:',
      defaultValue: currentName,
      iconType: 'question',
    });
    if (!newName || !newName.trim() || newName.trim() === currentName) return;

    let validName = newName.trim();
    if (!validName.includes('.')) validName += '.txt';

    const illegalCharsRegex = /[\\/:*?"<>|]/;
    if (illegalCharsRegex.test(validName)) {
      retroAlert({
        title: 'Error Renaming File',
        message: 'A file name cannot contain any of the following characters:\n\\ / : * ? " < > |',
        iconType: 'warning',
      });
      return;
    }

    const fileId = notepadState.fileId;
    if (fileId) {
      updateDesktopFile(fileId, { name: validName, content });
    } else {
      saveNotepadFile(content, validName);
    }
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus(''), 2000);
  };

  const handleNew = () => {
    setActiveMenu(null);
    if (notepadState.isDirty && !notepadState.fileId) {
      retroConfirm({
        title: 'Notepad',
        message: `Do you want to save changes to ${notepadState.fileName || 'Untitled.txt'}?`,
        iconType: 'warning',
        confirmText: 'Yes',
        cancelText: 'No',
        onConfirm: async () => {
          await handleSave();
          openNotepad({ name: 'Untitled.txt', content: '' });
          setContent('');
        },
        onCancel: () => {
          openNotepad({ name: 'Untitled.txt', content: '' });
          setContent('');
        },
      });
      return;
    }
    openNotepad({ name: 'Untitled.txt', content: '' });
    setContent('');
  };

  const handleInsertTimeDate = () => {
    setActiveMenu(null);
    if (!textareaRef.current) return;
    const now = new Date().toLocaleString();
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const newText = content.substring(0, start) + now + content.substring(end);
    setContent(newText);
    setNotepadContent(newText, true);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + now.length;
        textareaRef.current.focus();
        updateCursorPos();
      }
    }, 0);
  };

  const handleFindNext = () => {
    if (!findText || !textareaRef.current) return;
    const el = textareaRef.current;
    const lowerContent = content.toLowerCase();
    const lowerQuery = findText.toLowerCase();
    const startFrom = el.selectionEnd || 0;
    let idx = lowerContent.indexOf(lowerQuery, startFrom);
    if (idx === -1) {
      idx = lowerContent.indexOf(lowerQuery, 0);
    }
    if (idx !== -1) {
      el.focus();
      el.setSelectionRange(idx, idx + findText.length);
      updateCursorPos();
    } else {
      retroAlert({ title: 'Notepad', message: `Cannot find "${findText}"`, iconType: 'info' });
    }
  };

  const handleReplaceAll = () => {
    if (!findText) return;
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    const newText = content.replace(regex, replaceText);
    if (newText !== content) {
      setContent(newText);
      setNotepadContent(newText, true);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSaveAs();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSave();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      handleNew();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      setActiveMenu(null);
      setOpenModal(true);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'f' || e.key.toLowerCase() === 'h')) {
      e.preventDefault();
      setShowFindBar(true);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
      e.preventDefault();
      setFontSize((prev) => Math.min(28, prev + 2));
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === '-') {
      e.preventDefault();
      setFontSize((prev) => Math.max(9, prev - 2));
      return;
    }
    if (e.key === 'Escape' && showFindBar) {
      e.preventDefault();
      setShowFindBar(false);
      return;
    }
    if (e.key === 'F5') {
      e.preventDefault();
      handleInsertTimeDate();
      return;
    }
    if (e.key === 'F2') {
      e.preventDefault();
      handleRenameNotepad();
    }
  };

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = () => setActiveMenu(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div
      className="notepad-window"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#d4d0c8',
        fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
        fontSize: '11px',
        color: '#000000',
        userSelect: 'none',
      }}
      onClick={() => setActiveMenu(null)}
    >
      {/* Menu Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2px',
          padding: '2px 4px',
          backgroundColor: '#d4d0c8',
          borderBottom: '1px solid #808080',
          position: 'relative',
          zIndex: 100,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* File Menu */}
        <div style={{ position: 'relative' }}>
          <span
            className="menu-item"
            style={{
              padding: '2px 6px',
              cursor: 'pointer',
              backgroundColor: activeMenu === 'file' ? '#0a246a' : 'transparent',
              color: activeMenu === 'file' ? '#ffffff' : '#000000',
            }}
            onClick={() => setActiveMenu(activeMenu === 'file' ? null : 'file')}
          >
            File
          </span>
          {activeMenu === 'file' && (
            <div
              className="win-border-outset"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                backgroundColor: '#d4d0c8',
                padding: '2px',
                minWidth: '165px',
                boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              <div className="start-menu-item" onClick={handleNew}>
                <span>New</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+N</span>
              </div>
              <div
                className="start-menu-item"
                onClick={() => {
                  setOpenModal(true);
                  setActiveMenu(null);
                }}
              >
                <span>Open...</span>
              </div>
              <div className="start-menu-item" onClick={handleSave}>
                <span style={{ fontWeight: 'bold' }}>Save</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+S</span>
              </div>
              <div className="start-menu-item" onClick={handleSaveAs}>
                <span>Save As...</span>
              </div>
              <div className="start-menu-item" onClick={handleRenameNotepad}>
                <span>Rename...</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>F2</span>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080', margin: '2px 0' }} />
              <div className="start-menu-item" onClick={() => closeWindow('notepad')}>
                <span>Exit</span>
              </div>
            </div>
          )}
        </div>

        {/* Edit Menu */}
        <div style={{ position: 'relative' }}>
          <span
            className="menu-item"
            style={{
              padding: '2px 6px',
              cursor: 'pointer',
              backgroundColor: activeMenu === 'edit' ? '#0a246a' : 'transparent',
              color: activeMenu === 'edit' ? '#ffffff' : '#000000',
            }}
            onClick={() => setActiveMenu(activeMenu === 'edit' ? null : 'edit')}
          >
            Edit
          </span>
          {activeMenu === 'edit' && (
            <div
              className="win-border-outset"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                backgroundColor: '#d4d0c8',
                padding: '2px',
                minWidth: '170px',
                boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              <div
                className="start-menu-item"
                onClick={() => {
                  document.execCommand('undo');
                  setActiveMenu(null);
                }}
              >
                <span>Undo</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+Z</span>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080', margin: '2px 0' }} />
              <div
                className="start-menu-item"
                onClick={() => {
                  document.execCommand('cut');
                  setActiveMenu(null);
                }}
              >
                <span>Cut</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+X</span>
              </div>
              <div
                className="start-menu-item"
                onClick={() => {
                  document.execCommand('copy');
                  setActiveMenu(null);
                }}
              >
                <span>Copy</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+C</span>
              </div>
              <div
                className="start-menu-item"
                onClick={() => {
                  document.execCommand('paste');
                  setActiveMenu(null);
                }}
              >
                <span>Paste</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+V</span>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080', margin: '2px 0' }} />
              <div
                className="start-menu-item"
                onClick={() => {
                  setShowFindBar((prev) => !prev);
                  setActiveMenu(null);
                }}
              >
                <span>Find / Replace...</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+F</span>
              </div>
              <div
                className="start-menu-item"
                onClick={() => {
                  if (textareaRef.current) textareaRef.current.select();
                  setActiveMenu(null);
                }}
              >
                <span>Select All</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>Ctrl+A</span>
              </div>
              <div className="start-menu-item" onClick={handleInsertTimeDate}>
                <span>Time/Date</span>
                <span style={{ marginLeft: 'auto', color: '#666' }}>F5</span>
              </div>
            </div>
          )}
        </div>

        {/* Format Menu */}
        <div style={{ position: 'relative' }}>
          <span
            className="menu-item"
            style={{
              padding: '2px 6px',
              cursor: 'pointer',
              backgroundColor: activeMenu === 'format' ? '#0a246a' : 'transparent',
              color: activeMenu === 'format' ? '#ffffff' : '#000000',
            }}
            onClick={() => setActiveMenu(activeMenu === 'format' ? null : 'format')}
          >
            Format
          </span>
          {activeMenu === 'format' && (
            <div
              className="win-border-outset"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                backgroundColor: '#d4d0c8',
                padding: '2px',
                minWidth: '175px',
                boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              <div
                className="start-menu-item"
                onClick={() => {
                  setWordWrap(!wordWrap);
                  setActiveMenu(null);
                }}
              >
                <span>{wordWrap ? '✓ ' : '   '}Word Wrap</span>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080', margin: '2px 0' }} />
              <div
                className="start-menu-item"
                onClick={() => {
                  setFontFamily('Consolas, "Courier New", monospace');
                  setActiveMenu(null);
                }}
              >
                <span>{fontFamily.includes('Consolas') ? '✓ ' : '   '}Consolas (Monospace)</span>
              </div>
              <div
                className="start-menu-item"
                onClick={() => {
                  setFontFamily('"MS Sans Serif", Tahoma, sans-serif');
                  setActiveMenu(null);
                }}
              >
                <span>{fontFamily.includes('Sans Serif') ? '✓ ' : '   '}MS Sans Serif (Retro)</span>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080', margin: '2px 0' }} />
              {[11, 13, 15, 18].map((sz) => (
                <div
                  key={sz}
                  className="start-menu-item"
                  onClick={() => {
                    setFontSize(sz);
                    setActiveMenu(null);
                  }}
                >
                  <span>{fontSize === sz ? '✓ ' : '   '}Font Size: {sz}px</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* View Menu */}
        <div style={{ position: 'relative' }}>
          <span
            className="menu-item"
            style={{
              padding: '2px 6px',
              cursor: 'pointer',
              backgroundColor: activeMenu === 'view' ? '#0a246a' : 'transparent',
              color: activeMenu === 'view' ? '#ffffff' : '#000000',
            }}
            onClick={() => setActiveMenu(activeMenu === 'view' ? null : 'view')}
          >
            View
          </span>
          {activeMenu === 'view' && (
            <div
              className="win-border-outset"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                backgroundColor: '#d4d0c8',
                padding: '2px',
                minWidth: '130px',
                boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              <div
                className="start-menu-item"
                onClick={() => {
                  setShowStatusBar(!showStatusBar);
                  setActiveMenu(null);
                }}
              >
                <span>{showStatusBar ? '✓ ' : '   '}Status Bar</span>
              </div>
            </div>
          )}
        </div>

        {/* Help Menu */}
        <div style={{ position: 'relative' }}>
          <span
            className="menu-item"
            style={{
              padding: '2px 6px',
              cursor: 'pointer',
              backgroundColor: activeMenu === 'help' ? '#0a246a' : 'transparent',
              color: activeMenu === 'help' ? '#ffffff' : '#000000',
            }}
            onClick={() => setActiveMenu(activeMenu === 'help' ? null : 'help')}
          >
            Help
          </span>
          {activeMenu === 'help' && (
            <div
              className="win-border-outset"
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                backgroundColor: '#d4d0c8',
                padding: '2px',
                minWidth: '130px',
                boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
                zIndex: 1000,
              }}
            >
              <div
                className="start-menu-item"
                onClick={() => {
                  setAboutModal(true);
                  setActiveMenu(null);
                }}
              >
                <span>About Notepad</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inline Find & Replace Bar */}
      {showFindBar && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 6px',
            backgroundColor: '#d4d0c8',
            borderBottom: '1px solid #808080',
            flexWrap: 'wrap',
          }}
        >
          <input
            type="text"
            placeholder="Find..."
            value={findText}
            onChange={(e) => setFindText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFindNext()}
            className="win-border-inset"
            style={{ padding: '2px 5px', fontSize: '11px', width: '120px', backgroundColor: '#fff', color: '#000' }}
          />
          <input
            type="text"
            placeholder="Replace..."
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            className="win-border-inset"
            style={{ padding: '2px 5px', fontSize: '11px', width: '120px', backgroundColor: '#fff', color: '#000' }}
          />
          <button onClick={handleFindNext} className="win-border-outset" style={{ padding: '2px 8px', backgroundColor: '#d4d0c8', cursor: 'pointer', fontSize: '11px' }}>
            Find Next
          </button>
          <button onClick={handleReplaceAll} className="win-border-outset" style={{ padding: '2px 8px', backgroundColor: '#d4d0c8', cursor: 'pointer', fontSize: '11px' }}>
            Replace All
          </button>
          <button onClick={() => setShowFindBar(false)} className="win-border-outset" style={{ marginLeft: 'auto', padding: '1px 6px', backgroundColor: '#d4d0c8', cursor: 'pointer', fontSize: '10px' }}>
            ✕
          </button>
        </div>
      )}

      {/* Textarea Editor Area */}
      <div
        className="win-border-inset"
        style={{
          flexGrow: 1,
          backgroundColor: '#ffffff',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleTextChange}
          onKeyUp={updateCursorPos}
          onClick={updateCursorPos}
          onSelect={updateCursorPos}
          onKeyDown={handleKeyDown}
          placeholder="Type your notes here... (Ctrl+S to save, Ctrl+F to find, F5 for timestamp)"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            outline: 'none',
            padding: '8px 10px',
            margin: 0,
            fontFamily: fontFamily,
            fontSize: `${fontSize}px`,
            lineHeight: '1.45',
            resize: 'none',
            backgroundColor: '#ffffff',
            color: '#000000',
            boxSizing: 'border-box',
            whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
            overflowWrap: wordWrap ? 'break-word' : 'normal',
            overflow: 'auto',
            userSelect: 'text',
          }}
        />
      </div>

      {/* Windows Status Bar */}
      {showStatusBar && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: '22px',
            backgroundColor: '#d4d0c8',
            borderTop: '1px solid #808080',
            fontSize: '11px',
            color: '#000000',
            padding: '0 2px',
            gap: '2px',
          }}
        >
          {saveStatus === 'saving' && (
            <div className="win-border-inset" style={{ padding: '1px 8px', backgroundColor: '#fffbe6', color: '#8a6d3b' }}>
              Saving...
            </div>
          )}
          {saveStatus === 'saved' && (
            <div className="win-border-inset" style={{ padding: '1px 8px', backgroundColor: '#e6ffec', color: '#006600', fontWeight: 'bold' }}>
              ✓ Saved in real-time
            </div>
          )}
          <div style={{ flexGrow: 1 }} />
          <div className="win-border-inset" style={{ padding: '1px 10px', minWidth: '85px' }}>
            Ln {cursorPos.line}, Col {cursorPos.col}
          </div>
          <div className="win-border-inset" style={{ padding: '1px 8px' }}>
            {wordCount} words
          </div>
          <div className="win-border-inset" style={{ padding: '1px 8px' }}>
            {content.length} chars
          </div>
          <div className="win-border-inset" style={{ padding: '1px 8px' }}>
            UTF-8
          </div>
        </div>
      )}

      {/* Open File Picker Modal */}
      {openModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.25)',
            zIndex: 100001,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setOpenModal(false)}
        >
          <div
            className="win-border-outset"
            style={{ width: '320px', backgroundColor: '#d4d0c8', padding: '3px', boxShadow: '3px 3px 10px rgba(0,0,0,0.4)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ background: 'linear-gradient(90deg, #0a246a, #a6caf0)', color: '#fff', padding: '3px 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold' }}>
              <span>Open Desktop File</span>
              <button onClick={() => setOpenModal(false)} style={{ width: '16px', height: '14px', backgroundColor: '#d4d0c8', border: '1px solid #fff', fontSize: '9px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="win-border-inset" style={{ backgroundColor: '#fff', maxHeight: '180px', overflowY: 'auto', padding: '4px' }}>
                {desktopFiles.length === 0 ? (
                  <div style={{ padding: '12px', color: '#666', textAlign: 'center' }}>No Desktop text files yet.</div>
                ) : (
                  desktopFiles.map((file) => (
                    <div
                      key={file.id}
                      className="start-menu-item"
                      onClick={() => {
                        openNotepad({ id: file.id, name: file.name, content: file.content });
                        setOpenModal(false);
                      }}
                    >
                      <NotepadIcon size={14} />
                      <span>{file.name}</span>
                    </div>
                  ))
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setOpenModal(false)} className="win-border-outset" style={{ padding: '3px 14px', backgroundColor: '#d4d0c8', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* About Notepad Modal */}
      {aboutModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.25)',
            zIndex: 100001,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setAboutModal(false)}
        >
          <div
            className="win-border-outset"
            style={{ width: '340px', backgroundColor: '#d4d0c8', padding: '3px', boxShadow: '3px 3px 10px rgba(0,0,0,0.4)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ background: 'linear-gradient(90deg, #0a246a, #a6caf0)', color: '#fff', padding: '3px 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold' }}>
              <span>About Notepad</span>
              <button onClick={() => setAboutModal(false)} style={{ width: '16px', height: '14px', backgroundColor: '#d4d0c8', border: '1px solid #fff', fontSize: '9px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <NotepadIcon size={36} />
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '13px' }}>Windows Notepad</div>
                  <div style={{ fontSize: '11px', color: '#555' }}>Portfolio OS Real-Time Editor</div>
                </div>
              </div>
              <div style={{ height: '1px', backgroundColor: '#808080' }} />
              <div style={{ fontSize: '11px', lineHeight: '1.4' }}>
                Supports real-time auto-saving to Desktop &amp; File Explorer, Find &amp; Replace (Ctrl+F), Rename (F2), and Time/Date insertion (F5).
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button onClick={() => setAboutModal(false)} className="win-border-outset" style={{ padding: '3px 18px', backgroundColor: '#d4d0c8', cursor: 'pointer' }}>
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
