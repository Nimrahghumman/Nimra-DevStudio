import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  Eye,
  EyeOff,
  FolderGit2,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  MailCheck,
  MailOpen,
  MessageCircle,
  Moon,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserCog,
} from 'lucide-react';
import {
  DEFAULT_SKILLS,
  resetPortfolioStore,
  selectCuratedProjects,
} from '../services/portfolioStorage';
import { buildWhatsAppUrl, formatInquiryForWhatsApp } from '../utils/whatsapp';
import type {
  ContactMessage,
  GitHubRepo,
  PortfolioProfile,
  PortfolioStoreData,
  ProjectCategory,
  SkillColorId,
  SkillGroupId,
  StoredSkillItem,
} from '../types/portfolio';

type AdminTab = 'overview' | 'profile' | 'projects' | 'skills' | 'inquiries';

interface AdminDashboardProps {
  isDark: boolean;
  onToggleTheme: () => void;
  store: PortfolioStoreData;
  onUpdateStore: (next: PortfolioStoreData) => void;
  githubRepos: GitHubRepo[];
  githubLoading: boolean;
  onRefreshGitHub: (username?: string) => void;
  messages: ContactMessage[];
  onToggleMessageRead: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onClearMessages: () => void;
  onBackToPortfolio: () => void;
}

const ICON_OPTIONS = [
  'Atom',
  'Globe',
  'FileCode2',
  'Wind',
  'Layers',
  'Sparkles',
  'Server',
  'Braces',
  'Database',
  'HardDrive',
  'Bot',
  'Cpu',
  'Figma',
  'GitBranch',
  'Code2',
];

const COLOR_OPTIONS: { id: SkillColorId; label: string }[] = [
  { id: 'cyan', label: 'Cyan' },
  { id: 'indigo', label: 'Indigo' },
  { id: 'blue', label: 'Blue' },
  { id: 'teal', label: 'Teal' },
  { id: 'fuchsia', label: 'Fuchsia' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'violet', label: 'Violet' },
  { id: 'amber', label: 'Amber' },
  { id: 'purple', label: 'Purple' },
  { id: 'rose', label: 'Rose' },
  { id: 'orange', label: 'Orange' },
];

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: UserCog },
  { id: 'projects', label: 'Projects Curate', icon: FolderGit2 },
  { id: 'skills', label: 'Skills Grid', icon: Sparkles },
  { id: 'inquiries', label: 'Inquiries & Data', icon: Inbox },
];

export function AdminDashboard({
  isDark,
  onToggleTheme,
  store,
  onUpdateStore,
  githubRepos,
  githubLoading,
  onRefreshGitHub,
  messages,
  onToggleMessageRead,
  onDeleteMessage,
  onClearMessages,
  onBackToPortfolio,
}: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);

  // Profile Draft State
  const [profileDraft, setProfileDraft] = useState<PortfolioProfile>(store.profile);
  const [rolesInput, setRolesInput] = useState(store.profile.typingRoles.join(', '));

  // Project Curation State
  const [repoSearch, setRepoSearch] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customLang, setCustomLang] = useState('TypeScript');
  const [customCategory, setCustomCategory] =
    useState<Exclude<ProjectCategory, 'all' | 'bookmarked'>>('frontend');
  const [customUrl, setCustomUrl] = useState('');
  const [customHomepage, setCustomHomepage] = useState('');

  // Skills Add Form State
  const [skillTitle, setSkillTitle] = useState('');
  const [skillCategory, setSkillCategory] =
    useState<Exclude<SkillGroupId, 'all'>>('frontend');
  const [skillCategoryLabel, setSkillCategoryLabel] = useState('Frontend');
  const [skillIcon, setSkillIcon] = useState('Code2');
  const [skillColor, setSkillColor] = useState<SkillColorId>('blue');

  // Inquiries & Security State
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'unread'>('all');
  const [newPinInput, setNewPinInput] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const curatedPreview = useMemo(
    () => selectCuratedProjects(githubRepos, store.projectSettings, false),
    [githubRepos, store.projectSettings]
  );

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    if (!q) return githubRepos;
    return githubRepos.filter((r) =>
      `${r.name} ${r.description ?? ''} ${r.language ?? ''}`.toLowerCase().includes(q)
    );
  }, [githubRepos, repoSearch]);

  const filteredMessages = useMemo(() => {
    if (inquiryFilter === 'unread') {
      return messages.filter((m) => !m.read);
    }
    return messages;
  }, [messages, inquiryFilter]);

  const handleUnlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === store.adminPin) {
      setUnlocked(true);
      setPinError(null);
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Use your configured PIN or Quick Unlock (Demo).');
    }
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const parsedRoles = rolesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextProfile: PortfolioProfile = {
      ...profileDraft,
      typingRoles: parsedRoles.length > 0 ? parsedRoles : ['Frontend Developer'],
    };

    const usernameChanged =
      nextProfile.githubUsername.trim().toLowerCase() !==
      store.profile.githubUsername.trim().toLowerCase();

    onUpdateStore({
      ...store,
      profile: nextProfile,
    });

    if (usernameChanged && nextProfile.githubUsername.trim()) {
      onRefreshGitHub(nextProfile.githubUsername.trim());
    }

    showToast('Profile settings saved to LocalStorage.');
  };

  const handleMaxCountChange = (count: number) => {
    onUpdateStore({
      ...store,
      projectSettings: {
        ...store.projectSettings,
        maxVisibleCount: count,
      },
    });
    showToast(`Portfolio now shows up to ${count} curated projects.`);
  };

  const handleTogglePinRepo = (repoId: number) => {
    const pinned = store.projectSettings.pinnedRepoIds;
    const isPinned = pinned.includes(repoId);
    const nextPinned = isPinned
      ? pinned.filter((id) => id !== repoId)
      : [...pinned, repoId];

    // If pinning a hidden repo, also unhide it
    const nextHidden = !isPinned
      ? store.projectSettings.hiddenRepoIds.filter((id) => id !== repoId)
      : store.projectSettings.hiddenRepoIds;

    onUpdateStore({
      ...store,
      projectSettings: {
        ...store.projectSettings,
        pinnedRepoIds: nextPinned,
        hiddenRepoIds: nextHidden,
      },
    });
  };

  const handleToggleHideRepo = (repoId: number) => {
    const hidden = store.projectSettings.hiddenRepoIds;
    const isHidden = hidden.includes(repoId);
    const nextHidden = isHidden
      ? hidden.filter((id) => id !== repoId)
      : [...hidden, repoId];

    const nextPinned = !isHidden
      ? store.projectSettings.pinnedRepoIds.filter((id) => id !== repoId)
      : store.projectSettings.pinnedRepoIds;

    onUpdateStore({
      ...store,
      projectSettings: {
        ...store.projectSettings,
        hiddenRepoIds: nextHidden,
        pinnedRepoIds: nextPinned,
      },
    });
  };

  const handleAddCustomProject = (e: FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const slug = customTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newRepo: GitHubRepo = {
      id: Date.now(),
      name: customTitle.trim(),
      full_name: `${store.profile.githubUsername}/${slug}`,
      description: customDesc.trim() || 'Featured custom engineering project.',
      html_url:
        customUrl.trim() || `https://github.com/${store.profile.githubUsername}`,
      homepage: customHomepage.trim() || null,
      language: customLang.trim() || 'TypeScript',
      stargazers_count: 1,
      forks_count: 0,
      watchers_count: 1,
      topics: [customCategory],
      updated_at: new Date().toISOString(),
      pushed_at: new Date().toISOString(),
      fork: false,
      archived: false,
      isCustom: true,
      customCategory,
    };

    onUpdateStore({
      ...store,
      projectSettings: {
        ...store.projectSettings,
        customProjects: [newRepo, ...store.projectSettings.customProjects],
      },
    });

    setCustomTitle('');
    setCustomDesc('');
    setCustomUrl('');
    setCustomHomepage('');
    showToast('Custom project added and pinned to portfolio.');
  };

  const handleDeleteCustomProject = (id: number) => {
    onUpdateStore({
      ...store,
      projectSettings: {
        ...store.projectSettings,
        customProjects: store.projectSettings.customProjects.filter((p) => p.id !== id),
      },
    });
    showToast('Custom project removed.');
  };

  const handleAddSkill = (e: FormEvent) => {
    e.preventDefault();
    if (!skillTitle.trim()) return;

    const idx = store.skills.length;
    const colPositions = ['14%', '38%', '62%', '86%'];
    const rowPositions = ['18%', '41%', '64%', '85%'];
    const x = colPositions[idx % colPositions.length];
    const y = rowPositions[Math.floor(idx / colPositions.length) % rowPositions.length];
    const r = idx % 2 === 0 ? '-2deg' : '2deg';

    const newSkill: StoredSkillItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: skillTitle.trim(),
      category: skillCategory,
      categoryLabel: skillCategoryLabel.trim() || 'Engineering',
      iconName: skillIcon,
      color: skillColor,
      x,
      y,
      r,
    };

    onUpdateStore({
      ...store,
      skills: [...store.skills, newSkill],
    });
    setSkillTitle('');
    showToast('Skill added to interactive proximity grid.');
  };

  const handleDeleteSkill = (id: string) => {
    onUpdateStore({
      ...store,
      skills: store.skills.filter((s) => s.id !== id),
    });
    showToast('Skill removed.');
  };

  const handleResetSkills = () => {
    onUpdateStore({
      ...store,
      skills: DEFAULT_SKILLS,
    });
    showToast('Default skill constellation restored.');
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      store,
      messages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nimra-portfolio-localstorage-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('LocalStorage backup exported.');
  };

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          store?: PortfolioStoreData;
        };
        if (parsed?.store?.profile && Array.isArray(parsed?.store?.skills)) {
          onUpdateStore(parsed.store);
          setProfileDraft(parsed.store.profile);
          setRolesInput(parsed.store.profile.typingRoles.join(', '));
          showToast('Backup restored into LocalStorage.');
        } else {
          showToast('Invalid backup JSON structure.');
        }
      } catch {
        showToast('Could not parse backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUpdatePin = (e: FormEvent) => {
    e.preventDefault();
    if (newPinInput.trim().length < 4) {
      showToast('PIN must be at least 4 characters.');
      return;
    }
    onUpdateStore({
      ...store,
      adminPin: newPinInput.trim(),
    });
    setNewPinInput('');
    showToast('Admin PIN updated.');
  };

  const handleResetAll = () => {
    const fresh = resetPortfolioStore();
    onUpdateStore(fresh);
    setProfileDraft(fresh.profile);
    setRolesInput(fresh.profile.typingRoles.join(', '));
    showToast('Portfolio LocalStorage reset to defaults.');
  };

  if (!unlocked) {
    return (
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <div className="glass-surface w-full max-w-md rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 dark:border-[#1E293B]">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfolio</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#1E3A8A] dark:bg-[#172554]/50 dark:text-[#60A5FA]">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Portfolio Admin Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
            Manage curated GitHub projects, hero copy, skills constellation, and LocalStorage inquiries.
          </p>

          <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-pin-input"
                className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
              >
                Access PIN
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="admin-pin-input"
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter PIN (default: nimra2026)"
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3.5 pl-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                />
              </div>
              {pinError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
                  {pinError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
            >
              Unlock Dashboard
            </button>

            <button
              type="button"
              onClick={() => {
                setUnlocked(true);
                setPinError(null);
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              Quick Unlock (Demo)
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label || 'Overview';

  return (
    <div className="relative z-10 min-h-screen">
      {/* Top Breadcrumb Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/85 backdrop-blur-xl dark:border-[#1E293B] dark:bg-[#070B12]/90">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="font-display font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {store.profile.name}
            </span>
            <span className="text-[#94A3B8]">/</span>
            <span className="hidden text-[#64748B] sm:inline dark:text-[#94A3B8]">
              Admin Dashboard
            </span>
            <span className="hidden text-[#94A3B8] sm:inline">/</span>
            <span className="font-medium text-[#2563EB] dark:text-[#60A5FA]">
              {currentTabLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setUnlocked(false)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock Admin</span>
            </button>

            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap shrink-0 dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Portfolio</span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Scrollable Tab Strip */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-[#E2E8F0] px-4 py-2 lg:hidden dark:border-[#1E293B]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white dark:bg-[#2563EB]'
                    : 'bg-[#F1F5F9] text-[#475569] dark:bg-[#131926] dark:text-[#94A3B8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'inquiries' && unreadCount > 0 && (
                  <span className="font-mono tabular-nums">({unreadCount})</span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Dashboard Layout: 256px Desktop Sidebar + Content */}
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8 lg:py-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="glass-surface sticky top-24 rounded-2xl border border-[#E2E8F0] p-3 dark:border-[#1E293B]">
            <div className="px-3 py-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Workspace Controls
            </div>
            <nav aria-label="Admin sections" className="mt-1 space-y-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E293B] dark:text-[#60A5FA]'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#131926] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.id === 'inquiries' && unreadCount > 0 && (
                      <span className="font-mono text-xs tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-[#E2E8F0] px-3 pt-4 text-xs text-[#64748B] dark:border-[#1E293B] dark:text-[#94A3B8]">
              <div className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                Storage Engine
              </div>
              <p className="mt-1 leading-relaxed">
                All edits persist directly in browser LocalStorage and update your live portfolio instantly.
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
          {toast && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs font-medium text-[#1E40AF] dark:border-[#1E3A8A] dark:bg-[#172554]/60 dark:text-[#93C5FD]"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
                  Portfolio Overview
                </h2>
                <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
                  Live LocalStorage state &amp; GitHub curation summary.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-5 dark:border-[#1E293B]">
                  <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Curated Projects Shown
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {curatedPreview.length}
                  </div>
                  <div className="mt-1 text-xs text-[#2563EB] dark:text-[#60A5FA]">
                    Cap: {store.projectSettings.maxVisibleCount} max
                  </div>
                </div>

                <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-5 dark:border-[#1E293B]">
                  <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Total GitHub Repos
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {githubRepos.length}
                  </div>
                  <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {store.projectSettings.hiddenRepoIds.length} hidden
                  </div>
                </div>

                <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-5 dark:border-[#1E293B]">
                  <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Active Skills
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {store.skills.length}
                  </div>
                  <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Interactive 3D stage
                  </div>
                </div>

                <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-5 dark:border-[#1E293B]">
                  <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Unread Inquiries
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {unreadCount}
                  </div>
                  <div className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {messages.length} total saved
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Currently Displayed Projects
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                    >
                      Curate list
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                    {curatedPreview.map((repo) => (
                      <div key={repo.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                            {repo.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {repo.language || 'Web'} · {repo.isCustom ? 'Custom' : 'GitHub'}
                          </div>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                          ★ {repo.stargazers_count}
                        </span>
                      </div>
                    ))}
                    {curatedPreview.length === 0 && (
                      <p className="py-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
                        No curated projects visible yet. Sync GitHub or add a custom project.
                      </p>
                    )}
                  </div>
                </div>

                <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Recent Contact Inquiries
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                    >
                      Open inbox
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                    {messages.slice(0, 4).map((msg) => (
                      <div key={msg.id} className="py-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {msg.name} {!msg.read ? '· Unread' : ''}
                          </span>
                          <span className="text-[#64748B] dark:text-[#94A3B8]">
                            {new Date(msg.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                          {msg.message}
                        </p>
                      </div>
                    ))}
                    {messages.length === 0 && (
                      <p className="py-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
                        No inquiries submitted yet. Submissions from the contact form appear here.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROFILE & HERO */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="glass-surface space-y-5 rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 dark:border-[#1E293B]"
            >
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Profile, Hero &amp; Bio Settings
                </h2>
                <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
                  Changes apply immediately across Hero, About, Contact, and your downloadable CV.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    Kicker Role
                  </label>
                  <input
                    type="text"
                    value={profileDraft.kickerRole}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, kickerRole: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={profileDraft.headline}
                  onChange={(e) => setProfileDraft({ ...profileDraft, headline: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                  Animated Typing Roles (comma separated)
                </label>
                <input
                  type="text"
                  value={rolesInput}
                  onChange={(e) => setRolesInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                  Hero Introduction
                </label>
                <textarea
                  rows={3}
                  value={profileDraft.intro}
                  onChange={(e) => setProfileDraft({ ...profileDraft, intro: e.target.value })}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                  About Section Heading
                </label>
                <input
                  type="text"
                  value={profileDraft.aboutHeading}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, aboutHeading: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    About Paragraph 1
                  </label>
                  <textarea
                    rows={3}
                    value={profileDraft.aboutParagraph1}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, aboutParagraph1: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    About Paragraph 2
                  </label>
                  <textarea
                    rows={3}
                    value={profileDraft.aboutParagraph2}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, aboutParagraph2: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    GitHub Username
                  </label>
                  <input
                    type="text"
                    value={profileDraft.githubUsername}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, githubUsername: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={profileDraft.location}
                    onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={profileDraft.linkedinUrl}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, linkedinUrl: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    WhatsApp Number (with country code, digits only — e.g. 923001234567)
                  </label>
                  <div className="relative">
                    <MessageCircle className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#16A34A] dark:text-[#4ADE80]" />
                    <input
                      type="tel"
                      value={profileDraft.whatsappNumber}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, whatsappNumber: e.target.value })
                      }
                      placeholder="923001234567"
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3.5 pl-10 font-mono text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F172A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
                >
                  <Check className="h-4 w-4" />
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: PROJECTS CURATE */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {/* Curated Cap & Sync Controls */}
              <div className="glass-surface flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] p-6 sm:flex-row sm:items-center dark:border-[#1E293B]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Curate Live GitHub Projects
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                    Select how many featured projects display on the portfolio instead of showing every repository.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[4, 6, 9].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleMaxCountChange(num)}
                      className={`min-h-[40px] rounded-xl px-3.5 py-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
                        store.projectSettings.maxVisibleCount === num
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]'
                      }`}
                    >
                      Show {num}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => onRefreshGitHub(store.profile.githubUsername)}
                    disabled={githubLoading}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${githubLoading ? 'animate-spin' : ''}`} />
                    <span>Sync GitHub</span>
                  </button>
                </div>
              </div>

              {/* Add Custom Project */}
              <form
                onSubmit={handleAddCustomProject}
                className="glass-surface space-y-4 rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]"
              >
                <div className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Add Custom Featured Project
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Project title (e.g. AI Resume Studio)"
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                  <input
                    type="text"
                    value={customLang}
                    onChange={(e) => setCustomLang(e.target.value)}
                    placeholder="Primary stack (e.g. Next.js)"
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                  <select
                    value={customCategory}
                    onChange={(e) =>
                      setCustomCategory(
                        e.target.value as Exclude<ProjectCategory, 'all' | 'bookmarked'>
                      )
                    }
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  >
                    <option value="frontend">Frontend</option>
                    <option value="fullstack">Full Stack</option>
                    <option value="ai">AI &amp; Tools</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="Repository URL (optional)"
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                  <input
                    type="url"
                    value={customHomepage}
                    onChange={(e) => setCustomHomepage(e.target.value)}
                    placeholder="Live Demo URL (optional)"
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                    placeholder="Short project summary..."
                    className="h-11 flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 dark:bg-[#F8FAFC] dark:text-[#0F172A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                {store.projectSettings.customProjects.length > 0 && (
                  <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] pt-3 dark:divide-[#1E293B] dark:border-[#1E293B]">
                    {store.projectSettings.customProjects.map((proj) => (
                      <div key={proj.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {proj.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {proj.language} · Custom Pinned
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomProject(proj.id)}
                          aria-label={`Delete ${proj.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#DC2626] hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-[#2A1215]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </form>

              {/* GitHub Repository Visibility & Pin List */}
              <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      GitHub Repositories ({githubRepos.length})
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      Pin repositories to guarantee they appear in your curated {store.projectSettings.maxVisibleCount}, or hide ones you want excluded.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="search"
                      value={repoSearch}
                      onChange={(e) => setRepoSearch(e.target.value)}
                      placeholder="Filter GitHub repos..."
                      className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3.5 pl-10 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                    />
                  </div>
                </div>

                <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                  {filteredRepos.map((repo) => {
                    const isPinned = store.projectSettings.pinnedRepoIds.includes(repo.id);
                    const isHidden = store.projectSettings.hiddenRepoIds.includes(repo.id);
                    const isShownInCurated = curatedPreview.some((c) => c.id === repo.id);

                    return (
                      <div
                        key={repo.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                              {repo.name}
                            </span>
                            {isShownInCurated && (
                              <span className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                                · Shown on portfolio
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {repo.language || 'Web'} · ★ {repo.stargazers_count} ·{' '}
                            {repo.description || 'No description'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePinRepo(repo.id)}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                              isPinned
                                ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] dark:border-[#60A5FA] dark:bg-[#172554]/60 dark:text-[#93C5FD]'
                                : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]'
                            }`}
                          >
                            {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                            <span>{isPinned ? 'Pinned' : 'Pin'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleHideRepo(repo.id)}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                              isHidden
                                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] dark:border-[#7F1D1D] dark:bg-[#2A1215] dark:text-[#F87171]'
                                : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]'
                            }`}
                          >
                            {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            <span>{isHidden ? 'Hidden' : 'Visible'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SKILLS GRID */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddSkill}
                className="glass-surface space-y-4 rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Add Skill to Proximity Constellation
                    </h2>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      Automatically placed in the centered 3D proximity grid and saved to LocalStorage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetSkills}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore Defaults</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <input
                    type="text"
                    required
                    value={skillTitle}
                    onChange={(e) => setSkillTitle(e.target.value)}
                    placeholder="Skill name (e.g. GraphQL)"
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                  <select
                    value={skillCategory}
                    onChange={(e) =>
                      setSkillCategory(e.target.value as Exclude<SkillGroupId, 'all'>)
                    }
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  >
                    <option value="frontend">Frontend</option>
                    <option value="fullstack">Full Stack</option>
                    <option value="ai">AI</option>
                    <option value="craft">Design</option>
                  </select>
                  <input
                    type="text"
                    value={skillCategoryLabel}
                    onChange={(e) => setSkillCategoryLabel(e.target.value)}
                    placeholder="Sub-label (e.g. API)"
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  />
                  <select
                    value={skillIcon}
                    onChange={(e) => setSkillIcon(e.target.value)}
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        Icon: {ic}
                      </option>
                    ))}
                  </select>
                  <select
                    value={skillColor}
                    onChange={(e) => setSkillColor(e.target.value as SkillColorId)}
                    className="h-11 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                  >
                    {COLOR_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        Color: {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Skill Card</span>
                  </button>
                </div>
              </form>

              <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]">
                <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Active Skill Cards ({store.skills.length})
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {store.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white/70 px-4 py-3 dark:border-[#1E293B] dark:bg-[#0B0F17]/70"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {skill.title}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {skill.categoryLabel} · {skill.color}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        aria-label={`Remove ${skill.title}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:text-[#94A3B8] dark:hover:bg-[#2A1215] dark:hover:text-[#F87171]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INQUIRIES & DATA */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              {/* Inbox */}
              <div className="glass-surface rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Contact Inquiries ({messages.length})
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      Messages submitted through the contact form are saved locally in LocalStorage.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInquiryFilter('all')}
                      className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-medium ${
                        inquiryFilter === 'all'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#E2E8F0] bg-white text-[#334155] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]'
                      }`}
                    >
                      All ({messages.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInquiryFilter('unread')}
                      className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-medium ${
                        inquiryFilter === 'unread'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#E2E8F0] bg-white text-[#334155] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                    {messages.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearMessages}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#DC2626] dark:border-[#7F1D1D] dark:bg-[#2A1215] dark:text-[#F87171]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear All</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-5 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                  {filteredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-start"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {msg.name}
                          </span>
                          <span className="text-[#64748B] dark:text-[#94A3B8]">
                            ({msg.email})
                          </span>
                          <span className="text-[#2563EB] dark:text-[#60A5FA]">
                            · {msg.projectType}
                          </span>
                          <span className="text-[#64748B] dark:text-[#94A3B8]">
                            · {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                          {msg.message}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={buildWhatsAppUrl(
                            store.profile.whatsappNumber,
                            formatInquiryForWhatsApp(msg)
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onToggleMessageRead(msg.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]"
                        >
                          {msg.read ? (
                            <>
                              <MailOpen className="h-3.5 w-3.5" />
                              <span>Mark Unread</span>
                            </>
                          ) : (
                            <>
                              <MailCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                              <span>Mark Read</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMessage(msg.id)}
                          aria-label={`Delete message from ${msg.name}`}
                          className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#FECACA] hover:text-[#DC2626] dark:border-[#1E293B] dark:text-[#94A3B8]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredMessages.length === 0 && (
                    <p className="py-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
                      No inquiries match the selected filter.
                    </p>
                  )}
                </div>
              </div>

              {/* LocalStorage Backup, PIN & Reset */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="glass-surface space-y-4 rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]">
                  <div className="flex items-center gap-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    <Database className="h-5 w-5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>LocalStorage Backup &amp; Restore</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    Export your entire LocalStorage portfolio configuration as JSON or restore from a saved file.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]"
                    >
                      <Download className="h-4 w-4" />
                      <span>Export JSON</span>
                    </button>

                    <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]">
                      <Upload className="h-4 w-4" />
                      <span>Import JSON</span>
                      <input
                        type="file"
                        accept="application/json"
                        onChange={handleImportBackup}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-xs font-medium text-[#DC2626] dark:border-[#7F1D1D] dark:bg-[#2A1215] dark:text-[#F87171]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Reset Defaults</span>
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={handleUpdatePin}
                  className="glass-surface space-y-4 rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]"
                >
                  <div className="flex items-center gap-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    <KeyRound className="h-5 w-5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>Update Admin PIN</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    Stored locally in your browser. Default PIN is <span className="font-mono">nimra2026</span>.
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="password"
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value)}
                      placeholder="New PIN (min 4 chars)"
                      className="h-11 flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Update PIN
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
