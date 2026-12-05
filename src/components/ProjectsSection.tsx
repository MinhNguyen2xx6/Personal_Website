import { motion } from 'framer-motion';
import { ArrowUpRight, FolderCode, Github } from 'lucide-react';
import { profile } from '@/data/profile';
import { projects, SHOW_EMPTY_PROJECTS, shouldShowProjectsSection } from '@/data/projects';
import { ProjectCard } from './ProjectCard';
import { SectionHeading } from './SectionHeading';

interface ProjectsSectionProps {
  onNavigate?: (path: string) => void;
}

export function ProjectsSection({ onNavigate }: ProjectsSectionProps) {
  // Automatically hide entire section when empty & SHOW_EMPTY_PROJECTS is false
  if (!shouldShowProjectsSection) {
    return null;
  }

  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <SectionHeading
        eyebrow="Portfolio"
        title="Featured"
        accentWord="Projects"
        description="Production-oriented Hybrid Cloud, Kubernetes, and DevOps engineering work with interactive system diagrams, workflows, pipelines, and benchmark telemetry."
      />

      {projects.length === 0 && SHOW_EMPTY_PROJECTS ? (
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
            Selected works are being updated — check out my GitHub in the meantime
          </p>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Repositories, architecture write-ups, and demos are actively being curated for this
            showcase.
          </p>
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-orange-400"
          >
            <Github className="h-4 w-4" />
            <span>Explore GitHub</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </motion.div>
      ) : projects.length === 1 ? (
        <ProjectCard project={projects[0]} index={0} featured onNavigate={onNavigate} />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </section>
  );
}
