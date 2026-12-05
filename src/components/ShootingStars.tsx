import { useEffect, useId, useRef, useState } from 'react';

interface ShootingStar {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  distance: number;
  maxDistance: number;
  length: number;
}

export function ShootingStars() {
  const gradientId = useId();
  const [star, setStar] = useState<ShootingStar | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let active = true;

    const spawnStar = () => {
      if (!active) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const fromTop = Math.random() > 0.35;
      const startX = fromTop ? Math.random() * width * 0.85 : width * (0.65 + Math.random() * 0.35);
      const startY = fromTop ? -10 : Math.random() * height * 0.35;
      const angle = 28 + Math.random() * 22; // diagonal downward-right

      setStar({
        id: Date.now(),
        x: startX,
        y: startY,
        angle,
        speed: 14 + Math.random() * 10,
        distance: 0,
        maxDistance: 420 + Math.random() * 340,
        length: 85 + Math.random() * 55,
      });

      const nextDelay = 2400 + Math.random() * 3600;
      timerRef.current = window.setTimeout(spawnStar, nextDelay);
    };

    timerRef.current = window.setTimeout(spawnStar, 1400);

    return () => {
      active = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!star) return;

    let rafId = 0;

    const step = () => {
      setStar((prev) => {
        if (!prev) return null;
        const rad = (prev.angle * Math.PI) / 180;
        const nextX = prev.x + prev.speed * Math.cos(rad);
        const nextY = prev.y + prev.speed * Math.sin(rad);
        const nextDist = prev.distance + prev.speed;

        if (
          nextDist >= prev.maxDistance ||
          nextX > window.innerWidth + 160 ||
          nextY > window.innerHeight + 160
        ) {
          return null;
        }

        return {
          ...prev,
          x: nextX,
          y: nextY,
          distance: nextDist,
        };
      });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [star?.id]);

  return (
    <svg
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(249, 115, 22, 0)" />
          <stop offset="55%" stopColor="rgba(249, 115, 22, 0.72)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0.98)" />
        </linearGradient>
      </defs>

      {star && (
        <rect
          key={star.id}
          x={star.x}
          y={star.y}
          width={star.length}
          height={1.8}
          rx={1}
          fill={`url(#${gradientId})`}
          opacity={Math.max(0, 1 - star.distance / star.maxDistance)}
          transform={`rotate(${star.angle} ${star.x} ${star.y})`}
        />
      )}
    </svg>
  );
}
