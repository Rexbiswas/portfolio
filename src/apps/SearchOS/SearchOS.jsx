import React, { useState, useMemo } from 'react';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { useFilesystemStore } from '../../system/filesystem/filesystemStore';
import { useStore } from '../../store';
import { Win98Select } from '../../components/os/Win98Select';
import {
  runUnifiedOsSearch,
  loadRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
} from '../../services/searchService';

export const SearchOS = () => {
  const { openWindow, closeWindow, openNotepad, desktopFiles } = useStore();
  const { setActiveApplet } = useSettingsStore();
  const fsTree = useFilesystemStore((s) => s.fs);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [recentSearches, setRecentSearches] = useState(() => loadRecentSearches());

  const results = useMemo(
    () =>
      runUnifiedOsSearch({
        query,
        category,
        isMobile: false,
        desktopFiles,
        fsTree,
      }),
    [query, category, desktopFiles, fsTree]
  );

  const handleActivate = (item) => {
    if (query.trim()) {
      setRecentSearches(saveRecentSearch(query));
    }
    if (item.desktopFile) {
      openNotepad({ id: item.desktopFile.id, name: item.desktopFile.name, content: item.desktopFile.content });
      return;
    }
    if (item.virtualFile) {
      openNotepad({
        id: item.virtualFile.path,
        name: item.virtualFile.name,
        content: item.virtualFile.node?.content || '',
      });
      return;
    }
    if (item.appletId) {
      setActiveApplet(item.appletId);
      openWindow('controlPanel');
      return;
    }
    if (item.targetAppId) {
      openWindow(item.targetAppId);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', background: 'var(--win-bg, #d4d0c8)', fontSize: '11px' }}>
      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && results.length > 0) {
              e.preventDefault();
              setSelectedIdx((idx) => (idx + 1) % results.length);
            } else if (e.key === 'ArrowUp' && results.length > 0) {
              e.preventDefault();
              setSelectedIdx((idx) => (idx - 1 + results.length) % results.length);
            } else if (e.key === 'Enter' && results[selectedIdx]) {
              handleActivate(results[selectedIdx]);
            } else if (e.key === 'Escape') {
              closeWindow('searchOS');
            }
          }}
          placeholder="Search apps, files, projects, skills, settings..."
          className="win-border-inset"
          style={{ flex: 1, padding: '3px 6px', background: '#fff', color: '#000' }}
        />
        <Win98Select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setSelectedIdx(0);
          }}
          aria-label="Filter search category"
          style={{ minWidth: 120 }}
        >
          {['All', 'Applications', 'Files', 'Projects', 'Portfolio', 'Settings'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Win98Select>
      </div>

      {!query && recentSearches.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ color: '#444' }}>Recent:</span>
          {recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              className="win-border-outset"
              style={{ padding: '1px 6px', fontSize: '10px', cursor: 'pointer' }}
              onClick={() => setQuery(term)}
            >
              {term}
            </button>
          ))}
          <button
            type="button"
            className="win-border-outset"
            style={{ padding: '1px 6px', fontSize: '10px', cursor: 'pointer' }}
            onClick={() => setRecentSearches(clearRecentSearches())}
          >
            Clear
          </button>
        </div>
      )}

      <div className="win-border-inset" style={{ flex: 1, background: '#fff', color: '#000', overflowY: 'auto' }}>
        {results.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#666' }}>
            No results found for &quot;{query}&quot;.
          </div>
        ) : (
          results.map((item, idx) => {
            const isSel = idx === selectedIdx;
            return (
              <div
                key={item.id}
                onClick={() => handleActivate(item)}
                onMouseEnter={() => setSelectedIdx(idx)}
                style={{
                  background: isSel ? '#000080' : 'transparent',
                  color: isSel ? '#ffffff' : '#000000',
                padding: '6px 8px',
                borderBottom: '1px solid #eee',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div>
                <strong>[{item.category}]</strong> {item.title}
                <div style={{ fontSize: '10px', color: isSel ? '#e0e0e0' : '#555' }}>{item.detail}</div>
              </div>
              <span style={{ color: isSel ? '#ffffff' : '#0a246a', fontSize: '10px' }}>Open →</span>
            </div>
            );
          })
        )}
      </div>
    </div>
  );
};
