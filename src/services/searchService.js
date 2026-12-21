import { appRegistry, getMobileAppClassification, formatMobileAppName } from '../registry/appRegistry';
import { portfolioData } from '../data/portfolioData';
import { CONTROL_PANEL_APPLETS } from '../system/settings/settingsRegistry';

const RECENT_SEARCHES_KEY = 'portfolio_os_recent_searches_v1';

export function loadRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(term) {
  const clean = (term || '').trim();
  if (!clean) return loadRecentSearches();
  try {
    const prev = loadRecentSearches().filter((t) => t.toLowerCase() !== clean.toLowerCase());
    const next = [clean, ...prev].slice(0, 8);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

function flattenVirtualFiles(tree, pathPrefix = []) {
  const out = [];
  Object.entries(tree || {}).forEach(([name, node]) => {
    const nextPath = [...pathPrefix, name];
    if (node?.type === 'dir') {
      out.push(...flattenVirtualFiles(node.children || {}, nextPath));
    } else if (node?.type === 'file') {
      out.push({
        name,
        path: nextPath.join('\\'),
        node,
      });
    }
  });
  return out;
}

export function runUnifiedOsSearch({
  query = '',
  category = 'All',
  isMobile = false,
  desktopFiles = [],
  fsTree = null,
}) {
  const q = query.trim().toLowerCase();
  const list = [];

  // 1. Registered Applications
  Object.values(appRegistry).forEach((app) => {
    if (!app?.id) return;
    if (isMobile && getMobileAppClassification(app.id) === 'desktopOnly') return;
    const label = isMobile ? formatMobileAppName(app) : app.desktopLabel || app.title;
    if (
      !q ||
      label.toLowerCase().includes(q) ||
      (app.title || '').toLowerCase().includes(q) ||
      (app.category || '').toLowerCase().includes(q)
    ) {
      list.push({
        id: `app-${app.id}`,
        category: 'Applications',
        title: label,
        detail: `${app.category || 'system'} application`,
        targetAppId: app.id,
      });
    }
  });

  // 2. Projects & Additional Projects
  [...portfolioData.projects, ...portfolioData.additionalProjects].forEach((p) => {
    const stackStr = (p.stack || []).join(' ');
    if (
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.desc || '').toLowerCase().includes(q) ||
      stackStr.toLowerCase().includes(q)
    ) {
      list.push({
        id: `proj-${p.id}`,
        category: 'Projects',
        title: p.title,
        detail: (p.stack || []).join(', ') || p.packageName || 'Project',
        targetAppId: 'projectShowcase',
      });
    }
  });

  // 3. Skills, Experience, Education, Certifications, Contact
  portfolioData.technicalSkills.forEach((cat) => {
    if (!q || cat.category.toLowerCase().includes(q) || (cat.items || []).join(' ').toLowerCase().includes(q)) {
      list.push({
        id: `skill-${cat.id}`,
        category: 'Portfolio',
        title: `Skills: ${cat.category}`,
        detail: (cat.items || []).slice(0, 5).join(', '),
        targetAppId: 'skills',
      });
    }
  });

  portfolioData.experience.forEach((exp) => {
    if (!q || exp.company.toLowerCase().includes(q) || exp.role.toLowerCase().includes(q)) {
      list.push({
        id: `exp-${exp.id}`,
        category: 'Portfolio',
        title: `${exp.role} — ${exp.company}`,
        detail: exp.period,
        targetAppId: 'experience',
      });
    }
  });

  portfolioData.education.forEach((ed) => {
    if (!q || ed.degree.toLowerCase().includes(q) || ed.institution.toLowerCase().includes(q)) {
      list.push({
        id: `edu-${ed.id}`,
        category: 'Portfolio',
        title: ed.degree,
        detail: `${ed.institution} (${ed.period})`,
        targetAppId: 'education',
      });
    }
  });

  if (
    !q ||
    'contact email github linkedin'.includes(q) ||
    portfolioData.profile.email.toLowerCase().includes(q)
  ) {
    list.push({
      id: 'contact-profile',
      category: 'Portfolio',
      title: `Contact ${portfolioData.profile.name}`,
      detail: `${portfolioData.profile.email} · GitHub @${portfolioData.profile.githubUsername}`,
      targetAppId: 'contact',
    });
  }

  // 4. Desktop & Virtual Filesystem Files
  if (!isMobile) {
    (desktopFiles || []).forEach((f) => {
      if (!q || f.name.toLowerCase().includes(q)) {
        list.push({
          id: `df-${f.id}`,
          category: 'Files',
          title: f.name,
          detail: 'Desktop File',
          targetAppId: 'notepad',
          desktopFile: f,
        });
      }
    });
  }

  if (fsTree) {
    flattenVirtualFiles(fsTree).forEach((vf) => {
      if (!q || vf.name.toLowerCase().includes(q) || vf.path.toLowerCase().includes(q)) {
        list.push({
          id: `vfs-${vf.path}`,
          category: 'Files',
          title: vf.name,
          detail: vf.path,
          targetAppId: vf.node?.appTarget || 'fileExplorer',
          virtualFile: vf,
        });
      }
    });
  }

  // 5. Control Panel Settings
  CONTROL_PANEL_APPLETS.forEach((applet) => {
    if (!q || applet.title.toLowerCase().includes(q) || applet.description.toLowerCase().includes(q)) {
      list.push({
        id: `cp-${applet.id}`,
        category: 'Settings',
        title: applet.title,
        detail: applet.description,
        targetAppId: 'controlPanel',
        appletId: applet.id,
      });
    }
  });

  return list.filter((item) => category === 'All' || item.category === category);
}
