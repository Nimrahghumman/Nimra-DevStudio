import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { AnimatedBackground } from './components/AnimatedBackground';
import { AdminDashboard } from './components/AdminDashboard';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { CvModal } from './components/CvModal';
import { loadGitHubPortfolioData, readGitHubCache } from './services/github';
import { CV_DOWNLOAD_FILENAME, CV_PDF_PATH } from './utils/cvDownload';
import { buildWhatsAppUrl } from './utils/whatsapp';
import {
  loadPortfolioStore,
  savePortfolioStore,
  selectCuratedProjects,
} from './services/portfolioStorage';
import type {
  ContactMessage,
  GitHubRepo,
  GitHubUser,
  PortfolioStoreData,
} from './types/portfolio';

const THEME_KEY = 'nimra-theme-v3';
const BOOKMARKS_KEY = 'nimra-bookmarked-repos-v1';
const MESSAGES_KEY = 'nimra-contact-inquiries-v1';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [store, setStore] = useState<PortfolioStoreData>(() => loadPortfolioStore());
  const [adminOpen, setAdminOpen] = useState(false);
  const [showAllRepos, setShowAllRepos] = useState(false);

  const [user, setUser] = useState<GitHubUser | null>(() => readGitHubCache()?.user ?? null);
  const [repos, setRepos] = useState<GitHubRepo[]>(() => readGitHubCache()?.repos ?? []);
  const [username, setUsername] = useState<string>(
    () => readGitHubCache()?.username ?? store.profile.githubUsername ?? 'Nimrahghumman'
  );
  const [fetchedAt, setFetchedAt] = useState<number | null>(
    () => readGitHubCache()?.fetchedAt ?? null
  );
  const [fromCache, setFromCache] = useState<boolean>(Boolean(readGitHubCache()));
  const [loadingGitHub, setLoadingGitHub] = useState<boolean>(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [messages, setMessages] = useState<ContactMessage[]>(() => {
    try {
      const saved = localStorage.getItem(MESSAGES_KEY);
      return saved ? (JSON.parse(saved) as ContactMessage[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  const handleUpdateStore = useCallback((next: PortfolioStoreData) => {
    setStore(next);
    savePortfolioStore(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const syncGitHub = useCallback(
    async (force = false, targetUser?: string) => {
      setLoadingGitHub(true);
      setGithubError(null);
      try {
        const result = await loadGitHubPortfolioData(
          force,
          targetUser || store.profile.githubUsername
        );
        setUser(result.data.user);
        setRepos(result.data.repos);
        setUsername(result.data.username);
        setFetchedAt(result.data.fetchedAt);
        setFromCache(result.fromCache);
      } catch (err) {
        setGithubError(
          err instanceof Error
            ? err.message
            : 'Could not load repositories from GitHub right now.'
        );
      } finally {
        setLoadingGitHub(false);
      }
    },
    [store.profile.githubUsername]
  );

  useEffect(() => {
    syncGitHub(false);
  }, [syncGitHub]);

  const handleToggleBookmark = useCallback((repoId: number) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(repoId)
        ? prev.filter((id) => id !== repoId)
        : [...prev, repoId];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleAddMessage = useCallback(
    (payload: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      const nextMessage: ContactMessage = {
        ...payload,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setMessages((prev) => {
        const updated = [nextMessage, ...prev];
        try {
          localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage errors
        }
        return updated;
      });
    },
    []
  );

  const handleToggleMessageRead = useCallback((id: string) => {
    setMessages((prev) => {
      const updated = prev.map((m) => (m.id === id ? { ...m, read: !m.read } : m));
      try {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const handleDeleteMessage = useCallback((id: string) => {
    setMessages((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const handleClearMessages = useCallback(() => {
    setMessages([]);
    try {
      localStorage.removeItem(MESSAGES_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const curatedRepos = useMemo(
    () => selectCuratedProjects(repos, store.projectSettings, showAllRepos),
    [repos, store.projectSettings, showAllRepos]
  );

  const totalAvailableRepos = useMemo(() => {
    const hiddenSet = new Set(store.projectSettings.hiddenRepoIds);
    const visibleGithubCount = repos.filter((r) => !hiddenSet.has(r.id)).length;
    return visibleGithubCount + store.projectSettings.customProjects.length;
  }, [repos, store.projectSettings]);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const openAdmin = () => {
    setAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAdmin = () => {
    setAdminOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="soft-mesh-canvas relative min-h-screen overflow-x-hidden transition-colors duration-200">
        <AnimatedBackground isDark={isDark} />

        {adminOpen ? (
          <AdminDashboard
            isDark={isDark}
            onToggleTheme={toggleTheme}
            store={store}
            onUpdateStore={handleUpdateStore}
            githubRepos={repos}
            githubLoading={loadingGitHub}
            onRefreshGitHub={(targetUser) => syncGitHub(true, targetUser)}
            messages={messages}
            onToggleMessageRead={handleToggleMessageRead}
            onDeleteMessage={handleDeleteMessage}
            onClearMessages={handleClearMessages}
            onBackToPortfolio={closeAdmin}
          />
        ) : (
          <div className="relative z-10">
            <Navbar
              brandName={store.profile.name}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              onOpenAdmin={openAdmin}
              onOpenCv={() => setCvModalOpen(true)}
              unreadCount={unreadCount}
            />

            <main>
              <HeroSection
                profile={store.profile}
                user={user}
                onOpenCvModal={() => setCvModalOpen(true)}
              />

              <AboutSection
                profile={store.profile}
                user={user}
                onOpenCvModal={() => setCvModalOpen(true)}
              />

              <ProjectsSection
                repos={curatedRepos}
                totalGithubCount={totalAvailableRepos}
                showAllRepos={showAllRepos}
                onToggleShowAllRepos={() => setShowAllRepos((prev) => !prev)}
                onOpenAdmin={openAdmin}
                loading={loadingGitHub}
                error={githubError}
                fromCache={fromCache}
                fetchedAt={fetchedAt}
                username={username}
                bookmarkedIds={bookmarkedIds}
                onToggleBookmark={handleToggleBookmark}
                onRefresh={() => syncGitHub(true)}
                onSelectRepo={setSelectedRepo}
              />

              <SkillsSection skills={store.skills} />

              <ContactSection
                profile={store.profile}
                user={user}
                messages={messages}
                onAddMessage={handleAddMessage}
                onClearMessages={handleClearMessages}
                onOpenAdmin={openAdmin}
                onOpenCvModal={() => setCvModalOpen(true)}
              />
            </main>

            <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC]/80 py-8 backdrop-blur-md dark:border-[#1E293B] dark:bg-[#070B12]/80">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#64748B] sm:flex-row sm:px-6 lg:px-8 dark:text-[#94A3B8]">
                <div className="text-center sm:text-left">
                  © {new Date().getFullYear()} {store.profile.name} · LocalStorage CMS &amp; GitHub REST API
                </div>
                <div className="flex flex-wrap items-center justify-center gap-5">
                  <a
                    href={CV_PDF_PATH}
                    download={CV_DOWNLOAD_FILENAME}
                    className="transition-colors hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  >
                    Download CV (PDF)
                  </a>
                  <button
                    type="button"
                    onClick={openAdmin}
                    className="transition-colors hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  >
                    Admin Dashboard
                  </button>
                  <a
                    href={user?.html_url || `https://github.com/${store.profile.githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  >
                    GitHub
                  </a>
                  <a
                    href="#top"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  >
                    <span>Back to top</span>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </footer>

            <ProjectModal
              repo={selectedRepo}
              isBookmarked={selectedRepo ? bookmarkedIds.includes(selectedRepo.id) : false}
              onToggleBookmark={handleToggleBookmark}
              onClose={() => setSelectedRepo(null)}
            />

            <CvModal
              open={cvModalOpen}
              onClose={() => setCvModalOpen(false)}
              profile={store.profile}
              user={user}
              repos={curatedRepos.length > 0 ? curatedRepos : repos}
            />

            {/* Floating WhatsApp Quick-Chat Button */}
            <a
              href={buildWhatsAppUrl(
                store.profile.whatsappNumber,
                `Hi ${store.profile.name.split(' ')[0] || 'Nimra'}, I visited your portfolio and would like to connect.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="fixed right-4 bottom-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-[0_12px_28px_-8px_rgba(22,163,74,0.65)] transition-transform duration-200 hover:scale-105 hover:bg-[#15803D] sm:right-6 sm:bottom-6 sm:h-14 sm:w-14"
            >
              <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7" />
            </a>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
