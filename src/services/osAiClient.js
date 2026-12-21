import { portfolioData } from '../data/portfolioData';

export function buildLocalCvReply(prompt) {
  const q = (prompt || '').toLowerCase();
  if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('framework') || q.includes('language') || q.includes('frontend') || q.includes('backend') || q.includes('database')) {
    return `Technical Skills (${portfolioData.profile.name}):\n${portfolioData.technicalSkills
      .map((c) => `• ${c.category}: ${(c.items || []).join(', ')}`)
      .join('\n')}`;
  }
  if (q.includes('syncode')) {
    const syncode = portfolioData.projects.find((p) => p.id === 'syncode');
    return syncode
      ? `${syncode.title}\n${syncode.desc}\nStack: ${(syncode.stack || []).join(', ')}\nImplemented Phase 1: ${(syncode.highlights || []).join(', ')}.\nNote: Full real-time collaborative editing is planned rather than fully completed.\nGitHub: ${syncode.github}`
      : 'Syncode is a collaborative coding VS Code extension (Phase 1).';
  }
  if (q.includes('digital times') || q.includes('digitaltimes') || q.includes('news')) {
    const dt = portfolioData.projects.find((p) => p.id === 'digitaltimes');
    return dt
      ? `${dt.title}\n${dt.desc}\nStack: ${(dt.stack || []).join(', ')}\nHighlights: ${(dt.highlights || []).join(', ')}\nLive: ${dt.live}\nGitHub: ${dt.github}`
      : 'Digital Times is a real-time digital publication platform.';
  }
  if (q.includes('coral') || q.includes('cookies')) {
    const cc = portfolioData.projects.find((p) => p.id === 'coralcookies');
    return cc
      ? `${cc.title}\n${cc.desc}\nStack: ${(cc.stack || []).join(', ')}\nHighlights: ${(cc.highlights || []).join(', ')}\nLive: ${cc.live}\nGitHub: ${cc.github}`
      : 'Coral Cookies is an interactive 3D & physics e-commerce storefront.';
  }
  if (q.includes('lumora') || q.includes('book')) {
    const lb = portfolioData.projects.find((p) => p.id === 'lumorabooks');
    return lb
      ? `${lb.title}\n${lb.desc}\nStack: ${(lb.stack || []).join(', ')}\nHighlights: ${(lb.highlights || []).join(', ')}\nLive: ${lb.live}\nGitHub: ${lb.github}`
      : 'Lumora Books Library is a 3D interactive book library application.';
  }
  if (q.includes('devkit') || q.includes('rex') || q.includes('npm')) {
    const devkit = portfolioData.additionalProjects.find((p) => p.id === 'rex-devkit');
    return devkit
      ? `${devkit.title} (${devkit.packageName})\n${devkit.desc}\nHighlights: ${(devkit.highlights || []).join(', ')}\nGitHub: ${devkit.github}`
      : 'Rex DevKit (@rexbiswas/devkit) is an open-source JavaScript/TypeScript developer toolkit.';
  }
  if (q.includes('project')) {
    return [...portfolioData.projects, ...portfolioData.additionalProjects]
      .map((p) => `• ${p.title}: ${p.desc}${p.live ? ` (${p.live})` : p.github ? ` (${p.github})` : ''}`)
      .join('\n');
  }
  if (q.includes('experience') || q.includes('work') || q.includes('insd') || q.includes('february')) {
    const exp = portfolioData.experience[0];
    return exp
      ? `${exp.role} — ${exp.company} (${exp.period}). Worked on responsive institutional web interfaces, desktop/mobile usability, accessibility, and GSAP/Lenis/Three.js interactions (Lighthouse SEO 100/100, Accessibility 85/100). Project: ${exp.livePreview}`
      : 'No experience records found.';
  }
  if (q.includes('education') || q.includes('degree') || q.includes('ignou') || q.includes('cbse') || q.includes('cert')) {
    const edu = portfolioData.education
      .map((e) => `• ${e.degree} — ${e.institution} (${e.period})`)
      .join('\n');
    const certs = portfolioData.certifications
      .map((c) => `• ${c.title} — ${c.issuer} (${c.date})`)
      .join('\n');
    return `Education:\n${edu}\n\nCertifications:\n${certs}`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('github') || q.includes('linkedin') || q.includes('phone')) {
    return `Contact & Links:\n• Email: ${portfolioData.profile.email}\n• GitHub: ${portfolioData.socialLinks.github}\n• LinkedIn: ${portfolioData.socialLinks.linkedin}\n• Portfolio: ${portfolioData.socialLinks.portfolio}`;
  }
  if (q.includes('role') || q.includes('who') || q.includes('about') || q.includes('rishi') || q.includes('summary')) {
    return `${portfolioData.profile.name} — ${portfolioData.profile.role} (${portfolioData.profile.location}). ${portfolioData.professionalSummary}`;
  }
  return 'Local CV Mode: Ask about Rishi\'s "skills", "projects" (Syncode, Digital Times, Coral Cookies, Lumora Books Library, Rex DevKit), "experience", "education", or "contact".';
}

export function createSseParser(onEvent) {
  let buffer = '';

  const dispatchRaw = (rawBlock) => {
    const trimmed = rawBlock.trim();
    if (!trimmed) return;
    let eventName = 'message';
    const dataLines = [];

    for (const line of trimmed.split(/\r?\n/)) {
      if (line.startsWith(':')) continue;
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    const rawData = dataLines.join('\n');
    let parsed = rawData;
    try {
      parsed = JSON.parse(rawData);
    } catch {
      // Keep raw string if malformed JSON
    }
    onEvent(eventName, parsed);
  };

  return {
    feed(chunkText) {
      buffer += chunkText;
      let idx;
      while ((idx = buffer.indexOf('\n\n')) !== -1 || (idx = buffer.indexOf('\r\n\r\n')) !== -1) {
        const sepLen = buffer.startsWith('\r\n\r\n', idx) ? 4 : 2;
        const block = buffer.slice(0, idx);
        buffer = buffer.slice(idx + sepLen);
        dispatchRaw(block);
      }
    },
    flush() {
      if (buffer.trim()) {
        dispatchRaw(buffer);
      }
      buffer = '';
    },
  };
}

let cachedHealth = { checkedAt: 0, configured: null };

export async function checkOsAiHealth(force = false) {
  const now = Date.now();
  if (!force && cachedHealth.configured !== null && now - cachedHealth.checkedAt < 15000) {
    return cachedHealth.configured;
  }
  try {
    const res = await fetch('/api/os-ai/health', { method: 'GET' });
    if (!res.ok) {
      cachedHealth = { checkedAt: now, configured: false };
      return false;
    }
    const data = await res.json();
    const configured = Boolean(data?.configured);
    cachedHealth = { checkedAt: now, configured };
    return configured;
  } catch {
    cachedHealth = { checkedAt: now, configured: false };
    return false;
  }
}

export async function streamOsAiMessage({
  message,
  history,
  signal,
  onStart,
  onToken,
  onDone,
  onFallback,
}) {
  const isConfigured = await checkOsAiHealth();
  if (signal?.aborted) return;

  if (!isConfigured) {
    onFallback?.({
      reason: 'Live LLM is not configured; using Local CV Mode.',
      interrupted: false,
      text: buildLocalCvReply(message),
    });
    return;
  }

  let receivedTokens = false;
  let streamErrored = false;

  try {
    const response = await fetch('/api/os-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: (history || [])
          .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
          .slice(-20)
          .map((m) => ({ role: m.role, text: m.text })),
      }),
      signal,
    });

    if (!response.ok || !response.body) {
      onFallback?.({
        reason: `Backend unavailable (${response.status}); using Local CV Mode.`,
        interrupted: false,
        text: buildLocalCvReply(message),
      });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const parser = createSseParser((event, data) => {
      if (signal?.aborted) return;
      if (event === 'start') {
        onStart?.(data);
      } else if (event === 'token' && typeof data?.text === 'string') {
        receivedTokens = true;
        onToken?.(data.text);
      } else if (event === 'error') {
        streamErrored = true;
        onFallback?.({
          reason: data?.message || 'Streaming error; switched to Local CV Mode.',
          interrupted: receivedTokens,
          text: buildLocalCvReply(message),
        });
      } else if (event === 'done') {
        if (!receivedTokens && !streamErrored) {
          streamErrored = true;
          onFallback?.({
            reason: 'Empty response from provider; using Local CV Mode.',
            interrupted: false,
            text: buildLocalCvReply(message),
          });
        } else if (!streamErrored) {
          onDone?.(data);
        }
      }
    });

    while (true) {
      const { value, done } = await reader.read();
      if (signal?.aborted) {
        reader.cancel().catch(() => {});
        return;
      }
      if (done) break;
      parser.feed(decoder.decode(value, { stream: true }));
    }

    parser.feed(decoder.decode());
    parser.flush();

    if (!receivedTokens && !streamErrored && !signal?.aborted) {
      onFallback?.({
        reason: 'No tokens received; using Local CV Mode.',
        interrupted: false,
        text: buildLocalCvReply(message),
      });
    }
  } catch (err) {
    if (signal?.aborted || err?.name === 'AbortError') return;
    onFallback?.({
      reason: 'Network error; using Local CV Mode.',
      interrupted: receivedTokens,
      text: buildLocalCvReply(message),
    });
  }
}


const SAFE_OSAI_APP_ACTIONS = [
  { appId: 'projectShowcase', label: 'Open Projects', keywords: ['project', 'syncode', 'digital times', 'coral', 'lumora', 'devkit'] },
  { appId: 'resume', label: 'Open Resume', keywords: ['resume', 'cv', 'pdf', 'experience', 'education'] },
  { appId: 'skills', label: 'Open Skills', keywords: ['skill', 'stack', 'react', 'node', 'three', 'python', 'typescript'] },
  { appId: 'contact', label: 'Open Contact', keywords: ['contact', 'email', 'hire', 'reach', 'linkedin'] },
  { appId: 'githubExplorer', label: 'Open GitHub', keywords: ['github', 'repo', 'repository', 'open source'] },
];

export function getOsAiSuggestedActions(prompt = '', reply = '') {
  const combined = `${prompt} ${reply}`.toLowerCase();
  return SAFE_OSAI_APP_ACTIONS.filter((action) =>
    action.keywords.some((kw) => combined.includes(kw))
  ).slice(0, 3);
}
