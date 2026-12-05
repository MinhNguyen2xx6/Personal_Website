import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Database, Layers } from 'lucide-react';
import { profile, type AboutHighlight } from '@/data/profile';
import { SectionHeading } from './SectionHeading';

const iconMap: Record<AboutHighlight['icon'], typeof Cpu> = {
  focus: Cpu,
  architecture: Layers,
  database: Database,
};

export function AboutSection() {
  const [primaryFailed, setPrimaryFailed] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);

  return (
    <section id="about" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <SectionHeading
        eyebrow="About Me"
        title="Backend &"
        accentWord="DevOps Developer"
        description="A closer look at my focus areas, engineering philosophy, and the infrastructure tools I work with every day."
      />

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Portrait with smooth hover crossfade (avatar-1.jpg -> avatar-2.jpg) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="group relative mx-auto max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 p-2 shadow-2xl transition-colors duration-300 hover:border-accent/40 lg:mx-0">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-zinc-900">
              {!primaryFailed ? (
                <img
                  src={profile.avatars.primary}
                  alt={profile.avatars.alt}
                  loading="lazy"
                  decoding="async"
                  onError={() => setPrimaryFailed(true)}
                  className="h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-0"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-black font-display text-6xl font-bold text-accent/80">
                  MN
                </div>
              )}

              {!secondaryFailed && (
                <img
                  src={profile.avatars.secondary}
                  alt={`${profile.avatars.alt} (alternate view)`}
                  loading="lazy"
                  decoding="async"
                  onError={() => setSecondaryFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
                />
              )}

              {/* Subtle bottom gradient + metadata overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                <div>
                  <p className="font-display text-sm font-semibold text-white">
                    {profile.displayName}
                  </p>
                  <p className="font-mono text-[11px] text-accent">UIT • Vietnam</p>
                </div>
                <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300 backdrop-blur-md">
                  Hover to swap
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Bio + 3 Summary Highlight Cards */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="space-y-4 text-sm leading-relaxed text-zinc-300 sm:text-base sm:leading-8">
            {profile.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {profile.highlights.map((item, idx) => {
              const Icon = iconMap[item.icon];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.12 + idx * 0.08 }}
                  className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                      {item.label}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
