import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  accentWord?: string;
  description?: string;
  align?: 'left' | 'center';
  showCursor?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  accentWord,
  description,
  align = 'left',
  showCursor = true,
  className,
}: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'mb-12',
        align === 'center' && 'mx-auto max-w-2xl text-center',
        className
      )}
    >
      <p className="font-mono text-xs font-medium uppercase tracking-[0.26em] text-zinc-500">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
        <span>{title}</span>
        {accentWord && (
          <>
            {' '}
            <span className="text-accent">{accentWord}</span>
          </>
        )}
        {showCursor && (
          <span
            aria-hidden="true"
            className="ml-1 inline-block h-[0.82em] w-[3px] translate-y-[0.06em] animate-blink rounded-sm bg-white"
          />
        )}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base',
            align === 'center' && 'mx-auto'
          )}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}
