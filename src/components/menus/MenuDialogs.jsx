import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../../store';
import { appRegistry } from '../../registry/appRegistry';
import { portfolioData } from '../../data/portfolioData';

export const MenuDialogs = () => {
  const { activeMenuModal, setActiveMenuModal, openWindow, openNotepad, desktopFiles } = useStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    setQuery('');
  }, [activeMenuModal]);

  useEffect(() => {
    if (!activeMenuModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveMenuModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [activeMenuModal, setActiveMenuModal]);

  const virtualFiles = useMemo(() => {
    const list = (desktopFiles || []).map((f) => ({
      id: f.id,
      name: f.name,
      location: 'Desktop',
      content: f.content || '',
    }));
    try {
      const raw = localStorage.getItem('portfolio_fs');
      if (raw) {
        const fs = JSON.parse(raw);
        const walk = (node, path) => {
          if (!node || !node.children) return;
          Object.entries(node.children).forEach(([name, child]) => {
            if (child.type === 'file') {
              list.push({ id: `${path}\\${name}`, name, location: path, content: child.content || '' });
            } else if (child.type === 'dir') {
              walk(child, `${path}\\${name}`);
            }
          });
        };
        if (fs['C:']) walk(fs['C:'], 'C:');
      }
    } catch {
      // Ignore parse error
    }
    return list;
  }, [desktopFiles, activeMenuModal]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results = [];
    Object.values(appRegistry).forEach((app) => {
      const label = app.desktopLabel || app.title;
      if (!q || label.toLowerCase().includes(q)) {
        results.push({ type: 'App', label, action: () => openWindow(app.id) });
      }
    });
    portfolioData.projects.forEach((p) => {
      if (!q || p.title.toLowerCase().includes(q) || p.stack.join(' ').toLowerCase().includes(q)) {
        results.push({ type: 'Project', label: p.title, action: () => openWindow('projectShowcase') });
      }
    });
    virtualFiles.forEach((f) => {
      if (!q || f.name.toLowerCase().includes(q)) {
        results.push({
          type: 'File',
          label: `${f.name} (${f.location})`,
          action: () => openNotepad({ id: f.id, name: f.name, content: f.content }),
        });
      }
    });
    return results.slice(0, 25);
  }, [query, virtualFiles, openWindow, openNotepad]);

  if (!activeMenuModal) return null;

  const close = () => setActiveMenuModal(null);
  const appMeta = activeMenuModal.appId ? appRegistry[activeMenuModal.appId] : null;

  return (
    <div
      data-retro-modal="true"
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10080,
      }}
      onClick={close}
    >
      <div
        className="win-border-outset"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--win-bg, #d4d0c8)',
          color: 'var(--win-text, #000)',
          width: activeMenuModal.type === 'printPreview' ? '480px' : '380px',
          padding: '3px',
          fontSize: '11px',
          boxShadow: '3px 3px 8px rgba(0,0,0,0.45)',
        }}
      >
        <div className="window-titlebar active">
          <div className="window-title-left">
            <span>
              {activeMenuModal.type === 'openPicker'
                ? 'Open Virtual File'
                : activeMenuModal.type === 'search'
                  ? 'Search Portfolio OS'
                  : activeMenuModal.type === 'printPreview'
                    ? 'Print Preview'
                    : activeMenuModal.type === 'aboutOS'
                      ? 'About Portfolio OS'
                      : `About ${appMeta?.desktopLabel || appMeta?.title || 'Application'}`}
            </span>
          </div>
          <button type="button" className="win-control-btn close-btn" onClick={close}>X</button>
        </div>

        <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {activeMenuModal.type === 'openPicker' && (
            <>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter virtual files..."
                className="win-border-inset"
                style={{ padding: '3px 6px', background: '#fff', color: '#000' }}
              />
              <div className="win-border-inset" style={{ background: '#fff', maxHeight: '190px', overflowY: 'auto' }}>
                {virtualFiles
                  .filter((f) => f.name.toLowerCase().includes(query.toLowerCase()))
                  .map((f) => (
                    <div
                      key={f.id}
                      onClick={() => {
                        openNotepad({ id: f.id, name: f.name, content: f.content });
                        close();
                      }}
                      style={{ padding: '4px 8px', cursor: 'pointer', borderBottom: '1px solid #eee', color: '#000' }}
                    >
                      <strong>{f.name}</strong> <span style={{ color: '#666' }}>({f.location})</span>
                    </div>
                  ))}
              </div>
            </>
          )}

          {activeMenuModal.type === 'search' && (
            <>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchResults[0]) {
                    searchResults[0].action();
                    close();
                  }
                }}
                placeholder="Search apps, projects, and virtual files..."
                className="win-border-inset"
                style={{ padding: '3px 6px', background: '#fff', color: '#000' }}
              />
              <div className="win-border-inset" style={{ background: '#fff', maxHeight: '200px', overflowY: 'auto' }}>
                {searchResults.map((res, idx) => (
                  <div
                    key={`${res.type}-${idx}`}
                    onClick={() => { res.action(); close(); }}
                    style={{ padding: '4px 8px', cursor: 'pointer', borderBottom: '1px solid #eee', color: '#000' }}
                  >
                    <span style={{ color: '#0a246a', fontWeight: 'bold' }}>[{res.type}]</span> {res.label}
                  </div>
                ))}
              </div>
            </>
          )}

          {activeMenuModal.type === 'printPreview' && (
            <>
              <div className="win-border-inset" style={{ background: '#fff', color: '#000', padding: '14px', lineHeight: 1.5 }}>
                <strong>{appMeta?.title || 'Portfolio OS Document'}</strong>
                <hr style={{ margin: '6px 0' }} />
                <div>Prepared for: {portfolioData.profile.name} ({portfolioData.profile.role})</div>
                <div>Source: {portfolioData.profile.portfolio}</div>
                <div style={{ marginTop: '6px', color: '#555' }}>
                  Click Print below to open the browser print dialog.
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                <button type="button" className="win-border-outset" style={{ padding: '4px 12px', cursor: 'pointer' }} onClick={() => { close(); window.print(); }}>
                  Print...
                </button>
                <button type="button" className="win-border-outset" style={{ padding: '4px 12px', cursor: 'pointer' }} onClick={close}>
                  Close
                </button>
              </div>
            </>
          )}

          {activeMenuModal.type === 'about' && (
            <>
              <div><strong>{appMeta?.title || 'Application'}</strong></div>
              <div>Category: {appMeta?.category || 'system'}</div>
              <div>Developer: {portfolioData.profile.name}</div>
              <div>Version: 2.5 (Windows 98 Portfolio OS)</div>
              <button type="button" className="win-border-outset" style={{ alignSelf: 'flex-end', padding: '4px 14px', cursor: 'pointer' }} onClick={close}>
                OK
              </button>
            </>
          )}

          {activeMenuModal.type === 'aboutOS' && (
            <>
              <div><strong>Rishi Portfolio OS (Windows 98 SE Simulation)</strong></div>
              <div>Version: Phase 2.5 — React 19 + Vite 6 + Zustand</div>
              <div>Developer: {portfolioData.profile.name} ({portfolioData.profile.email})</div>
              <div style={{ color: '#444' }}>
                Note: Virtual filesystem, Control Panel, and window manager run safely inside the browser sandbox.
              </div>
              <button type="button" className="win-border-outset" style={{ alignSelf: 'flex-end', padding: '4px 14px', cursor: 'pointer' }} onClick={close}>
                OK
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
