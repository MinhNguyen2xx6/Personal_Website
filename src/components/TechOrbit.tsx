import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { orbitTechItems, type TechIconKey } from '@/data/skills';

function TechBrandIcon({ id, className }: { id: TechIconKey; className?: string }) {
  switch (id) {
    case 'docker':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <g fill="#2496ED">
            <rect x="26" y="16" width="7" height="6" rx="1" />
            <rect x="18" y="23" width="7" height="6" rx="1" />
            <rect x="26" y="23" width="7" height="6" rx="1" />
            <rect x="34" y="23" width="7" height="6" rx="1" />
            <rect x="10" y="30" width="7" height="6" rx="1" />
            <rect x="18" y="30" width="7" height="6" rx="1" />
            <rect x="26" y="30" width="7" height="6" rx="1" />
            <rect x="34" y="30" width="7" height="6" rx="1" />
            <rect x="42" y="30" width="7" height="6" rx="1" />
            <path d="M56.5 32.8c-1.4-1-4.5-1.3-6.9-.8-.3-2.3-1.6-4.3-3.4-5.7l-1.1-.8-.8 1.2c-1 1.6-1.4 4.1-.9 6.2.4 1.3 1.1 2.3 2 3-1.4.8-3.7 1.2-6.1 1.2H6.5c-.6 3.5.3 8.1 3.2 11.4 3 3.4 7.5 5.1 13.4 5.1 12.8 0 22.3-5.9 26.8-16.6 1.7.1 5.5 0 7.4-3.7l.4-.8-1.2-.7z" />
          </g>
        </svg>
      );
    case 'kubernetes':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M32 6L54 17.5V43L32 56L10 43V17.5L32 6Z"
            fill="#326CE5"
            fillOpacity="0.16"
            stroke="#326CE5"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="10.5" stroke="#326CE5" strokeWidth="3.2" />
          <circle cx="32" cy="31" r="3.6" fill="#326CE5" />
          <path
            d="M32 13v7.5M32 41.5V49M16.5 22l6.5 3.8M41 36.2l6.5 3.8M47.5 22L41 25.8M23 36.2L16.5 40"
            stroke="#326CE5"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'aws':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <text
            x="32"
            y="34"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="20"
            fontWeight="800"
            fontFamily="Space Grotesk, sans-serif"
          >
            AWS
          </text>
          <path
            d="M12 41.5c10 7.5 28 7.5 39 0"
            stroke="#FF9900"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M46 39.5l6.2 1.2-2.2 5.8"
            stroke="#FF9900"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'gcp':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M21 44h23a11 11 0 001.6-21.9A15 15 0 0016.4 26 9.5 9.5 0 0021 44z"
            fill="#4285F4"
            fillOpacity="0.16"
          />
          <path
            d="M21 44h23a11 11 0 002.6-21.7"
            stroke="#4285F4"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M46.6 22.3A15 15 0 0019.2 20"
            stroke="#EA4335"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M19.2 20a14.8 14.8 0 00-2.8 6A9.5 9.5 0 0013 38"
            stroke="#FBBC05"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M13 38a9.5 9.5 0 008 6h12"
            stroke="#34A853"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'terraform':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <polygon points="10,12 24,20 24,35 10,27" fill="#844FBA" />
          <polygon points="27,21 41,29 41,44 27,36" fill="#844FBA" />
          <polygon points="27,39 41,47 41,58 27,50" fill="#7B42BC" />
          <polygon points="44,29 56,22 56,37 44,44" fill="#A78BFA" />
        </svg>
      );
    case 'github-actions':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="7" stroke="#2088FF" strokeWidth="3.5" fill="#2088FF" fillOpacity="0.18" />
          <circle cx="46" cy="18" r="7" stroke="#38BDF8" strokeWidth="3.5" fill="#38BDF8" fillOpacity="0.18" />
          <circle cx="32" cy="46" r="8" stroke="#F97316" strokeWidth="3.5" fill="#F97316" fillOpacity="0.2" />
          <path
            d="M25 18h14M18 25v7c0 6 6 10 8 11M46 25v7c0 6-6 10-8 11"
            stroke="#94A3B8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon points="30,42 37,46 30,50" fill="#F97316" />
        </svg>
      );
    case 'prometheus':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#E6522C" fillOpacity="0.16" stroke="#E6522C" strokeWidth="3.5" />
          <path
            d="M32 16c4 5 7 9.5 7 14.5a7 7 0 11-14 0c0-5 3-9.5 7-14.5z"
            fill="#E6522C"
          />
          <rect x="20" y="42" width="24" height="3.8" rx="1.9" fill="#E6522C" />
          <rect x="24" y="48" width="16" height="3.2" rx="1.6" fill="#FB923C" />
        </svg>
      );
    case 'mongodb':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M32 8c8.5 9.5 14 18.8 14 28.2 0 9.4-6.2 15.6-14 19.3-7.8-3.7-14-9.9-14-19.3C18 26.8 23.5 17.5 32 8z"
            fill="#00ED64"
            fillOpacity="0.22"
            stroke="#00ED64"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M32 16v40" stroke="#00ED64" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'redis':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 48L10 38.5V45L32 54.5L54 45V38.5L32 48Z" fill="#A41E11" />
          <path d="M32 39.5L10 30V36.5L32 46L54 36.5V30L32 39.5Z" fill="#DC382D" />
          <path d="M32 13L54 22.5L32 32L10 22.5L32 13Z" fill="#EF4444" />
          <circle cx="24" cy="22.5" r="2.6" fill="#FFFFFF" />
          <polygon points="35,19 39,23 35,26 31,23" fill="#FFFFFF" />
        </svg>
      );
    case 'linux':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect
            x="8"
            y="12"
            width="48"
            height="40"
            rx="9"
            fill="#FCC624"
            fillOpacity="0.14"
            stroke="#FCC624"
            strokeWidth="3.2"
          />
          <path
            d="M19 25l8 7-8 7"
            stroke="#FCC624"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M31 39h14" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function TechOrbit() {
  const { t } = useLanguage();
  const clipId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    angle: 0,
    velocity: 0,
    isDragging: false,
    isHovered: false,
    lastPointerX: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();
    const tiltRad = (-8 * Math.PI) / 180;
    const cosTilt = Math.cos(tiltRad);
    const sinTilt = Math.sin(tiltRad);
    const count = orbitTechItems.length;

    const layoutItems = (baseAngle: number) => {
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width === 0 || height === 0) return;

      const isCompact = width < 540;
      const cx = width / 2;
      const cy = height / 2;
      const rx = width * (isCompact ? 0.36 : 0.375);
      const ry = height * (isCompact ? 0.29 : 0.255);

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const theta = baseAngle + (i / count) * Math.PI * 2;
        const ex = Math.cos(theta) * rx;
        const ey = Math.sin(theta) * ry;

        const x = cx + ex * cosTilt - ey * sinTilt;
        const y = cy + ex * sinTilt + ey * cosTilt;

        const depth = (Math.sin(theta) + 1) / 2;
        const scale = isCompact ? 0.56 + depth * 0.38 : 0.62 + depth * 0.48;
        const opacity = 0.52 + depth * 0.48;
        const zIndex = Math.round(15 + depth * 135);

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      if (!s.isDragging) {
        if (Math.abs(s.velocity) > 0.002) {
          s.angle += s.velocity * dt;
          s.velocity *= Math.pow(0.06, dt);
        } else if (!prefersReducedMotion && !s.isHovered) {
          s.angle += 0.32 * dt;
        }
      }

      layoutItems(s.angle);
      rafId = window.requestAnimationFrame(tick);
    };

    layoutItems(stateRef.current.angle);
    rafId = window.requestAnimationFrame(tick);

    const ro = new ResizeObserver(() => layoutItems(stateRef.current.angle));
    ro.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    stateRef.current.isDragging = true;
    stateRef.current.lastPointerX = e.clientX;
    stateRef.current.velocity = 0;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.isDragging) return;
    const dx = e.clientX - stateRef.current.lastPointerX;
    stateRef.current.lastPointerX = e.clientX;
    const deltaAngle = -dx * 0.0058;
    stateRef.current.angle += deltaAngle;
    stateRef.current.velocity = deltaAngle * 42;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    stateRef.current.isDragging = false;
    setDragging(false);
  };

  return (
    <div className="mb-14">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => {
          stateRef.current.isHovered = true;
        }}
        onMouseLeave={() => {
          stateRef.current.isHovered = false;
        }}
        data-dragging={dragging ? '' : undefined}
        className="relative isolate mx-auto aspect-[1.28/1] w-full max-w-5xl select-none cursor-grab touch-pan-y data-[dragging]:cursor-grabbing sm:aspect-[2.15/1] lg:aspect-[2.45/1]"
        aria-label={t({
          en: 'Interactive rotating 3D Tech Stack orbit — drag horizontally to spin',
          vi: 'Quỹ đạo công nghệ 3D xoay tương tác — kéo ngang để xoay',
        })}
      >
        {/* Subtle ambient orange core glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[90px]"
          style={{
            background:
              'radial-gradient(circle, rgba(var(--accent-rgb), 0.55) 0%, transparent 72%)',
          }}
        />

        {/* Back Orbit Ellipse Track */}
        <svg
          viewBox="0 0 1000 410"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          aria-hidden="true"
        >
          <ellipse
            cx="500"
            cy="205"
            rx="375"
            ry="105"
            fill="none"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1.25"
            transform="rotate(-8 500 205)"
          />
        </svg>

        {/* Center "Tech Stack" Label */}
        <div className="pointer-events-none absolute inset-0 z-[100] flex flex-col items-center justify-center">
          <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            Tech <span className="text-accent">Stack</span>
          </p>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            {t({ en: 'Drag to rotate', vi: 'Kéo để xoay' })}
          </span>
        </div>

        {/* Front Orbit Ellipse Arc */}
        <svg
          viewBox="0 0 1000 410"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-[105] h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="205" width="1000" height="205" />
            </clipPath>
          </defs>
          <ellipse
            cx="500"
            cy="205"
            rx="375"
            ry="105"
            fill="none"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="1.25"
            transform="rotate(-8 500 205)"
            clipPath={`url(#${clipId})`}
          />
        </svg>

        {/* 10 Orbiting Tech Stack Items */}
        {orbitTechItems.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            data-orbit-item={idx}
            className="group/item absolute left-0 top-0 will-change-[transform,opacity]"
          >
            <div className="flex flex-col items-center gap-1.5 px-2 py-1 transition-transform duration-300 ease-out group-hover/item:scale-110">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 sm:h-12 sm:w-12 md:h-14 md:w-14"
                style={{
                  filter: `drop-shadow(0 6px 14px ${item.color}55)`,
                }}
              >
                <TechBrandIcon id={item.id} className="h-9 w-9 sm:h-10 sm:w-10 md:h-11 md:w-11" />
              </div>
              <span className="whitespace-nowrap font-display text-[11px] font-semibold tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:text-xs md:text-sm">
                {item.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
