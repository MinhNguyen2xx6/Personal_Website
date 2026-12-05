import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { profile } from '@/data/profile';
import { SectionHeading } from './SectionHeading';

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  const quickMailHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    'Hello Minh — Opportunity / Collaboration'
  )}`;

  return (
    <footer id="contact" className="relative mx-auto max-w-6xl px-5 pb-12 pt-24 sm:px-8">
      <SectionHeading
        eyebrow="Contact"
        title="Get In"
        accentWord="Touch"
        description="Whether you have a backend role, DevOps project, or just want to talk Linux & infrastructure—feel free to reach out."
        align="center"
      />

      {/* Contact Info Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Email Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
              <Mail className="h-5 w-5" />
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-zinc-300 transition-colors hover:border-accent/40 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div className="mt-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">Email</p>
            <a
              href={profile.socials.email}
              className="mt-1 block truncate text-sm font-medium text-white transition-colors hover:text-accent"
            >
              {profile.email}
            </a>
          </div>
        </motion.div>

        {/* GitHub Card */}
        <motion.a
          href={profile.socials.github}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="glass-card glass-card-hover group flex flex-col justify-between rounded-2xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
              <Github className="h-5 w-5" />
            </div>
            <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </div>
          <div className="mt-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">GitHub</p>
            <p className="mt-1 truncate text-sm font-medium text-white group-hover:text-accent">
              @MinhNguyen2xx6
            </p>
          </div>
        </motion.a>

        {/* LinkedIn Card */}
        <motion.a
          href={profile.socials.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="glass-card glass-card-hover group flex flex-col justify-between rounded-2xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
              <Linkedin className="h-5 w-5" />
            </div>
            <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </div>
          <div className="mt-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
              LinkedIn
            </p>
            <p className="mt-1 truncate text-sm font-medium text-white group-hover:text-accent">
              Minh Nguyen
            </p>
          </div>
        </motion.a>

        {/* Location Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="mt-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
              Location
            </p>
            <p className="mt-1 text-sm font-medium text-white">{profile.location}</p>
          </div>
        </motion.div>
      </div>

      {/* Quick Message CTA Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="glass-card mt-8 flex flex-col items-center justify-between gap-6 rounded-3xl p-7 text-center sm:flex-row sm:text-left"
      >
        <div>
          <h3 className="font-display text-xl font-bold text-white">
            Have a question or an opportunity in mind?
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            Drop a quick message directly to my inbox—I typically respond within 24 hours.
          </p>
        </div>

        <a
          href={quickMailHref}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-black shadow-glow-sm transition-all hover:-translate-y-0.5 hover:bg-orange-400"
        >
          <Send className="h-4 w-4" />
          <span>Send Quick Message</span>
        </a>
      </motion.div>

      {/* Bottom Copyright Footer */}
      <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-zinc-500 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} {profile.displayName} &middot;{' '}
          <span className="font-mono text-zinc-400">minhng.id.vn</span>
        </p>

        <div className="flex items-center gap-5">
          <a
            href={profile.learnHubUrl}
            className="inline-flex items-center gap-1.5 text-zinc-400 transition-colors hover:text-accent"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>DevOps Learn (/learn)</span>
          </a>
          <a href="#home" className="text-zinc-400 transition-colors hover:text-white">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
