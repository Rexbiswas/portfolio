import React, { useState, useEffect, useRef } from 'react';
import { motion as Motion } from 'framer-motion';
import { useStore } from '../store';
import { 
  RetroDeleteConfirmIcon, 
  RetroWarningIcon, 
  RetroQuestionIcon, 
  RetroErrorIcon, 
  RetroInfoIcon 
} from './Icons';

// Play an authentic retro Windows notification sound using Web Audio API
const playRetroNotificationSound = (iconType) => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.value = 0.06;

    if (iconType === 'recycle' || iconType === 'question') {
      // Gentle retro double-chime (D5 -> A5)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } else if (iconType === 'warning') {
      // Classic Windows Ding / Warning chord (A4 -> C#5)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(554.37, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else {
      // Clean chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    }
  } catch (err) {
    console.warn('Web Audio API notification blocked:', err);
  }
};

export const RetroDialog = () => {
  const { retroDialog, closeRetroDialog } = useStore();
  const [activeBtn, setActiveBtn] = useState('confirm'); // 'confirm' or 'cancel'
  const [inputValue, setInputValue] = useState('');
  const confirmBtnRef = useRef(null);
  const inputRef = useRef(null);

  // Sound and default focus on mount
  useEffect(() => {
    if (retroDialog) {
      setActiveBtn('confirm');
      setInputValue(retroDialog.defaultValue || '');
      playRetroNotificationSound(retroDialog.iconType);
      
      const timer = setTimeout(() => {
        if (retroDialog.type === 'prompt' && inputRef.current) {
          inputRef.current.focus();
          const val = inputRef.current.value;
          const lastDot = val.lastIndexOf('.');
          if (lastDot > 0) {
            inputRef.current.setSelectionRange(0, lastDot);
          } else {
            inputRef.current.select();
          }
        } else if (confirmBtnRef.current) {
          confirmBtnRef.current.focus();
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [retroDialog]);

  // Keyboard controls: Enter, Escape, Arrow keys, Tab
  useEffect(() => {
    if (!retroDialog) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (retroDialog.onCancel) {
          retroDialog.onCancel();
        } else if (retroDialog.onConfirm) {
          retroDialog.onConfirm(retroDialog.type === 'prompt' ? null : undefined);
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (activeBtn === 'cancel' && retroDialog.onCancel) {
          retroDialog.onCancel();
        } else if (retroDialog.onConfirm) {
          retroDialog.onConfirm(retroDialog.type === 'prompt' ? inputValue : undefined);
        }
        return;
      }

      if (retroDialog.cancelText && document.activeElement !== inputRef.current) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') {
          e.preventDefault();
          setActiveBtn(prev => prev === 'confirm' ? 'cancel' : 'confirm');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [retroDialog, activeBtn, inputValue]);

  if (!retroDialog) return null;

  const {
    title = 'Confirm File Delete',
    message = '',
    iconType = 'recycle',
    confirmText = 'Yes',
    cancelText = 'No',
    onConfirm,
    onCancel,
  } = retroDialog;

  const renderIcon = () => {
    switch (iconType) {
      case 'recycle':
        return <RetroDeleteConfirmIcon size={36} />;
      case 'warning':
        return <RetroWarningIcon size={34} />;
      case 'question':
        return <RetroQuestionIcon size={34} />;
      case 'error':
        return <RetroErrorIcon size={34} />;
      case 'info':
      default:
        return <RetroInfoIcon size={34} />;
    }
  };

  const handleConfirm = (e) => {
    e?.stopPropagation();
    if (onConfirm) onConfirm(retroDialog.type === 'prompt' ? inputValue : undefined);
  };

  const handleCancel = (e) => {
    e?.stopPropagation();
    if (onCancel) onCancel();
    else closeRetroDialog();
  };

  return (
    <div 
      className="retro-dialog-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
      onClick={handleCancel}
    >
      <Motion.div
        drag
        dragMomentum={false}
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.1 }}
        className="retro-dialog win-border-outset"
        style={{
          width: '380px',
          maxWidth: '92vw',
          backgroundColor: '#d4d0c8',
          boxShadow: '3px 3px 12px rgba(0, 0, 0, 0.45)',
          padding: '2px',
          fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
          fontSize: '11px',
          color: '#000000',
        }}
      >
        {/* Title Bar (drag handle) */}
        <div 
          className="window-titlebar active"
          style={{
            height: '18px',
            padding: '2px 4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--title-bg-active, linear-gradient(90deg, #0a246a, #a6caf0))',
            color: 'var(--title-text-active, #ffffff)',
            fontWeight: 'bold',
            cursor: 'move',
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: '6px' }}>
            {title}
          </span>
          <button
            onClick={handleCancel}
            className="win-control-btn"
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
        <div 
          style={{
            padding: '16px 16px 14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Left: Classic Icon */}
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {renderIcon()}
            </div>

            {/* Right: Message Text */}
            <div 
              style={{ 
                flex: 1, 
                fontSize: '11px', 
                lineHeight: '1.45', 
                color: '#000000',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
              }}
            >
              {message}
            </div>
          </div>

          {/* Prompt input field */}
          {retroDialog.type === 'prompt' && (
            <div style={{ paddingLeft: '50px', paddingRight: '2px' }}>
              <input
                ref={inputRef}
                type="text"
                className="win-border-inset retro-dialog-prompt-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                style={{
                  width: '100%',
                  padding: '3px 6px',
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  fontSize: '11px',
                  fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}
        </div>

        {/* Action Buttons Row */}
        <div 
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            padding: '0 14px 12px 14px',
          }}
        >
          {/* Confirm Button (Yes / OK) */}
          <button
            ref={confirmBtnRef}
            onClick={handleConfirm}
            onFocus={() => setActiveBtn('confirm')}
            className="win-border-outset retro-dialog-btn"
            style={{
              minWidth: '75px',
              height: '23px',
              padding: '2px 14px',
              backgroundColor: '#d4d0c8',
              fontFamily: 'inherit',
              fontSize: '11px',
              color: '#000000',
              fontWeight: 'normal',
              cursor: 'default',
              outline: activeBtn === 'confirm' ? '1px dotted #000000' : 'none',
              outlineOffset: '-4px',
            }}
          >
            {confirmText}
          </button>

          {/* Cancel Button (No / Cancel) - Only rendered if cancelText is provided */}
          {cancelText && (
            <button
              onClick={handleCancel}
              onFocus={() => setActiveBtn('cancel')}
              className="win-border-outset retro-dialog-btn"
              style={{
                minWidth: '75px',
                height: '23px',
                padding: '2px 14px',
                backgroundColor: '#d4d0c8',
                fontFamily: 'inherit',
                fontSize: '11px',
                color: '#000000',
                fontWeight: 'normal',
                cursor: 'default',
                outline: activeBtn === 'cancel' ? '1px dotted #000000' : 'none',
                outlineOffset: '-4px',
              }}
            >
              {cancelText}
            </button>
          )}
        </div>
      </Motion.div>
    </div>
  );
};
