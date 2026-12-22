import { useEffect, useRef, useState } from 'react';

const photoDuration = 2000;

export function useGalleryCycle(
  photoCount: number,
  stopped: boolean,
  interacting: boolean,
  allFilms = false,
) {
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const [eligible, setEligible] = useState(false);
  const [ended, setEnded] = useState(false);
  const automatic = !manual && !stopped;
  useEffect(() => {
    if (!automatic) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const update = () =>
      setEligible(
        visible && !document.hidden && !motion.matches && !document.querySelector('dialog[open]'),
      );
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5;
        update();
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(stage.current!);
    const dialogs = new MutationObserver(update);
    dialogs.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
      childList: true,
    });
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [automatic]);
  useEffect(() => {
    if (!automatic || !eligible || interacting || ((allFilms || index === photoCount) && !ended))
      return;
    const timer = window.setTimeout(
      () => {
        setIndex((index + 1) % (photoCount + 1));
        setEnded(false);
      },
      allFilms || index === photoCount ? 0 : photoDuration,
    );
    return () => window.clearTimeout(timer);
  }, [index, photoCount, ended, automatic, eligible, interacting, allFilms]);
  function choose(i: number) {
    setManual(true);
    setIndex(i);
  }
  return {
    stage,
    index,
    choose,
    automatic,
    stop: () => setManual(true),
    finish: () => setEnded(true),
  };
}
