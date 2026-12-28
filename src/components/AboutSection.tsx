import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Download, FileText, MapPin } from 'lucide-react';
import { CV_DETAILS, CV_DOWNLOAD_FILENAME, CV_PDF_PATH } from '../utils/cvDownload';
import type { GitHubUser, PortfolioProfile } from '../types/portfolio';

interface AboutSectionProps {
  profile: PortfolioProfile;
  user: GitHubUser | null;
  onOpenCvModal: () => void;
}

export function AboutSection({ profile, user, onOpenCvModal }: AboutSectionProps) {
  const [backdropError, setBackdropError] = useState(false);
  const displayLocation = profile.location || user?.location || CV_DETAILS.location;
  const displayHandle = user?.login || profile.githubUsername;

  return (
    <section id="about" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Editorial Artwork / Atelier Visual */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="glass-surface relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-[#E2E8F0] transition-transform duration-300 hover:-translate-y-1 sm:min-h-[280px] dark:border-[#1E293B]">
              {!backdropError ? (
                <img
                  src="/src/assets/images/soft_atelier_backdrop_1796736658299.jpg"
                  alt="Minimalist architectural glass study"
                  referrerPolicy="no-referrer"
                  onError={() => setBackdropError(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[260px] w-full items-center justify-center bg-gradient-to-br from-[#F1F5F9] via-[#FFFFFF] to-[#EFF6FF] p-8 dark:from-[#0F172A] dark:via-[#131926] dark:to-[#1E293B]">
                  <span className="font-display text-2xl italic text-[#0F172A] dark:text-[#F8FAFC]">
                    Design with Clarity
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/45 to-transparent p-6 text-white">
                <div className="text-xs font-medium text-[#CBD5E1]">
                  01. Philosophy &amp; Craft
                </div>
                <p className="mt-1 font-display text-xl font-medium">
                  Calm interfaces backed by resilient engineering.
                </p>
              </div>
            </div>
          </motion.div>

          {/* About Copy & GitHub Bio Integration */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
            className="glass-surface flex flex-col justify-between rounded-2xl border border-[#E2E8F0] p-6 sm:p-9 lg:col-span-7 dark:border-[#1E293B]"
          >
            <div>
              <div className="text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]">
                About {profile.name.split(' ')[0] || 'Nimra'}
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
                {profile.aboutHeading}
              </h2>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-[#94A3B8]">
                <p>{profile.aboutParagraph1 || user?.bio}</p>
                <p>{profile.aboutParagraph2}</p>
              </div>

              {/* Concise Experience & Education snapshot synced from CV */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2 dark:border-[#1E293B]">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    Experience
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    1 Year Artificial Intelligence · 1 Year Web Development · Computer Operations
                  </p>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    Education &amp; Certs
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    BS Degree (2-year, pursuing) · Computer Operator Certificate
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5 text-sm text-[#475569] dark:border-[#1E293B] dark:text-[#94A3B8]">
              <div className="flex flex-wrap items-center gap-3">
                {displayLocation && (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                      <span>{displayLocation}</span>
                    </span>
                    <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                      ·
                    </span>
                  </>
                )}
                <span>{profile.availabilityText}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenCvModal}
                  className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] transition-colors hover:text-[#2563EB] whitespace-nowrap shrink-0 dark:text-[#F8FAFC] dark:hover:text-[#60A5FA]"
                >
                  <FileText className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>View CV</span>
                </button>
                <a
                  href={CV_PDF_PATH}
                  download={CV_DOWNLOAD_FILENAME}
                  className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] transition-colors hover:text-[#2563EB] whitespace-nowrap shrink-0 dark:text-[#F8FAFC] dark:hover:text-[#60A5FA]"
                >
                  <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>PDF</span>
                </a>
                <a
                  href={user?.html_url || `https://github.com/${profile.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8] whitespace-nowrap shrink-0 dark:text-[#60A5FA] dark:hover:text-[#93C5FD]"
                >
                  <span>@{displayHandle}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
