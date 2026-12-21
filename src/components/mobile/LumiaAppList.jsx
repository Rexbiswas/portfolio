import React, { useState, useMemo, useRef } from 'react';
import { Search, X, Pin, PinOff } from 'lucide-react';
import { getMobileRegistryApps } from '../../registry/appRegistry';
import { useLumiaStore } from '../../system/mobile/lumiaStore';
import { MetroAppIcon } from './MetroAppIcon';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const LumiaAppList = ({ onOpenApp, searchInputRef }) => {
  const [query, setQuery] = useState('');
  const [showJumpGrid, setShowJumpGrid] = useState(false);
  const containerRef = useRef(null);

  const tiles = useLumiaStore((s) => s.tiles);
  const pinApp = useLumiaStore((s) => s.pinApp);
  const unpinApp = useLumiaStore((s) => s.unpinApp);

  // Dynamically derive all mobile-compatible applications from centralized appRegistry
  const registeredApps = useMemo(() => {
    return getMobileRegistryApps()
      .map((app) => {
        const displayName = app.mobileName || (app.desktopLabel || app.title.split('—')[0].trim()).replace(/\.exe$/i, '').trim();
        const firstChar = displayName.charAt(0).toUpperCase();
        const letter = /[A-Z]/.test(firstChar) ? firstChar : '#';
        return {
          id: app.id,
          name: displayName,
          fullTitle: app.title,
          description: app.description || app.category || 'Application',
          category: app.category || 'System',
          mobileSupport: app.mobileSupport,
          letter,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const pinnedSet = useMemo(() => new Set(tiles.map((t) => t.appId)), [tiles]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return registeredApps;
    return registeredApps.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        (app.fullTitle || '').toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q)
    );
  }, [query, registeredApps]);

  const groupedByLetter = useMemo(() => {
    const map = {};
    filteredApps.forEach((app) => {
      if (!map[app.letter]) map[app.letter] = [];
      map[app.letter].push(app);
    });
    return map;
  }, [filteredApps]);

  const activeLetters = useMemo(() => new Set(Object.keys(groupedByLetter)), [groupedByLetter]);

  const jumpToLetter = (letter) => {
    setShowJumpGrid(false);
    const el = document.getElementById(`lumia-app-letter-${letter}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="lumia-applist-container" ref={containerRef}>
      <div className="lumia-search-box">
        <Search size={16} />
        <input
          id="lumia-search-input"
          ref={searchInputRef}
          type="search"
          className="lumia-search-input"
          placeholder="Search all apps..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search installed applications"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 4 }}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {filteredApps.length === 0 ? (
        <div className="lumia-card" style={{ marginTop: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 500 }}>No matching applications</div>
          <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 4 }}>
            No registered Portfolio OS applications matched &ldquo;{query}&rdquo;.
          </div>
        </div>
      ) : (
        Object.keys(groupedByLetter)
          .sort()
          .map((letter) => (
            <section key={letter} id={`lumia-app-letter-${letter}`}>
              <button
                type="button"
                className="lumia-letter-header"
                onClick={() => setShowJumpGrid(true)}
                aria-label={`Jump to letter, currently ${letter}`}
              >
                {letter}
              </button>

              {groupedByLetter[letter].map((app) => {
                const isPinned = pinnedSet.has(app.id);
                return (
                  <div key={app.id} className="lumia-app-row">
                    <button
                      type="button"
                      className="lumia-app-launch-btn"
                      onClick={() => onOpenApp(app.id)}
                    >
                      <div className="lumia-app-icon-tile">
                        <MetroAppIcon appId={app.id} size={22} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="lumia-app-label">{app.name}</div>
                        <div className="lumia-app-sub">{app.category}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      className="lumia-pin-toggle-btn"
                      onClick={() => (isPinned ? unpinApp(app.id) : pinApp(app.id))}
                      aria-label={isPinned ? `Unpin ${app.name} from Start` : `Pin ${app.name} to Start`}
                      title={isPinned ? 'Unpin from Start' : 'Pin to Start'}
                    >
                      {isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                    </button>
                  </div>
                );
              })}
            </section>
          ))
      )}

      {showJumpGrid && (
        <div
          className="lumia-jump-overlay"
          role="dialog"
          aria-label="Alphabetical jump navigation"
          onClick={() => setShowJumpGrid(false)}
        >
          {ALPHABET.map((letter) => (
            <button
              key={letter}
              type="button"
              className="lumia-jump-cell"
              disabled={!activeLetters.has(letter)}
              onClick={(e) => {
                e.stopPropagation();
                jumpToLetter(letter);
              }}
            >
              {letter}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
