import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Expand, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { certificates, type Certificate } from '@/data/certificates';
import { SectionHeading } from './SectionHeading';

export function CertificatesSection() {
  const { t } = useLanguage();
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);

  useEffect(() => {
    if (!previewCert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewCert]);

  return (
    <section id="certificates" className="relative border-t border-white/5 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <SectionHeading
          eyebrow={t({ en: 'Certificates', vi: 'Chứng chỉ' })}
          title={t({ en: 'Honors &', vi: 'Chứng chỉ &' })}
          accentWord={t({ en: 'Certifications', vi: 'Xác thực' })}
          description={t({
            en: 'Verified credentials, technical milestones, and publicly auditable certifications.',
            vi: 'Các chứng chỉ và chứng nhận chuyên môn có liên kết tra cứu xác thực công khai.',
          })}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {certificates.map((cert, index) => {
            const isExternal = /^https?:\/\//i.test(cert.credentialUrl);
            return (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/30 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:shadow-[0_16px_48px_-20px_rgba(249,115,22,0.22)]"
              >
                {/* Certificate Image Thumbnail with bottom fade mask */}
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  aria-label={`Preview ${t(cert.title)}`}
                  className="relative -mb-px h-48 w-full overflow-hidden text-left focus:outline-none sm:h-64"
                >
                  <img
                    src={cert.image}
                    alt={`${t(cert.title)} preview`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center grayscale-[35%] transition-all duration-500 ease-out [mask-image:linear-gradient(to_bottom,black_52%,transparent)] group-hover:scale-105 group-hover:grayscale-0 group-hover:[mask-image:linear-gradient(to_bottom,black_68%,transparent)]"
                  />
                  <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-200 opacity-90 backdrop-blur-md transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
                    <Expand className="h-3 w-3 text-accent" />
                    <span>{t({ en: 'Preview', vi: 'Xem lớn' })}</span>
                  </span>
                </button>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5 pt-3 sm:p-7 sm:pt-3">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                      {t(cert.category)}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-300">
                      {cert.tag}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold leading-snug text-white transition-colors group-hover:text-accent sm:text-xl">
                    {t(cert.title)}
                  </h3>

                  <p className="mt-3 flex-1 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                    {t(cert.summary)}
                  </p>

                  {/* Footer */}
                  <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                        {t(cert.issuer)}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-zinc-500">
                        {t(cert.date)}
                        {cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}
                      </p>
                    </div>

                    <a
                      href={cert.credentialUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition-all duration-200 hover:border-accent/50 hover:bg-accent/15 hover:text-accent sm:w-auto sm:py-1.5"
                    >
                      <span>{t({ en: 'View Credential', vi: 'Xem xác thực' })}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Certificate Image Preview Lightbox */}
      <AnimatePresence>
        {previewCert && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t(previewCert.title)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0d] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-sm font-semibold text-white sm:text-base">
                    {t(previewCert.title)}
                  </h3>
                  <p className="truncate font-mono text-[11px] text-zinc-400">
                    {t(previewCert.issuer)} · {t(previewCert.date)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[75vh] overflow-auto bg-zinc-950 p-3 sm:p-4">
                <img
                  src={previewCert.image}
                  alt={t(previewCert.title)}
                  className="mx-auto max-h-[68vh] w-auto rounded-xl object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
