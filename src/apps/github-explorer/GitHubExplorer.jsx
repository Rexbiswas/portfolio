import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { fetchGitHubData } from '../../services/githubService';
import { useStore, notify } from '../../store';
import { Win98Icon } from '../../components/os/Win98Icon';
import { SHORTCUT_SCOPES } from '../../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import './github-explorer.css';

export const GitHubExplorer = () => {
  const focusedWindow = useStore((s) => s.focusedWindow);
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cacheNotice, setCacheNotice] = useState(null);

  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updated'); // 'updated' | 'stars'
  const [selectedRepoId, setSelectedRepoId] = useState(null);
  const searchInputRef = useRef(null);

  const loadData = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    setCacheNotice(null);

    try {
      const result = await fetchGitHubData({ forceRefresh });
      setProfile(result.profile);
      setRepos(Array.isArray(result.repos) ? result.repos : []);

      if (result.warning) {
        setCacheNotice(`Cached (${new Date(result.cachedAt).toLocaleTimeString()}): ${result.warning}`);
        notify({ type: 'warning', title: 'GitHub Explorer', message: result.warning });
      } else if (forceRefresh) {
        notify({ type: 'success', title: 'GitHub Explorer', message: 'GitHub repositories refreshed.' });
      }
    } catch (err) {
      const msg = err.message || 'Failed to load GitHub data.';
      setError(msg);
      notify({ type: 'error', title: 'GitHub Explorer', message: msg });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => {
      loadData(true);
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [loadData]);

  useEffect(() => {
    const onMenuCmd = (e) => {
      if (e.detail?.appId !== 'githubExplorer') return;
      const cmd = e.detail.cmd;
      if (cmd === 'gh:refresh') loadData(true);
      else if (cmd === 'gh:sortUpdated') setSortBy('updated');
      else if (cmd === 'gh:sortStars') setSortBy('stars');
      else if (cmd === 'gh:focusSearch') { searchInputRef.current?.focus(); searchInputRef.current?.select(); }
      else if (cmd === 'gh:copyProfile' && profile?.html_url) {
        navigator.clipboard?.writeText(profile.html_url).catch(() => {});
        notify({ type: 'info', title: 'GitHub Explorer', message: 'Profile URL copied.' });
      }
    };
    window.addEventListener('portfolio_app_menu_cmd', onMenuCmd);
    return () => window.removeEventListener('portfolio_app_menu_cmd', onMenuCmd);
  }, [loadData, profile]);

  const languages = useMemo(() => {
    const set = new Set();
    repos.forEach((r) => {
      if (r.language) set.add(r.language);
    });
    return ['All', ...Array.from(set).sort()];
  }, [repos]);

  const filteredRepos = useMemo(() => {
    return repos
      .filter((r) => {
        const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase());
        const matchesLang = languageFilter === 'All' || r.language === languageFilter;
        return matchesSearch && matchesLang;
      })
      .sort((a, b) => {
        if (sortBy === 'stars') {
          return (b.stargazers_count || 0) - (a.stargazers_count || 0);
        }
        return new Date(b.updated_at) - new Date(a.updated_at);
      });
  }, [repos, search, languageFilter, sortBy]);

  const selectedRepo = useMemo(
    () => filteredRepos.find((r) => r.id === selectedRepoId) || filteredRepos[0] || null,
    [filteredRepos, selectedRepoId]
  );

  useKeyboardShortcuts(
    [
      {
        combo: 'Ctrl+F',
        scope: SHORTCUT_SCOPES.GITHUB_EXPLORER,
        allowInEditable: true,
        when: () => focusedWindow === 'githubExplorer',
        handler: () => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        },
        label: 'Search Repositories',
      },
      {
        combo: 'Ctrl+R',
        scope: SHORTCUT_SCOPES.GITHUB_EXPLORER,
        when: () => focusedWindow === 'githubExplorer',
        handler: () => loadData(true),
        label: 'Refresh GitHub Data',
      },
      {
        combo: 'ArrowDown',
        scope: SHORTCUT_SCOPES.GITHUB_EXPLORER,
        when: () => focusedWindow === 'githubExplorer' && filteredRepos.length > 0,
        handler: () => {
          const idx = filteredRepos.findIndex((r) => r.id === selectedRepo?.id);
          const next = filteredRepos[(idx + 1) % filteredRepos.length];
          if (next) setSelectedRepoId(next.id);
        },
      },
      {
        combo: 'ArrowUp',
        scope: SHORTCUT_SCOPES.GITHUB_EXPLORER,
        when: () => focusedWindow === 'githubExplorer' && filteredRepos.length > 0,
        handler: () => {
          const idx = filteredRepos.findIndex((r) => r.id === selectedRepo?.id);
          const prev = filteredRepos[(idx - 1 + filteredRepos.length) % filteredRepos.length];
          if (prev) setSelectedRepoId(prev.id);
        },
      },
      {
        combo: 'Enter',
        scope: SHORTCUT_SCOPES.GITHUB_EXPLORER,
        when: () => focusedWindow === 'githubExplorer' && Boolean(selectedRepo?.html_url),
        handler: () => window.open(selectedRepo.html_url, '_blank', 'noopener,noreferrer'),
      },
      {
        combo: 'Escape',
        scope: SHORTCUT_SCOPES.GITHUB_EXPLORER,
        allowInEditable: true,
        when: () => focusedWindow === 'githubExplorer' && search !== '',
        handler: () => setSearch(''),
      },
    ],
    [focusedWindow, filteredRepos, selectedRepo, search, loadData]
  );

  return (
    <div className="win98-gh">
      {/* Toolbar */}
      <div className="win98-gh-toolbar">
        <input
          ref={searchInputRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search repositories (Ctrl+F)..."
          className="win-border-inset win98-gh-search"
          aria-label="Search repositories"
        />
        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="win-border-inset win98-gh-select"
          aria-label="Filter by language"
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="win-border-inset win98-gh-select"
          aria-label="Sort repositories"
        >
          <option value="updated">Recently Updated</option>
          <option value="stars">Most Stars</option>
        </select>
        <span style={{ fontSize: '10px', color: '#006400', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
          {loading ? 'Syncing...' : '● Live'}
        </span>
      </div>

      {cacheNotice && (
        <div className="win98-gh-banner warning">{cacheNotice}</div>
      )}

      {error && !profile ? (
        <div className="win98-gh-error win-border-inset">
          <Win98Icon name="error" size={28} alt="Error" />
          <div className="win98-gh-error-text">{error}</div>
          <button type="button" onClick={() => loadData(true)} className="win-border-outset win98-gh-refresh">
            Retry
          </button>
        </div>
      ) : (
        <div className="win98-gh-body">
          {/* Profile Panel */}
          <div className="win98-gh-profile win-border-inset">
            {loading && !profile ? (
              <div className="win98-gh-skeleton-col">
                <div className="win98-gh-skel-avatar" />
                <div className="win98-gh-skel-line" />
                <div className="win98-gh-skel-line short" />
              </div>
            ) : profile ? (
              <>
                <img
                  src={profile.avatar_url}
                  alt={profile.login}
                  className="win98-gh-avatar"
                />
                <div className="win98-gh-fullname">{profile.name || profile.login}</div>
                <div className="win98-gh-username">@{profile.login}</div>
                {profile.bio && <p className="win98-gh-bio">{profile.bio}</p>}
                <div className="win98-gh-stats">
                  <div><strong>Followers:</strong> {profile.followers}</div>
                  <div><strong>Following:</strong> {profile.following}</div>
                  <div><strong>Public Repos:</strong> {profile.public_repos}</div>
                </div>
                <a
                  href={profile.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="win-border-outset win98-gh-profile-link"
                >
                  Open GitHub Profile
                </a>
              </>
            ) : null}
          </div>

          {/* Repository Panel */}
          <div className="win98-gh-repos win-border-inset">
            {loading && repos.length === 0 ? (
              <div className="win98-gh-skeleton-list">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="win98-gh-skel-card" />
                ))}
              </div>
            ) : filteredRepos.length === 0 ? (
              <div className="win98-gh-empty">No repositories match your filter.</div>
            ) : (
              filteredRepos.map((repo) => (
                <div key={repo.id} className="win98-gh-repo-card">
                  <div className="win98-gh-repo-top">
                    <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="win98-gh-repo-name">
                      {repo.name}
                    </a>
                    <span className="win98-gh-repo-meta">
                      ★ {repo.stargazers_count} &nbsp;|&nbsp; ⑂ {repo.forks_count}
                    </span>
                  </div>
                  {repo.description && (
                    <div className="win98-gh-repo-desc">{repo.description}</div>
                  )}
                  <div className="win98-gh-repo-foot">
                    <span>{repo.language || 'Text'}</span>
                    <span>Updated: {new Date(repo.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
