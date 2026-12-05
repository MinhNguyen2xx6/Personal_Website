import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, BookOpen, FileText } from 'lucide-react';
import { profile } from '@/data/profile';
import { shouldShowProjectsSection } from '@/data/projects';
import { Lanyard } from './Lanyard';
import { TypewriterText } from './TypewriterText';

interface HeroSectionProps {
  onOpenCv: () => void;
}

export function HeroSection({ onOpenCv }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden"
    >
      {/* Desktop Full-Bleed 3D Lanyard Layer: hangs from the very top edge behind z-50 Navbar */}
      <div className="absolute inset-0 z-10 hidden lg:block">
        <Lanyard variant="desktop-overlay" />
      </div>

      {/* Foreground Content Container */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-6xl px-5 pb-16 pt-28 sm:px-8 lg:py-24">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto lg:col-span-6"
          >
            {/* Status badge */}
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
              <span className="font-mono text-xs text-zinc-300">{profile.availabilityText}</span>
            </div>

            {/* Greeting + Bold Uppercase Typewriter Display Name */}
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-zinc-400 sm:text-sm">
              {profile.greeting}
            </p>

            <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.05]">
              <TypewriterText text={profile.displayName} />
            </h1>

            <p className="mt-4 font-display text-base font-medium text-accent sm:text-xl">
              {profile.role}
            </p>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
              {profile.shortBio}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {shouldShowProjectsSection ? (
                <a
                  href="#projects"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black shadow-glow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-400"
                >
                  <span>View Selected Works</span>
                  <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>
              ) : (
                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black shadow-glow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-400"
                >
                  <span>View Selected Works</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              )}

              <button
                type="button"
                onClick={onOpenCv}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10"
              >
                <FileText className="h-4 w-4 text-accent" />
                <span>Preview Resume (CV)</span>
              </button>
            </div>

            {/* Secondary link to preserved /learn DevOps Learning Hub */}
            <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5 text-xs text-zinc-400 sm:text-sm">
              <a
                href={profile.learnHubUrl}
                className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 text-zinc-300 backdrop-blur-sm transition-colors hover:border-accent/40 hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                <span>DevOps Learning Hub</span>
                <span className="font-mono text-xs text-accent">/learn ↗</span>
              </a>
              <span className="hidden text-zinc-600 sm:inline">•</span>
              <span className="font-mono text-xs text-zinc-500">{profile.location}</span>
            </div>
          </motion.div>

          {/* Mobile / Tablet Inline 3D Lanyard */}
          <div className="pointer-events-auto lg:hidden">
            <Lanyard variant="mobile-inline" />
          </div>
        </div>
      </div>

      {/* Subtle bottom-right interactive drag hint on desktop */}
      <div className="pointer-events-none absolute bottom-6 right-8 z-20 hidden rounded-full border border-white/10 bg-black/60 px-3.5 py-1 font-mono text-[11px] text-zinc-400 backdrop-blur-md lg:block">
        Drag &amp; swing 3D badge
      </div>
    </section>
  );
}
