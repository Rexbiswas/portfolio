import React, { useState, useRef, useEffect } from 'react';
import { portfolioData } from '../data/portfolioData';
import { SKILLS_DASHBOARD_CATEGORIES } from '../data/skillsData';
import { useStore, retroAlert, notify } from '../store';
import { FxBackIcon, FxForwardIcon, FxReloadIcon, FxHomeIcon, FileTextIcon } from './Icons';
import './Skills.css';

const TOTAL_SEGMENTS = 16;

export const Skills = () => {
  const closeWindow = useStore((s) => s.closeWindow);
  const pinnedApps = useStore((s) => s.pinnedApps || []);
  const pinApp = useStore((s) => s.pinApp);
  const unpinApp = useStore((s) => s.unpinApp);

  const [history, setHistory] = useState(['frontend']);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [selectedSkillName, setSelectedSkillName] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [largeText, setLargeText] = useState(false);
  const [showPercentages, setShowPercentages] = useState(true);
  const [statusState, setStatusState] = useState('Done'); // 'Done' | 'Loading...'
  const [activityStep, setActivityStep] = useState(-1);
  const reloadTimerRef = useRef(null);

  const activeCategoryId = history[historyIdx] || 'frontend';
  const activeCategory =
    SKILLS_DASHBOARD_CATEGORIES.find((c) => c.id === activeCategoryId) ||
    SKILLS_DASHBOARD_CATEGORIES[0];

  const isPinned = pinnedApps.includes('skills');
  const addressText = activeCategoryId === 'frontend' && historyIdx === 0 ? 'about:skills' : activeCategory.address;

  useEffect(() => {
    const closeMenus = () => setOpenMenu(null);
    window.addEventListener('click', closeMenus);
    return () => {
      window.removeEventListener('click', closeMenus);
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

  const handleReload = () => {
    if (reloadTimerRef.current) clearInterval(reloadTimerRef.current);
    setStatusState('Loading...');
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

  const selectedSkill = activeCategory.skills.find((s) => s.name === selectedSkillName) || null;

  return (
    <div className="win98-skills-browser" onClick={() => setOpenMenu(null)}>
      {/* 1. Classic Menu Bar */}
      <div className="win98-skills-menubar" role="menubar" aria-label="Browser Menu Bar">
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

      {/* 2. Classic Navigation Toolbar */}
      <div className="win98-skills-toolbar" role="toolbar" aria-label="Browser Navigation">
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleBack}
          disabled={historyIdx === 0}
          aria-label="Back"
        >
          <FxBackIcon size={14} color={historyIdx === 0 ? '#808080' : '#000080'} />
          <span>Back</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleForward}
          disabled={historyIdx >= history.length - 1}
          aria-label="Forward"
        >
          <FxForwardIcon size={14} color={historyIdx >= history.length - 1 ? '#808080' : '#000080'} />
          <span>Forward</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleReload}
          aria-label="Reload"
        >
          <FxReloadIcon size={14} color="#000080" />
          <span>Reload</span>
        </button>
        <button
          type="button"
          className="win98-skills-nav-btn"
          onClick={handleHome}
          aria-label="Home"
        >
          <FxHomeIcon size={14} color="#000080" />
          <span>Home</span>
        </button>
      </div>

      {/* 3. Classic Address Bar */}
      <div className="win98-skills-address-row">
        <span style={{ color: '#404040' }}>Address</span>
        <div className="win98-skills-address-box">
          <FileTextIcon size={13} />
          <span className="win98-skills-address-text" aria-label="Current page address">
            {addressText}
          </span>
        </div>
      </div>

      {/* 4. Skills Dashboard Viewport */}
      <div className={`win98-skills-viewport ${largeText ? 'text-large' : ''}`}>
        {/* Retro Header */}
        <header className="win98-skills-header">
          <div className="win98-skills-badge" aria-hidden="true">R</div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: largeText ? '16px' : '14px', color: '#000080' }}>
              {portfolioData.profile.name}
            </h2>
            <div style={{ fontWeight: 'bold', color: '#333333', marginTop: '1px' }}>
              Technical Skills &amp; Capabilities
            </div>
            <p style={{ margin: '4px 0 0', color: '#404040', lineHeight: 1.35 }}>
              {portfolioData.professionalSummary}
            </p>
          </div>
        </header>

        {/* Category Tabs */}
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {activeCategory.skills.map((skill) => {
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
              })}
            </div>
            {selectedSkill && (
              <div
                style={{
                  marginTop: '8px',
                  padding: '5px 8px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #808080',
                  fontSize: '10px',
                }}
              >
                <strong>Selected:</strong> {selectedSkill.name} — {selectedSkill.type} (Self-assessed CV focus: {selectedSkill.level}%)
              </div>
            )}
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

          <div style={{ fontSize: '10px', color: '#555555' }}>
            Note: Progress bars show self-assessed CV familiarity estimates, not certified benchmark scores.
          </div>
        </div>
      </div>

      {/* 5. Windows 98 Browser Status Bar */}
      <div className="win98-skills-statusbar" role="status" aria-live="polite">
        <div className="win98-skills-status-pane" style={{ flex: 1 }}>
          {statusState}
        </div>
        <div className="win98-skills-status-pane" style={{ minWidth: '125px' }}>
          Local intranet zone
        </div>
        <div className="win98-skills-activity" aria-label="Activity meter">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`win98-skills-act-cell ${activityStep === i ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
