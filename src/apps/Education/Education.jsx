import React, { useState, useMemo } from 'react';
import { educationData } from '../../data/educationData';
import { notify } from '../../store';

export const Education = () => {
  const [search, setSearch] = useState('');
  const [filterKind, setFilterKind] = useState('all'); // 'all' | 'education' | 'certification'

  const entries = useMemo(() => {
    const edu = educationData.education.map((e) => ({
      id: e.id,
      kind: 'education',
      title: e.degree,
      org: e.institution,
      period: e.period,
      details: 'Academic Qualification',
    }));
    const certs = educationData.certifications.map((c) => ({
      id: c.id,
      kind: 'certification',
      title: c.title,
      org: c.issuer,
      period: c.date,
      details: `Skills: ${c.skills.join(', ')}`,
    }));
    const all = [...edu, ...certs];
    const q = search.trim().toLowerCase();
    return all.filter((item) => {
      if (filterKind !== 'all' && item.kind !== filterKind) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.org.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q)
      );
    });
  }, [search, filterKind]);

  const handleExport = () => {
    const text = entries
      .map((e) => `${e.title}\n${e.org} (${e.period})\n${e.details}`)
      .join('\n\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    notify({ type: 'success', title: 'Education.exe', message: 'Education & certifications copied to clipboard.' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', background: 'var(--win-bg, #d4d0c8)', fontSize: '11px' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search institution, degree, or certification..."
          className="win-border-inset"
          style={{ flex: 1, minWidth: '160px', padding: '3px 6px', background: '#fff', color: '#000' }}
        />
        <select
          value={filterKind}
          onChange={(e) => setFilterKind(e.target.value)}
          className="win-border-inset"
          style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
        >
          <option value="all">All</option>
          <option value="education">Education</option>
          <option value="certification">Certifications</option>
        </select>
        <button type="button" className="win-border-outset" style={{ padding: '3px 8px', cursor: 'pointer' }} onClick={handleExport}>
          Export
        </button>
        <button type="button" className="win-border-outset" style={{ padding: '3px 8px', cursor: 'pointer' }} onClick={() => window.print()}>
          Print
        </button>
      </div>

      <div className="win-border-inset" style={{ flex: 1, background: '#fff', color: '#000', overflowY: 'auto', padding: '12px' }}>
        {entries.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#666' }}>
            No matching education or certification records.
          </div>
        ) : (
          entries.map((item) => (
            <div
              key={item.id}
              style={{
                borderLeft: `3px solid ${item.kind === 'education' ? '#0a246a' : '#008080'}`,
                padding: '6px 10px',
                marginBottom: '10px',
                background: '#fafafa',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ color: '#0a246a', fontSize: '12px' }}>{item.title}</span>
                <span style={{ color: '#444' }}>{item.period}</span>
              </div>
              <div style={{ fontWeight: 'bold', marginTop: '2px' }}>{item.org}</div>
              <div style={{ color: '#444', marginTop: '2px' }}>{item.details}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
