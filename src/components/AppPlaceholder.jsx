import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { GitHubIcon, ContactBotIcon } from './Icons';

export const AppPlaceholder = ({ appId }) => {
  const { profile, projects, additionalProjects } = portfolioData;

  if (appId === 'contact') {
    return (
      <div style={{ padding: '14px', fontFamily: '"MS Sans Serif", Tahoma, sans-serif', fontSize: '11px', color: '#000', height: '100%', overflowY: 'auto' }}>
        <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#0a246a', marginBottom: '8px' }}>
          Address Book — {profile.name}
        </div>
        <div className="win-border-inset" style={{ backgroundColor: '#fff', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div><strong>Role:</strong> {profile.headline}</div>
          <div><strong>Location:</strong> {profile.location}</div>
          <div><strong>Email:</strong> <a href={`mailto:${profile.email}`} style={{ color: '#0000ff' }}>{profile.email}</a></div>
          <div><strong>Phone:</strong> {profile.phone}</div>
          <div><strong>LinkedIn:</strong> <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: '#0000ff' }}>{profile.linkedin}</a></div>
          <div><strong>GitHub:</strong> <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0000ff' }}>{profile.githubUrl}</a></div>
          <div><strong>Portfolio:</strong> <a href={profile.portfolio} target="_blank" rel="noopener noreferrer" style={{ color: '#0000ff' }}>{profile.portfolio}</a></div>
        </div>
      </div>
    );
  }

  if (appId === 'githubExplorer') {
    return (
      <div style={{ padding: '12px', fontFamily: '"MS Sans Serif", Tahoma, sans-serif', fontSize: '11px', color: '#000', height: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 'bold', fontSize: '12px', color: '#0a246a' }}>
            GitHub Explorer — @{profile.githubUsername}
          </span>
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="win-border-outset" style={{ padding: '3px 8px', backgroundColor: '#d4d0c8', color: '#000', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <GitHubIcon size={14} color="#000" />
            <span>Open Profile</span>
          </a>
        </div>
        <div className="win-border-inset" style={{ flexGrow: 1, backgroundColor: '#fff', padding: '8px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[...projects, ...additionalProjects].map(repo => (
            <div key={repo.id} style={{ borderBottom: '1px solid #d4d0c8', paddingBottom: '6px' }}>
              <div style={{ fontWeight: 'bold', color: '#0a246a' }}>{repo.shortTitle || repo.title}</div>
              <div style={{ fontSize: '10px', color: '#555', margin: '2px 0' }}>{repo.stack.join(' • ')}</div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                {repo.github && (
                  <a href={repo.github} target="_blank" rel="noopener noreferrer" style={{ color: '#0000ff' }}>Repository</a>
                )}
                {(repo.live || repo.website) && (
                  <a href={repo.live || repo.website} target="_blank" rel="noopener noreferrer" style={{ color: '#0000ff' }}>Live Link</a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '14px', fontFamily: '"MS Sans Serif", Tahoma, sans-serif', fontSize: '11px', color: '#000', height: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <ContactBotIcon size={32} />
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#0a246a' }}>Persona AI — Portfolio Assistant</div>
          <div style={{ fontSize: '10px', color: '#555' }}>Foundation registered in App Registry (Phase 1)</div>
        </div>
      </div>
      <div className="win-border-inset" style={{ flexGrow: 1, backgroundColor: '#fff', padding: '10px', lineHeight: '1.5' }}>
        Persona AI is registered and ready for Phase 5 backend/streaming integration. It will answer questions about {profile.name}&apos;s skills, projects, experience, and navigate Portfolio OS applications.
      </div>
    </div>
  );
};
