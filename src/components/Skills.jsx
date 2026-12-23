import React, { useState, useRef, useEffect } from 'react';
import { portfolioData } from '../data/portfolioData';
import { SKILLS_DASHBOARD_CATEGORIES } from '../data/skillsData';
import { useStore, retroAlert, notify } from '../store';
import { FxBackIcon, FxForwardIcon, FxReloadIcon, FxHomeIcon, FileTextIcon, RetroGlobeIcon, FolderIcon } from './Icons';
import './Skills.css';

const TOTAL_SEGMENTS = 16;

const Win98FlagThrobber = () => (
  <svg width="20" height="16" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ shapeRendering: 'crispEdges' }}>
    <rect x="3" y="2" width="6" height="5" fill="#ff3b1f" />
    <rect x="10" y="2" width="6" height="5" fill="#4cb848" />
    <rect x="3" y="8" width="6" height="5" fill="#00a2e8" />
    <rect x="10" y="8" width="6" height="5" fill="#ffd200" />
  </svg>
);

export const Skills = () => {
  const closeWindow = useStore((s) => s.closeWindow);
  const openWindow = useStore((s) => s.openWindow);
  const pinnedApps = useStore((s) => s.pinnedApps || []);
  const pinApp = useStore((s) => s.pinApp);
  const unpinApp = useStore((s) => s.unpinApp);

  const [history, setHistory] = useState(['frontend']);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [selectedSkillName, setSelectedSkillName] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [showAddressMenu, setShowAddressMenu] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [largeText, setLargeText] = useState(false);
  const [showPercentages, setShowPercentages] = useState(true);
  const [statusState, setStatusState] = useState('Done');
  const [activityStep, setActivityStep] = useState(-1);
  const reloadTimerRef = useRef(null);
  const viewportRef = useRef(null);

  const activeCategoryId = history[historyIdx] || 'frontend';
  const activeCategory =
    SKILLS_DASHBOARD_CATEGORIES.find((c) => c.id === activeCategoryId) ||
    SKILLS_DASHBOARD_CATEGORIES[0];

  const isPinned = pinnedApps.includes('skills');
  const addressText = activeCategoryId === 'frontend' ? 'about:skills' : activeCategory.address;

  useEffect(() => {
    const closeMenus = () => {
      setOpenMenu(null);
      setShowAddressMenu(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setShowAddressMenu(false);
      }
    };
    window.addEventListener('click', closeMenus);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', closeMenus);
      window.removeEventListener('keydown', onKeyDown);
      if (reloadTimerRef.current) clearInterval(reloadTimerRef.current);
    };
  }, []);

  const navigateCategory = (catId) => {
    if (catId === activeCategoryId) return;
    const nextHist = [...history.slice(0, historyIdx + 1), catId];
    setHistory(nextHist);
    setHistoryIdx(nextHist.length - 1);
    setSelectedSkillName(null);
  };

  const handleBack = () => {
    if (historyIdx > 0) {
      setHistoryIdx((idx) => idx - 1);
      setSelectedSkillName(null);
    }
  };

  const handleForward = () => {
    if (historyIdx < history.length - 1) {
      setHistoryIdx((idx) => idx + 1);
      setSelectedSkillName(null);
    }
  };

  const handleHome = () => {
    navigateCategory('frontend');
  };

  const handleStop = () => {
    if (reloadTimerRef.current) {
      clearInterval(reloadTimerRef.current);
      reloadTimerRef.current = null;
      setActivityStep(-1);
      setStatusState('Done');
    }
  };

  const handleReload = () => {
    if (reloadTimerRef.current) clearInterval(reloadTimerRef.current);
    setStatusState('Opening page about:skills...');
    let step = 0;
    setActivityStep(0);
    reloadTimerRef.current = setInterval(() => {
      step += 1;
      if (step >= 5) {
        clearInterval(reloadTimerRef.current);
        reloadTimerRef.current = null;
        setActivityStep(-1);
        setStatusState('Done');
      } else {
        setActivityStep(step);
      }
    }, 70);
  };

  const handleSelectAll = () => {
    if (!viewportRef.current || typeof window === 'undefined') return;
    const range = document.createRange();
    range.selectNodeContents(viewportRef.current);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const handleCopySkill = () => {
    const target = activeCategory.skills.find((s) => s.name === selectedSkillName);
    const text = target
      ? `${target.name} (${target.type}) — ${activeCategory.label}`
      : `${activeCategory.label}: ${activeCategory.skills.map((s) => s.name).join(', ')}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    notify({ type: 'info', title: 'Skills Dashboard', message: 'Copied skill details to clipboard.' });
  };

  const handleTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = SKILLS_DASHBOARD_CATEGORIES[(idx + 1) % SKILLS_DASHBOARD_CATEGORIES.length];
      navigateCategory(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        SKILLS_DASHBOARD_CATEGORIES[
          (idx - 1 + SKILLS_DASHBOARD_CATEGORIES.length) % SKILLS_DASHBOARD_CATEGORIES.length
        ];
      navigateCategory(prev.id);
    }
  };

  const q = filterQuery.trim().toLowerCase();
  const visibleSkills = q
    ? activeCategory.skills.filter(
        (s) => s.name.toLowerCase().includes(q) || s.type.toLowerCase().includes(q)
      )
    : activeCategory.skills;

  const selectedSkill = activeCategory.skills.find((s) => s.name === selectedSkillName) || null;

  return (
    <div
      className="win98-skills-browser"
      onClick={() => {
        setOpenMenu(null);
        setShowAddressMenu(false);
      }}
    >
      {/* 1. Classic IE5 Menu Bar + Windows Flag Throbber */}
      <div className="win98-skills-menubar-row">
        <div className="win98-skills-menubar" role="menubar" aria-label="Browser Menu Bar">
          <div className="win98-ie-grabber" aria-hidden="true" />
          {[
            {
              id: 'file',
              label: (
                <>
                  <u>F</u>ile
                </>
              ),
              items: [
                { label: 'Refresh', action: handleReload },
                { sep: true },
                { label: 'Close', action: () => closeWindow('skills') },
              ],
            },
            {
              id: 'edit',
              label: (
                <>
                  <u>E</u>dit
                </>
              ),
              items: [
                { label: 'Select All', action: handleSelectAll },
                { label: selectedSkill ? 'Copy Selected Skill' : 'Copy Category Skills', action: handleCopySkill },
              ],
            },
            {
              id: 'view',
              label: (
                <>
                  <u>V</u>iew
                </>
              ),
              items: [
                { label: 'Refresh', action: handleReload },
                { sep: true },
                { label: `${showSearchBar ? '✓ ' : ''}Search Bar`, action: () => setShowSearchBar((p) => !p) },
                { label: `${largeText ? '✓ ' : ''}Large Text`, action: () => setLargeText((p) => !p) },
                { label: `${showPercentages ? '✓ ' : ''}Show Estimates (%)`, action: () => setShowPercentages((p) => !p) },
              ],
            },
            {
              id: 'favorites',
              label: (
                <>
                  F<u>a</u>vorites
                </>
              ),
              items: [
                {
                  label: isPinned ? 'Remove Skills from Quick Launch' : 'Pin Skills to Quick Launch',
                  action: () => (isPinned ? unpinApp('skills') : pinApp('skills')),
                },
              ],
            },
            {
              id: 'tools',
              label: (
                <>
                  <u>T</u>ools
                </>
              ),
              items: SKILLS_DASHBOARD_CATEGORIES.map((c) => ({
                label: `${c.id === activeCategoryId ? '• ' : ''}${c.label} Skills`,
                action: () => navigateCategory(c.id),
              })),
            },
            {
              id: 'help',
              label: (
                <>
                  <u>H</u>elp
                </>
              ),
              items: [
                {
                  label: 'About Skills Dashboard',
                  action: () =>
                    retroAlert({
                      title: 'About Skills Dashboard',
                      message:
                        'about:skills — Local Portfolio OS Skills Viewer for Rishi Biswas. Progress bars represent self-assessed CV focus levels.',
                      iconType: 'info',
                    }),
                },
              ],
            },
          ].map((menu) => (
            <div key={menu.id} style={{ position: 'relative' }}>
              <button
                type="button"
                className={`win98-skills-menu-trigger ${openMenu === menu.id ? 'open' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenu((prev) => (prev === menu.id ? null : menu.id));
                }}
              >
                {menu.label}
              </button>
              {openMenu === menu.id && (
                <div className="win98-skills-dropdown" onClick={(e) => e.stopPropagation()}>
                  {menu.items.map((item, idx) =>
                    item.sep ? (
                      <div key={`sep-${idx}`} className="win98-skills-dropdown-sep" />
                    ) : (
                      <button
                        key={item.label}
                        type="button"
                        className="win98-skills-dropdown-item"
                        onClick={() => {
                          setOpenMenu(null);
                          item.action();
                        }}
                      >
                        <span>{item.label}</span>
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={`win98-ie-throbber ${activityStep >= 0 ? 'spinning' : ''}`} aria-hidden="true">
          <Win98FlagThrobber />
        </div>
      </div>

      {/* 2. Classic IE5 Navigation Toolbar (Icon above Label) */}
      <div className="win98-skills-toolbar" role="toolbar" aria-label="Browser Navigation">
        <div className="win98-ie-grabber" aria-hidden="true" style={{ height: 28 }} />
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleBack}
          disabled={historyIdx === 0}
          aria-label="Back"
        >
          <FxBackIcon size={15} color={historyIdx === 0 ? '#808080' : '#000080'} />
          <span>Back</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleForward}
          disabled={historyIdx >= history.length - 1}
          aria-label="Forward"
        >
          <FxForwardIcon size={15} color={historyIdx >= history.length - 1 ? '#808080' : '#000080'} />
          <span>Forward</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleStop}
          disabled={activityStep < 0}
          aria-label="Stop"
        >
          <span style={{ fontSize: 13, lineHeight: '15px', fontWeight: 'bold', color: activityStep < 0 ? '#808080' : '#800000' }}>✕</span>
          <span>Stop</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleReload}
          aria-label="Refresh"
        >
          <FxReloadIcon size={15} color="#000080" />
          <span>Refresh</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleHome}
          aria-label="Home"
        >
          <FxHomeIcon size={15} color="#000080" />
          <span>Home</span>
        </button>

        <div className="win98-skills-toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          className={`win98-skills-nav-btn ${showSearchBar ? 'active' : ''}`}
          onClick={() => setShowSearchBar((p) => !p)}
          aria-label="Search Skills"
        >
          <span style={{ fontSize: 13, lineHeight: '15px', fontWeight: 'bold', color: '#000080' }}>🔎</span>
          <span>Search</span>
        </button>
        <button
          type="button"
          className={`win98-skills-nav-btn ${isPinned ? 'active' : ''}`}
          onClick={() => (isPinned ? unpinApp('skills') : pinApp('skills'))}
          aria-label="Favorites"
        >
          <FolderIcon size={15} />
          <span>Favorites</span>
        </button>
      </div>

      {/* 3. Classic IE5 Address Bar */}
      <div className="win98-skills-address-row">
        <div className="win98-ie-grabber" aria-hidden="true" />
        <span style={{ color: '#404040' }}>Address</span>
        <div className="win98-skills-address-box" onClick={(e) => e.stopPropagation()}>
          <FileTextIcon size={13} />
          <span className="win98-skills-address-text" aria-label="Current page address">
            {addressText}
          </span>
          <button
            type="button"
            className="win98-address-combo-btn"
            aria-label="Select skills section address"
            onClick={() => setShowAddressMenu((p) => !p)}
          >
            ▼
          </button>
          {showAddressMenu && (
            <div className="win98-skills-dropdown" style={{ left: -2, right: -2, minWidth: '100%' }}>
              {SKILLS_DASHBOARD_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="win98-skills-dropdown-item"
                  onClick={() => {
                    setShowAddressMenu(false);
                    navigateCategory(c.id);
                  }}
                >
                  <span>{c.id === 'frontend' ? 'about:skills' : c.address}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="win98-address-go-btn" onClick={handleReload}>
          <span style={{ color: '#008000', fontWeight: 'bold' }}>➔</span>
          <span>Go</span>
        </button>
      </div>

      {showSearchBar && (
        <div className="win98-skills-subbar">
          <span>Find skill:</span>
          <input
            type="text"
            className="win98-skills-search-input"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter skills in current category..."
          />
          {filterQuery && (
            <button type="button" className="win98-dialog-btn" style={{ minWidth: 50, padding: '2px 6px' }} onClick={() => setFilterQuery('')}>
              Clear
            </button>
          )}
        </div>
      )}

      {/* 4. Skills Dashboard Viewport */}
      <div ref={viewportRef} className={`win98-skills-viewport ${largeText ? 'text-large' : ''}`}>
        <header className="win98-skills-header">
          <div className="win98-skills-badge" aria-hidden="true">R</div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: largeText ? '16px' : '14px', color: '#000080' }}>
              {portfolioData.profile.name}
            </h2>
            <div style={{ fontWeight: 'bold', color: '#000000', marginTop: '1px' }}>
              Technical Skills &amp; Capabilities
            </div>
            <p style={{ margin: '4px 0 0', color: '#333333', lineHeight: 1.35 }}>
              {portfolioData.professionalSummary}
            </p>
          </div>
        </header>

        {/* Authentic Windows 98 Property-Sheet Tabs */}
        <div className="win98-skills-tabs" role="tablist" aria-label="Skill Categories">
          {SKILLS_DASHBOARD_CATEGORIES.map((cat, idx) => {
            const isActive = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`win98-skills-tab ${isActive ? 'active' : ''}`}
                onClick={() => navigateCategory(cat.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="win98-skills-tabpanel" role="tabpanel" aria-label={activeCategory.label}>
          {/* Skill Group Box */}
          <fieldset className="win98-skills-fieldset">
            <legend>{activeCategory.legend}</legend>
            <div className="win98-skills-listbox">
              {visibleSkills.length === 0 ? (
                <div style={{ padding: '6px', color: '#555555' }}>No matching skills in {activeCategory.label}.</div>
              ) : (
                visibleSkills.map((skill) => {
                  const isSelected = selectedSkillName === skill.name;
                  const filledCount = Math.round((skill.level / 100) * TOTAL_SEGMENTS);
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      className={`win98-skill-row ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedSkillName(isSelected ? null : skill.name)}
                      aria-pressed={isSelected}
                    >
                      <span className="win98-skill-name">{skill.name}</span>
                      <span className="win98-skill-meter-wrap">
                        <span
                          className="win98-skill-segments"
                          role="progressbar"
                          aria-label={`${skill.name} familiarity`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={skill.level}
                        >
                          {Array.from({ length: TOTAL_SEGMENTS }).map((_, i) => (
                            <span
                              key={i}
                              className={`win98-skill-seg ${i < filledCount ? 'filled' : ''}`}
                            />
                          ))}
                        </span>
                        {showPercentages && (
                          <span style={{ minWidth: '30px', textAlign: 'right' }}>{skill.level}%</span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
            {selectedSkill && (() => {
              const needle = selectedSkill.name.toLowerCase().replace(/\s+es6\+|\s+\d+(\.\d+)?/g, '').trim();
              const relatedProjects = [
                ...(portfolioData.projects || []),
                ...(portfolioData.additionalProjects || []),
              ].filter((p) =>
                (p.stack || []).some((st) => {
                  const sLower = st.toLowerCase();
                  return sLower.includes(needle) || needle.includes(sLower);
                })
              );
              return (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '6px 8px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #808080',
                    fontSize: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div>
                    <strong>Selected:</strong> {selectedSkill.name} — {selectedSkill.type} (Self-assessed CV focus: {selectedSkill.level}%)
                  </div>
                  {relatedProjects.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                      <strong>Used in:</strong>
                      {relatedProjects.map((rp) => (
                        <button
                          key={rp.id}
                          type="button"
                          className="win98-dialog-btn"
                          style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '10px' }}
                          onClick={() => openWindow('projectShowcase')}
                        >
                          {rp.shortTitle || rp.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </fieldset>

          {/* Core Capabilities Group Box */}
          <fieldset className="win98-skills-fieldset">
            <legend>Core Capabilities</legend>
            <ul className="win98-cap-list">
              {activeCategory.capabilities.map((cap, idx) => (
                <li key={idx} className="win98-cap-item">
                  <span className="win98-cap-check" aria-hidden="true">✓</span>
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </fieldset>

          <div className="win98-dialog-actions">
            <button type="button" className="win98-dialog-btn" onClick={handleCopySkill}>
              Copy
            </button>
            <button type="button" className="win98-dialog-btn" onClick={() => openWindow('projectShowcase')}>
              Projects...
            </button>
            <button type="button" className="win98-dialog-btn default" onClick={() => closeWindow('skills')}>
              Close
            </button>
          </div>
        </div>
      </div>

      {/* 5. Classic IE5 Browser Status Bar */}
      <div className="win98-skills-statusbar" role="status" aria-live="polite">
        <div className="win98-skills-status-pane" style={{ flex: 1 }}>
          <FileTextIcon size={12} />
          <span>{statusState}</span>
        </div>
        <div className="win98-skills-activity" aria-label="Activity meter">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`win98-skills-act-cell ${activityStep === i ? 'active' : ''}`}
            />
          ))}
        </div>
        <div className="win98-skills-status-pane" style={{ minWidth: '125px' }}>
          <RetroGlobeIcon size={13} />
          <span>Local intranet</span>
        </div>
      </div>
    </div>
  );
};
