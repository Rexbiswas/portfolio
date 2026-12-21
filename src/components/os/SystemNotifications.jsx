import React, { useEffect } from 'react';
import { useStore } from '../../store';
import {
  RetroInfoIcon,
  RetroWarningIcon,
  RetroErrorIcon,
} from '../Icons';

const TYPE_STYLES = {
  info: { headerBg: '#0a246a', accent: '#0050ef', icon: <RetroInfoIcon size={18} /> },
  success: { headerBg: '#1b5e20', accent: '#008a00', icon: <RetroInfoIcon size={18} /> },
  warning: { headerBg: '#8a6d00', accent: '#f0a30a', icon: <RetroWarningIcon size={18} /> },
  error: { headerBg: '#8b0000', accent: '#e51400', icon: <RetroErrorIcon size={18} /> },
};

const NotificationToast = ({ item, onDismiss, isMobileView }) => {
  useEffect(() => {
    if (!item.duration || item.duration <= 0) return;
    const timer = setTimeout(() => {
      onDismiss(item.id);
    }, item.duration);
    return () => clearTimeout(timer);
  }, [item.id, item.duration, onDismiss]);

  const meta = TYPE_STYLES[item.type] || TYPE_STYLES.info;

  if (isMobileView) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          width: '100%',
          backgroundColor: '#121212',
          color: '#ffffff',
          borderLeft: `4px solid ${meta.accent}`,
          border: '1px solid rgba(255,255,255,0.18)',
          fontFamily: '"Segoe UI", Arial, sans-serif',
          fontSize: '12px',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: meta.accent }}>{item.title}</div>
          <div style={{ fontSize: '12px', lineHeight: 1.35, wordBreak: 'break-word' }}>{item.message}</div>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Dismiss notification"
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.25)',
            color: '#ffffff',
            minWidth: 26,
            height: 26,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="win-border-outset"
      style={{
        width: '270px',
        backgroundColor: '#d4d0c8',
        color: '#000000',
        fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
        fontSize: '11px',
        padding: '2px',
        boxShadow: '2px 2px 6px rgba(0,0,0,0.35)',
      }}
    >
      <div
        style={{
          backgroundColor: meta.headerBg,
          color: '#ffffff',
          padding: '2px 6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontWeight: 'bold',
          fontSize: '10px',
        }}
      >
        <span>{item.title}</span>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Dismiss notification"
          className="win-control-btn"
          style={{ width: '14px', height: '13px', fontSize: '9px' }}
        >
          ✕
        </button>
      </div>
      <div style={{ padding: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ flexShrink: 0 }}>{meta.icon}</div>
        <div style={{ lineHeight: '1.35', wordBreak: 'break-word' }}>{item.message}</div>
      </div>
    </div>
  );
};

export const SystemNotifications = ({ isMobile = false }) => {
  const notifications = useStore((s) => s.notifications);
  const activeOS = useStore((s) => s.activeOS);
  const dismissNotification = useStore((s) => s.dismissNotification);

  if (!notifications || notifications.length === 0) return null;

  const isMobileView = isMobile || activeOS === 'lumia';

  return (
    <div
      style={
        isMobileView
          ? {
              position: 'fixed',
              top: '32px',
              left: '12px',
              right: '12px',
              zIndex: 99990,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              pointerEvents: 'auto',
            }
          : {
              position: 'fixed',
              right: '10px',
              bottom: '44px',
              zIndex: 99990,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              pointerEvents: 'auto',
            }
      }
    >
      {notifications.map((item) => (
        <NotificationToast
          key={item.id}
          item={item}
          onDismiss={dismissNotification}
          isMobileView={isMobileView}
        />
      ))}
    </div>
  );
};
