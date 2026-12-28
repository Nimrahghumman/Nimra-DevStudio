import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  ExternalLink,
  GitFork,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {
  classifyRepoCategory,
  formatRelativeDate,
  formatRepoTitle,
} from '../services/github';
import { assignDistinctProjectImages } from '../utils/projectImages';
import type { GitHubRepo, ProjectCategory, ProjectSort } from '../types/portfolio';

interface ProjectsSectionProps {
  repos: GitHubRepo[];
  totalGithubCount: number;
  showAllRepos: boolean;
  onToggleShowAllRepos: () => void;
  onOpenAdmin: () => void;
  loading: boolean;
  error: string | null;
  fromCache: boolean;
  fetchedAt: number | null;
  username: string;
  bookmarkedIds: number[];
  onToggleBookmark: (id: number) => void;
  onRefresh: () => void;
  onSelectRepo: (repo: GitHubRepo) => void;
}

const FILTER_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Featured' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'fullstack', label: 'Full Stack' },
  { id: 'ai', label: 'AI & Tools' },
  { id: 'bookmarked', label: 'Saved' },
];

export function ProjectsSection({
  repos,
  totalGithubCount,
  showAllRepos,
  onToggleShowAllRepos,
  onOpenAdmin,
  loading,
  error,
  fromCache,
  fetchedAt,
  username,
  bookmarkedIds,
  onToggleBookmark,
  onRefresh,
  onSelectRepo,
}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSort>('updated');

  // GSAP 3D Proximity Scale Controls
  const [radius, setRadius] = useState<number>(260);
  const [maxScale, setMaxScale] = useState<number>(1.16);
  const [dur, setDur] = useState<number>(0.35);
  const [showControls, setShowControls] = useState<boolean>(true);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const filteredRepos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = repos.filter((repo) => {
      if (activeCategory === 'bookmarked' && !bookmarkedIds.includes(repo.id)) {
        return false;
      }
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'bookmarked' &&
        classifyRepoCategory(repo) !== activeCategory
      ) {
        return false;
      }
      if (!query) return true;
      const haystack = `${repo.name} ${repo.description ?? ''} ${repo.language ?? ''} ${(repo.topics ?? []).join(' ')}`.toLowerCase();
      return haystack.includes(query);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stars') {
        return b.stargazers_count - a.stargazers_count;
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return (
        new Date(b.pushed_at || b.updated_at).getTime() -
        new Date(a.pushed_at || a.updated_at).getTime()
      );
    });
  }, [repos, activeCategory, searchQuery, sortBy, bookmarkedIds]);

  const projectImageMap = useMemo(
    () => assignDistinctProjectImages(filteredRepos),
    [filteredRepos]
  );

  useEffect(() => {
    if (!stageRef.current) return;
    const cards = gsap.utils.toArray<HTMLElement>('.project-proximity-card', stageRef.current);
    gsap.set(cards, { scale: 1, z: 0, rotateX: 0, rotateY: 0, transformOrigin: 'center center' });
    cards.forEach((card) => {
      card.style.zIndex = '1';
      card.style.setProperty('--prox', '0');
    });
  }, [filteredRepos]);

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const mx = e.clientX;
    const my = e.clientY;
    const cards = gsap.utils.toArray<HTMLElement>('.project-proximity-card', stageRef.current);

    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy);

      const p = gsap.utils.clamp(0, 1, gsap.utils.mapRange(0, radius, 1, 0, d));
      const nextScale = 1 + (maxScale - 1) * p;
      const tiltY = gsap.utils.clamp(-9, 9, (dx / Math.max(r.width / 2, 1)) * 7) * p;
      const tiltX = gsap.utils.clamp(-9, 9, -(dy / Math.max(r.height / 2, 1)) * 7) * p;

      card.style.zIndex = String(Math.round(p * 30) + 1);
      card.style.setProperty('--prox', p.toFixed(3));
      card.style.setProperty('--px', `${(((mx - r.left) / Math.max(r.width, 1)) * 100).toFixed(1)}%`);
      card.style.setProperty('--py', `${(((my - r.top) / Math.max(r.height, 1)) * 100).toFixed(1)}%`);

      gsap.to(card, {
        scale: nextScale,
        z: p * 44,
        rotateX: tiltX,
        rotateY: tiltY,
        duration: dur,
        overwrite: true,
        ease: 'power2.out',
      });
    });
  };

  const handleStageMouseLeave = () => {
    if (!stageRef.current) return;
    const cards = gsap.utils.toArray<HTMLElement>('.project-proximity-card', stageRef.current);
    cards.forEach((card) => {
      card.style.zIndex = '1';
      card.style.setProperty('--prox', '0');
      gsap.to(card, {
        scale: 1,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        duration: dur,
        overwrite: true,
        ease: 'power2.out',
      });
    });
  };

  const syncLabel = fetchedAt
    ? `${fromCache ? 'Cached' : 'Live'} · Synced ${new Date(fetchedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : 'GitHub REST API';

  return (
    <section id="projects" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Sync Action */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]">
              Curated GitHub Showcase
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
              Selected GitHub Projects
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#475569] sm:text-base dark:text-[#94A3B8]">
              Highlighting{' '}
              <span className="font-mono font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                {repos.length}
              </span>{' '}
              {showAllRepos ? 'of' : 'selected of'}{' '}
              <span className="font-mono tabular-nums">{totalGithubCount || repos.length}</span>{' '}
              live repositories from{' '}
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#2563EB] underline decoration-[#BFDBFE] underline-offset-4 hover:text-[#1D4ED8] dark:text-[#60A5FA] dark:decoration-[#1E3A8A]"
              >
                github.com/{username}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              {syncLabel}
            </span>
            <button
              type="button"
              onClick={() => setShowControls((prev) => !prev)}
              aria-expanded={showControls}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
              <span>3D Motion</span>
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Filter Bar + Search + Sort */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]/90 p-1 dark:border-[#1E293B] dark:bg-[#131926]"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'bookmarked' && bookmarkedIds.length > 0 && (
                    <span className="ml-1.5 font-mono tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                      ({bookmarkedIds.length})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search repositories..."
                aria-label="Search repositories"
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
              />
            </div>

            <select
              aria-label="Sort repositories"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProjectSort)}
              className="h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#E2E8F0] dark:focus:border-[#60A5FA]"
            >
              <option value="updated">Recently Updated</option>
              <option value="stars">Most Stars</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Sleek Proximity Scale & 3D Depth Tuning Bar */}
        {showControls && (
          <div className="glass-surface mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] px-5 py-3.5 sm:flex-row sm:items-center dark:border-[#1E293B]">
            <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              Move cursor across projects to activate 3D proximity wave
            </div>

            <div className="grid grid-cols-1 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-6">
              <label className="flex items-center gap-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]">
                <span className="font-medium whitespace-nowrap">Radius</span>
                <input
                  type="range"
                  min={140}
                  max={440}
                  step={10}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span className="w-11 font-mono text-[11px] tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                  {radius}px
                </span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]">
                <span className="font-medium whitespace-nowrap">Max Scale</span>
                <input
                  type="range"
                  min={1.06}
                  max={1.45}
                  step={0.02}
                  value={maxScale}
                  onChange={(e) => setMaxScale(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span className="w-10 font-mono text-[11px] tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                  {maxScale.toFixed(2)}×
                </span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]">
                <span className="font-medium whitespace-nowrap">Duration</span>
                <input
                  type="range"
                  min={0.15}
                  max={0.8}
                  step={0.05}
                  value={dur}
                  onChange={(e) => setDur(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span className="w-10 font-mono text-[11px] tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                  {dur.toFixed(2)}s
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div
            role="alert"
            className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 text-[#991B1B] sm:flex-row sm:items-center dark:border-[#7F1D1D] dark:bg-[#2A1215] dark:text-[#FCA5A5]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Unable to reach GitHub API</div>
                <p className="mt-0.5 text-xs opacity-90">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="min-h-[38px] rounded-xl bg-[#991B1B] px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 dark:bg-[#FCA5A5] dark:text-[#2A1215]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && repos.length === 0 && (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="glass-surface h-56 animate-pulse rounded-2xl border border-[#E2E8F0] p-6 dark:border-[#1E293B]"
              >
                <div className="h-3 w-28 rounded bg-[#E2E8F0] dark:bg-[#1E293B]" />
                <div className="mt-4 h-6 w-3/4 rounded bg-[#CBD5E1] dark:bg-[#334155]" />
                <div className="mt-3 h-4 w-full rounded bg-[#F1F5F9] dark:bg-[#1E293B]" />
                <div className="mt-2 h-4 w-2/3 rounded bg-[#F1F5F9] dark:bg-[#1E293B]" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredRepos.length === 0 && !error && (
          <div className="glass-surface mt-8 rounded-2xl border border-[#E2E8F0] p-10 text-center dark:border-[#1E293B]">
            <h3 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              No matching repositories found
            </h3>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8]">
              {activeCategory === 'bookmarked'
                ? 'Bookmark any project card using the save icon to keep a personal shortlist here.'
                : 'Try adjusting your search keywords or switching back to All Projects.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] dark:bg-[#F8FAFC] dark:text-[#0F172A]"
            >
              Show All Projects
            </button>
          </div>
        )}

        {/* 3D Proximity Stage for Curated GitHub Projects */}
        {filteredRepos.length > 0 && (
          <>
            <div
              id="projects-stage"
              ref={stageRef}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              className="projects-stage-3d relative mt-8 grid grid-cols-1 gap-6 py-2 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
            >
              {filteredRepos.map((repo) => {
                const category = classifyRepoCategory(repo);
                const isBookmarked = bookmarkedIds.includes(repo.id);
                const categoryText =
                  category === 'ai'
                    ? 'AI & Tools'
                    : category === 'fullstack'
                    ? 'Full Stack'
                    : 'Frontend';

                const previewImg = projectImageMap[repo.id];

                return (
                  <article
                    key={repo.id}
                    style={
                      {
                        '--prox': '0',
                        '--px': '50%',
                        '--py': '50%',
                      } as React.CSSProperties
                    }
                    className="project-proximity-card glass-surface glass-card-3d group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B]"
                  >
                    {/* Dynamic 3D Specular Sheen driven by cursor proximity */}
                    <div
                      aria-hidden="true"
                      style={{
                        opacity: 'calc(var(--prox) * 0.75)',
                        background:
                          'radial-gradient(240px circle at var(--px) var(--py), rgba(37, 99, 235, 0.14), transparent 70%)',
                      }}
                      className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-150"
                    />

                    <div>
                      {/* 3D Project Showcase Image */}
                      <button
                        type="button"
                        onClick={() => onSelectRepo(repo)}
                        aria-label={`Preview ${formatRepoTitle(repo.name)}`}
                        className="relative block aspect-video w-full overflow-hidden bg-[#070B12] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB]"
                      >
                        <img
                          src={previewImg}
                          alt={`3D showcase preview for ${formatRepoTitle(repo.name)}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#070B12]/70 via-[#070B12]/20 to-transparent"
                        />
                      </button>

                      <div className="relative z-10 p-5 pb-0 sm:p-6 sm:pb-0">
                        {/* Quiet unboxed metadata line + Bookmark button */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                            <span>{categoryText}</span>
                            {repo.language && (
                              <>
                                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">
                                  ·
                                </span>
                                <span className="text-[#475569] dark:text-[#94A3B8]">{repo.language}</span>
                              </>
                            )}
                            {repo.isCustom && (
                              <>
                                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">
                                  ·
                                </span>
                                <span className="text-[#475569] dark:text-[#94A3B8]">Featured</span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleBookmark(repo.id)}
                            aria-label={isBookmarked ? `Remove ${repo.name} from saved projects` : `Save ${repo.name}`}
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                              isBookmarked
                                ? 'text-[#2563EB] dark:text-[#60A5FA]'
                                : 'text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#64748B] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]'
                            }`}
                          >
                            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        {/* Title */}
                        <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-[#0F172A] transition-colors group-hover:text-[#2563EB] dark:text-[#F8FAFC] dark:group-hover:text-[#60A5FA]">
                          <button
                            type="button"
                            onClick={() => onSelectRepo(repo)}
                            className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                          >
                            {formatRepoTitle(repo.name)}
                          </button>
                        </h3>

                        {/* Description */}
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                          {repo.description ||
                            'Modular web project exploring responsive UI patterns and modern JavaScript architecture.'}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="relative z-10 p-5 pt-5 sm:p-6 sm:pt-5">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Star className="h-3.5 w-3.5" />
                          <span>{repo.stargazers_count}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <GitFork className="h-3.5 w-3.5" />
                          <span>{repo.forks_count}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeDate(repo.pushed_at || repo.updated_at)}</span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-4 dark:border-[#1E293B]">
                        <button
                          type="button"
                          onClick={() => onSelectRepo(repo)}
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] dark:text-[#60A5FA] dark:hover:text-[#93C5FD]"
                        >
                          <span>Inspect Project</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex items-center gap-3">
                          {repo.homepage && /^https?:\/\//i.test(repo.homepage) && (
                            <a
                              href={repo.homepage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-medium text-[#475569] transition-colors hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                            >
                              Live
                            </a>
                          )}
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${repo.name} on GitHub`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] transition-colors hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                          >
                            <span>Code</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalGithubCount > repos.length || showAllRepos ? (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0]/80 pt-6 text-xs text-[#64748B] dark:border-[#1E293B]/80 dark:text-[#94A3B8]">
                <span>
                  {showAllRepos
                    ? `Displaying all ${repos.length} visible repositories.`
                    : `Showing ${repos.length} curated highlights from ${totalGithubCount} repositories.`}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
                  >
                    Curate in Admin
                  </button>
                  <button
                    type="button"
                    onClick={onToggleShowAllRepos}
                    className="inline-flex min-h-[40px] items-center rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
                  >
                    {showAllRepos ? 'Show Curated Only' : `View All (${totalGithubCount})`}
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
