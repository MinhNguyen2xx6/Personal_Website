import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, Mail, Menu, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { profile } from '@/data/profile';
import { shouldShowProjectsSection } from '@/data/projects';
import { cn } from '@/lib/utils';
import { LanguageToggle } from './LanguageToggle';

interface NavItem {
  id: string;
  label: string;
  href: string;
}

export function Navbar() {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = useMemo<NavItem[]>(() => {
    const items: NavItem[] = [
      { id: 'home', label: t({ en: 'Home', vi: 'Trang chủ' }), href: '#home' },
      { id: 'about', label: t({ en: 'About', vi: 'Giới thiệu' }), href: '#about' },
    ];

    if (shouldShowProjectsSection) {
      items.push({ id: 'projects', label: t({ en: 'Portfolio', vi: 'Dự án' }), href: '#projects' });
    }

    items.push(
      { id: 'skills', label: t({ en: 'Skills', vi: 'Kỹ năng' }), href: '#skills' },
      { id: 'certificates', label: t({ en: 'Certificates', vi: 'Chứng chỉ' }), href: '#certificates' },
      { id: 'contact', label: t({ en: 'Contact', vi: 'Liên hệ' }), href: '#contact' }
    );

    return items;
  }, [t]);

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navItems]);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full border border-white/10 bg-black/70 px-3.5 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md sm:px-5 sm:py-2.5"
      >
        {/* Left: Text Logo */}
        <a
          href="#home"
          className="group flex shrink-0 items-center gap-1 font-display text-sm font-bold tracking-tight text-white transition-colors hover:text-accent sm:text-base"
        >
          <span className="font-mono text-accent">&lt;</span>
          <span>{profile.navbarLogo}</span>
          <span className="font-mono text-accent">/&gt;</span>
        </a>

        {/* Center: Smooth-scrolling navigation links (Desktop) */}
        <ul className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={cn(
                    'relative whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors xl:px-3.5 xl:text-sm',
                    isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full border border-accent/35 bg-accent/15"
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
          <li className="ml-1 border-l border-white/10 pl-1">
            <a
              href={profile.learnHubUrl}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-accent/90 transition-colors hover:bg-accent/10 hover:text-accent xl:text-sm"
              title="Open DevOps Learning Hub (/learn)"
            >
              <span>Learn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </li>
        </ul>

        {/* Right: Language Switcher + Social icons + Mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageToggle variant="dark" />

          <div className="hidden items-center gap-0.5 sm:flex">
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={profile.socials.email}
              aria-label="Email"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-accent"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-300 transition-colors hover:border-accent/40 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet floating menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-2 max-w-5xl rounded-3xl border border-white/10 bg-black/90 p-3 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors',
                    activeId === item.id
                      ? 'bg-accent/15 text-accent'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  )}
                >
                  {item.label}
                </a>
              ))}

              <a
                href={profile.learnHubUrl}
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center justify-between rounded-2xl border border-accent/25 bg-accent/10 px-4 py-2.5 text-sm font-medium text-accent"
              >
                <span>DevOps Learning Hub (/learn)</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <div className="mt-2 flex items-center justify-between border-t border-white/10 px-2 pt-3 sm:hidden">
                <span className="font-mono text-[11px] text-zinc-500">
                  {t({ en: 'Connect', vi: 'Kết nối' })}
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-300"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-300"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <a
                    href={profile.socials.email}
                    aria-label="Email"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-accent"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
