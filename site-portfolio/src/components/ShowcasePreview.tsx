import { useEffect, useRef, useState, type RefObject } from 'react';
import type { media } from '../content/media';

export function ShowcasePreview({
  film,
  label,
  cycling,
  active,
  videoRef,
  onEnded,
}: {
  film: (typeof media)['dg7']['videos'][number];
  label: string;
  cycling: boolean;
  active: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onEnded: () => void;
}) {
  const [frame, setFrame] = useState(false);
  const surface = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = surface.current!;
    if (!active) {
      video.pause();
      return;
    }
    videoRef.current = video;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function sync() {
      if (
        visible &&
        !video.ended &&
        !document.hidden &&
        !document.querySelector('dialog[open]') &&
        !motion.matches
      )
        void video.play().catch(() => {});
      else video.pause();
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.intersectionRatio >= 0.5;
        sync();
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(video);
    const dialogs = new MutationObserver(sync);
    dialogs.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
      childList: true,
    });
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [active, videoRef]);
  return (
    <>
      <img src={film.poster} alt={label} />
      <video
        ref={surface}
        src={film.src}
        poster={film.poster}
        style={{ opacity: frame ? 1 : 0 }}
        onLoadedData={() => setFrame(true)}
        muted
        playsInline
        loop={!cycling}
        onEnded={onEnded}
        preload="none"
        aria-label={label}
      />
    </>
  );
}
