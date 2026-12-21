const GITHUB_USER = 'Rexbiswas';
const CACHE_KEY = 'portfolio_github_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const readGitHubCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to read GitHub cache:', err);
    return null;
  }
};

export const writeGitHubCache = (profile, repos) => {
  try {
    const payload = {
      profile,
      repos,
      cachedAt: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    return payload;
  } catch (err) {
    console.warn('Failed to write GitHub cache:', err);
    return null;
  }
};

export const fetchGitHubData = async ({ forceRefresh = false } = {}) => {
  const cached = readGitHubCache();
  if (!forceRefresh && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return {
      profile: cached.profile,
      repos: cached.repos,
      fromCache: true,
      cachedAt: cached.cachedAt,
    };
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USER}`),
      fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`),
    ]);

    if (userRes.status === 403 || userRes.status === 429 || reposRes.status === 403 || reposRes.status === 429) {
      throw new Error('GitHub API rate limit exceeded. Please try again later.');
    }

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API error (${userRes.status}/${reposRes.status})`);
    }

    const profile = await userRes.json();
    const repos = await reposRes.json();
    writeGitHubCache(profile, repos);

    return {
      profile,
      repos,
      fromCache: false,
      cachedAt: Date.now(),
    };
  } catch (err) {
    if (cached) {
      return {
        profile: cached.profile,
        repos: cached.repos,
        fromCache: true,
        cachedAt: cached.cachedAt,
        warning: err.message || 'Network unavailable; showing cached GitHub data.',
      };
    }
    throw err;
  }
};
