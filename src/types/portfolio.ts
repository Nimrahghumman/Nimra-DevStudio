export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  topics: string[];
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  isCustom?: boolean;
  customCategory?: Exclude<ProjectCategory, 'all' | 'bookmarked'>;
  coverImage?: string;
}

export type ProjectCategory = 'all' | 'frontend' | 'fullstack' | 'ai' | 'bookmarked';

export type ProjectSort = 'updated' | 'stars' | 'name';

export interface GitHubCachePayload {
  username: string;
  user: GitHubUser;
  repos: GitHubRepo[];
  fetchedAt: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  createdAt: string;
  read?: boolean;
}

export interface PortfolioProfile {
  name: string;
  kickerRole: string;
  headline: string;
  typingRoles: string[];
  intro: string;
  aboutHeading: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  availabilityText: string;
  location: string;
  email: string;
  whatsappNumber: string;
  githubUsername: string;
  linkedinUrl: string;
}

export type SkillGroupId = 'all' | 'frontend' | 'fullstack' | 'ai' | 'craft';

export type SkillColorId =
  | 'cyan'
  | 'indigo'
  | 'blue'
  | 'teal'
  | 'fuchsia'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'purple'
  | 'rose'
  | 'orange';

export interface StoredSkillItem {
  id: string;
  title: string;
  category: Exclude<SkillGroupId, 'all'>;
  categoryLabel: string;
  iconName: string;
  color: SkillColorId;
  x: string;
  y: string;
  r: string;
}

export interface ProjectCurationSettings {
  maxVisibleCount: number;
  hiddenRepoIds: number[];
  pinnedRepoIds: number[];
  customProjects: GitHubRepo[];
}

export interface PortfolioStoreData {
  profile: PortfolioProfile;
  skills: StoredSkillItem[];
  projectSettings: ProjectCurationSettings;
  adminPin: string;
}
