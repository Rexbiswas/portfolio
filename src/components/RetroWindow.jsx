import React, { useState, useEffect } from 'react';
import { useDragControls, motion as Motion } from 'framer-motion';
import { useStore } from '../store';
import { OsErrorBoundary } from './os/OsErrorBoundary';

export const RetroWindow = ({
  id,
  title,
  isOpen,
  isMinimized,
  isMaximized,
  snapMode = null,
  defaultX,
  defaultY,
  width,
  height,
  minWidth = 200,
  minHeight = 100,
  icon,
  children,
  menubar,
  toolbar,
  addressbar,
}) => {
  const { focusedWindow, focusWindow, closeWindow, minimizeWindow, toggleMaximize, snapWindow, zIndices } = useStore();
  const dragControls = useDragControls();
  const [sysMenuOpen, setSysMenuOpen] = useState(false);
  const [sysMenuIndex, setSysMenuIndex] = useState(0);

  const [currentWidth, setCurrentWidth] = useState(width);
  const [currentHeight, setCurrentHeight] = useState(height);

  const isActive = focusedWindow === id;
  const zIndex = zIndices[id] || 1;

  useEffect(() => {
    setCurrentWidth(width);
    setCurrentHeight(height);
  }, [width, height]);

  const sysMenuItems = [
    {
      label: 'Restore',
      action: () => {
        if (isMaximized) toggleMaximize(id);
        else if (snapMode) snapWindow(id, snapMode);
      },
    },
    { label: 'Move', action: () => {} },
    { label: 'Size', action: () => {} },
    { label: 'Minimize', action: () => minimizeWindow(id) },
    {
      label: 'Maximize',
      action: () => {
        if (!isMaximized) toggleMaximize(id);
      },
    },
    { label: 'Close', shortcut: 'Alt+F4', action: () => closeWindow(id) },
  ];

  useEffect(() => {
    if (!isActive || !isOpen || isMinimized) {
      setSysMenuOpen(false);
      return;
    }
    const handleAltSpace = (e) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        setSysMenuIndex(0);
        setSysMenuOpen((prev) => !prev);
        return;
      }
      if (!sysMenuOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setSysMenuOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setSysMenuIndex((prev) => (prev + 1) % sysMenuItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setSysMenuIndex((prev) => (prev - 1 + sysMenuItems.length) % sysMenuItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const item = sysMenuItems[sysMenuIndex];
        setSysMenuOpen(false);
        item?.action?.();
      }
    };
    const handleCloseSysMenu = () => setSysMenuOpen(false);
    window.addEventListener('keydown', handleAltSpace, { capture: true });
    window.addEventListener('mousedown', handleCloseSysMenu);
    return () => {
      window.removeEventListener('keydown', handleAltSpace, { capture: true });
      window.removeEventListener('mousedown', handleCloseSysMenu);
    };
  }, [isActive, isOpen, isMinimized, sysMenuOpen, sysMenuIndex]);

  if (!isOpen) return null;

  // Frame animations
  const variants = {
    hidden: { scale: 0.85, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: { duration: 0.15, ease: 'easeOut' } 
    },
    minimized: { 
      scale: 0.3, 
      y: 400,
      opacity: 0, 
      transition: { duration: 0.2, ease: 'easeIn' } 
    }
  };

  const handleMouseDown = () => {
    focusWindow(id);
  };

  const handleTitleDoubleClick = () => {
    toggleMaximize(id);
  };

  const handleResizeStart = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (isMaximized) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = currentWidth;
    const startHeight = currentHeight;

    const handlePointerMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      setCurrentWidth(Math.max(minWidth, startWidth + deltaX));
      setCurrentHeight(Math.max(minHeight, startHeight + deltaY));
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const isSnapped = snapMode === 'left' || snapMode === 'right';
  const resolvedStyle = isMaximized
    ? { width: '100%', height: '100%', left: 0, top: 0 }
    : isSnapped
      ? {
          width: '50%',
          height: '100%',
          left: snapMode === 'right' ? '50%' : 0,
          top: 0,
        }
      : {
          width: currentWidth,
          height: currentHeight,
          left: defaultX,
          top: defaultY,
        };

  return (
    <Motion.div
      data-window-id={id}
      initial="hidden"
      animate={isMinimized ? "minimized" : "visible"}
      variants={variants}
      drag={!isMaximized && !isSnapped}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={{
        left: -defaultX + 8,
        top: -defaultY + 8,
        right: Math.max(0, window.innerWidth - defaultX - 120),
        bottom: Math.max(0, window.innerHeight - defaultY - 70),
      }}
      onMouseDownCapture={handleMouseDown}
      style={{
        ...resolvedStyle,
        zIndex: zIndex,
        display: isMinimized ? 'none' : 'flex',
      }}
      className={`retro-window win-border-outset ${isMaximized ? 'maximized' : ''}`}
    >
      {/* Title Bar */}
      <div
        onPointerDown={(e) => {
          dragControls.start(e);
          handleMouseDown();
        }}
        onDoubleClick={handleTitleDoubleClick}
        className={`window-titlebar ${isActive ? 'active' : 'inactive'}`}
        style={{ position: 'relative' }}
      >
        <div className="window-title-left">
          {icon && (
            <span
              className="window-title-icon"
              onClick={(e) => {
                e.stopPropagation();
                setSysMenuOpen((p) => !p);
              }}
              title="Window System Menu (Alt+Space)"
              style={{ cursor: 'pointer' }}
            >
              {icon}
            </span>
          )}
          <span>{title}</span>
        </div>
        {sysMenuOpen && (
          <div
            role="menu"
            aria-label="Window System Menu"
            className="win-border-outset"
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '100%',
              left: 2,
              zIndex: 9999,
              backgroundColor: '#d4d0c8',
              color: '#000',
              minWidth: '150px',
              padding: '2px',
              fontSize: '11px',
              fontWeight: 'normal',
            }}
          >
            {sysMenuItems.map((item, idx) => (
              <React.Fragment key={item.label}>
                {item.label === 'Close' && <div className="context-menu-divider" />}
                <div
                  role="menuitem"
                  className="context-menu-item"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: sysMenuIndex === idx ? '#000080' : undefined,
                    color: sysMenuIndex === idx ? '#ffffff' : undefined,
                  }}
                  onMouseEnter={() => setSysMenuIndex(idx)}
                  onClick={() => {
                    setSysMenuOpen(false);
                    item.action();
                  }}
                >
                  <span>{item.label}</span>
                  {item.shortcut && <span style={{ marginLeft: '14px', opacity: 0.8 }}>{item.shortcut}</span>}
                </div>
              </React.Fragment>
            ))}
          </div>
        )}
        <div className="window-controls" onPointerDown={(e) => e.stopPropagation()}>
          {/* Minimize */}
          <button
            onClick={() => minimizeWindow(id)}
            className="win-control-btn"
            title="Minimize"
          >
            _
          </button>
          {/* Maximize */}
          <button
            onClick={() => toggleMaximize(id)}
            className="win-control-btn"
            title={isMaximized ? "Restore" : "Maximize"}
            style={{ fontWeight: 'normal', fontSize: '8px' }}
          >
            {isMaximized ? '❐' : '⬜'}
          </button>
          {/* Close */}
          <button
            onClick={() => closeWindow(id)}
            className="win-control-btn close-btn"
            title="Close"
            style={{ marginLeft: '2px' }}
          >
            X
          </button>
        </div>
      </div>

      {/* Menubar (optional) */}
      {menubar && <div className="window-menubar">{menubar}</div>}

      {/* Toolbar (optional) */}
      {toolbar && <div className="window-toolbar">{toolbar}</div>}

      {/* Addressbar (optional) */}
      {addressbar && <div className="window-address-bar">{addressbar}</div>}

      {/* Window Body Content */}
      <div className="window-content" style={{ position: 'relative' }}>
        <OsErrorBoundary appTitle={title} onClose={() => closeWindow(id)}>
          {children}
        </OsErrorBoundary>
      </div>

      {/* Resize Handle */}
      {!isMaximized && (
        <div
          onPointerDown={handleResizeStart}
          className="retro-resize-handle"
          style={{
            position: 'absolute',
            right: '2px',
            bottom: '2px',
            width: '12px',
            height: '12px',
            cursor: 'nwse-resize',
            zIndex: 10,
          }}
        >
          {/* Classic Windows resize dots */}
          <svg width="12" height="12" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0 L12 12 L0 12 Z" fill="transparent" />
            <path d="M8 10 h2 v2 h-2 z M4 10 h2 v2 h-2 z M8 6 h2 v2 h-2 z M0 10 h2 v2 h-2 z M4 6 h2 v2 h-2 z M8 2 h2 v2 h-2 z" fill="#fff" />
            <path d="M7 9 h2 v2 h-2 z M3 9 h2 v2 h-2 z M7 5 h2 v2 h-2 z M-1 9 h2 v2 h-2 z M3 5 h2 v2 h-2 z M7 1 h2 v2 h-2 z" fill="#808080" />
          </svg>
        </div>
      )}
    </Motion.div>
  );
};
