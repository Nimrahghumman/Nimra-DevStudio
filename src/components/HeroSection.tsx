import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import {
  ArrowDownRight,
  Code2,
  Cpu,
  Download,
  Github,
  Globe,
  Layers,
  Linkedin,
  Mail,
  Terminal,
} from 'lucide-react';
import type { GitHubUser, PortfolioProfile } from '../types/portfolio';

interface HeroSectionProps {
  profile: PortfolioProfile;
  user: GitHubUser | null;
  onOpenCvModal: () => void;
}

const FLOATING_TECH = [
  {
    label: 'React',
    icon: Code2,
    position: '-top-2 left-1 sm:-top-3 sm:left-4',
    tint: 'bg-white/95 text-[#0F172A] border-[#E2E8F0] dark:bg-[#131926]/95 dark:text-[#F8FAFC] dark:border-[#1E293B]',
    iconColor: 'text-[#2563EB] dark:text-[#60A5FA]',
    delay: 0,
    yOffset: -8,
    depthZ: 56,
  },
  {
    label: 'Next.js',
    icon: Globe,
    position: 'top-6 right-0 sm:top-8 sm:-right-5',
    tint: 'bg-white/95 text-[#0F172A] border-[#E2E8F0] dark:bg-[#131926]/95 dark:text-[#F8FAFC] dark:border-[#1E293B]',
    iconColor: 'text-[#0F172A] dark:text-[#CBD5E1]',
    delay: 0.4,
    yOffset: 9,
    depthZ: 72,
  },
  {
    label: 'TypeScript',
    icon: Terminal,
    position: 'bottom-12 left-0 sm:-left-6',
    tint: 'bg-white/95 text-[#0F172A] border-[#E2E8F0] dark:bg-[#131926]/95 dark:text-[#F8FAFC] dark:border-[#1E293B]',
    iconColor: 'text-[#2563EB] dark:text-[#60A5FA]',
    delay: 0.8,
    yOffset: -7,
    depthZ: 64,
  },
  {
    label: 'Full Stack',
    icon: Layers,
    position: 'bottom-6 right-0 sm:bottom-4 sm:right-2',
    tint: 'bg-white/95 text-[#0F172A] border-[#E2E8F0] dark:bg-[#131926]/95 dark:text-[#F8FAFC] dark:border-[#1E293B]',
    iconColor: 'text-[#0284C7] dark:text-[#38BDF8]',
    delay: 1.1,
    yOffset: 8,
    depthZ: 48,
  },
  {
    label: 'AI Systems',
    icon: Cpu,
    position: '-bottom-3 left-1/2 -translate-x-1/2 sm:-bottom-5',
    tint: 'bg-white/95 text-[#0F172A] border-[#E2E8F0] dark:bg-[#131926]/95 dark:text-[#F8FAFC] dark:border-[#1E293B]',
    iconColor: 'text-[#2563EB] dark:text-[#60A5FA]',
    delay: 1.4,
    yOffset: -6,
    depthZ: 68,
  },
];

export function HeroSection({ profile, user, onOpenCvModal }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const tiltStageRef = useRef<HTMLDivElement | null>(null);

  const roles = profile.typingRoles.length > 0 ? profile.typingRoles : ['Frontend Developer'];
  const safeRoleIndex = roleIndex % roles.length;

  useEffect(() => {
    const currentRole = roles[safeRoleIndex];
    let timeoutId: number;

    if (!isDeleting && charCount < currentRole.length) {
      timeoutId = window.setTimeout(() => setCharCount((c) => c + 1), 65);
    } else if (!isDeleting && charCount === currentRole.length) {
      timeoutId = window.setTimeout(() => setIsDeleting(true), 1700);
    } else if (isDeleting && charCount > 0) {
      timeoutId = window.setTimeout(() => setCharCount((c) => c - 1), 36);
    } else {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }

    return () => window.clearTimeout(timeoutId);
  }, [charCount, isDeleting, safeRoleIndex, roles]);

  const handleHeroMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!tiltStageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const rect = tiltStageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(tiltStageRef.current, {
      rotateY: nx * 16,
      rotateX: -ny * 16,
      duration: 0.45,
      overwrite: true,
      ease: 'power2.out',
    });
  };

  const handleHeroMouseLeave = () => {
    if (!tiltStageRef.current) return;
    gsap.to(tiltStageRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.55,
      overwrite: true,
      ease: 'power2.out',
    });
  };

  const typedText = roles[safeRoleIndex].slice(0, charCount);

  return (
    <section id="top" className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Typography & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-4 flex flex-wrap items-center gap-2 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]">
              <span>{profile.name}</span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">
                ·
              </span>
              <span className="text-[#475569] dark:text-[#94A3B8]">{profile.kickerRole}</span>
            </div>

            <h1 className="font-display text-3xl font-semibold leading-[1.14] tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.4rem] dark:text-[#F8FAFC]">
              {profile.headline}
            </h1>

            <div className="mt-4 flex min-h-[2.25rem] flex-wrap items-center text-base font-medium text-[#334155] sm:text-xl dark:text-[#CBD5E1]">
              <span className="mr-2 text-[#64748B] dark:text-[#94A3B8]">Specializing as a</span>
              <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {typedText}
              </span>
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-5 w-[2px] animate-pulse bg-[#2563EB] dark:bg-[#60A5FA]"
              />
            </div>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#475569] sm:text-[1.0625rem] dark:text-[#94A3B8]">
              {profile.intro}
            </p>

            {/* Primary CTA + Secondary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-3.5">
              <a
                href="#projects"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(15,23,42,0.45)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1E293B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-6 dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:shadow-none dark:hover:bg-[#E2E8F0]"
              >
                <span>View My Projects</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onOpenCvModal}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#F8FAFC] dark:hover:border-[#334155] dark:hover:bg-[#1E293B]"
              >
                <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                <span>View / Download CV</span>
              </button>

              <a
                href="#contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-transparent px-4 py-2.5 text-sm font-medium text-[#475569] transition-colors duration-150 hover:bg-[#F1F5F9] hover:text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:text-[#94A3B8] dark:hover:bg-[#131926] dark:hover:text-[#F8FAFC]"
              >
                <span>Contact Me</span>
              </a>
            </div>

            {/* Social Media Links */}
            <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-[#475569] sm:gap-5 dark:text-[#94A3B8]">
              <a
                href={user?.html_url || `https://github.com/${profile.githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:hover:text-[#60A5FA]"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                /
              </span>
              <a
                href={profile.linkedinUrl || 'https://www.linkedin.com/in/Nimrahghumman'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:hover:text-[#60A5FA]"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                /
              </span>
              <a
                href="#contact"
                className="inline-flex min-h-[40px] items-center gap-2 transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:hover:text-[#60A5FA]"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Circular Portrait Stage + Layered Floating Tech */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            style={{ perspective: 1100 }}
            className="relative flex items-center justify-center lg:col-span-5"
          >
            <div
              ref={tiltStageRef}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative flex h-[288px] w-[288px] items-center justify-center sm:h-[380px] sm:w-[380px]"
            >
              {/* Clean Cool Atmospheric Halo */}
              <div
                aria-hidden="true"
                style={{ transform: 'translateZ(-24px)' }}
                className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#DBEAFE] via-[#E2E8F0] to-[#E0F2FE] opacity-90 blur-2xl dark:from-[#1E3A8A]/40 dark:via-[#1E293B]/50 dark:to-[#0C4A6E]/35"
              />

              {/* Outer 3D Glass Ring */}
              <div
                style={{ transform: 'translateZ(18px)' }}
                className="glass-surface relative flex h-[228px] w-[228px] items-center justify-center rounded-full border border-[#E2E8F0] p-2.5 sm:h-[316px] sm:w-[316px] sm:p-3 dark:border-[#1E293B]"
              >
                <div className="relative h-full w-full overflow-hidden rounded-full bg-gradient-to-br from-[#F1F5F9] via-[#FFFFFF] to-[#EFF6FF] shadow-inner dark:from-[#131926] dark:via-[#0F172A] dark:to-[#172554]">
                  {!imgError ? (
                    <img
                      src="/src/assets/images/nimra_profile_portrait_1796736657595.jpg"
                      alt={`Portrait of ${profile.name}, ${profile.kickerRole}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <span className="font-display text-5xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        NI
                      </span>
                      <span className="mt-2 text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                        Nimra Iftikhar
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Floating Tech Icons at distinct 3D Z-depths */}
              {FLOATING_TECH.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    aria-hidden="true"
                    style={{ transform: `translateZ(${item.depthZ}px)` }}
                    animate={{ y: [0, item.yOffset, 0] }}
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: item.delay,
                    }}
                    className={`absolute ${item.position} z-10 flex items-center gap-2 rounded-xl border px-3 py-2 shadow-[0_12px_24px_-10px_rgba(15,23,42,0.16)] backdrop-blur-md ${item.tint}`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${item.iconColor}`} />
                    <span className="text-xs font-medium whitespace-nowrap">{item.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
