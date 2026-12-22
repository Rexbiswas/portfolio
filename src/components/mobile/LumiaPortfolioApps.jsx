import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  ExternalLink,
  Copy,
  Check,
  Send,
  Star,
  GitFork,
  Search,
} from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { SKILLS_DASHBOARD_CATEGORIES } from '../../data/skillsData';
import { fetchGitHubData, readGitHubCache } from '../../services/githubService';
import { validateContactForm, submitContactMessage } from '../../apps/contact/contactService';
import { MetroAppIcon } from './MetroAppIcon';

export const MobileAboutMeApp = ({ onOpenApp }) => {
  const { profile, professionalSummary, socialLinks } = portfolioData;
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="lumia-card">
        <div className="lumia-app-kicker">{profile.location}</div>
        <h2 style={{ margin: '4px 0', fontSize: 22, fontWeight: 300 }}>{profile.name}</h2>
        <div style={{ fontSize: 13, color: 'var(--lumia-text-muted)', marginBottom: 10 }}>
          {profile.headline}
        </div>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{professionalSummary}</p>
      </div>

      <div className="lumia-card">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Direct Links</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="lumia-metro-btn" onClick={copyEmail}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied Email' : profile.email}
          </button>
          <a
            href={socialLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="lumia-metro-btn"
            style={{ textDecoration: 'none' }}
          >
            LinkedIn <ExternalLink size={12} />
          </a>
          <a
            href={socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="lumia-metro-btn"
            style={{ textDecoration: 'none' }}
          >
            GitHub <ExternalLink size={12} />
          </a>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="lumia-metro-btn primary" onClick={() => onOpenApp('resume')}>
          View Resume
        </button>
        <button type="button" className="lumia-metro-btn" onClick={() => onOpenApp('projectShowcase')}>
          Browse Projects
        </button>
      </div>
    </div>
  );
};

export const MobileResumeApp = () => {
  const { profile, professionalSummary, technicalSkills, experience, projects, education, certifications, resume } =
    portfolioData;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <a
          href={resume.pdfPath}
          download={resume.fileName}
          className="lumia-metro-btn primary"
          style={{ textDecoration: 'none' }}
        >
          <Download size={14} /> Download PDF
        </a>
        <a
          href={resume.pdfPath}
          target="_blank"
          rel="noopener noreferrer"
          className="lumia-metro-btn"
          style={{ textDecoration: 'none' }}
        >
          Open PDF <ExternalLink size={12} />
        </a>
      </div>

      <div className="lumia-card">
        <div style={{ fontSize: 18, fontWeight: 500 }}>{profile.name}</div>
        <div style={{ fontSize: 13, color: 'var(--lumia-accent)', marginBottom: 6 }}>
          {profile.headline}
        </div>
        <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
          {profile.location} · {profile.email} · {profile.phone}
        </div>
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">SUMMARY</div>
        <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5 }}>{professionalSummary}</p>
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">EXPERIENCE</div>
        {experience.map((exp) => (
          <div key={exp.id} style={{ marginTop: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{exp.role}</div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginBottom: 4 }}>
              {exp.company} · {exp.period}
            </div>
            <ul style={{ margin: '4px 0 0 18px', padding: 0, fontSize: 12, lineHeight: 1.45 }}>
              {(exp.points || []).map((r, i) => (
                <li key={i} style={{ marginBottom: 3 }}>{r}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">KEY PROJECTS</div>
        {projects.map((p) => (
          <div key={p.id} style={{ marginTop: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{p.title}</div>
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>{p.desc}</div>
          </div>
        ))}
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">SKILLS</div>
        {technicalSkills.map((cat) => (
          <div key={cat.id} style={{ marginTop: 6, fontSize: 12 }}>
            <strong>{cat.category}:</strong>{' '}
            <span style={{ color: 'var(--lumia-text-muted)' }}>
              {(cat.items || []).join(', ')}
            </span>
          </div>
        ))}
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">EDUCATION & CERTIFICATIONS</div>
        {education.map((ed) => (
          <div key={ed.id} style={{ marginTop: 6, fontSize: 13 }}>
            <strong>{ed.degree}</strong> — {ed.institution} ({ed.period})
          </div>
        ))}
        {certifications.map((c) => (
          <div key={c.id} style={{ marginTop: 4, fontSize: 12, color: 'var(--lumia-text-muted)' }}>
            {c.title} · {c.issuer} ({c.year})
          </div>
        ))}
      </div>
    </div>
  );
};

export const MobileProjectsApp = () => {
  const allProjects = useMemo(
    () => [...portfolioData.projects, ...portfolioData.additionalProjects],
    []
  );
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const filtered = allProjects.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      (p.desc || '').toLowerCase().includes(q) ||
      (p.stack || []).some((s) => s.toLowerCase().includes(q))
    );
  });

  const selected = allProjects.find((p) => p.id === selectedId);

  if (selected) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button type="button" className="lumia-metro-btn" onClick={() => setSelectedId(null)}>
          ← All Projects
        </button>
        <div className="lumia-card">
          <div className="lumia-app-kicker">
            {selected.category} · {selected.status}
          </div>
          <h2 style={{ margin: '4px 0 8px', fontSize: 22, fontWeight: 400 }}>{selected.title}</h2>
          <p style={{ margin: '0 0 10px', fontSize: 13, lineHeight: 1.5 }}>{selected.desc}</p>
          {selected.highlights?.length > 0 && (
            <ul style={{ margin: '0 0 10px 18px', padding: 0, fontSize: 12, lineHeight: 1.45 }}>
              {selected.highlights.map((h, i) => (
                <li key={i} style={{ marginBottom: 4 }}>{h}</li>
              ))}
            </ul>
          )}
          <div>
            {(selected.stack || []).map((t) => (
              <span key={t} className="lumia-tag">{t}</span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {(selected.live || selected.website) && (
              <a
                href={selected.live || selected.website}
                target="_blank"
                rel="noopener noreferrer"
                className="lumia-metro-btn primary"
                style={{ textDecoration: 'none' }}
              >
                Open Live <ExternalLink size={12} />
              </a>
            )}
            {selected.github && (
              <a
                href={selected.github}
                target="_blank"
                rel="noopener noreferrer"
                className="lumia-metro-btn"
                style={{ textDecoration: 'none' }}
              >
                GitHub <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="lumia-search-box">
        <Search size={15} />
        <input
          type="search"
          className="lumia-search-input"
          placeholder="Filter projects or tech..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {filtered.map((p) => (
        <div key={p.id} className="lumia-card">
          <div className="lumia-app-kicker">{p.category}</div>
          <h3 style={{ margin: '4px 0', fontSize: 17, fontWeight: 500 }}>{p.title}</h3>
          <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--lumia-text-muted)' }}>
            {p.desc}
          </p>
          <button
            type="button"
            className="lumia-metro-btn primary"
            onClick={() => setSelectedId(p.id)}
          >
            Inspect Project
          </button>
        </div>
      ))}
    </div>
  );
};

export const MobileSkillsApp = () => {
  const [categoryId, setCategoryId] = useState('frontend');
  const [selectedSkill, setSelectedSkill] = useState(null);
  const active =
    SKILLS_DASHBOARD_CATEGORIES.find((c) => c.id === categoryId) ||
    SKILLS_DASHBOARD_CATEGORIES[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {SKILLS_DASHBOARD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`lumia-metro-btn ${categoryId === cat.id ? 'primary' : ''}`}
            onClick={() => {
              setCategoryId(cat.id);
              setSelectedSkill(null);
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">{active.legend}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {active.skills.map((skill) => {
            const isSelected = selectedSkill === skill.name;
            return (
              <button
                key={skill.name}
                type="button"
                className="lumia-tag"
                onClick={() => setSelectedSkill(isSelected ? null : skill.name)}
                style={{
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--lumia-accent)' : undefined,
                  color: isSelected ? '#ffffff' : undefined,
                }}
              >
                {skill.name}
              </button>
            );
          })}
        </div>
        {selectedSkill && (
          <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 8 }}>
            {selectedSkill} · {active.skills.find((s) => s.name === selectedSkill)?.type}
          </div>
        )}
      </div>

      <div className="lumia-card">
        <div className="lumia-app-kicker">CORE CAPABILITIES</div>
        <ul style={{ margin: '6px 0 0 18px', padding: 0, fontSize: 13, lineHeight: 1.45 }}>
          {active.capabilities.map((cap, idx) => (
            <li key={idx} style={{ marginBottom: 4 }}>{cap}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const MobileExperienceApp = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {portfolioData.experience.map((exp) => (
      <div key={exp.id} className="lumia-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <div
            style={{
              width: 44,
              height: 44,
              backgroundColor: 'var(--lumia-accent)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <MetroAppIcon appId="experience" size={24} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="lumia-app-kicker">{exp.period}</div>
            <h3 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 500 }}>{exp.role}</h3>
          </div>
        </div>
        <div style={{ fontSize: 13, color: 'var(--lumia-text-muted)', marginBottom: 8 }}>
          {exp.company} · {exp.location}
        </div>
        <ul style={{ margin: '0 0 8px 18px', padding: 0, fontSize: 13, lineHeight: 1.45 }}>
          {(exp.points || []).map((item, i) => (
            <li key={i} style={{ marginBottom: 4 }}>{item}</li>
          ))}
        </ul>
        <div>
          {(exp.tech || []).map((t) => (
            <span key={t} className="lumia-tag">{t}</span>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const MobileEducationApp = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {portfolioData.education.map((ed) => (
      <div key={ed.id} className="lumia-card">
        <div className="lumia-app-kicker">{ed.period}</div>
        <h3 style={{ margin: '4px 0 2px', fontSize: 18, fontWeight: 500 }}>{ed.degree}</h3>
        <div style={{ fontSize: 13, color: 'var(--lumia-text-muted)' }}>
          {ed.institution} · {ed.status}
        </div>
      </div>
    ))}
    <div className="lumia-card">
      <div className="lumia-app-kicker">CERTIFICATIONS</div>
      {portfolioData.certifications.map((c) => (
        <div key={c.id} style={{ marginTop: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{c.title}</div>
          <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
            {c.issuer} · {c.year}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const MobileContactApp = () => {
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateContactForm(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const res = await submitContactMessage(values);
    setStatus(res);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioData.profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="lumia-card">
        <div className="lumia-app-kicker">DIRECT CONTACT</div>
        <div style={{ fontSize: 14, marginTop: 6 }}>{portfolioData.profile.email}</div>
        <div style={{ fontSize: 13, color: 'var(--lumia-text-muted)', marginTop: 2 }}>
          {portfolioData.profile.phone}
        </div>
        <button type="button" className="lumia-metro-btn" style={{ marginTop: 8 }} onClick={copyEmail}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Email Copied' : 'Copy Email'}
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <input
            type="text"
            className="lumia-input"
            placeholder="Your Name"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
          />
          {errors.name && <div style={{ color: '#ff6b6b', fontSize: 11, marginTop: 3 }}>{errors.name}</div>}
        </div>
        <div>
          <input
            type="email"
            className="lumia-input"
            placeholder="Your Email"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
          {errors.email && <div style={{ color: '#ff6b6b', fontSize: 11, marginTop: 3 }}>{errors.email}</div>}
        </div>
        <div>
          <input
            type="text"
            className="lumia-input"
            placeholder="Subject"
            value={values.subject}
            onChange={(e) => setValues({ ...values, subject: e.target.value })}
          />
          {errors.subject && <div style={{ color: '#ff6b6b', fontSize: 11, marginTop: 3 }}>{errors.subject}</div>}
        </div>
        <div>
          <textarea
            rows={4}
            className="lumia-textarea"
            placeholder="Message"
            value={values.message}
            onChange={(e) => setValues({ ...values, message: e.target.value })}
          />
          {errors.message && <div style={{ color: '#ff6b6b', fontSize: 11, marginTop: 3 }}>{errors.message}</div>}
        </div>
        <button type="submit" className="lumia-metro-btn primary">
          <Send size={14} /> Open Email Client (Mailto)
        </button>
        {status && (
          <div className="lumia-card" style={{ marginTop: 4, fontSize: 12 }}>
            {status.message}
          </div>
        )}
      </form>
    </div>
  );
};

export const MobileGitHubApp = () => {
  const [state, setState] = useState({
    loading: true,
    error: null,
    profile: null,
    repos: [],
    fromCache: false,
    cachedAt: null,
  });

  const loadData = async (forceRefresh = false) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchGitHubData({ forceRefresh });
      setState({
        loading: false,
        error: null,
        profile: result.profile,
        repos: result.repos || [],
        fromCache: Boolean(result.fromCache),
        cachedAt: result.cachedAt || null,
      });
    } catch (err) {
      const cached = readGitHubCache();
      setState({
        loading: false,
        error: err?.message || 'Unable to load GitHub data.',
        profile: cached?.profile || null,
        repos: cached?.repos || [],
        fromCache: Boolean(cached),
        cachedAt: cached?.cachedAt || null,
      });
    }
  };

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => {
      loadData(true);
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
          {state.fromCache && state.cachedAt
            ? `Cached (${new Date(state.cachedAt).toLocaleTimeString()})`
            : 'Live GitHub API'}
        </span>
        <span style={{ fontSize: 12, color: 'var(--lumia-accent)' }}>
          {state.loading ? 'Syncing...' : '● Live'}
        </span>
      </div>

      {state.loading && <div className="lumia-card">Loading GitHub profile & repositories...</div>}

      {state.error && (
        <div className="lumia-card" style={{ borderLeftColor: '#e51400' }}>
          <div style={{ fontSize: 13 }}>{state.error}</div>
        </div>
      )}

      {state.profile && (
        <div className="lumia-card">
          <div style={{ fontSize: 18, fontWeight: 500 }}>
            {state.profile.name || state.profile.login}
          </div>
          <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', marginTop: 2 }}>
            @{state.profile.login} · {state.profile.public_repos} public repos ·{' '}
            {state.profile.followers} followers
          </div>
        </div>
      )}

      {state.repos.slice(0, 12).map((repo) => (
        <a
          key={repo.id}
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="lumia-card"
          style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
        >
          <div style={{ fontSize: 15, fontWeight: 500 }}>{repo.name}</div>
          {repo.description && (
            <div style={{ fontSize: 12, color: 'var(--lumia-text-muted)', margin: '4px 0' }}>
              {repo.description}
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--lumia-text-muted)', marginTop: 6 }}>
            {repo.language && <span>{repo.language}</span>}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Star size={11} /> {repo.stargazers_count}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <GitFork size={11} /> {repo.forks_count}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
};
