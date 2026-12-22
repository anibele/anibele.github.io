import type { Geometry } from './synapsePaths';

type Station = Geometry['marks'][number];
export const tile = { width: 128, height: 94 };

// Orthographic projection of a tilted circle, plus a small perspective
// cue for the upright brand. Depth is independent of screen rotation.
export function project({ x, y, orbit }: Station, turn: number) {
  const angle = 2 * Math.PI * turn;
  const roll = (orbit.roll * Math.PI) / 180;
  const depth = Math.sin(angle);
  const u = orbit.radius * Math.cos(angle);
  const v = orbit.minor * depth;
  const left = x + u * Math.cos(roll) - v * Math.sin(roll);
  const top = y + u * Math.sin(roll) + v * Math.cos(roll);
  const dx = (100 * left) / tile.width - 50;
  const dy = (100 * top) / tile.height - 50;
  return {
    transform: `translate3d(${dx.toFixed(3)}%,${dy.toFixed(3)}%,${(depth * 32).toFixed(2)}px) scale(${(1 + depth * 0.09).toFixed(4)})`,
    opacity: +(0.92 + depth * 0.08).toFixed(4),
  };
}

// A single angular track per phase. Negative delays distribute the
// satellites along it without an independent timer per item.
export function orbitAnimations(scene: Element, { marks }: Geometry, elapsed: number) {
  const animations: Animation[] = [];
  for (const mark of marks) {
    const frames = Array.from({ length: 65 }, (_, i) => project(mark, i / 64));
    const duration = 1000 * mark.period;
    const satellites = scene.querySelectorAll('[data-orbit="' + mark.id + '"]');
    satellites.forEach((satellite, i) => {
      const animation = satellite.animate(frames, {
        duration,
        iterations: Infinity,
        delay: -mark.brands[i].azimuth * duration,
      });
      animation.currentTime = elapsed;
      animations.push(animation);
    });
  }
  return animations;
}
