import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { profile } from '@/data/profile';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  const { t } = useLanguage();
  const [pdfStatus, setPdfStatus] = useState<'checking' | 'ready' | 'missing'>('checking');

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setPdfStatus('checking');

    fetch(profile.cvUrl)
      .then(async (res) => {
        if (!res.ok) return false;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('application/pdf')) return true;
        if (ct.includes('text/html')) return false;
        const buf = await res.arrayBuffer();
        if (buf.byteLength < 4) return false;
        const head = new TextDecoder('ascii').decode(new Uint8Array(buf, 0, 4));
        return head === '%PDF';
      })
      .then((ok) => {
        if (!cancelled) setPdfStatus(ok ? 'ready' : 'missing');
      })
      .catch(() => {
        if (!cancelled) setPdfStatus('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0d] shadow-2xl sm:h-[86vh]"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="cv-modal-title"
                    className="truncate font-display text-sm font-semibold text-white sm:text-base"
                  >
                    {t({ en: 'Resume / Curriculum Vitae', vi: 'Hồ sơ năng lực (CV)' })}
                  </h2>
                  <p className="font-mono text-[11px] text-zinc-400">{profile.displayName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {pdfStatus === 'ready' && (
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {t({ en: 'Open Tab', vi: 'Mở tab mới' })}
                    </span>
                  </a>
                )}

                <a
                  href={profile.cvUrl}
                  download="Minh-Nguyen-CV.pdf"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-black transition-colors hover:bg-orange-400 sm:px-4"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t({ en: 'Download PDF', vi: 'Tải PDF' })}</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume modal"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="relative flex-1 bg-zinc-950">
              {pdfStatus === 'checking' && (
                <div className="flex h-full items-center justify-center text-sm text-zinc-400">
                  {t({ en: 'Loading resume preview...', vi: 'Đang tải bản xem trước CV...' })}
                </div>
              )}

              {pdfStatus === 'ready' && (
                <iframe
                  src={`${profile.cvUrl}#view=FitH`}
                  title={`${profile.displayName} Resume PDF`}
                  className="h-full w-full border-0"
                />
              )}

              {pdfStatus === 'missing' && (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
                    <FileText className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {t({ en: 'Resume PDF not uploaded yet', vi: 'Chưa tải lên tệp CV PDF' })}
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-zinc-400">
                    {t({
                      en: 'Place your resume file at public/assets/cv.pdf and it will render automatically right here inside the inline PDF viewer.',
                      vi: 'Hãy đặt tệp CV tại đường dẫn public/assets/cv.pdf để hiển thị tự động ngay trong trình xem PDF này.',
                    })}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
