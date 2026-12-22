import { useEffect, useRef } from 'react';
import '../styles/project-reflection.css';

type Props = { text: string; replayLabel: string };

export function ProjectReflection({ text, replayLabel }: Props) {
  const symbol = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const face = symbol.current!;
    const speech = bubble.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const expressions = face.querySelectorAll('animate');
    let observer: IntersectionObserver | undefined;
    let entrance: Animation | undefined;
    function speak() {
      observer?.disconnect();
      if (motion.matches) return;
      expressions.forEach((part) => part.beginElement?.());
      entrance?.cancel();
      const offset = matchMedia('(max-width: 780px)').matches
        ? 'translateY(-6px)'
        : 'translateX(-6px)';
      entrance = speech.animate?.(
        [
          { transform: 'scale(.965) ' + offset, opacity: 0.35 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 480, easing: 'cubic-bezier(.18,.75,.24,1)' },
      );
    }
    function syncMotion() {
      face.disabled = motion.matches;
      if (motion.matches) {
        entrance?.cancel();
        expressions.forEach((part) => part.endElement?.());
      }
    }
    face.disabled = motion.matches;
    if (!motion.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) speak();
        },
        { threshold: 0.45 },
      );
      observer.observe(speech);
    }
    face.addEventListener('click', speak);
    motion.addEventListener('change', syncMotion);
    return () => {
      observer?.disconnect();
      entrance?.cancel();
      face.removeEventListener('click', speak);
      motion.removeEventListener('change', syncMotion);
    };
  }, []);
  return (
    <div className="project-reflection">
      <button type="button" ref={symbol} aria-label={replayLabel} title={replayLabel} disabled>
        {/* Original Anibele paths and expression timing from dg7-balao-v2.html. */}
        <svg viewBox="0 0 106 48" fill="currentColor" aria-hidden="true">
          <path d="M 14,0 H 0 V 48 H 14 V 44 H 4 V 4 h 10 z m 78,0 h 14 V 48 H 92 v -4 h 10 V 4 H 92 Z M 13,17 h 15 v 4 H 13 Z m 0,8 h 15 v 4 H 13 Z M33 12h22v22H33Z" />
          <rect x="74" y="12" width="22" height="22">
            <animate
              attributeName="height"
              dur="1.8s"
              begin="indefinite"
              values="22;22;4;4;22;22"
              keyTimes="0;.23;.29;.34;.42;1"
              calcMode="spline"
              keySplines=".36 0 .25 1;.36 0 .25 1;.36 0 .25 1;.36 0 .25 1;.36 0 .25 1"
            />
            <animate
              attributeName="y"
              dur="1.8s"
              begin="indefinite"
              values="12;12;22;22;12;12"
              keyTimes="0;.23;.29;.34;.42;1"
              calcMode="spline"
              keySplines=".36 0 .25 1;.36 0 .25 1;.36 0 .25 1;.36 0 .25 1;.36 0 .25 1"
            />
          </rect>
          <path fill="none" stroke="currentColor" strokeWidth="4" d="M58 36 Q64.5 36 71 36">
            <animate
              attributeName="d"
              dur="1.8s"
              begin="indefinite"
              values="M58 36 Q64.5 36 71 36;M57 32 Q64.5 43 72 32;M57 33 Q64.5 42 72 33;M57 33 Q64.5 42 72 33;M58 36 Q64.5 36 71 36;M58 36 Q64.5 36 71 36"
              keyTimes="0;.22;.33;.65;.94;1"
              calcMode="spline"
              keySplines=".36 0 .25 1;.36 0 .25 1;.36 0 .25 1;.36 0 .25 1;.36 0 .25 1"
            />
          </path>
        </svg>
      </button>
      <p className="project-reflection-text" ref={bubble}>
        {text}
      </p>
    </div>
  );
}
