import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { ExternalLink, FileText, Mail, Code2, Briefcase, GraduationCap, Monitor } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { useHorizontalSwipe } from '../../hooks/useMobileGestures';
import { PIVOT_SECTIONS } from '../../hooks/useMobileNavigation';
import { LumiaStartScreen } from './LumiaStartScreen';
import { LumiaAppList } from './LumiaAppList';

const PortfolioPivotSection = ({ onOpenApp }) => {
  const allProjects = [...portfolioData.projects, ...portfolioData.additionalProjects];

  return (
    <div style={{ padding: '14px 16px 28px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="lumia-start-kicker">SELECTED WORK & SKILLS</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="lumia-metro-btn primary" onClick={() => onOpenApp('projectShowcase')}>
          All Projects ({allProjects.length})
        </button>
        <button type="button" className="lumia-metro-btn" onClick={() => onOpenApp('resume')}>
          <FileText size={14} /> Resume
        </button>
        <button type="button" className="lumia-metro-btn" onClick={() => onOpenApp('skills')}>
          <Code2 size={14} /> Skills
        </button>
      </div>

      {allProjects.map((project) => (
        <article key={project.id} className="lumia-card">
          <div style={{ fontSize: 11, color: 'var(--lumia-accent)', fontWeight: 600 }}>
            {project.category} · {project.status}
          </div>
          <h3 style={{ margin: '4px 0 6px', fontSize: 18, fontWeight: 400 }}>{project.title}</h3>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--lumia-text-muted)', lineHeight: 1.45 }}>
            {project.desc}
          </p>
          <div>
            {(project.stack || []).slice(0, 6).map((tech) => (
              <span key={tech} className="lumia-tag">
                {tech}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            {(project.live || project.website) && (
              <a
                href={project.live || project.website}
                target="_blank"
                rel="noopener noreferrer"
                className="lumia-metro-btn"
                style={{ textDecoration: 'none', minHeight: 32, padding: '4px 10px' }}
              >
                Live <ExternalLink size={12} />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="lumia-metro-btn"
                style={{ textDecoration: 'none', minHeight: 32, padding: '4px 10px' }}
              >
                GitHub <ExternalLink size={12} />
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
};

const AboutPivotSection = ({ onOpenApp, onSwitchToDesktop }) => {
  const { profile, professionalSummary, experience, education } = portfolioData;

  return (
    <div style={{ padding: '14px 16px 28px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="lumia-card">
        <div className="lumia-start-kicker">PROFILE</div>
        <h2 style={{ margin: '4px 0 2px', fontSize: 22, fontWeight: 300 }}>{profile.name}</h2>
        <div style={{ fontSize: 13, color: 'var(--lumia-accent)', marginBottom: 8 }}>{profile.headline}</div>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--lumia-text-muted)' }}>
          {professionalSummary}
        </p>
      </div>

      <div className="lumia-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          <Briefcase size={14} /> Experience
        </div>
        {experience.map((exp) => (
          <div key={exp.id}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{exp.role}</div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
              {exp.company} · {exp.period}
            </div>
          </div>
        ))}
      </div>

      <div className="lumia-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          <GraduationCap size={14} /> Education
        </div>
        {education.map((ed) => (
          <div key={ed.id} style={{ marginBottom: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{ed.degree}</div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
              {ed.institution} · {ed.period}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="lumia-metro-btn primary" onClick={() => onOpenApp('aboutMe')}>
          Open About Me
        </button>
        <button type="button" className="lumia-metro-btn" onClick={() => onOpenApp('contact')}>
          <Mail size={14} /> Contact
        </button>
        {onSwitchToDesktop && (
          <button type="button" className="lumia-metro-btn" onClick={onSwitchToDesktop}>
            <Monitor size={14} /> Windows 98 Desktop
          </button>
        )}
      </div>
    </div>
  );
};

export const LumiaPivotNavigation = ({
  activePivot,
  onSelectPivot,
  time,
  accentColor,
  reducedMotion,
  onOpenApp,
  searchInputRef,
  onSwitchToDesktop,
}) => {
  const tabRefs = useRef({});
  const currentIdx = PIVOT_SECTIONS.findIndex((s) => s.id === activePivot);

  useEffect(() => {
    const activeEl = tabRefs.current[activePivot];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [activePivot, reducedMotion]);

  const swipeHandlers = useHorizontalSwipe({
    onSwipeLeft: () => {
      const next = PIVOT_SECTIONS[currentIdx + 1];
      if (next) onSelectPivot(next.id);
    },
    onSwipeRight: () => {
      const prev = PIVOT_SECTIONS[currentIdx - 1];
      if (prev) onSelectPivot(prev.id);
    },
  });

  return (
    <div className="lumia-pivot-shell" {...swipeHandlers}>
      <nav className="lumia-pivot-header" aria-label="Lumia Pivot Sections">
        {PIVOT_SECTIONS.map((sec) => {
          const isActive = sec.id === activePivot;
          return (
            <button
              key={sec.id}
              ref={(el) => {
                tabRefs.current[sec.id] = el;
              }}
              type="button"
              className={`lumia-pivot-tab ${isActive ? 'active' : ''}`}
              onClick={() => onSelectPivot(sec.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              {sec.label.toUpperCase()}
            </button>
          );
        })}
      </nav>

      <div className="lumia-pivot-body">
        <AnimatePresence mode="wait">
          <Motion.div
            key={activePivot}
            initial={reducedMotion ? false : { opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -18 }}
            transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}
          >
            {activePivot === 'start' && (
              <LumiaStartScreen
                time={time}
                accentColor={accentColor}
                reducedMotion={reducedMotion}
                onOpenApp={onOpenApp}
                onGoToApps={() => onSelectPivot('apps')}
              />
            )}
            {activePivot === 'apps' && (
              <LumiaAppList onOpenApp={onOpenApp} searchInputRef={searchInputRef} />
            )}
            {activePivot === 'portfolio' && (
              <PortfolioPivotSection onOpenApp={onOpenApp} />
            )}
            {activePivot === 'about' && (
              <AboutPivotSection
                onOpenApp={onOpenApp}
                onSwitchToDesktop={onSwitchToDesktop}
              />
            )}
          </Motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
