import ecommerceImg from '../assets/images/project_3d_ecommerce_1798115328192.jpg';
import gamingImg from '../assets/images/project_3d_gaming_1798115327314.jpg';
import fullstackImg from '../assets/images/project_3d_fullstack_1798115329057.jpg';
import aiAnalyticsImg from '../assets/images/project_3d_ai_analytics_1798115329628.jpg';
import cloudStoreImg from '../assets/images/project_3d_cloud_store_1798115330512.jpg';
import frontendStudioImg from '../assets/images/project_3d_frontend_studio_1798115328708.jpg';
import type { GitHubRepo } from '../types/portfolio';

export const PROJECT_3D_SHOWCASE_IMAGES = [
  { id: 'ecommerce', label: '3D E-Commerce Studio', src: ecommerceImg },
  { id: 'fullstack', label: '3D Full-Stack Architecture', src: fullstackImg },
  { id: 'ai-analytics', label: '3D AI Neural Dashboard', src: aiAnalyticsImg },
  { id: 'gaming', label: '3D Cyber Gaming Hub', src: gamingImg },
  { id: 'cloud-store', label: '3D Cloud Commerce Platform', src: cloudStoreImg },
  { id: 'frontend-studio', label: '3D Frontend Design System', src: frontendStudioImg },
];

const KEYWORD_MATCHERS: { test: RegExp; src: string }[] = [
  { test: /\b(game|gaming|arena|quiz|chess|snake|arcade|play|3d|three)\b/, src: gamingImg },
  { test: /\b(shop|store|ecom|e-commerce|commerce|cart|product|fashion|market|sell)\b/, src: ecommerceImg },
  { test: /\b(cloud|saas|platform|crm|erp|admin|dashboard|panel|booking|travel)\b/, src: cloudStoreImg },
  { test: /\b(ai|ml|llm|bot|chat|gpt|gemini|openai|neural|voice|vision|smart|rag)\b/, src: aiAnalyticsImg },
  { test: /\b(api|node|express|server|backend|db|sql|postgres|mongo|fullstack|auth|firebase)\b/, src: fullstackImg },
  { test: /\b(ui|ux|design|portfolio|landing|css|tailwind|clone|react|next|web|html|frontend)\b/, src: frontendStudioImg },
];

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Resolves a unique, high-impact 3D showcase image for any project card.
 * Priority: explicit coverImage -> smart keyword match -> deterministic unique rotation.
 */
export function getProject3DImage(repo: GitHubRepo, index = 0): string {
  if (repo.coverImage && repo.coverImage.trim()) {
    return repo.coverImage;
  }

  const haystack = `${repo.name} ${repo.description ?? ''} ${(repo.topics ?? []).join(' ')} ${repo.language ?? ''}`.toLowerCase();

  for (const matcher of KEYWORD_MATCHERS) {
    if (matcher.test.test(haystack)) {
      return matcher.src;
    }
  }

  const fallbackIndex = (stableHash(repo.name) + index) % PROJECT_3D_SHOWCASE_IMAGES.length;
  return PROJECT_3D_SHOWCASE_IMAGES[fallbackIndex].src;
}

/**
 * Assigns distinct 3D images across a visible list so adjacent project cards avoid duplicating visuals.
 */
export function assignDistinctProjectImages(repos: GitHubRepo[]): Record<number, string> {
  const used = new Set<string>();
  const map: Record<number, string> = {};

  repos.forEach((repo, index) => {
    if (repo.coverImage && repo.coverImage.trim()) {
      map[repo.id] = repo.coverImage;
      used.add(repo.coverImage);
      return;
    }

    const preferred = getProject3DImage(repo, index);
    if (!used.has(preferred)) {
      map[repo.id] = preferred;
      used.add(preferred);
      return;
    }

    const unused = PROJECT_3D_SHOWCASE_IMAGES.find((item) => !used.has(item.src));
    if (unused) {
      map[repo.id] = unused.src;
      used.add(unused.src);
      return;
    }

    // More than 6 projects visible: cycle deterministically
    map[repo.id] = PROJECT_3D_SHOWCASE_IMAGES[index % PROJECT_3D_SHOWCASE_IMAGES.length].src;
  });

  return map;
}
