import React, { useState, useEffect, useRef } from 'react';
import { useStore, notify } from '../store';
import { ShutdownIcon } from './Icons';

const SHUTDOWN_OPTIONS = ['shutdown', 'restart', 'logoff', 'standby', 'msdos'];

export const ShutdownDialog = () => {
  const { isShutdownDialogOpen, closeShutdownDialog, setSystemMode, lockSession } = useStore();
  const [selectedOption, setSelectedOption] = useState('shutdown');
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isShutdownDialogOpen) return;
    previousFocusRef.current = document.activeElement;
    const firstRadio = dialogRef.current?.querySelector('input[type="radio"]:checked');
    firstRadio?.focus();
    return () => {
      previousFocusRef.current?.focus?.();
    };
  }, [isShutdownDialogOpen]);

  if (!isShutdownDialogOpen) return null;

  const handleOK = () => {
    if (selectedOption === 'shutdown') {
      setSystemMode('shutdown');
      closeShutdownDialog();
    } else if (selectedOption === 'restart') {
      setSystemMode('normal');
      window.location.reload();
    } else if (selectedOption === 'logoff') {
      closeShutdownDialog();
      lockSession();
      notify({ type: 'info', title: 'Windows', message: 'Logged off simulated session.' });
    } else if (selectedOption === 'standby') {
      closeShutdownDialog();
      lockSession();
      notify({ type: 'info', title: 'Windows', message: 'Entered simulated Stand by mode.' });
    } else if (selectedOption === 'msdos') {
      setSystemMode('msdos');
      closeShutdownDialog();
    }
  };

  const handleDialogKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeShutdownDialog();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = SHUTDOWN_OPTIONS.indexOf(selectedOption);
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const next = SHUTDOWN_OPTIONS[(idx + delta + SHUTDOWN_OPTIONS.length) % SHUTDOWN_OPTIONS.length];
      setSelectedOption(next);
      return;
    }
    if (e.key === 'Enter') {
      const tag = document.activeElement?.tagName;
      if (tag === 'BUTTON' && document.activeElement?.textContent === 'Cancel') {
        closeShutdownDialog();
      } else {
        e.preventDefault();
        handleOK();
      }
    }
  };

  return (
    <div 
      data-retro-modal="true"
      className="shutdown-dialog-overlay" 
      onClick={closeShutdownDialog}
      onKeyDown={handleDialogKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label="Shut Down Windows"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        zIndex: 99999,
      }}
    >
      <div 
        ref={dialogRef}
        className="shutdown-dialog win-border-outset" 
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '340px',
          backgroundColor: '#d4d0c8',
          fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
          fontSize: '11px',
          color: '#000',
          padding: '2px',
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          boxShadow: '2px 2px 10px rgba(0,0,0,0.5)',
        }}
      >
        {/* Title Bar */}
        <div 
          className="window-titlebar active" 
          style={{
            height: '18px',
            padding: '2px 4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--title-bg-active)',
            color: 'var(--title-text-active)',
            fontWeight: 'bold',
          }}
        >
          <span>Shut Down Windows</span>
          <button 
            onClick={closeShutdownDialog}
            style={{
              width: '16px',
              height: '14px',
              backgroundColor: '#d4d0c8',
              border: '1px solid',
              borderTopColor: '#fff',
              borderLeftColor: '#fff',
              borderRightColor: '#000',
              borderBottomColor: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              cursor: 'default',
              fontSize: '9px',
              color: '#000',
              padding: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Dialog Body */}
        <div style={{ padding: '16px 14px', display: 'flex', gap: '16px' }}>
          {/* Left: Icon */}
          <div style={{ display: 'flex', alignItems: 'flex-start', paddingTop: '4px' }}>
            <ShutdownIcon size={32} />
          </div>

          {/* Right: Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
            <span style={{ fontWeight: 'bold', fontSize: '11px' }}>What do you want the computer to do?</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'default' }}>
                <input 
                  type="radio" 
                  name="shutdown-opt" 
                  value="shutdown"
                  checked={selectedOption === 'shutdown'}
                  onChange={() => setSelectedOption('shutdown')}
                  style={{ margin: 0 }}
                />
                <span><u>S</u>hut down the computer?</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'default' }}>
                <input 
                  type="radio" 
                  name="shutdown-opt" 
                  value="restart"
                  checked={selectedOption === 'restart'}
                  onChange={() => setSelectedOption('restart')}
                  style={{ margin: 0 }}
                />
                <span><u>R</u>estart the computer?</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'default' }}>
                <input 
                  type="radio" 
                  name="shutdown-opt" 
                  value="logoff"
                  checked={selectedOption === 'logoff'}
                  onChange={() => setSelectedOption('logoff')}
                  style={{ margin: 0 }}
                />
                <span><u>L</u>og off Rishi Biswas...</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'default' }}>
                <input 
                  type="radio" 
                  name="shutdown-opt" 
                  value="standby"
                  checked={selectedOption === 'standby'}
                  onChange={() => setSelectedOption('standby')}
                  style={{ margin: 0 }}
                />
                <span>Stand <u>b</u>y</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'default' }}>
                <input 
                  type="radio" 
                  name="shutdown-opt" 
                  value="msdos"
                  checked={selectedOption === 'msdos'}
                  onChange={() => setSelectedOption('msdos')}
                  style={{ margin: 0 }}
                />
                <span>Restart in <u>M</u>S-DOS mode?</span>
              </label>
            </div>
          </div>
        </div>

        {/* Buttons Row */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', padding: '0 8px 8px 8px' }}>
          <button 
            onClick={handleOK}
            className="win-border-outset"
            style={{
              padding: '4px 16px',
              minWidth: '65px',
              backgroundColor: '#d4d0c8',
              cursor: 'default',
              fontWeight: 'bold',
              fontFamily: 'inherit',
              fontSize: '11px',
            }}
          >
            OK
          </button>
          <button 
            onClick={closeShutdownDialog}
            className="win-border-outset"
            style={{
              padding: '4px 16px',
              minWidth: '65px',
              backgroundColor: '#d4d0c8',
              cursor: 'default',
              fontFamily: 'inherit',
              fontSize: '11px',
            }}
          >
            Cancel
          </button>
          <button 
            onClick={() => alert("Windows Shut Down Options:\n\n1. Shut Down: Turns off your system screen.\n2. Restart: Reloads the browser tab.\n3. MS-DOS Mode: Drops down to a command-line prompt.")}
            className="win-border-outset"
            style={{
              padding: '4px 16px',
              minWidth: '65px',
              backgroundColor: '#d4d0c8',
              cursor: 'default',
              fontFamily: 'inherit',
              fontSize: '11px',
            }}
          >
            Help
          </button>
        </div>
      </div>
    </div>
  );
};
