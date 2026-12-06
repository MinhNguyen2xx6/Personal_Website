import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

interface LanguageToggleProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function LanguageToggle({ variant = 'dark', className }: LanguageToggleProps) {
  const { lang, setLang } = useLanguage();

  const isLight = variant === 'light';

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        'inline-flex items-center rounded-full border p-0.5 font-mono text-[11px] font-semibold',
        isLight
          ? 'border-slate-200 bg-slate-100 text-slate-600'
          : 'border-white/15 bg-white/[0.05] text-zinc-400',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={cn(
          'rounded-full px-2 py-0.5 transition-all',
          lang === 'en'
            ? isLight
              ? 'bg-orange-600 text-white shadow-sm'
              : 'bg-accent text-black'
            : isLight
              ? 'hover:text-slate-900'
              : 'hover:text-white'
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('vi')}
        aria-pressed={lang === 'vi'}
        className={cn(
          'rounded-full px-2 py-0.5 transition-all',
          lang === 'vi'
            ? isLight
              ? 'bg-orange-600 text-white shadow-sm'
              : 'bg-accent text-black'
            : isLight
              ? 'hover:text-slate-900'
              : 'hover:text-white'
        )}
      >
        VI
      </button>
    </div>
  );
}
