import React, { useState, useMemo } from 'react';
import { useStore, notify } from '../store';
import { portfolioData } from '../data/portfolioData';

export const Experience = () => {
  const { openWindow } = useStore();
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const all = [
      ...portfolioData.experience.map((e) => ({ ...e, kind: 'experience' })),
      ...portfolioData.education.map((ed) => ({
        id: ed.id,
        role: ed.degree,
        company: ed.institution,
        period: ed.period,
        location: 'India',
        tech: [],
        points: [],
        kind: 'education',
      })),
      ...portfolioData.certifications.map((cert) => ({
        id: cert.id,
        role: cert.title,
        company: cert.issuer,
        period: cert.date,
        location: 'Online',
        tech: cert.skills,
        points: [`Verified Skills: ${cert.skills.join(', ')}`],
        kind: 'certification',
      })),
    ];
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (i) =>
        i.role.toLowerCase().includes(q) ||
        i.company.toLowerCase().includes(q) ||
        (i.points || []).some((p) => p.toLowerCase().includes(q))
    );
  }, [search]);

  const [selectedId, setSelectedId] = useState(items[0]?.id || 'freelance-insd');
  const selected = items.find((item) => item.id === selectedId) || items[0];

  const handleExport = () => {
    if (!selected) return;
    const text = `${selected.role} — ${selected.company} (${selected.period})\n${(selected.points || []).join('\n')}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    notify({ type: 'success', title: 'Experience.exe', message: 'Copied experience details.' });
  };

  return (
    <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', height: '100%', fontFamily: '"MS Sans Serif", Tahoma, sans-serif', color: 'var(--win-text, #000)', gap: '8px' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search role, organization, or responsibilities..."
          className="win-border-inset"
          style={{ flex: 1, padding: '3px 6px', background: '#fff', color: '#000', fontSize: '11px' }}
        />
        <button type="button" className="win-border-outset" style={{ padding: '3px 8px', fontSize: '11px', cursor: 'pointer' }} onClick={handleExport}>
          Export
        </button>
        <button type="button" className="win-border-outset" style={{ padding: '3px 8px', fontSize: '11px', cursor: 'pointer' }} onClick={() => window.print()}>
          Print
        </button>
      </div>

      {/* Main Split Content */}
      <div style={{ display: 'flex', flexGrow: 1, gap: '10px', minHeight: 0, overflow: 'hidden' }}>
        {/* Left List */}
        <div className="win-border-inset" style={{ width: '190px', backgroundColor: '#fff', overflowY: 'auto', padding: '4px', flexShrink: 0 }}>
          {items.map((item) => {
            const isSelected = item.id === selected?.id;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                style={{
                  padding: '6px 8px',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? '#000080' : 'transparent',
                  color: isSelected ? '#ffffff' : '#000000',
                  borderRadius: '2px',
                  marginBottom: '3px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  fontSize: '11px',
                }}
              >
                <strong style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.role}</strong>
                <span style={{ fontSize: '9px', opacity: isSelected ? 0.9 : 0.6 }}>{item.company}</span>
              </div>
            );
          })}
        </div>

        {/* Right Details Panel */}
        <div className="win-border-inset" style={{ flexGrow: 1, backgroundColor: '#ffffff', color: '#000', overflowY: 'auto', padding: '12px' }}>
          {selected ? (
            <>
              <div style={{ borderBottom: '1px solid #808080', paddingBottom: '8px', marginBottom: '10px' }}>
                <h2 style={{ fontSize: '15px', color: '#0a246a', margin: '0 0 4px 0', fontWeight: 'bold' }}>{selected.role}</h2>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'bold', color: '#333', gap: '8px', flexWrap: 'wrap' }}>
                  <span>{selected.company}</span>
                  <span>{selected.period}</span>
                </div>
                <div style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>
                  Location: {selected.location}
                </div>
              </div>

              {selected.tech && selected.tech.length > 0 && (
                <div style={{ fontSize: '11px', marginBottom: '8px' }}>
                  <strong>Technologies:</strong> {selected.tech.join(', ')}
                </div>
              )}

              {selected.points && selected.points.length > 0 && (
                <ul style={{ margin: '0 0 12px 18px', padding: 0, fontSize: '11px', lineHeight: 1.5 }}>
                  {selected.points.map((pt, i) => (
                    <li key={i} style={{ marginBottom: '4px' }}>{pt}</li>
                  ))}
                </ul>
              )}

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button type="button" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer' }} onClick={() => openWindow('projectShowcase')}>
                  View Related Projects
                </button>
                <button type="button" className="win-border-outset" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer' }} onClick={() => openWindow('education')}>
                  Open Education.exe
                </button>
              </div>
            </>
          ) : (
            <div style={{ color: '#666' }}>No matching records.</div>
          )}
        </div>
      </div>
    </div>
  );
};
