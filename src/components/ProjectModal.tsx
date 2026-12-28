import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, ExternalLink, GitFork, Loader2, Star, X } from 'lucide-react';
import { classifyRepoCategory, fetchRepoReadme, formatRelativeDate, formatRepoTitle } from '../services/github';
import { getProject3DImage } from '../utils/projectImages';
import type { GitHubRepo } from '../types/portfolio';

interface ProjectModalProps {
  repo: GitHubRepo | null;
  isBookmarked: boolean;
  onToggleBookmark: (id: number) => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  frontend: 'Frontend Engineering',
  fullstack: 'Full Stack Application',
  ai: 'AI & Intelligent Systems',
};

export function ProjectModal({ repo, isBookmarked, onToggleBookmark, onClose }: ProjectModalProps) {
  const [readme, setReadme] = useState<string | null>(null);
  const [loadingReadme, setLoadingReadme] = useState(false);

  useEffect(() => {
    if (!repo) return;
    let active = true;
    setLoadingReadme(true);
    setReadme(null);

    fetchRepoReadme(repo.full_name).then((content) => {
      if (!active) return;
      setReadme(content);
      setLoadingReadme(false);
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [repo, onClose]);

  const category = repo ? classifyRepoCategory(repo) : 'frontend';

  return (
    <AnimatePresence>
      {repo && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key="project-modal-panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#0F172A]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5 dark:border-[#1E293B]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                  <span>{CATEGORY_LABELS[category]}</span>
                  {repo.language && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#475569] dark:text-[#94A3B8]">{repo.language}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>Updated {formatRelativeDate(repo.pushed_at || repo.updated_at)}</span>
                </div>
                <h3
                  id="project-modal-title"
                  className="mt-1.5 font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {formatRepoTitle(repo.name)}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:border-[#1E293B] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="mb-5 aspect-video w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#070B12] dark:border-[#1E293B]">
                <img
                  src={getProject3DImage(repo)}
                  alt={`3D showcase preview for ${formatRepoTitle(repo.name)}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="text-base leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                {repo.description || 'An open-source repository crafted by Nimra Iftikhar.'}
              </p>

              {/* Quantitative Metrics */}
              <div className="mt-5 flex flex-wrap items-center gap-5 border-y border-[#E2E8F0] py-3.5 text-sm text-[#475569] dark:border-[#1E293B] dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Star className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>{repo.stargazers_count} stars</span>
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <GitFork className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>{repo.forks_count} forks</span>
                </span>
                {repo.topics && repo.topics.length > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                      ·
                    </span>
                    <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {repo.topics.slice(0, 6).join(' / ')}
                    </span>
                  </>
                )}
              </div>

              {/* README Preview */}
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold tracking-wide text-[#475569] dark:text-[#94A3B8]">
                  Repository README
                </div>
                {loadingReadme ? (
                  <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#94A3B8]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading repository documentation...</span>
                  </div>
                ) : readme ? (
                  <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 font-mono text-xs leading-relaxed text-[#334155] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]">
                    {readme.slice(0, 2400)}
                    {readme.length > 2400 ? '\n\n... (view full README on GitHub)' : ''}
                  </pre>
                ) : (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#94A3B8]">
                    No README file available for this repository. Open it on GitHub to inspect the source files.
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 dark:border-[#1E293B] dark:bg-[#131926]">
              <button
                type="button"
                onClick={() => onToggleBookmark(repo.id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  isBookmarked
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#60A5FA] dark:bg-[#172554]/60 dark:text-[#93C5FD]'
                    : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'Saved' : 'Save Project'}</span>
              </button>

              <div className="flex items-center gap-3">
                {repo.homepage && /^https?:\/\//i.test(repo.homepage) && (
                  <a
                    href={repo.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}

                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap shrink-0 dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
                >
                  <span>View on GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
