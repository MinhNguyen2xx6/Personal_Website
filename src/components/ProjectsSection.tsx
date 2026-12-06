import { motion } from 'framer-motion';
import { ArrowUpRight, FolderCode, Github } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { profile } from '@/data/profile';
import { projects, SHOW_EMPTY_PROJECTS, shouldShowProjectsSection } from '@/data/projects';
import { ProjectCard } from './ProjectCard';
import { SectionHeading } from './SectionHeading';

interface ProjectsSectionProps {
  onNavigate?: (path: string) => void;
}

export function ProjectsSection({ onNavigate }: ProjectsSectionProps) {
  const { t } = useLanguage();

  if (!shouldShowProjectsSection) {
    return null;
  }

  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-24">
      <SectionHeading
        eyebrow={t({ en: 'Portfolio', vi: 'Dự án' })}
        title={t({ en: 'Featured', vi: 'Dự án' })}
        accentWord={t({ en: 'Projects', vi: 'Nổi bật' })}
        description={t({
          en: 'Production-oriented Hybrid Cloud, Kubernetes, and DevOps engineering work with interactive system diagrams, workflows, pipelines, and benchmark telemetry.',
          vi: 'Các dự án Hybrid Cloud, Kubernetes và DevOps định hướng Production kèm sơ đồ kiến trúc tương tác, workflow, pipeline và biểu đồ số liệu thực nghiệm.',
        })}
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
