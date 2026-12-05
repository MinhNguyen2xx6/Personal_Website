import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { profile } from '@/data/profile';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  const [pdfStatus, setPdfStatus] = useState<'checking' | 'ready' | 'missing'>('checking');

  // Keyboard Escape close + scroll lock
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

  // Verify public/assets/cv.pdf exists and is actually a PDF before mounting the iframe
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0d] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 id="cv-modal-title" className="font-display text-base font-semibold text-white">
                    Resume / Curriculum Vitae
                  </h2>
                  <p className="font-mono text-xs text-zinc-400">{profile.displayName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {pdfStatus === 'ready' && (
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Open Tab</span>
                  </a>
                )}

                <a
                  href={profile.cvUrl}
                  download="Minh-Nguyen-CV.pdf"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-orange-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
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
                  Loading resume preview...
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
                    Resume PDF not uploaded yet
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-zinc-400">
                    Place your resume file at{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-accent">
                      public/assets/cv.pdf
                    </code>{' '}
                    and it will render automatically right here inside the inline PDF viewer.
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
