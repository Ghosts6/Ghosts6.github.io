import React, { useEffect, useRef } from 'react';

export type CelebrationLevel = 'perfect' | 'great' | 'good';

interface ConfettiProps {
  /** Change this value to fire a new burst. 0 = idle. */
  fireKey: number;
  level: CelebrationLevel;
}

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  shape: 'rect' | 'circle' | 'ribbon';
  wobble: number;
  wobbleSpeed: number;
  life: number;
}

const COLORS = ['#3B82F6', '#60A5FA', '#22C55E', '#FACC15', '#F97316', '#EC4899', '#A855F7'];
const GOLD = ['#FACC15', '#FDE047', '#F59E0B', '#FFFFFF'];

const SETTINGS: Record<CelebrationLevel, { pieces: number; waves: number; colors: string[] }> = {
  perfect: { pieces: 140, waves: 3, colors: [...COLORS, ...GOLD] },
  great: { pieces: 110, waves: 2, colors: COLORS },
  good: { pieces: 50, waves: 1, colors: COLORS },
};

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

/**
 * Lightweight canvas confetti cannon. Fires from both bottom corners of its
 * parent, falls with gravity and drag, and stops its animation loop when done.
 */
const Confetti: React.FC<ConfettiProps> = ({ fireKey, level }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!fireKey) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const { pieces: count, waves, colors } = SETTINGS[level];
    const isSmall = canvas.clientWidth < 640;
    const perWave = Math.round(count * (isSmall ? 0.6 : 1));
    const pieces: Piece[] = [];

    const burst = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const power = Math.max(h, 500) / 38;
      for (let i = 0; i < perWave; i++) {
        const fromLeft = i % 2 === 0;
        // Aim up and toward the centre (roughly 55-80 degrees).
        const angle = rand(55, 80) * (Math.PI / 180);
        const speed = rand(power * 0.65, power * 1.15);
        pieces.push({
          x: fromLeft ? rand(0, w * 0.05) : rand(w * 0.95, w),
          y: h + 10,
          vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
          vy: -Math.sin(angle) * speed,
          rot: rand(0, Math.PI * 2),
          vr: rand(-0.25, 0.25),
          w: rand(6, 11),
          h: rand(8, 16),
          color: colors[Math.floor(Math.random() * colors.length)],
          shape: Math.random() < 0.55 ? 'rect' : Math.random() < 0.6 ? 'circle' : 'ribbon',
          wobble: rand(0, Math.PI * 2),
          wobbleSpeed: rand(0.05, 0.12),
          life: 1,
        });
      }
    };

    const timers: number[] = [];
    for (let i = 0; i < waves; i++) {
      timers.push(window.setTimeout(burst, i * 380));
    }

    let frame = 0;
    const start = performance.now();
    const tick = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vy += 0.32; // gravity
        p.vx *= 0.985; // air drag
        p.vy *= 0.985;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.8;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.vy > 0) p.life -= 0.006;

        if (p.y > h + 40 || p.life <= 0) {
          pieces.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        // Fake 3D flip by squashing on one axis.
        const flip = Math.abs(Math.cos(p.wobble));
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.w / 2, (p.w / 2) * flip + 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.w / 4, -p.h, p.w / 2, p.h * 2 * flip + 1);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * flip + 1);
        }
        ctx.restore();
      }

      const stillFiring = timers.length && performance.now() - start < waves * 380;
      if (pieces.length || stillFiring) {
        frame = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [fireKey, level]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
};

export default Confetti;
