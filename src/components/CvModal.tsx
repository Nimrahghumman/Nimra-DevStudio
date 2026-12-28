import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  Mail,
  Phone,
  X,
} from 'lucide-react';
import {
  CV_DETAILS,
  CV_DOWNLOAD_FILENAME,
  CV_PDF_PATH,
} from '../utils/cvDownload';
import type { GitHubRepo, GitHubUser, PortfolioProfile } from '../types/portfolio';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
  profile: PortfolioProfile;
  user: GitHubUser | null;
  repos: GitHubRepo[];
}

export function CvModal({ open, onClose, profile }: CvModalProps) {
  const [activeTab, setActiveTab] = useState<'pdf' | 'summary'>('pdf');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cv-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-3 backdrop-blur-sm sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
        >
          <motion.div
            key="cv-modal-panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#0F172A]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 sm:px-6 dark:border-[#1E293B]">
              <div className="min-w-0">
                <h3
                  id="cv-modal-title"
                  className="font-display text-lg font-semibold text-[#0F172A] sm:text-2xl dark:text-[#F8FAFC]"
                >
                  {profile.name} — Curriculum Vitae
                </h3>
                <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {CV_DETAILS.headline}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="tablist"
                  aria-label="CV preview mode"
                  className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 dark:border-[#1E293B] dark:bg-[#131926]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'pdf'}
                    onClick={() => setActiveTab('pdf')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === 'pdf'
                        ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                        : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    PDF View
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'summary'}
                    onClick={() => setActiveTab('summary')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === 'summary'
                        ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                        : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    Summary
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:text-[#94A3B8] dark:hover:bg-[#1E293B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            {activeTab === 'pdf' ? (
              <div className="relative flex flex-1 flex-col overflow-hidden bg-[#F1F5F9] dark:bg-[#070B12]">
                <iframe
                  src={`${CV_PDF_PATH}#view=FitH`}
                  title={`${profile.name} Curriculum Vitae PDF`}
                  className="hidden h-full w-full flex-1 border-0 sm:block"
                />
                {/* Mobile-friendly PDF notice & quick action */}
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center sm:hidden">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DBEAFE] text-[#2563EB] dark:bg-[#1E3A8A]/40 dark:text-[#60A5FA]">
                    <FileText className="h-7 w-7" />
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {CV_DOWNLOAD_FILENAME}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                      2-page PDF CV covering Artificial Intelligence, Web Development, Python data
                      analysis, education, and featured projects.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={CV_PDF_PATH}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] dark:border-[#334155] dark:bg-[#131926] dark:text-[#F8FAFC]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open Full PDF</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveTab('summary')}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <span>Read Summary Here</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 text-sm text-[#475569] sm:px-7 dark:text-[#CBD5E1]">
                {/* Quick contact strip */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E2E8F0] pb-4 text-xs text-[#475569] dark:border-[#1E293B] dark:text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>{CV_DETAILS.phone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>{profile.email || CV_DETAILS.email}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>{profile.location || CV_DETAILS.location}</span>
                  </span>
                </div>

                {/* Professional Profile */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    Professional Profile
                  </div>
                  <p className="mt-1.5 leading-relaxed">{CV_DETAILS.profileSummary}</p>
                </div>

                {/* Experience */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Professional Experience</span>
                  </div>
                  <div className="mt-3 space-y-4">
                    {CV_DETAILS.experience.map((exp) => (
                      <div
                        key={exp.role}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/80 p-4 dark:border-[#1E293B] dark:bg-[#131926]/80"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {exp.role}
                          </h4>
                          <span className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA]">
                            {exp.duration}
                          </span>
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                          {exp.highlights.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical Skills */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    Technical Skills
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CV_DETAILS.skillGroups.map((group) => (
                      <div
                        key={group.label}
                        className="rounded-xl border border-[#E2E8F0] p-3.5 dark:border-[#1E293B]"
                      >
                        <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {group.label}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                          {group.items.join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education & Certifications */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span>Education</span>
                    </div>
                    <div className="mt-2 space-y-2">
                      {CV_DETAILS.education.map((edu) => (
                        <div
                          key={edu.title}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                            {edu.title}
                          </span>
                          <span className="shrink-0 text-[#64748B] dark:text-[#94A3B8]">
                            {edu.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                      Certifications &amp; Soft Skills
                    </div>
                    <p className="mt-2 text-xs leading-relaxed">{CV_DETAILS.certifications}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                      {CV_DETAILS.softSkills}
                    </p>
                  </div>
                </div>

                {/* Featured CV Projects */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    Featured Projects (from CV)
                  </div>
                  <div className="mt-2.5 space-y-3 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                    {CV_DETAILS.featuredProjects.map((project) => (
                      <div key={project.name} className="pt-2.5 first:pt-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {project.name}
                          </span>
                          <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                            {project.stack}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs">{project.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 sm:px-6 dark:border-[#1E293B] dark:bg-[#131926]">
              <span className="hidden text-xs text-[#64748B] sm:inline dark:text-[#94A3B8]">
                {CV_DOWNLOAD_FILENAME} · 2 pages
              </span>

              <div className="flex w-full flex-wrap items-center justify-end gap-2.5 sm:w-auto">
                <a
                  href={CV_PDF_PATH}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] sm:text-sm dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open PDF</span>
                </a>

                <a
                  href={CV_PDF_PATH}
                  download={CV_DOWNLOAD_FILENAME}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] sm:text-sm dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download CV (PDF)</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
