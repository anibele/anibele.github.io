import { useEffect, useRef, useState } from 'react';
import { timing } from '../content/consoleTimeline';
export function usePlayback(suspended: boolean) {
  const panel = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState(0),
    [paused, setPaused] = useState(false),
    [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false),
    [foreground, setForeground] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReduced(media.matches),
      visibility = () => setForeground(!document.hidden);
    motion();
    visibility();
    media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio >= 0.2),
      { threshold: [0, 0.2] },
    );
    if (panel.current) observer.observe(panel.current);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  const running = visible && foreground && !reduced && !paused && !suspended;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now(),
        delta = now - last;
      last = now;
      setClock((value) => value + delta);
    }, timing.tick);
    return () => clearInterval(timer);
  }, [running]);
  return { clock, panel, paused, reduced, running, toggle: () => setPaused((v) => !v) };
}
