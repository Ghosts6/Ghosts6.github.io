import { useEffect, useRef, useState } from 'react';

export default function useWebGLScene<T extends { dispose(): void }>(
  load: () => Promise<(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) => T>
) {
  const [live, setLive] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<T>();
  useEffect(() => {
    const element = canvas.current;
    if (!element || !window.ResizeObserver || !window.IntersectionObserver) return;
    const allowed = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    let visible = false;
    let generation = 0;
    const stop = () => {
      generation++;
      renderer.current?.dispose();
      renderer.current = undefined;
      setLive(false);
    };
    const update = async () => {
      if (!allowed.matches || !visible) {
        stop();
        return;
      }
      const current = ++generation;
      try {
        const context = element.getContext('webgl2', { alpha: true, antialias: true });
        if (!context) return;
        const create = await load();
        if (current !== generation) return;
        renderer.current = create(element, context);
        setLive(true);
      } catch {
        stop();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    allowed.addEventListener('change', update);
    element.addEventListener('webglcontextlost', stop);
    return () => {
      observer.disconnect();
      allowed.removeEventListener('change', update);
      element.removeEventListener('webglcontextlost', stop);
      stop();
    };
  }, [load]);

  return { canvas, live, renderer };
}
