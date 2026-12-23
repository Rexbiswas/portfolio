import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { portfolioData } from '../data/portfolioData';

export const AboutMe = () => {
  const customContent = useStore((s) => s.windows.aboutMe?.content);
  const openWindow = useStore((s) => s.openWindow);
  const { profile, professionalSummary, education, certifications } = portfolioData;
  const defaultText = `${profile.name} | ${profile.role}\n${profile.location} | ${profile.email} | ${profile.phone}\n\nSUMMARY\n${professionalSummary}\n\nEDUCATION\n${education.map(e => `• ${e.institution} — ${e.degree} (${e.period})`).join('\n')}\n\nCERTIFICATIONS\n${certifications.map(c => `• ${c.title} — ${c.issuer} (${c.date})`).join('\n')}`;
  const fullText = customContent !== undefined && customContent !== null ? customContent : defaultText;

  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    setCharCount(0);
    let rafId = 0;
    const start = performance.now();
    const charsPerSecond = 75;

    const step = (now) => {
      const elapsedSec = (now - start) / 1000;
      const nextCount = Math.min(fullText.length, Math.max(1, Math.floor(elapsedSec * charsPerSecond)));
      setCharCount(nextCount);
      if (nextCount < fullText.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [fullText]);

  const displayedText = fullText.slice(0, charCount);
  const isTyping = charCount < fullText.length;
  const isDefaultAboutMe = customContent === undefined || customContent === null;

  return (
    <div className="window-content-pane win-border-inset" style={{ height: '100%', display: 'flex', backgroundColor: '#ffffff', overflow: 'hidden' }}>
      {/* Profile Sidebar */}
      {isDefaultAboutMe && (
        <div style={{
          width: '124px',
          flexShrink: 0,
          backgroundColor: '#ece9d8',
          borderRight: '2px solid #808080',
          padding: '12px 8px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          boxSizing: 'border-box'
        }}>
          <div style={{
            width: '94px',
            height: '94px',
            border: '2px solid #808080',
            borderTopColor: '#404040',
            borderLeftColor: '#404040',
            borderBottomColor: '#ffffff',
            borderRightColor: '#ffffff',
            overflow: 'hidden',
            backgroundColor: '#000000',
            boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)',
            borderRadius: '2px'
          }}>
            <img
              src={profile.avatar}
              alt={profile.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div style={{ textAlign: 'center', fontFamily: '"MS Sans Serif", Tahoma, sans-serif' }}>
            <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#000080', lineHeight: '1.2' }}>{profile.name}</div>
            <div style={{ fontSize: '10px', color: '#555555', marginTop: '3px' }}>{profile.role}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', marginTop: '4px' }}>
            <button type="button" className="win-border-outset" style={{ padding: '2px 4px', fontSize: '10px', cursor: 'pointer', background: '#d4d0c8', color: '#000' }} onClick={() => openWindow('resume')}>
              Resume.exe
            </button>
            <button type="button" className="win-border-outset" style={{ padding: '2px 4px', fontSize: '10px', cursor: 'pointer', background: '#d4d0c8', color: '#000' }} onClick={() => openWindow('projectShowcase')}>
              Projects
            </button>
            <button type="button" className="win-border-outset" style={{ padding: '2px 4px', fontSize: '10px', cursor: 'pointer', background: '#d4d0c8', color: '#000' }} onClick={() => openWindow('contact')}>
              Contact.exe
            </button>
            <button type="button" className="win-border-outset" style={{ padding: '2px 4px', fontSize: '10px', cursor: 'pointer', background: '#d4d0c8', color: '#000' }} onClick={() => openWindow('githubExplorer')}>
              GitHub
            </button>
          </div>
        </div>
      )}

      {/* Notepad Text Content */}
      <div style={{ flexGrow: 1, height: '100%' }}>
        <textarea
          className="notepad-textarea"
          readOnly
          value={isTyping ? `${displayedText}▌` : displayedText}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            outline: 'none',
            padding: '10px',
            margin: 0,
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            lineHeight: '1.5',
            resize: 'none',
            backgroundColor: '#ffffff',
            color: '#000000',
            boxSizing: 'border-box',
            userSelect: 'text',
            cursor: 'text'
          }}
        />
      </div>
    </div>
  );
};
