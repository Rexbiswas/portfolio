import React, { useState, useEffect } from 'react';
import { DownloadIcon } from './Icons';
import { portfolioData } from '../data/portfolioData';
import { notify } from '../store';

const buildResumeLines = () => {
  const { profile, professionalSummary, experience, projects, additionalProjects, technicalSkills, education, certifications } = portfolioData;
  return [
    { type: 'title', text: profile.name },
    { type: 'subtitle', text: profile.headline || profile.role },
    { type: 'meta', text: `${profile.location} • ${profile.email} • ${profile.phone}` },
    { type: 'links', text: `GitHub: ${profile.githubUrl} | LinkedIn: ${profile.linkedin}` },
    { type: 'heading', text: 'PROFESSIONAL SUMMARY' },
    { type: 'body', text: professionalSummary },
    { type: 'heading', text: 'TECHNICAL SKILLS' },
    ...technicalSkills.map((cat) => ({ type: 'bullet', label: `${cat.category}:`, text: cat.items.join(', ') })),
    { type: 'heading', text: 'EXPERIENCE' },
    ...experience.flatMap((exp) => [
      { type: 'subheading', text: `${exp.role} — ${exp.company}`, right: exp.period },
      ...exp.points.map((pt) => ({ type: 'bullet', text: pt })),
    ]),
    { type: 'heading', text: 'SELECTED PROJECTS' },
    ...projects.flatMap((p, idx) => [
      { type: 'subheading', text: `${idx + 1}. ${p.title}`, right: p.live ? 'Live' : '' },
      { type: 'italic', text: `Stack: ${p.stack.join(', ')}` },
      { type: 'body', text: p.desc },
      ...p.highlights.map((h) => ({ type: 'bullet', text: h })),
    ]),
    ...(additionalProjects || []).flatMap((p) => [
      { type: 'heading', text: 'ADDITIONAL PROJECTS' },
      { type: 'subheading', text: p.title },
      { type: 'italic', text: `Package: ${p.packageName} (${p.installCmd})` },
      { type: 'body', text: p.desc },
      ...p.highlights.map((h) => ({ type: 'bullet', text: h })),
    ]),
    { type: 'heading', text: 'EDUCATION' },
    ...education.map((ed) => ({ type: 'subheading', text: `${ed.institution} — ${ed.degree}`, right: ed.period })),
    { type: 'heading', text: 'CERTIFICATIONS' },
    ...certifications.map((c) => ({ type: 'bullet', label: `${c.title}:`, text: `${c.issuer} (${c.date}) • ${c.skills.join(', ')}` })),
  ];
};

const RESUME_BLOCKS = buildResumeLines();
const TOTAL_CHARS = RESUME_BLOCKS.reduce((sum, b) => sum + (b.label ? b.label.length + 1 : 0) + b.text.length, 0);

export const ResumeViewer = () => {
  const [charBudget, setCharBudget] = useState(0);
  const [zoom, setZoom] = useState(() => {
    try {
      return Number(localStorage.getItem('portfolio_resume_zoom_v1')) || 100;
    } catch {
      return 100;
    }
  });
  const [search, setSearch] = useState('');
  const { profile, resume } = portfolioData;

  useEffect(() => {
    try {
      localStorage.setItem('portfolio_resume_zoom_v1', String(zoom));
    } catch {
      // Ignore
    }
  }, [zoom]);

  useEffect(() => {
    setCharBudget(0);
    let rafId = 0;
    const start = performance.now();
    const charsPerSecond = 120;

    const step = (now) => {
      const elapsedSec = (now - start) / 1000;
      const nextCount = Math.min(TOTAL_CHARS, Math.max(12, Math.floor(elapsedSec * charsPerSecond)));
      setCharBudget(nextCount);
      if (nextCount < TOTAL_CHARS) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = resume.pdfPath;
    link.download = resume.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify({ type: 'success', title: 'Resume.exe', message: `Downloading ${resume.fileName}` });
  };

  let remaining = charBudget;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: '"MS Sans Serif", Tahoma, sans-serif' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 8px',
          backgroundColor: 'var(--win-bg, #d4d0c8)',
          borderBottom: '1px solid var(--win-border-shadow, #808080)',
        }}
      >
        <button
          type="button"
          onClick={handleDownload}
          className="win-border-outset"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            backgroundColor: 'var(--win-bg, #d4d0c8)',
            color: 'var(--win-text, #000)',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 'bold',
          }}
        >
          <DownloadIcon size={15} color="#000" />
          <span>Download PDF</span>
        </button>
        <button
          type="button"
          onClick={() => setCharBudget(TOTAL_CHARS)}
          className="win-border-outset"
          style={{
            padding: '4px 10px',
            backgroundColor: 'var(--win-bg, #d4d0c8)',
            color: 'var(--win-text, #000)',
            cursor: 'pointer',
            fontSize: '11px',
          }}
        >
          Skip Typing
        </button>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(profile.email).catch(() => {});
            notify({ type: 'info', title: 'Resume.exe', message: `Copied ${profile.email}` });
          }}
          className="win-border-outset"
          style={{
            padding: '4px 10px',
            backgroundColor: 'var(--win-bg, #d4d0c8)',
            color: 'var(--win-text, #000)',
            cursor: 'pointer',
            fontSize: '11px',
          }}
        >
          Copy Email
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(75, z - 10))}
          className="win-border-outset"
          style={{ padding: '4px 8px', backgroundColor: 'var(--win-bg, #d4d0c8)', color: 'var(--win-text, #000)', cursor: 'pointer', fontSize: '11px' }}
        >
          -
        </button>
        <span style={{ fontSize: '11px', minWidth: '38px', textAlign: 'center' }}>{zoom}%</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(140, z + 10))}
          className="win-border-outset"
          style={{ padding: '4px 8px', backgroundColor: 'var(--win-bg, #d4d0c8)', color: 'var(--win-text, #000)', cursor: 'pointer', fontSize: '11px' }}
        >
          +
        </button>
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCharBudget(TOTAL_CHARS); }}
          placeholder="Search CV..."
          className="win-border-inset"
          style={{ width: '115px', padding: '2px 5px', background: '#fff', color: '#000', fontSize: '11px' }}
        />
        <button
          type="button"
          onClick={() => window.print()}
          className="win-border-outset"
          style={{ padding: '4px 8px', backgroundColor: 'var(--win-bg, #d4d0c8)', color: 'var(--win-text, #000)', cursor: 'pointer', fontSize: '11px' }}
        >
          Print
        </button>
        <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#444' }}>
          {resume.fileName}
        </span>
      </div>

      {/* Formatted Typewriting Document Body */}
      <div
        className="window-content-pane win-border-inset"
        style={{
          flex: 1,
          backgroundColor: '#e8e8e8',
          overflowY: 'auto',
          padding: '16px',
        }}
      >
        <div
          style={{
            maxWidth: '760px',
            margin: '0 auto',
            backgroundColor: '#ffffff',
            color: '#111111',
            padding: '28px 34px',
            border: '1px solid #c0c0c0',
            boxShadow: '2px 2px 6px rgba(0,0,0,0.12)',
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: `${Math.round(13 * (zoom / 100))}px`,
            lineHeight: 1.55,
            userSelect: 'text',
            minHeight: '500px',
          }}
        >
          {RESUME_BLOCKS.filter((b) => !search.trim() || `${b.label || ''} ${b.text}`.toLowerCase().includes(search.trim().toLowerCase())).map((block, idx) => {
            if (remaining <= 0) return null;
            const fullLen = (block.label ? block.label.length + 1 : 0) + block.text.length;
            const take = Math.min(remaining, fullLen);
            const isActiveCursor = remaining <= fullLen && charBudget < TOTAL_CHARS;
            remaining -= take;

            const visibleLabel = block.label ? block.label.slice(0, take) : '';
            const textTake = Math.max(0, take - (block.label ? block.label.length + 1 : 0));
            const visibleText = block.text.slice(0, textTake);
            const cursor = isActiveCursor ? '▌' : '';

            if (block.type === 'title') {
              return (
                <h1 key={idx} style={{ textAlign: 'center', fontSize: '22px', margin: 0, color: '#0a246a', fontFamily: 'Tahoma, sans-serif' }}>
                  {visibleText}{cursor}
                </h1>
              );
            }
            if (block.type === 'subtitle') {
              return (
                <div key={idx} style={{ textAlign: 'center', fontSize: '13px', fontWeight: 'bold', color: '#333', marginTop: '3px', fontFamily: 'Tahoma, sans-serif' }}>
                  {visibleText}{cursor}
                </div>
              );
            }
            if (block.type === 'meta') {
              return (
                <div key={idx} style={{ textAlign: 'center', fontSize: '11.5px', color: '#444', marginTop: '5px', fontFamily: 'Tahoma, sans-serif' }}>
                  {visibleText}{cursor}
                </div>
              );
            }
            if (block.type === 'links') {
              return (
                <div key={idx} style={{ textAlign: 'center', fontSize: '11px', color: '#0a246a', borderBottom: '2px solid #0a246a', paddingBottom: '10px', marginBottom: '14px', fontFamily: 'Tahoma, sans-serif' }}>
                  {visibleText}{cursor}
                </div>
              );
            }
            if (block.type === 'heading') {
              return (
                <h2 key={idx} style={{ fontSize: '12.5px', fontFamily: 'Tahoma, sans-serif', letterSpacing: '0.8px', color: '#0a246a', borderBottom: '1px solid #b0b8c8', paddingBottom: '2px', margin: '14px 0 6px 0' }}>
                  {visibleText}{cursor}
                </h2>
              );
            }
            if (block.type === 'subheading') {
              return (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: '6px' }}>
                  <span>{visibleText}{cursor}</span>
                  {block.right && textTake === block.text.length && <span style={{ color: '#444', fontWeight: 'normal' }}>{block.right}</span>}
                </div>
              );
            }
            if (block.type === 'italic') {
              return (
                <div key={idx} style={{ fontSize: '11.5px', color: '#444', fontStyle: 'italic', marginBottom: '2px' }}>
                  {visibleText}{cursor}
                </div>
              );
            }
            if (block.type === 'bullet') {
              return (
                <div key={idx} style={{ paddingLeft: '14px', marginBottom: '2px' }}>
                  • {visibleLabel && <strong>{visibleLabel} </strong>}{visibleText}{cursor}
                </div>
              );
            }
            return (
              <p key={idx} style={{ margin: '2px 0 6px 0', textAlign: 'justify' }}>
                {visibleText}{cursor}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
};
