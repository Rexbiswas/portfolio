import React, { useState, useMemo, useEffect } from 'react';
import { GitHubIcon } from './Icons';
import { projectsData } from '../data/projectsData';
import { notify, useStore } from '../store';
import { Win98Select } from './os/Win98Select';

const VIEW_STORAGE_KEY = 'portfolio_projects_view_v1';

export const ProjectShowcase = () => {
  const openWindow = useStore((s) => s.openWindow);
  const allProjects = projectsData.all;
  const [selectedProjectId, setSelectedProjectId] = useState(allProjects[0]?.id || 'syncode');
  const [search, setSearch] = useState('');
  const [techFilter, setTechFilter] = useState('All');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'name'
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem(VIEW_STORAGE_KEY) || 'details';
    } catch {
      return 'details';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
    } catch {
      // Ignore
    }
  }, [viewMode]);

  const techOptions = useMemo(() => {
    const set = new Set();
    allProjects.forEach((p) => (p.stack || []).forEach((s) => set.add(s)));
    return ['All', ...Array.from(set).sort()];
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allProjects.filter((p) => {
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        (p.stack || []).some((s) => s.toLowerCase().includes(q));
      const matchTech = techFilter === 'All' || (p.stack || []).includes(techFilter);
      return matchSearch && matchTech;
    });
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [allProjects, search, techFilter, sortBy]);

  const selectedProject =
    filteredProjects.find((p) => p.id === selectedProjectId) || filteredProjects[0] || allProjects[0];

  const handleCopyUrl = (url) => {
    if (!url) return;
    navigator.clipboard?.writeText(url).catch(() => {});
    notify({ type: 'info', title: 'Projects.exe', message: `Copied URL: ${url}` });
  };

  const handleExportProject = (p) => {
    if (!p) return;
    const text = `${p.title}\nStack: ${(p.stack || []).join(', ')}\n${p.desc}\nLive: ${p.live || 'N/A'}\nGitHub: ${p.github || 'N/A'}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    notify({ type: 'success', title: 'Projects.exe', message: `Exported "${p.shortTitle || p.title}" details to clipboard.` });
  };

  return (
    <div className="project-showcase-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '6px', backgroundColor: 'var(--win-bg, #d4d0c8)', fontFamily: '"MS Sans Serif", Tahoma, sans-serif', color: 'var(--win-text, #000)', gap: '6px' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects or tech stack..."
          className="win-border-inset"
          style={{ flex: 1, minWidth: '140px', padding: '2px 6px', background: '#fff', color: '#000', fontSize: '11px' }}
        />
        <Win98Select
          value={techFilter}
          onChange={(e) => setTechFilter(e.target.value)}
          aria-label="Filter by technology"
          style={{ minWidth: 115 }}
        >
          {techOptions.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Win98Select>
        <Win98Select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort projects"
          style={{ minWidth: 115 }}
        >
          <option value="default">Default Order</option>
          <option value="name">Sort by Name</option>
        </Win98Select>
        <Win98Select
          value={viewMode}
          onChange={(e) => setViewMode(e.target.value)}
          aria-label="Project view mode"
          style={{ minWidth: 110 }}
        >
          <option value="details">Details View</option>
          <option value="grid">Grid View</option>
          <option value="list">List View</option>
        </Win98Select>
      </div>

      {viewMode !== 'details' ? (
        <div className="win-border-inset" style={{ flex: 1, background: '#fff', color: '#000', overflowY: 'auto', padding: '10px', display: viewMode === 'grid' ? 'grid' : 'flex', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', flexDirection: 'column', gap: '8px' }}>
          {filteredProjects.map((p) => (
            <div
              key={p.id}
              onClick={() => { setSelectedProjectId(p.id); setViewMode('details'); }}
              className="win-border-outset"
              style={{ padding: '8px', background: '#f8f7f3', cursor: 'pointer' }}
            >
              <div style={{ fontWeight: 'bold', color: '#0a246a', fontSize: '12px' }}>{p.shortTitle || p.title}</div>
              <div style={{ fontSize: '10px', color: '#444', marginTop: '2px' }}>{(p.stack || []).join(', ')}</div>
              <div style={{ fontSize: '11px', marginTop: '4px' }}>{p.desc}</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flex: 1, gap: '6px', minHeight: 0 }}>
          {/* Left Listbox */}
          <div className="win-border-inset" style={{ width: '185px', backgroundColor: '#ffffff', overflowY: 'auto', padding: '2px', flexShrink: 0 }}>
            {filteredProjects.map((p) => {
              const isSelected = p.id === selectedProject?.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  style={{
                    padding: '5px 8px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? '#0a246a' : 'transparent',
                    color: isSelected ? '#ffffff' : '#000000',
                    marginBottom: '1px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={p.title}
                >
                  📁 {p.shortTitle || p.title}
                </div>
              );
            })}
          </div>

          {/* Right Details */}
          <div className="win-border-inset" style={{ flex: 1, backgroundColor: '#ffffff', color: '#000', overflowY: 'auto', padding: '14px' }}>
            {selectedProject ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ borderBottom: '1px solid #808080', paddingBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                  <div>
                    <h2 style={{ fontSize: '15px', color: '#0a246a', margin: 0 }}>{selectedProject.title}</h2>
                    <div style={{ fontSize: '10px', color: '#555' }}>
                      Category: {selectedProject.category} • Status: {selectedProject.status}
                    </div>
                  </div>
                  <button type="button" className="win-border-outset" style={{ padding: '2px 8px', fontSize: '10px', cursor: 'pointer' }} onClick={() => handleExportProject(selectedProject)}>
                    Export Info
                  </button>
                </div>

                <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5 }}>{selectedProject.desc}</p>

                <div style={{ fontSize: '11px' }}>
                  <strong>Tech Stack:</strong> {(selectedProject.stack || []).join(', ')}
                </div>

                {selectedProject.highlights && (
                  <ul style={{ margin: '0 0 0 18px', padding: 0, fontSize: '11px', lineHeight: 1.45 }}>
                    {selectedProject.highlights.map((h, idx) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ul>
                )}

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                  {selectedProject.live && (
                    <a href={selectedProject.live} target="_blank" rel="noreferrer" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', textDecoration: 'none', color: '#000', background: '#d4d0c8' }}>
                      Open Live Site
                    </a>
                  )}
                  {selectedProject.github && (
                    <a href={selectedProject.github} target="_blank" rel="noreferrer" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', textDecoration: 'none', color: '#000', background: '#d4d0c8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <GitHubIcon size={13} /> GitHub Repo
                    </a>
                  )}
                  {(selectedProject.live || selectedProject.github) && (
                    <button type="button" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer' }} onClick={() => handleCopyUrl(selectedProject.live || selectedProject.github)}>
                      Copy URL
                    </button>
                  )}
                  <button type="button" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer' }} onClick={() => openWindow('skills')}>
                    Related Skills
                  </button>
                  <button type="button" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer' }} onClick={() => openWindow('orianAI')}>
                    Ask Persona AI
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ color: '#666' }}>No matching projects.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
