import { orbitAnimations } from './synapseOrbit';
import type { Geometry } from './synapsePaths';

const cycle = 6000;

// translate() uses the size of the moving element. Percentages keep the
// two impulses registered to the same viewBox when the section resizes.
function position(x: number, y: number, w: number, h: number) {
  return `translate(${(100 * x) / w - 50}%, ${(100 * y) / h - 50}%)`;
}

function circuit(svg: SVGSVGElement, { arcs }: Geometry) {
  const prefix = 'synapse-desktop-';
  const tracks = arcs.map(({ id, a, b, front, cross }) => {
    const path = svg.querySelector<SVGPathElement>('#' + prefix + id + '-axis')!;
    return { path, a, b, length: path.getTotalLength(), behind: cross && !front };
  });
  const total = tracks.reduce((sum, track) => sum + track.length, 0);
  const width = 66;
  const height = 12;
  const diameter = tracks[0].a.r * 3.65;
  const waves: Keyframe[] = [];
  const reactions: Keyframe[] = [];
  let distance = 0;
  let angle = 0;
  for (const { path, a, b, length, behind } of tracks) {
    // Sample the real centre fibre only once. No DOM reads or geometry
    // calculations are needed while the browser interpolates the frames.
    const steps = Math.ceil(length / 10);
    const points = Array.from({ length: steps + 1 }, (_, i) =>
      path.getPointAtLength((length * i) / steps),
    );
    for (let i = 0; i < steps; i++) {
      const p = i / steps;
      const { x, y } = points[i];
      const prev = points[Math.max(i - 1, 0)],
        next = points[i + 1];
      const tangent = Math.atan2(next.y - prev.y, next.x - prev.x);
      angle += Math.atan2(Math.sin(tangent - angle), Math.cos(tangent - angle));
      const gap = Math.min(length * p - a.r, length * (1 - p) - b.r);
      const fade = Math.max(0, Math.min(1, gap / (width * 0.45)));
      // The returning strand disappears under the foreground at the crossing.
      const depth = behind ? 1 - Math.exp(-(((p - 0.5) / 0.082) ** 2)) : 1;
      waves.push({
        offset: (distance + p * length) / total,
        transform: position(x, y, width, height) + ' rotate(' + angle + 'rad)',
        opacity: fade * depth,
      });
    }
    // Only move the ring while transparent, between successive arrivals.
    const transform = position(a.x, a.y, diameter, diameter);
    const arrival = distance / total;
    reactions.push(
      { offset: arrival, transform, opacity: 0 },
      { offset: arrival + 140 / cycle, transform, opacity: 0.45 },
      { offset: arrival + 320 / cycle, transform, opacity: 0 },
    );
    distance += length;
  }
  waves.push({ ...waves[0], offset: 1 });
  reactions.push({ ...reactions[0], offset: 1 });
  return { waves, reactions, width, height, diameter };
}

export function createActivity(svg: SVGSVGElement, geometry: Geometry, elapsed = 0) {
  const { waves, reactions, width, height, diameter } = circuit(svg, geometry);
  const box = svg.viewBox.baseVal;
  const layer = document.createElement('span');
  layer.dataset.layer = 'signals';
  svg.after(layer);
  const animations = orbitAnimations(svg.parentElement!, geometry, elapsed);
  function follow(name: string, w: number, h: number, frames: Keyframe[], offset: number) {
    const element = document.createElement('span');
    element.className = name;
    element.style.width = (100 * w) / box.width + '%';
    element.style.height = (100 * h) / box.height + '%';
    layer.append(element);
    const animation = element.animate(frames, {
      duration: cycle,
      iterations: Infinity,
      delay: -offset * cycle,
    });
    animation.currentTime = elapsed;
    animations.push(animation);
  }
  for (const offset of [0, 0.42]) {
    follow('synapse-wave', width, height, waves, offset);
    follow('synapse-reaction', diameter, diameter, reactions, offset);
  }
  return playback(animations, () => layer.remove());
}

export function mobileActivity(list: HTMLElement, elapsed: number) {
  const animations: Animation[] = [];
  list.querySelectorAll('li').forEach((row, i) => {
    // Each pulse reaches the next marker after one beat, then rests after phase 06.
    const timing = { duration: 6500, delay: i * 780, iterations: Infinity };
    const number = row.querySelector('.phase-glint')!;
    animations.push(
      number.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.045 },
          { opacity: 0, offset: 0.11 },
          { opacity: 0, offset: 1 },
        ],
        timing,
      ),
    );
    const pulse = row.querySelector('.phase-pulse');
    if (pulse)
      animations.push(
        pulse.animate(
          [
            { strokeDashoffset: 0.14, opacity: 0, offset: 0 },
            { strokeDashoffset: -0.1, opacity: 0.8, offset: 0.03 },
            { strokeDashoffset: -0.78, opacity: 0.85, offset: 0.098 },
            { strokeDashoffset: -1, opacity: 0, offset: 0.12 },
            { strokeDashoffset: -1, opacity: 0, offset: 1 },
          ],
          timing,
        ),
      );
  });
  for (const animation of animations) animation.currentTime = elapsed;
  return playback(animations);
}

function playback(animations: Animation[], cleanup?: () => void) {
  return {
    play() {
      for (const animation of animations) if (animation.playState === 'paused') animation.play();
    },
    stop() {
      for (const animation of animations) if (animation.playState === 'running') animation.pause();
    },
    dispose() {
      const time = Number(animations[0].currentTime);
      for (const animation of animations) animation.cancel();
      cleanup?.();
      return time;
    },
  };
}
