import { useState, useEffect, useRef } from 'react';

export { useAudioEngine } from './useAudioEngine';

/**
 * Returns a monotonically increasing tick counter (increments every `interval` ms).
 */
export function useTick(interval = 50) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), interval);
    return () => clearInterval(id);
  }, [interval]);
  return tick;
}

/**
 * Runs a canvas animation loop, calling `draw(ctx, canvas, dt)` on every frame.
 * Returns a ref to attach to a <canvas> element.
 */
export function useCanvasAnimation(draw) {
  const canvasRef = useRef(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      drawRef.current(ctx, canvas, dt);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  return canvasRef;
}

/**
 * Intersection observer hook — returns [ref, isVisible].
 */
export function useInView(options = { threshold: 0.3 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
}

/**
 * Cycles through indices 0..count-1 every `intervalMs`.
 */
export function useCycleIndex(count, intervalMs = 4000) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => clearInterval(id);
  }, [count, intervalMs]);
  return [index, setIndex];
}
