import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FolderCode,
  FolderGit2,
  Github,
  Globe,
  Layers,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { profile } from '@/data/profile';
import {
  projects,
  SHOW_EMPTY_PROJECTS,
  shouldShowProjectsSection,
  type Project,
} from '@/data/projects';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';

interface ProjectsSectionProps {
  onNavigate?: (path: string) => void;
}

/**
 * Computes the signed circular offset of slide `index` relative to `activeIndex`.
 * - For >= 3 projects: wraps symmetrically (-1 on left, 0 center, +1 on right).
 * - For 2 projects: shows the other slide cleanly on the right when index 0 is active,
 *   and on the left when index 1 is active (avoids duplicating the same card on both sides).
 */
function getSlideOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  if (total === 2) {
    return index - activeIndex; // -1 or +1
  }
  let diff = index - activeIndex;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function ProjectsSection({ onNavigate }: ProjectsSectionProps) {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; pointerId: number } | null>(null);
  const didDragRef = useRef(false);

  const total = projects.length;
  const activeProject: Project | undefined = projects[activeIndex] ?? projects[0];

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total <= 1) return;
      setActiveIndex(((nextIndex % total) + total) % total);
    },
    [total]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  // Keyboard arrow navigation when section is focused/active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (total <= 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        const el = document.getElementById('projects');
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3) {
          goNext();
        }
      } else if (e.key === 'ArrowLeft') {
        const el = document.getElementById('projects');
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3) {
          goPrev();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, total]);

  if (!shouldShowProjectsSection) {
    return null;
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    // Ignore drags starting on interactive buttons/links
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, pointerId: e.pointerId };
    didDragRef.current = false;
    setIsDragging(true);
    setDragOffsetX(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 6) {
      didDragRef.current = true;
    }
    setDragOffsetX(Math.max(-180, Math.min(180, dx)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const dx = e.clientX - dragStartRef.current.x;
    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (dx <= -55) {
      goNext();
    } else if (dx >= 55) {
      goPrev();
    }
  };

  const handleOpenCaseStudy = (e: React.MouseEvent, url?: string) => {
    if (didDragRef.current) {
      e.preventDefault();
      didDragRef.current = false;
      return;
    }
    if (url && onNavigate) {
      e.preventDefault();
      onNavigate(url);
    }
  };

  return (
    <section
      id="projects"
      className="relative overflow-hidden py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <SectionHeading
          eyebrow={t({ en: 'Portfolio', vi: 'Dự án' })}
          title={t({ en: 'Featured', vi: 'Dự án' })}
          accentWord={t({ en: 'Projects', vi: 'Nổi bật' })}
          description={t({
            en: 'Drag, swipe, or click the arrows to browse interactive architecture case studies and production infrastructure projects.',
            vi: 'Kéo ngang, vuốt hoặc bấm mũi tên để chuyển đổi giữa các dự án kiến trúc hạ tầng và mở trang phân tích chi tiết.',
          })}
        />
      </div>

      {projects.length === 0 && SHOW_EMPTY_PROJECTS ? (
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="glass-card mx-auto flex max-w-2xl flex-col items-center rounded-3xl px-6 py-14 text-center"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
              <FolderCode className="h-7 w-7" />
            </div>
            <p className="max-w-md text-base font-medium text-zinc-200 sm:text-lg">
              {t({
                en: 'Selected works are being updated — check out my GitHub in the meantime',
                vi: 'Các dự án nổi bật đang được cập nhật — mời bạn xem qua GitHub của tôi trong lúc chờ',
              })}
            </p>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-orange-400"
            >
              <Github className="h-4 w-4" />
              <span>{t({ en: 'Explore GitHub', vi: 'Xem GitHub' })}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      ) : activeProject ? (
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          {/* Interactive Coverflow Stage */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={cn(
              'relative mx-auto flex h-[230px] w-full select-none items-center justify-center touch-pan-y sm:h-[360px] md:h-[430px] lg:h-[470px]',
              total > 1 && (isDragging ? 'cursor-grabbing' : 'cursor-grab')
            )}
            aria-roledescription="carousel"
            aria-label={t({ en: 'Featured Projects Carousel', vi: 'Danh sách dự án nổi bật' })}
          >
            {projects.map((project, index) => {
              const offset = getSlideOffset(index, activeIndex, total);
              const isCenter = offset === 0;
              const isVisible = Math.abs(offset) <= 1;

              // Responsive horizontal spread: peeks cleanly behind left/right on tablet+
              const baseTranslatePct = offset * 62;

              return (
                <motion.div
                  key={project.id}
                  initial={false}
                  animate={{
                    x: `calc(${baseTranslatePct}% + ${isCenter ? dragOffsetX : dragOffsetX * 0.45}px)`,
                    scale: isCenter ? 1 : 0.82,
                    opacity: !isVisible ? 0 : isCenter ? 1 : 0.36,
                    filter: isCenter ? 'blur(0px)' : 'blur(1.2px)',
                  }}
                  transition={
                    isDragging
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 280, damping: 30, mass: 0.9 }
                  }
                  style={{
                    zIndex: isCenter ? 20 : isVisible ? 10 : 0,
                    pointerEvents: isVisible ? 'auto' : 'none',
                  }}
                  onClick={() => {
                    if (!isCenter && !didDragRef.current) {
                      setActiveIndex(index);
                    }
                  }}
                  className={cn(
                    'absolute w-[92%] max-w-[740px] sm:w-[76%] md:w-[68%] lg:w-[64%]',
                    !isCenter && 'cursor-pointer hover:opacity-60'
                  )}
                >
                  <div
                    className={cn(
                      'group relative aspect-video w-full overflow-hidden rounded-2xl border bg-[#090a10] transition-colors duration-300',
                      isCenter
                        ? 'border-white/20 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.9),0_0_40px_-18px_rgba(249,115,22,0.28)] hover:border-accent/55'
                        : 'border-white/10 shadow-2xl'
                    )}
                  >
                    <img
                      src={project.image}
                      alt={t(project.title)}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />

                    {/* Subtle dark overlay on inactive side cards */}
                    {!isCenter && (
                      <div className="pointer-events-none absolute inset-0 bg-black/45 transition-opacity group-hover:bg-black/25" />
                    )}

                    {/* Center card clickable overlay badge */}
                    {isCenter && project.caseStudyUrl && (
                      <a
                        href={project.caseStudyUrl}
                        onClick={(e) => handleOpenCaseStudy(e, project.caseStudyUrl)}
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-black/80 px-3 py-1.5 font-mono text-[10px] font-semibold text-accent backdrop-blur-md transition-all hover:bg-accent hover:text-black sm:bottom-4 sm:right-4 sm:px-3.5 sm:text-xs"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>
                          {t({ en: 'Open Interactive Case Study', vi: 'Mở trang kiến trúc' })}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Signature Carousel Controls: <  — • • •  > */}
          {total > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4 sm:mt-8">
              <button
                type="button"
                onClick={goPrev}
                aria-label={t({ en: 'Previous project', vi: 'Dự án trước' })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-all hover:border-accent/50 hover:bg-accent/15 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Project slides">
                {projects.map((p, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={t(p.title)}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        isCurrent
                          ? 'w-7 bg-accent shadow-[0_0_12px_rgba(249,115,22,0.75)]'
                          : 'w-1.5 bg-white/25 hover:bg-white/50'
                      )}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label={t({ en: 'Next project', vi: 'Dự án tiếp theo' })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-all hover:border-accent/50 hover:bg-accent/15 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Active Project Info & CTA Panel (smoothly transitions with active slide) */}
          <div className="mx-auto mt-7 max-w-3xl text-center sm:mt-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Badges */}
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                  {activeProject.role && (
                    <span className="rounded-full border border-accent/35 bg-accent/15 px-3 py-0.5 font-mono text-[11px] font-medium text-accent">
                      {t(activeProject.role)}
                    </span>
                  )}
                  {activeProject.period && (
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 font-mono text-[11px] text-zinc-400">
                      {t(activeProject.period)}
                    </span>
                  )}
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-zinc-500">
                    {activeIndex + 1} / {total}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl md:text-3xl">
                  {t(activeProject.title)}
                </h3>

                {activeProject.subtitle && (
                  <p className="mt-1.5 font-mono text-xs text-accent/90 sm:text-sm">
                    {t(activeProject.subtitle)}
                  </p>
                )}

                {/* Description */}
                <p className="mx-auto mt-3.5 max-w-2xl text-xs leading-relaxed text-zinc-400 sm:text-sm sm:leading-7">
                  {t(activeProject.description)}
                </p>

                {/* Tech Stack Pills */}
                {activeProject.tech.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
                    {activeProject.tech.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
                  {activeProject.caseStudyUrl && (
                    <a
                      href={activeProject.caseStudyUrl}
                      onClick={(e) => handleOpenCaseStudy(e, activeProject.caseStudyUrl)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-xs font-semibold text-black shadow-glow-sm transition-all hover:-translate-y-0.5 hover:bg-orange-400 sm:w-auto sm:text-sm"
                    >
                      <span>{t({ en: 'Architecture & Details', vi: 'Kiến trúc & Chi tiết' })}</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  )}

                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-white sm:w-auto sm:text-sm"
                  >
                    <FolderGit2 className="h-4 w-4 text-accent" />
                    <span>Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>

                  {activeProject.demoUrl && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-emerald-300 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/10 sm:w-auto sm:text-sm"
                    >
                      <Globe className="h-4 w-4" />
                      <span>{t({ en: 'Live API', vi: 'API Trực tiếp' })}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : null}
    </section>
  );
}
