import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CheckCircle2, FolderGit2, Globe, Layers } from 'lucide-react';
import type { Project } from '@/data/projects';

interface ProjectCardProps {
  project: Project;
  index: number;
  featured?: boolean;
  onNavigate?: (path: string) => void;
}

export function ProjectCard({ project, index, featured = false, onNavigate }: ProjectCardProps) {
  const [imgError, setImgError] = useState(false);

  const handleOpenCaseStudy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (project.caseStudyUrl && onNavigate) {
      e.preventDefault();
      onNavigate(project.caseStudyUrl);
    }
  };

  if (featured) {
    return (
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card glass-card-hover group grid grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-12"
      >
        {/* Left: 16:9 Interactive Architecture Preview */}
        <a
          href={project.caseStudyUrl ?? project.demoUrl ?? project.repoUrl}
          onClick={project.caseStudyUrl ? handleOpenCaseStudy : undefined}
          className="relative flex items-center justify-center overflow-hidden border-b border-white/10 bg-[#090a10] p-4 sm:p-6 lg:col-span-6 lg:border-b-0 lg:border-r"
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#090a10]">
            {!imgError ? (
              <img
                src={project.image}
                alt={`${project.title} architecture diagram preview`}
                loading="lazy"
                decoding="async"
                onError={() => setImgError(true)}
                className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-black">
                <Layers className="h-12 w-12 text-accent/60" />
              </div>
            )}
            {project.caseStudyUrl && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-black/80 px-3 py-1 font-mono text-[11px] font-medium text-accent backdrop-blur-md">
                <Layers className="h-3.5 w-3.5" />
                <span>Click to explore Diagrams &amp; k6 Charts</span>
              </span>
            )}
          </div>
        </a>

        {/* Right: Detailed Case Study Summary */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {project.role && (
                <span className="rounded-full border border-accent/35 bg-accent/15 px-3 py-0.5 font-mono text-[11px] font-medium text-accent">
                  {project.role}
                </span>
              )}
              {project.period && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 font-mono text-[11px] text-zinc-400">
                  {project.period}
                </span>
              )}
            </div>

            <h3 className="font-display text-2xl font-bold text-white transition-colors group-hover:text-accent">
              {project.title}
            </h3>

            {project.subtitle && (
              <p className="mt-1 font-mono text-xs text-zinc-400">{project.subtitle}</p>
            )}

            <p className="mt-4 text-sm leading-relaxed text-zinc-300">{project.description}</p>

            {project.highlights && project.highlights.length > 0 && (
              <ul className="mt-5 space-y-2">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-zinc-300 sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {project.tech.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {project.tech.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            {project.caseStudyUrl && (
              <a
                href={project.caseStudyUrl}
                onClick={handleOpenCaseStudy}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-black shadow-glow-sm transition-all hover:-translate-y-0.5 hover:bg-orange-400 sm:text-sm"
              >
                <span>Architecture &amp; Benchmarks</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            )}

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-white"
            >
              <FolderGit2 className="h-3.5 w-3.5 text-accent" />
              <span>Repository</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
              >
                <Globe className="h-3.5 w-3.5 text-emerald-400" />
                <span>Live Health API</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card glass-card-hover group flex flex-col overflow-hidden rounded-2xl"
    >
      {/* 16:9 Preview Image */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-zinc-900">
        {!imgError ? (
          <img
            src={project.image}
            alt={`${project.title} preview`}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black">
            <FolderGit2 className="h-10 w-10 text-accent/50" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70" />
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-accent">
          {project.title}
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-zinc-400">
          {project.description}
        </p>

        {/* Tech Badges */}
        {project.tech.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 6).map((item) => (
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
        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
          {project.caseStudyUrl && (
            <a
              href={project.caseStudyUrl}
              onClick={handleOpenCaseStudy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-orange-400"
            >
              <span>Deep Dive</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          )}

          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-white"
          >
            <FolderGit2 className="h-3.5 w-3.5 text-accent" />
            <span>Repository</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          {project.demoUrl && !project.caseStudyUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-orange-400"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Live Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
