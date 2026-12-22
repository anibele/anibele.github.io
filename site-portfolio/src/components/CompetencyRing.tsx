import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { AnibeleLogo } from './AnibeleLogo';
import { Binary, Braces, ChartNoAxesCombined, Layers, Orbit, Users } from 'lucide-react';
import { ringProjection, ringSegments, ringViewBox } from './ringGeometry';
import { atlas } from '../content/atlas';
import type { Language } from '../i18n';

export const pillarIcons = [Braces, Layers, Binary, Orbit, ChartNoAxesCombined, Users];
const pillarColors = [
  ['#719FBE', '#76BBED'],
  ['#71AC9B', '#70D5B4'],
  ['#C2AD72', '#E5C575'],
  ['#A494C6', '#BBA0E9'],
  ['#C69878', '#F2AA79'],
  ['#BC8CA3', '#E7A0BC'],
];
export function pillarColorStyle(index: number) {
  const [light, dark] = pillarColors[index];
  return { '--pillar-light': light, '--pillar-dark': dark };
}
export const highlights = [
  [0, 1, 2],
  [1, 2, 4],
  [0, 1, 2],
  [0, 1, 2],
  [1, 0, 3],
  [0, 1, 2],
];
const duration = 3000;
const movementDuration = 450;
const movementOverlap = 175;
const cardDuration = 250;
const pillars = pillarColors.length;
const cycle = duration * pillars + 2000;
function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}
const copy = {
  pt: ['Competências', 'Pausar animação', 'Retomar animação'],
  en: ['Competencies', 'Pause animation', 'Resume animation'],
  es: ['Competencias', 'Pausar animación', 'Reanudar animación'],
};
export const competencyLabel = (lang: Language) => copy[lang][0];

function sceneAt(elapsed: number, manual: boolean) {
  const phase = Math.floor(elapsed / duration);
  return { active: Math.min(phase, pillars - 1), complete: phase >= pillars, manual };
}

function returnStart(index: number) {
  const presentationEnd = (index + 1) * duration;
  // The last return opens the complete-ring hold instead of overlapping the next expansion.
  return index === pillars - 1
    ? presentationEnd
    : presentationEnd - movementDuration + movementOverlap;
}

export function useRing(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const presentation = useRef<HTMLDivElement>(null);
  const pieces = useRef<NodeListOf<HTMLElement> | null>(null);
  const clock = useRef({
    elapsed: 0,
    manual: false,
    poses: Array<number>(pillars).fill(0),
    handoff: null as { time: number; from: number[] } | null,
  });
  const [scene, setScene] = useState(() => sceneAt(0, false));
  const [selectionVersion, nextSelection] = useState(0);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);

  function paint() {
    const style = presentation.current?.style;
    if (!style) return;
    const { elapsed, manual, poses, handoff } = clock.current;
    const { active, complete } = sceneAt(elapsed, manual);
    const start = active * duration;
    const age = elapsed - start;
    const fillDuration = returnStart(active) - start - movementDuration;
    const fillProgress = Math.max(0, Math.min(1, (age - movementDuration) / fillDuration));
    function write(property: string, value: string) {
      if (style && style.getPropertyValue(property) !== value) style.setProperty(property, value);
    }
    write('--fill-offset', String(manual ? 0 : 1 - fillProgress));
    write('--wheel-emphasis', String(poses[active]));
    write('--lift', `${-10 * poses[active]}px`);
    const cardEntry = handoff
      ? handoff.time / cardDuration
      : complete || manual
        ? 1
        : age / cardDuration;
    const end = active === pillars - 1 ? cycle : (active + 1) * duration;
    const cardExit = handoff ? 1 : (end - elapsed) / cardDuration;
    write('--card-phase', String(Math.min(1, cardEntry, cardExit)));
    write(
      '--cycle-wash',
      String(Math.max(0, (elapsed - cycle + movementDuration) / movementDuration)),
    );
  }

  function paintReturns() {
    const { poses, elapsed, manual } = clock.current;
    const { active } = sceneAt(elapsed, manual);
    if (!pieces.current?.[0]?.isConnected) {
      pieces.current = ref.current?.querySelectorAll<HTMLElement>('.wheel-piece') ?? null;
    }
    pieces.current?.forEach((piece, index) => {
      const value = index !== active && poses[index] ? String(poses[index]) : '';
      if (piece.style.getPropertyValue('--return-emphasis') !== value) {
        if (value) piece.style.setProperty('--return-emphasis', value);
        else piece.style.removeProperty('--return-emphasis');
      }
    });
  }

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let pointer: { x: number; y: number } | null = null;
    function syncHover() {
      const bounds = pointer && presentation.current?.getBoundingClientRect();
      const inside = !!(
        pointer &&
        bounds &&
        pointer.x >= bounds.left &&
        pointer.x < bounds.right &&
        pointer.y >= bounds.top &&
        pointer.y < bounds.bottom
      );
      setHover(inside);
      return inside;
    }
    function trackPointer(event: PointerEvent) {
      if (
        event.pointerType !== 'mouse' ||
        (pointer?.x === event.clientX && pointer.y === event.clientY)
      )
        return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!syncHover()) setFocused(false);
    }
    function clearPointer(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || event.target !== document.documentElement) return;
      pointer = null;
      setHover(false);
      setFocused(false);
    }
    function updateMotion() {
      setReduced(media.matches);
    }
    function updateVisibility() {
      setHidden(document.hidden);
      if (!document.hidden) syncHover();
    }
    updateMotion();
    updateVisibility();
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (presentation.current) observer.observe(presentation.current);
    media.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    window.addEventListener('pointermove', trackPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', clearPointer);
    window.addEventListener('scroll', syncHover, { passive: true, capture: true });
    window.addEventListener('resize', syncHover, { passive: true });
    return () => {
      observer.disconnect();
      media.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
      window.removeEventListener('pointermove', trackPointer);
      document.documentElement.removeEventListener('pointerleave', clearPointer);
      window.removeEventListener('scroll', syncHover, true);
      window.removeEventListener('resize', syncHover);
    };
  }, []);

  useLayoutEffect(() => {
    if (!visible || hidden || reduced || open) return;
    const canAdvance = !hover && !focused && !paused;
    if (!canAdvance && !clock.current.handoff) return;
    let frame = 0;
    let last: number | undefined;
    function tick(now: number) {
      const delta = last === undefined ? 0 : now - last;
      last = now;
      const current = clock.current;
      const previous = sceneAt(current.elapsed, current.manual);
      if (current.handoff) {
        const handoff = current.handoff;
        handoff.time += delta;
        const entering = ease(handoff.time / movementDuration);
        const returning = 1 - entering;
        handoff.from.forEach((from, index) => {
          current.poses[index] =
            index === previous.active ? from + (1 - from) * entering : from * returning;
        });
        if (handoff.time >= movementDuration) current.handoff = null;
        paintReturns();
      } else if (canAdvance) {
        const previousElapsed = current.elapsed;
        current.elapsed = (current.elapsed + delta) % cycle;
        if (Math.floor(current.elapsed / duration) !== Math.floor(previousElapsed / duration)) {
          current.manual = false;
        }
        const next = sceneAt(current.elapsed, current.manual);
        const age = current.elapsed - next.active * duration;
        current.poses.fill(0);
        current.poses[next.active] =
          (current.manual ? 1 : ease(age / movementDuration)) *
          (1 - ease((current.elapsed - returnStart(next.active)) / movementDuration));
        // The previous sector continues the same return curve after the cards switch.
        if (!next.manual && next.active > 0 && age < movementOverlap) {
          const outgoing = next.active - 1;
          current.poses[outgoing] =
            1 - ease((current.elapsed - returnStart(outgoing)) / movementDuration);
        }
        paintReturns();
        if (
          next.active !== previous.active ||
          next.complete !== previous.complete ||
          next.manual !== previous.manual
        ) {
          // The wheel and the cards commit together before the frame receives its visual values.
          flushSync(() => setScene(next));
        }
      }
      paint();
      if (canAdvance || current.handoff) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, hidden, reduced, hover, focused, paused, open, selectionVersion]);

  function select(index: number) {
    const current = clock.current;
    if (current.manual && sceneAt(current.elapsed, true).active === index) return;
    current.elapsed = index * duration;
    current.manual = true;
    current.handoff = reduced ? null : { time: 0, from: [...current.poses] };
    if (reduced) current.poses.fill(0);
    setScene(sceneAt(current.elapsed, true));
    nextSelection((version) => version + 1);
    paintReturns();
    paint();
  }

  return {
    ...scene,
    ref,
    presentation,
    reduced,
    paused,
    select,
    focused,
    setFocused,
    toggle: () => {
      setPaused((p) => !p);
      setFocused(false);
    },
  };
}

type SurfaceMaterial = 'stone' | 'color' | (typeof ringSegments)[number]['walls'][number]['kind'];
const viewBox = `0 0 ${ringViewBox.width} ${ringViewBox.height}`;

function SurfaceGradient({ index, material }: { index: number; material: SurfaceMaterial }) {
  return (
    <linearGradient
      id={`wheel-${material}-${index}`}
      className={`wheel-material wheel-material-${material}`}
      gradientUnits="userSpaceOnUse"
      x1="180"
      y1="95"
      x2="760"
      y2="850"
    >
      <stop offset="0" className="wheel-lit" />
      <stop offset="1" className="wheel-shaded" />
    </linearGradient>
  );
}

const SectorSolid = memo(function SectorSolid({ index }: { index: number }) {
  const sector = ringSegments[index];
  const paint = (surface: SurfaceMaterial) => `url(#wheel-${surface}-${index})`;
  const cap = `wheel-cap-${index}`;
  const sweep = `wheel-sweep-${index}`;
  return (
    <>
      <svg viewBox={viewBox} aria-hidden="true" className="wheel-svg wheel-pose wheel-shadow-layer">
        <g transform={ringProjection}>
          <path className="wheel-shadow" d={sector.face} transform={sector.shadowTransform} />
        </g>
      </svg>
      <svg viewBox={viewBox} aria-hidden="true" className="wheel-svg wheel-pose wheel-wall-layer">
        <defs>
          {sector.walls.map(({ kind }) => (
            <SurfaceGradient key={kind} index={index} material={kind} />
          ))}
        </defs>
        <g transform={ringProjection}>
          {sector.walls.map(({ kind, path, visible }) => (
            <path
              key={kind}
              className="wheel-wall"
              data-face={kind}
              d={path}
              fill={paint(kind)}
              visibility={visible ? undefined : 'hidden'}
            />
          ))}
        </g>
      </svg>
      <svg viewBox={viewBox} aria-hidden="true" className="wheel-svg wheel-pose wheel-cap-layer">
        <defs>
          <SurfaceGradient index={index} material="stone" />
          <SurfaceGradient index={index} material="color" />
          <clipPath id={cap}>
            <path d={sector.face} />
          </clipPath>
          <filter
            id={`${sweep}-feather`}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="900"
            height="900"
          >
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <mask id={sweep} maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="900">
            <path
              className="wheel-mask"
              d={sector.sweep}
              pathLength="1"
              fill="none"
              stroke="white"
              strokeWidth="332"
              filter={`url(#${sweep}-feather)`}
            />
          </mask>
        </defs>
        <g className="wheel-sector" transform={ringProjection}>
          {/* The cap is clipped once, so the two color layers share a single edge. */}
          <g clipPath={`url(#${cap})`}>
            <rect width="900" height="900" fill={paint('stone')} />
            <rect
              className="wheel-fill"
              width="900"
              height="900"
              fill={paint('color')}
              mask={`url(#${sweep})`}
            />
          </g>
          <path className="wheel-surface" d={sector.face} fill="transparent" />
        </g>
      </svg>
    </>
  );
});

export function CompetencyRing({
  lang,
  ring,
}: {
  lang: Language;
  ring: ReturnType<typeof useRing>;
}) {
  const t = atlas[lang],
    [title, pause, resume] = copy[lang];
  return (
    <div
      className="competency-wheel"
      ref={ring.ref}
      role="group"
      aria-label={t.map}
      data-complete={ring.complete || ring.reduced}
      data-reduced={ring.reduced}
      data-manual={ring.manual}
      data-active={ring.active}
    >
      <button type="button" className="wheel-core" aria-pressed={ring.paused} onClick={ring.toggle}>
        <AnibeleLogo />
        <span>{title}</span>
        <span className="atlas-visually-hidden">{ring.paused ? resume : pause}</span>
      </button>
      {ringSegments.map((segment, i) => {
        const Icon = pillarIcons[i];
        const pillar = t.pillars[i];
        const active = ring.active === i;
        return (
          <div
            key={pillar.title}
            className="wheel-piece"
            data-taper={i === 2 || i === 4 ? 'lower' : undefined}
            onClick={() => ring.select(i)}
            data-state={active ? 'active' : i < ring.active ? 'built' : 'pending'}
            style={
              {
                ...pillarColorStyle(i),
                '--depth-order': segment.order,
                '--radial-x': segment.radialX,
                '--radial-y': segment.radialY,
                '--x': segment.x + '%',
                '--y': segment.y + '%',
                '--label-x': segment.labelX + '%',
                '--label-y': segment.labelY + '%',
              } as CSSProperties
            }
          >
            <SectorSolid index={i} />
            <div className="wheel-pose wheel-label-layer">
              <div className="wheel-label" data-active={active}>
                <button type="button" aria-pressed={ring.active === i}>
                  <span className="wheel-pillar-icon">
                    <Icon aria-hidden="true" size={26} />
                  </span>
                  <strong className="wheel-full-title">{pillar.title}</strong>
                  <strong className="wheel-short-title">{t.nodes[i]}</strong>
                </button>
                <span className="wheel-knowledge" aria-hidden="true">
                  {t.wheelSkills[i].map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
