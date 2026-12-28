import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import {
  Atom,
  Bot,
  Braces,
  Code2,
  Cpu,
  Database,
  Figma,
  FileCode2,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Server,
  Sparkles,
  Wind,
} from 'lucide-react';
import type { SkillColorId, SkillGroupId, StoredSkillItem } from '../types/portfolio';

interface SkillsSectionProps {
  skills: StoredSkillItem[];
}

const ICON_MAP: Record<string, typeof Atom> = {
  Atom,
  Globe,
  FileCode2,
  Wind,
  Layers,
  Sparkles,
  Server,
  Braces,
  Database,
  HardDrive,
  Bot,
  Cpu,
  Figma,
  GitBranch,
  Code2,
};

const COLOR_STYLES: Record<SkillColorId, { iconAccent: string; cardGlow: string }> = {
  cyan: {
    iconAccent:
      'bg-gradient-to-br from-cyan-400/25 to-sky-500/20 text-cyan-600 border-cyan-400/40 dark:from-cyan-400/25 dark:to-sky-500/15 dark:text-cyan-300 dark:border-cyan-400/35',
    cardGlow: 'hover:border-cyan-400/50 dark:hover:border-cyan-400/45',
  },
  indigo: {
    iconAccent:
      'bg-gradient-to-br from-indigo-500/25 to-violet-500/20 text-indigo-600 border-indigo-400/40 dark:from-indigo-400/25 dark:to-violet-500/15 dark:text-indigo-300 dark:border-indigo-400/35',
    cardGlow: 'hover:border-indigo-400/50 dark:hover:border-indigo-400/45',
  },
  blue: {
    iconAccent:
      'bg-gradient-to-br from-blue-500/25 to-indigo-500/20 text-blue-600 border-blue-400/40 dark:from-blue-400/25 dark:to-indigo-500/15 dark:text-blue-300 dark:border-blue-400/35',
    cardGlow: 'hover:border-blue-400/50 dark:hover:border-blue-400/45',
  },
  teal: {
    iconAccent:
      'bg-gradient-to-br from-teal-400/25 to-emerald-500/20 text-teal-600 border-teal-400/40 dark:from-teal-400/25 dark:to-emerald-500/15 dark:text-teal-300 dark:border-teal-400/35',
    cardGlow: 'hover:border-teal-400/50 dark:hover:border-teal-400/45',
  },
  fuchsia: {
    iconAccent:
      'bg-gradient-to-br from-fuchsia-500/25 to-pink-500/20 text-fuchsia-600 border-fuchsia-400/40 dark:from-fuchsia-400/25 dark:to-pink-500/15 dark:text-fuchsia-300 dark:border-fuchsia-400/35',
    cardGlow: 'hover:border-fuchsia-400/50 dark:hover:border-fuchsia-400/45',
  },
  emerald: {
    iconAccent:
      'bg-gradient-to-br from-emerald-500/25 to-green-500/20 text-emerald-600 border-emerald-400/40 dark:from-emerald-400/25 dark:to-green-500/15 dark:text-emerald-300 dark:border-emerald-400/35',
    cardGlow: 'hover:border-emerald-400/50 dark:hover:border-emerald-400/45',
  },
  violet: {
    iconAccent:
      'bg-gradient-to-br from-violet-500/25 to-purple-500/20 text-violet-600 border-violet-400/40 dark:from-violet-400/25 dark:to-purple-500/15 dark:text-violet-300 dark:border-violet-400/35',
    cardGlow: 'hover:border-violet-400/50 dark:hover:border-violet-400/45',
  },
  amber: {
    iconAccent:
      'bg-gradient-to-br from-amber-500/25 to-orange-500/20 text-amber-600 border-amber-400/40 dark:from-amber-400/25 dark:to-orange-500/15 dark:text-amber-300 dark:border-amber-400/35',
    cardGlow: 'hover:border-amber-400/50 dark:hover:border-amber-400/45',
  },
  purple: {
    iconAccent:
      'bg-gradient-to-br from-purple-500/25 to-fuchsia-500/20 text-purple-600 border-purple-400/40 dark:from-purple-400/25 dark:to-fuchsia-500/15 dark:text-purple-300 dark:border-purple-400/35',
    cardGlow: 'hover:border-purple-400/50 dark:hover:border-purple-400/45',
  },
  rose: {
    iconAccent:
      'bg-gradient-to-br from-rose-500/25 to-pink-500/20 text-rose-600 border-rose-400/40 dark:from-rose-400/25 dark:to-pink-500/15 dark:text-rose-300 dark:border-rose-400/35',
    cardGlow: 'hover:border-rose-400/50 dark:hover:border-rose-400/45',
  },
  orange: {
    iconAccent:
      'bg-gradient-to-br from-orange-500/25 to-amber-500/20 text-orange-600 border-orange-400/40 dark:from-orange-400/25 dark:to-amber-500/15 dark:text-orange-300 dark:border-orange-400/35',
    cardGlow: 'hover:border-orange-400/50 dark:hover:border-orange-400/45',
  },
};

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [selectedGroup, setSelectedGroup] = useState<SkillGroupId>('all');
  const [radius, setRadius] = useState<number>(200);
  const [maxScale, setMaxScale] = useState<number>(2.1);
  const [dur, setDur] = useState<number>(0.35);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const visibleSkills = useMemo(() => {
    if (selectedGroup === 'all') return skills;
    return skills.filter((skill) => skill.category === selectedGroup);
  }, [skills, selectedGroup]);

  useEffect(() => {
    if (!stageRef.current) return;
    const cards = gsap.utils.toArray<HTMLElement>('.skill-proximity-card', stageRef.current);
    gsap.set(cards, { scale: 1, z: 0, rotateX: 0, rotateY: 0, transformOrigin: 'center center' });
    cards.forEach((card) => {
      const wrapper = card.parentElement;
      if (wrapper) wrapper.style.zIndex = '1';
    });
  }, [visibleSkills]);

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const mx = e.clientX;
    const my = e.clientY;
    const cards = gsap.utils.toArray<HTMLElement>('.skill-proximity-card', stageRef.current);

    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy);

      const p = gsap.utils.clamp(0, 1, gsap.utils.mapRange(0, radius, 1, 0, d));
      const nextScale = 1 + (maxScale - 1) * p;
      const tiltY = gsap.utils.clamp(-10, 10, (dx / Math.max(r.width / 2, 1)) * 8) * p;
      const tiltX = gsap.utils.clamp(-10, 10, -(dy / Math.max(r.height / 2, 1)) * 8) * p;

      const wrapper = card.parentElement;
      if (wrapper) {
        wrapper.style.zIndex = String(Math.round(p * 40) + 1);
      }

      gsap.to(card, {
        scale: nextScale,
        z: p * 42,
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
    const cards = gsap.utils.toArray<HTMLElement>('.skill-proximity-card', stageRef.current);
    cards.forEach((card) => {
      const wrapper = card.parentElement;
      if (wrapper) wrapper.style.zIndex = '1';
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

  return (
    <section id="skills" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header & Discipline Tabs */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]">
              Capabilities &amp; Stack
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
              Skills &amp; Engineering Focus
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#475569] sm:text-base dark:text-[#94A3B8]">
              Interactive technology constellation with colorful 3D cursor proximity scaling.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skill disciplines"
            className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]/90 p-1 dark:border-[#1E293B] dark:bg-[#131926]"
          >
            {(
              [
                { id: 'all', label: 'All Skills' },
                { id: 'frontend', label: 'Frontend' },
                { id: 'fullstack', label: 'Full Stack' },
                { id: 'ai', label: 'AI' },
                { id: 'craft', label: 'Design' },
              ] as { id: SkillGroupId; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={selectedGroup === tab.id}
                type="button"
                onClick={() => setSelectedGroup(tab.id)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedGroup === tab.id
                    ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                    : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Proximity Controls Bar (Radius, Max Scale, Duration) */}
        <div className="glass-surface mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] px-5 py-3.5 sm:flex-row sm:items-center dark:border-[#1E293B]">
          <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
            Proximity Scale Controls
          </div>

          <div className="grid grid-cols-1 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-6">
            <label className="flex items-center justify-between gap-2.5 text-xs text-[#334155] sm:justify-start dark:text-[#CBD5E1]">
              <span className="font-medium whitespace-nowrap">Radius</span>
              <div className="flex items-center gap-2.5">
                <input
                  id="ctrlRadius"
                  type="range"
                  min={80}
                  max={400}
                  step={10}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span
                  id="valRadius"
                  className="w-11 font-mono text-[11px] tabular-nums text-[#2563EB] dark:text-[#60A5FA]"
                >
                  {radius}px
                </span>
              </div>
            </label>

            <label className="flex items-center justify-between gap-2.5 text-xs text-[#334155] sm:justify-start dark:text-[#CBD5E1]">
              <span className="font-medium whitespace-nowrap">Max Scale</span>
              <div className="flex items-center gap-2.5">
                <input
                  id="ctrlScale"
                  type="range"
                  min={1.2}
                  max={3.5}
                  step={0.1}
                  value={maxScale}
                  onChange={(e) => setMaxScale(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span
                  id="valScale"
                  className="w-10 font-mono text-[11px] tabular-nums text-[#2563EB] dark:text-[#60A5FA]"
                >
                  {maxScale.toFixed(2)}×
                </span>
              </div>
            </label>

            <label className="flex items-center justify-between gap-2.5 text-xs text-[#334155] sm:justify-start dark:text-[#CBD5E1]">
              <span className="font-medium whitespace-nowrap">Duration</span>
              <div className="flex items-center gap-2.5">
                <input
                  id="ctrlDur"
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={dur}
                  onChange={(e) => setDur(Number(e.target.value))}
                  className="studio-range w-24"
                />
                <span
                  id="valDur"
                  className="w-10 font-mono text-[11px] tabular-nums text-[#2563EB] dark:text-[#60A5FA]"
                >
                  {dur.toFixed(2)}s
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Open Centered Scattered Proximity Scale Stage (no enclosing box) */}
        <div
          id="skills-stage"
          ref={stageRef}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          className="projects-stage-3d relative mt-6 p-2 sm:h-[560px] sm:p-6"
        >

          {/* Centered Inner Bounding Field */}
          <div className="relative z-10 mx-auto grid max-w-5xl grid-cols-2 gap-3.5 sm:block sm:h-full sm:w-full">
            {visibleSkills.map((skill, index) => {
              const Icon = ICON_MAP[skill.iconName] || Code2;
              const styleTokens = COLOR_STYLES[skill.color] || COLOR_STYLES.blue;
              const isSubset = selectedGroup !== 'all';
              const cols = Math.min(Math.max(visibleSkills.length, 1), 3);
              const subsetX = isSubset
                ? visibleSkills.length === 2
                  ? `${34 + index * 32}%`
                  : visibleSkills.length === 1
                  ? '50%'
                  : `${22 + (index % cols) * 28}%`
                : skill.x;
              const subsetY = isSubset
                ? visibleSkills.length <= 3
                  ? '50%'
                  : `${34 + Math.floor(index / cols) * 34}%`
                : skill.y;

              return (
                <div
                  key={skill.id}
                  style={
                    {
                      '--x': subsetX,
                      '--y': subsetY,
                      '--r': skill.r,
                    } as React.CSSProperties
                  }
                  className="relative flex justify-center sm:absolute sm:top-[var(--y)] sm:left-[var(--x)] sm:[transform:translate(-50%,-50%)_rotate(var(--r))]"
                >
                  <div
                    className={`skill-proximity-card glass-surface glass-card-3d flex w-full max-w-[160px] cursor-default flex-col items-center gap-2.5 rounded-2xl border border-[#E2E8F0] px-3 py-3.5 text-center transition-colors sm:w-[136px] sm:px-4 dark:border-[#243047] ${styleTokens.cardGlow}`}
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border shadow-sm ${styleTokens.iconAccent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {skill.title}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        {skill.categoryLabel}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <span className="pointer-events-none relative mt-5 hidden text-center text-xs font-medium text-[#64748B] sm:absolute sm:right-6 sm:bottom-4 sm:mt-0 sm:block dark:text-[#94A3B8]">
            move cursor over grid
          </span>
        </div>
      </div>
    </section>
  );
}
