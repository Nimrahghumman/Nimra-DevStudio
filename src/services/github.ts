import type { GitHubCachePayload, GitHubRepo, GitHubUser, ProjectCategory } from '../types/portfolio';

const PRIMARY_USERNAME = 'Nimrahghumman';
const FALLBACK_USERNAME = 'Nimrahgh';
const CACHE_KEY = 'nimra-github-cache-v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function readGitHubCache(): GitHubCachePayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubCachePayload;
    if (!parsed?.user || !Array.isArray(parsed?.repos)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isCacheFresh(cache: GitHubCachePayload | null): boolean {
  if (!cache) return false;
  return Date.now() - cache.fetchedAt < CACHE_TTL_MS;
}

function writeGitHubCache(payload: GitHubCachePayload): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors cleanly
  }
}

async function fetchUserAndRepos(username: string): Promise<GitHubCachePayload> {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
  };

  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers,
  });

  if (!userRes.ok) {
    throw new Error(`GitHub user lookup failed (${userRes.status})`);
  }

  const user = (await userRes.json()) as GitHubUser;

  const reposRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
    { headers }
  );

  if (!reposRes.ok) {
    throw new Error(`GitHub repositories lookup failed (${reposRes.status})`);
  }

  const allRepos = (await reposRes.json()) as GitHubRepo[];
  const repos = allRepos
    .filter((repo) => !repo.archived)
    .sort((a, b) => new Date(b.pushed_at || b.updated_at).getTime() - new Date(a.pushed_at || a.updated_at).getTime());

  return {
    username,
    user,
    repos,
    fetchedAt: Date.now(),
  };
}

export async function loadGitHubPortfolioData(
  forceRefresh = false,
  targetUsername = PRIMARY_USERNAME
): Promise<{
  data: GitHubCachePayload;
  fromCache: boolean;
}> {
  const cleanUser = targetUsername.trim() || PRIMARY_USERNAME;
  const cached = readGitHubCache();
  if (
    !forceRefresh &&
    isCacheFresh(cached) &&
    cached &&
    cached.username.toLowerCase() === cleanUser.toLowerCase()
  ) {
    return { data: cached, fromCache: true };
  }

  try {
    const payload = await fetchUserAndRepos(cleanUser);
    writeGitHubCache(payload);
    return { data: payload, fromCache: false };
  } catch (primaryErr) {
    if (cleanUser.toLowerCase() === PRIMARY_USERNAME.toLowerCase()) {
      try {
        const fallbackPayload = await fetchUserAndRepos(FALLBACK_USERNAME);
        writeGitHubCache(fallbackPayload);
        return { data: fallbackPayload, fromCache: false };
      } catch {
        if (cached) {
          return { data: cached, fromCache: true };
        }
      }
    } else if (cached) {
      return { data: cached, fromCache: true };
    }
    throw primaryErr;
  }
}

export async function fetchRepoReadme(fullName: string): Promise<string | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers: {
        Accept: 'application/vnd.github.raw+json',
      },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text.trim() || null;
  } catch {
    return null;
  }
}

export function classifyRepoCategory(repo: GitHubRepo): Exclude<ProjectCategory, 'all' | 'bookmarked'> {
  if (repo.isCustom && repo.customCategory) {
    return repo.customCategory;
  }
  const text = `${repo.name} ${repo.description ?? ''} ${(repo.topics ?? []).join(' ')} ${repo.language ?? ''}`.toLowerCase();

  if (
    /\b(ai|ml|llm|gemini|openai|gpt|neural|nlp|python|rag|agent|vision|chatbot|pytorch|tensorflow)\b/.test(text)
  ) {
    return 'ai';
  }

  if (
    /\b(fullstack|full-stack|express|node|postgres|mongodb|prisma|drizzle|api|server|backend|auth|next|firebase|sql|graphql)\b/.test(
      text
    )
  ) {
    return 'fullstack';
  }

  return 'frontend';
}

export function formatRepoTitle(name: string): string {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}
