import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
  onOpenCv: () => void;
  unreadCount: number;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({
  brandName,
  isDark,
  onToggleTheme,
  onOpenAdmin,
  onOpenCv,
  unreadCount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0]/90 bg-white/85 backdrop-blur-xl transition-colors duration-200 dark:border-[#1E293B]/90 dark:bg-[#070B12]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] sm:text-xl dark:text-[#F8FAFC]"
        >
          {brandName}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-sm font-medium text-[#475569] transition-colors duration-150 hover:text-[#0F172A] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#2563EB] after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC] dark:after:bg-[#60A5FA]"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenCv}
            className="relative py-1 text-sm font-medium text-[#475569] transition-colors duration-150 hover:text-[#0F172A] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#2563EB] after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC] dark:after:bg-[#60A5FA]"
          >
            CV
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="relative py-1 text-sm font-medium text-[#475569] transition-colors duration-150 hover:text-[#0F172A] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#2563EB] after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC] dark:after:bg-[#60A5FA]"
          >
            Admin{unreadCount > 0 ? ` (${unreadCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: Theme toggle + single primary action */}
        <div className="flex items-center gap-2.5 shrink-0 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] shadow-xs transition-colors duration-150 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="#contact"
            className="hidden h-10 items-center justify-center rounded-xl bg-[#0F172A] px-4 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-[#1E293B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:inline-flex dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
          >
            Let&apos;s Talk
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] md:hidden dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E2E8F0] bg-white/95 px-4 py-4 backdrop-blur-xl md:hidden dark:border-[#1E293B] dark:bg-[#0B0F17]/95"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:text-[#CBD5E1] dark:hover:bg-[#131926]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCv();
              }}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:text-[#CBD5E1] dark:hover:bg-[#131926]"
            >
              View / Download CV
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-left text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:text-[#CBD5E1] dark:hover:bg-[#131926]"
            >
              <span>Admin Dashboard</span>
              {unreadCount > 0 && (
                <span className="font-mono text-xs tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                  {unreadCount} unread
                </span>
              )}
            </button>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-xl bg-[#0F172A] px-4 text-sm font-medium text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]"
            >
              Let&apos;s Talk
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
