import type {
  GitHubRepo,
  PortfolioProfile,
  PortfolioStoreData,
  ProjectCurationSettings,
  StoredSkillItem,
} from '../types/portfolio';

const PORTFOLIO_STORAGE_KEY = 'nimra-portfolio-cms-v1';

export const DEFAULT_PROFILE: PortfolioProfile = {
  name: 'Nimra Iftikhar',
  kickerRole: 'Creative Web Developer',
  headline: "Hi, I'm Nimra – Creative Web Developer",
  typingRoles: ['Frontend Developer', 'Full Stack Developer', 'AI Enthusiast'],
  intro:
    'I architect refined, accessible digital products where clean typography, tactile 3D interactions, and full-stack reliability come together. Building modern web applications and intelligent AI interfaces designed for clarity and performance.',
  aboutHeading: 'Bridging expressive design and full-stack software.',
  aboutParagraph1:
    "I'm Nimra Iftikhar, a creative web developer passionate about crafting intuitive frontend experiences, scalable full-stack web applications, and thoughtful AI-assisted tools.",
  aboutParagraph2:
    'From component systems in React and Next.js to RESTful backends and generative AI workflows, I focus on clean codebases, accessible typography, and software that feels welcoming from the very first interaction.',
  availabilityText: 'Open to Frontend, Full Stack & AI Web Roles',
  location: 'Karachi, Pakistan',
  email: 'mudashirahmed6@gmail.com',
  whatsappNumber: '923053412470',
  githubUsername: 'Nimrahghumman',
  linkedinUrl: 'https://www.linkedin.com/in/Nimrahghumman',
};

export const DEFAULT_SKILLS: StoredSkillItem[] = [
  {
    id: 'react',
    title: 'React',
    category: 'frontend',
    categoryLabel: 'Frontend',
    iconName: 'Atom',
    color: 'cyan',
    x: '14%',
    y: '18%',
    r: '-3deg',
  },
  {
    id: 'nextjs',
    title: 'Next.js',
    category: 'frontend',
    categoryLabel: 'Frontend',
    iconName: 'Globe',
    color: 'indigo',
    x: '38%',
    y: '16%',
    r: '2deg',
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    category: 'frontend',
    categoryLabel: 'Frontend',
    iconName: 'FileCode2',
    color: 'blue',
    x: '62%',
    y: '18%',
    r: '-2deg',
  },
  {
    id: 'tailwind',
    title: 'Tailwind CSS',
    category: 'frontend',
    categoryLabel: 'Frontend',
    iconName: 'Wind',
    color: 'teal',
    x: '86%',
    y: '16%',
    r: '3deg',
  },
  {
    id: 'motion',
    title: 'Framer Motion',
    category: 'frontend',
    categoryLabel: 'Motion',
    iconName: 'Layers',
    color: 'fuchsia',
    x: '14%',
    y: '41%',
    r: '3deg',
  },
  {
    id: 'gsap',
    title: 'GSAP 3D',
    category: 'frontend',
    categoryLabel: 'Motion',
    iconName: 'Sparkles',
    color: 'emerald',
    x: '38%',
    y: '39%',
    r: '-3deg',
  },
  {
    id: 'nodejs',
    title: 'Node.js',
    category: 'fullstack',
    categoryLabel: 'Full Stack',
    iconName: 'Server',
    color: 'emerald',
    x: '62%',
    y: '41%',
    r: '2deg',
  },
  {
    id: 'rest-api',
    title: 'REST APIs',
    category: 'fullstack',
    categoryLabel: 'Full Stack',
    iconName: 'Braces',
    color: 'violet',
    x: '86%',
    y: '39%',
    r: '-2deg',
  },
  {
    id: 'postgres',
    title: 'PostgreSQL',
    category: 'fullstack',
    categoryLabel: 'Database',
    iconName: 'Database',
    color: 'blue',
    x: '14%',
    y: '64%',
    r: '-3deg',
  },
  {
    id: 'localstorage',
    title: 'LocalStorage',
    category: 'fullstack',
    categoryLabel: 'Browser API',
    iconName: 'HardDrive',
    color: 'amber',
    x: '38%',
    y: '62%',
    r: '3deg',
  },
  {
    id: 'ai-llm',
    title: 'AI & LLMs',
    category: 'ai',
    categoryLabel: 'AI Systems',
    iconName: 'Bot',
    color: 'purple',
    x: '62%',
    y: '64%',
    r: '-2deg',
  },
  {
    id: 'prompt-eng',
    title: 'Prompt Eng.',
    category: 'ai',
    categoryLabel: 'AI Systems',
    iconName: 'Cpu',
    color: 'rose',
    x: '86%',
    y: '62%',
    r: '2deg',
  },
  {
    id: 'figma',
    title: 'Figma to Code',
    category: 'craft',
    categoryLabel: 'Design',
    iconName: 'Figma',
    color: 'rose',
    x: '35%',
    y: '85%',
    r: '-2deg',
  },
  {
    id: 'git',
    title: 'Git & GitHub',
    category: 'craft',
    categoryLabel: 'Workflow',
    iconName: 'GitBranch',
    color: 'orange',
    x: '65%',
    y: '85%',
    r: '3deg',
  },
];

export const DEFAULT_PROJECT_SETTINGS: ProjectCurationSettings = {
  maxVisibleCount: 6,
  hiddenRepoIds: [],
  pinnedRepoIds: [],
  customProjects: [],
};

export const DEFAULT_STORE_DATA: PortfolioStoreData = {
  profile: DEFAULT_PROFILE,
  skills: DEFAULT_SKILLS,
  projectSettings: DEFAULT_PROJECT_SETTINGS,
  adminPin: 'nimra2026',
};

export function loadPortfolioStore(): PortfolioStoreData {
  try {
    const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioStoreData>;
    const mergedProfile: PortfolioProfile = { ...DEFAULT_PROFILE, ...(parsed.profile || {}) };
    if (
      !mergedProfile.whatsappNumber ||
      mergedProfile.whatsappNumber.replace(/\D+/g, '') === '923000000000'
    ) {
      mergedProfile.whatsappNumber = DEFAULT_PROFILE.whatsappNumber;
    }
    if (
      !mergedProfile.email ||
      mergedProfile.email === 'nimra.iftikhar.dev@gmail.com'
    ) {
      mergedProfile.email = DEFAULT_PROFILE.email;
    }
    if (!mergedProfile.location || mergedProfile.location === 'Pakistan') {
      mergedProfile.location = DEFAULT_PROFILE.location;
    }
    if (
      !mergedProfile.linkedinUrl ||
      mergedProfile.linkedinUrl === 'https://www.linkedin.com' ||
      mergedProfile.linkedinUrl === 'https://www.linkedin.com/'
    ) {
      mergedProfile.linkedinUrl = DEFAULT_PROFILE.linkedinUrl;
    }
    return {
      profile: mergedProfile,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.length > 0
          ? parsed.skills
          : DEFAULT_SKILLS,
      projectSettings: {
        ...DEFAULT_PROJECT_SETTINGS,
        ...(parsed.projectSettings || {}),
        hiddenRepoIds: Array.isArray(parsed.projectSettings?.hiddenRepoIds)
          ? parsed.projectSettings.hiddenRepoIds
          : [],
        pinnedRepoIds: Array.isArray(parsed.projectSettings?.pinnedRepoIds)
          ? parsed.projectSettings.pinnedRepoIds
          : [],
        customProjects: Array.isArray(parsed.projectSettings?.customProjects)
          ? parsed.projectSettings.customProjects
          : [],
      },
      adminPin:
        typeof parsed.adminPin === 'string' && parsed.adminPin.trim().length > 0
          ? parsed.adminPin
          : DEFAULT_STORE_DATA.adminPin,
    };
  } catch {
    return DEFAULT_STORE_DATA;
  }
}

export function savePortfolioStore(data: PortfolioStoreData): void {
  try {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetPortfolioStore(): PortfolioStoreData {
  try {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(DEFAULT_STORE_DATA));
  } catch {
    // Ignore
  }
  return DEFAULT_STORE_DATA;
}

/**
 * Selects only curated/featured projects (instead of dumping all GitHub repos):
 * 1. Excludes any repos explicitly hidden by the Admin.
 * 2. Includes custom portfolio projects created in Admin Dashboard.
 * 3. Prioritizes pinned repos first, then non-fork repos with descriptions/stars, capped at maxVisibleCount.
 */
export function selectCuratedProjects(
  githubRepos: GitHubRepo[],
  settings: ProjectCurationSettings,
  showAllOverride = false
): GitHubRepo[] {
  const hiddenSet = new Set(settings.hiddenRepoIds);
  const pinnedSet = new Set(settings.pinnedRepoIds);

  const visibleGithub = githubRepos.filter((repo) => !hiddenSet.has(repo.id));
  const combined = [...settings.customProjects, ...visibleGithub];

  if (showAllOverride) {
    return combined;
  }

  // Score repos so pinned + custom + original repos with descriptions & stars come first
  const scored = [...combined].sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) || a.isCustom ? 1 : 0;
    const bPinned = pinnedSet.has(b.id) || b.isCustom ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;

    const aOriginal = !a.fork ? 1 : 0;
    const bOriginal = !b.fork ? 1 : 0;
    if (aOriginal !== bOriginal) return bOriginal - aOriginal;

    const aScore = (a.stargazers_count || 0) * 3 + (a.description ? 2 : 0) + (a.homepage ? 2 : 0);
    const bScore = (b.stargazers_count || 0) * 3 + (b.description ? 2 : 0) + (b.homepage ? 2 : 0);
    if (aScore !== bScore) return bScore - aScore;

    return (
      new Date(b.pushed_at || b.updated_at).getTime() -
      new Date(a.pushed_at || a.updated_at).getTime()
    );
  });

  const cap = Math.max(1, settings.maxVisibleCount || 6);
  return scored.slice(0, cap);
}
