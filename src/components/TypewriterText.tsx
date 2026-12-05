import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  startDelayMs?: number;
  className?: string;
}

export function TypewriterText({
  text,
  speedMs = 85,
  startDelayMs = 220,
  className,
}: TypewriterTextProps) {
  const [displayed, setDisplayed] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDisplayed(text);
      setIsComplete(true);
      return;
    }

    setDisplayed('');
    setIsComplete(false);

    let index = 0;
    let intervalId: number | null = null;

    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        index += 1;
        setDisplayed(text.slice(0, index));
        if (index >= text.length) {
          setIsComplete(true);
          if (intervalId !== null) window.clearInterval(intervalId);
        }
      }, speedMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [text, speedMs, startDelayMs]);

  return (
    <span className={cn('inline-flex items-baseline', className)}>
      <span>{displayed}</span>
      <span
        aria-hidden="true"
        className={cn(
          'ml-1 inline-block h-[0.88em] w-[3px] translate-y-[0.06em] rounded-full bg-accent',
          isComplete ? 'animate-blink' : 'opacity-100'
        )}
      />
    </span>
  );
}
