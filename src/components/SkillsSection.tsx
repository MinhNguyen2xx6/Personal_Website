import { motion } from 'framer-motion';
import { Cloud, Database, Server } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  proficiencyLabels,
  skillCategories,
  type ProficiencyLevel,
  type SkillCategory,
} from '@/data/skills';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';
import { TechOrbit } from './TechOrbit';

const categoryIconMap: Record<SkillCategory['icon'], typeof Server> = {
  server: Server,
  cloud: Cloud,
  database: Database,
};

const proficiencyStyles: Record<ProficiencyLevel, string> = {
  Core: 'border-accent/40 bg-accent/15 text-accent',
  Proficient: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  Intermediate: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
  Exploring: 'border-zinc-500/35 bg-zinc-500/10 text-zinc-300',
};

export function SkillsSection() {
  const { t } = useLanguage();

  return (
    <section
      id="skills"
      className="relative overflow-hidden border-y border-white/5 bg-black/30 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <SectionHeading
          eyebrow={t({ en: 'Skills', vi: 'Kỹ năng' })}
          title={t({ en: 'Technical', vi: 'Kỹ năng' })}
          accentWord={t({ en: 'Skills', vi: 'Chuyên môn' })}
          description={t({
            en: 'Interactive 3D tech stack orbit paired with core backend engineering, DevOps automation, and observable data infrastructure.',
            vi: 'Quỹ đạo công nghệ 3D xoay tương tác cùng 3 nhóm năng lực cốt lõi về Cloud/K8s, CI/CD & Mạng, và Lập trình/CSDL.',
          })}
        />

        {/* Signature Rotating 3D Elliptical Tech Stack Orbit */}
        <TechOrbit />

        {/* 3 Categorized Skill Breakdown Cards */}
        <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-3">
          {skillCategories.map((category, categoryIdx) => {
            const Icon = categoryIconMap[category.icon];
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: categoryIdx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="glass-card glass-card-hover flex flex-col rounded-3xl p-5 sm:p-6"
              >
                {/* Category Header */}
                <div className="mb-5 flex items-center gap-3.5 border-b border-white/10 pb-4 sm:mb-6 sm:pb-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-white sm:text-lg">
                      {t(category.title)}
                    </h3>
                    <p className="text-xs text-zinc-400">{t(category.subtitle)}</p>
                  </div>
                </div>

                {/* Skill List */}
                <ul className="space-y-3.5 sm:space-y-4">
                  {category.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-zinc-100">
                          {skill.name}
                        </span>
                        <span
                          className={cn(
                            'shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider',
                            proficiencyStyles[skill.proficiency]
                          )}
                        >
                          {t(proficiencyLabels[skill.proficiency])}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        {t(skill.description)}
                      </p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
