import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, Mail, Menu, X } from 'lucide-react';
import { profile } from '@/data/profile';
import { shouldShowProjectsSection } from '@/data/projects';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  href: string;
}

export function Navbar() {
  const [activeId, setActiveId] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = useMemo<NavItem[]>(() => {
    const items: NavItem[] = [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'about', label: 'About', href: '#about' },
    ];

    if (shouldShowProjectsSection) {
      items.push({ id: 'projects', label: 'Portfolio', href: '#projects' });
    }

    items.push(
      { id: 'skills', label: 'Skills', href: '#skills' },
      { id: 'certificates', label: 'Certificates', href: '#certificates' },
      { id: 'contact', label: 'Contact', href: '#contact' }
    );

    return items;
  }, []);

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
    <header className="fixed top-4 inset-x-0 z-50 px-4">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-white/10 bg-black/60 px-4 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md sm:px-5"
      >
        {/* Left: Text Logo */}
        <a
          href="#home"
          className="group flex items-center gap-1.5 font-display text-sm font-bold tracking-tight text-white transition-colors hover:text-accent sm:text-base"
        >
          <span className="font-mono text-accent">&lt;</span>
          <span>{profile.navbarLogo}</span>
          <span className="font-mono text-accent">/&gt;</span>
        </a>

        {/* Center: Smooth-scrolling navigation links */}
        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors lg:text-sm',
                    isActive
                      ? 'text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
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
          <li className="ml-1 pl-1 border-l border-white/10">
            <a
              href={profile.learnHubUrl}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-accent/90 transition-colors hover:bg-accent/10 hover:text-accent lg:text-sm"
              title="Open DevOps Learning Hub (/learn)"
            >
              <span>Learn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </li>
        </ul>

        {/* Right: Social icons & mobile menu toggle */}
        <div className="flex items-center gap-1.5">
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

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-300 transition-colors hover:border-accent/40 hover:text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile floating menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-2 max-w-5xl rounded-3xl border border-white/10 bg-black/85 p-3 shadow-2xl backdrop-blur-xl md:hidden"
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
