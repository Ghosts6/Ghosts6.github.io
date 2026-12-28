import React, { useEffect, useRef } from 'react';
import useDarkMode from '../../hooks/useDarkMode';

type Dot = { x: number; y: number; vx: number; vy: number; radius: number };

export default function ParticlesBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [dark] = useDarkMode();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dots: Dot[] = [];
    let width = 0, height = 0, distance = 0;
    let pointerX = -200, pointerY = -200;
    let frame = 0, last = 0, next = 0;
    let scrolling = false, scrollTimer = 0;
    let slowFrames = 0;
    let fps = 30;

    const draw = (elapsed: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dark ? '#dcecff' : '#24395a';
      ctx.strokeStyle = dark ? '#accfff' : '#506584';
      ctx.lineWidth = 0.9;
      const range = distance * distance;
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        dot.x += dot.vx * elapsed;
        dot.y += dot.vy * elapsed;
        // A gentle push keeps the pointer interaction without spawning more dots.
        const dx = dot.x - pointerX, dy = dot.y - pointerY;
        const push = Math.max(0, 1 - (dx * dx + dy * dy) / 8100) * elapsed * 2;
        dot.x += dx * push;
        dot.y += dy * push;
        if (dot.x < -8) dot.x = width + 8;
        if (dot.x > width + 8) dot.x = -8;
        if (dot.y < -8) dot.y = height + 8;
        if (dot.y > height + 8) dot.y = -8;
        ctx.globalAlpha = dark ? 0.32 : 0.38;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        ctx.fill();
        for (let j = 0; j < i; j++) {
          const other = dots[j];
          const squared = (dot.x - other.x) ** 2 + (dot.y - other.y) ** 2;
          if (squared >= range) continue;
          ctx.globalAlpha = (dark ? 0.18 : 0.23) * (1 - squared / range);
          ctx.beginPath();
          ctx.moveTo(dot.x, dot.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now < next - 1) return;
      const delta = now - last;
      // Back off if even the capped redraw rate is too much for the device.
      slowFrames = delta > 1600 / fps ? slowFrames + 1 : 0;
      if (slowFrames >= 6) {
        fps = 15;
        slowFrames = 0;
      }
      draw(Math.min(delta, 100) / 1000);
      last = now;
      next = Math.max(next + 1000 / fps, now + 500 / fps);
    };

    // Filtering or navigating can remove a video without a bubbling pause event.
    const removalObserver = new MutationObserver(() => sync());
    const sync = () => {
      const playing = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-project-preview]'))
        .some(video => !video.paused);
      if (playing) removalObserver.observe(document.body, { childList: true, subtree: true });
      else removalObserver.disconnect();
      const paused = document.hidden || scrolling || playing || motion.matches;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        last = performance.now();
        next = last + 1000 / fps;
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const oldWidth = width, oldHeight = height;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) {
        dots.length = 0;
        return;
      }
      // Bound the backing store even on retina and ultrawide screens.
      const scale = Math.min(1, Math.sqrt(1500000 / (width * height)));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const mobile = width < 640;
      fps = mobile || navigator.hardwareConcurrency <= 4 ? 20 : 30;
      const count = Math.min(mobile ? 32 : 80, Math.max(18, Math.round(width * height / 13500)));
      distance = mobile ? 124 : Math.min(235, Math.sqrt(width * height / count) * 1.55);
      dots.length = Math.min(dots.length, count);
      for (const dot of dots) {
        dot.x *= width / oldWidth;
        dot.y *= height / oldHeight;
      }
      while (dots.length < count) {
        const angle = Math.random() * 2 * Math.PI;
        const speed = (mobile ? 5 : 8) + Math.random() * 8;
        dots.push({
          x: Math.random() * width, y: Math.random() * height,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          radius: 1.1 + Math.random() * (mobile ? 1.7 : 2.5),
        });
      }
      draw(0);
      sync();
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
    };
    const resetPointer = () => { pointerX = pointerY = -200; };
    const scroll = () => {
      if (!scrolling) {
        scrolling = true;
        sync();
      }
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        scrolling = false;
        sync();
      }, 160);
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', pointer, { passive: true });
    document.addEventListener('pointerleave', resetPointer);
    window.addEventListener('scroll', scroll, { passive: true });
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('play', sync, true);
    document.addEventListener('pause', sync, true);
    motion.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(scrollTimer);
      removalObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', pointer);
      document.removeEventListener('pointerleave', resetPointer);
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('visibilitychange', sync);
      document.removeEventListener('play', sync, true);
      document.removeEventListener('pause', sync, true);
      motion.removeEventListener('change', sync);
    };
  }, [dark]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
