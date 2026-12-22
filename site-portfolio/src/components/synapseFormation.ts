import { createActivity, mobileActivity } from './synapseActivity';
import { desktop, type Geometry } from './synapsePaths';

function grow(svg: SVGSVGElement, geometry: Geometry, effects: Animation[]) {
  // Each phase owns its outgoing arc. The closing arc returns to an
  // already visible first phase, without revealing it twice.
  // Keep future groups out of the initial paint. Visibility becomes
  // visible as soon as a fade starts, not halfway through it.
  const reveal = { visibility: ['hidden', 'visible'] };
  const beats = [65, 425, 785, 1390, 1730, 2070, 3070];
  const scene = svg.parentElement!;
  for (const [index, { id, a, cross }] of geometry.arcs.entries()) {
    const start = beats[index];
    const end = beats[index + 1];
    const mark = scene.querySelector('[data-phase="' + a.id + '"]')!;
    const delay = Math.max(0, start - 138);
    effects.push(
      mark.animate(
        { ...reveal, opacity: [0, 1] },
        { delay, duration: 315, easing: 'ease-out', fill: 'backwards' },
      ),
    );
    // Both halves inherit the same normalized stroke progress.
    const track = svg.querySelector('[data-track="' + a.id + '"]')!;
    effects.push(
      track.animate(
        { ...reveal, strokeDasharray: ['1 1.1', '1 1.1'], strokeDashoffset: [1.01, 0] },
        { delay: delay + 120, duration: 540, fill: 'backwards', easing: 'ease-in-out' },
      ),
    );
    scene.querySelectorAll<HTMLSpanElement>('[data-orbit="' + a.id + '"]').forEach((brand, i) => {
      effects.push(
        brand.animate(
          { ...reveal, opacity: [0, Number(brand.style.opacity)] },
          {
            delay: 1230 + index * 226 + i * 87,
            duration: 345,
            easing: 'ease-in-out',
            fill: 'backwards',
          },
        ),
      );
    });
    const band = svg.querySelector('[data-bundle="' + id + '"]')!;
    band.querySelectorAll('[data-pin]').forEach((pin, i) => {
      effects.push(
        pin.animate(
          { ...reveal, opacity: [0, 1] },
          {
            delay: start + (end - start) * (cross ? [0.47, 0.81] : [0.68, 0.72])[i],
            duration: 158,
            fill: 'backwards',
          },
        ),
      );
    });
    const span = end - start;
    // The core leads the edges. All strands settle before the next junction.
    function draw(group: Element, offset: number) {
      effects.push(
        group.animate(
          { ...reveal, strokeDasharray: ['1 1.1', '1 1.1'], strokeDashoffset: [1.01, 0] },
          {
            delay: start + span * offset,
            duration: span * (0.91 - offset * 0.7),
            easing: 'cubic-bezier(.27,.18,.59,.88)',
            // Keep the core fully drawn until its slower parent has settled.
            fill: 'both',
          },
        ),
      );
    }
    draw(band, 0.22);
    band.querySelectorAll('[data-growth]').forEach((layer, i) => draw(layer, i * 0.09));
  }
}

function growTimeline(list: HTMLOListElement, effects: Animation[]) {
  list.querySelectorAll('li').forEach((row, i) => {
    const delay = i * 415;
    effects.push(
      row
        .querySelector('.phase-caption')!
        .animate(
          { opacity: [0, 1], transform: ['translateY(5px)', 'translateY(0)'] },
          { delay, duration: 330, easing: 'ease-out', fill: 'backwards' },
        ),
    );
    const segment = row.querySelector('.phase-strands');
    if (segment)
      effects.push(
        segment.animate(
          { strokeDasharray: ['1 1', '1 1'], strokeDashoffset: [1, 0] },
          { delay: delay + 55, duration: 415, fill: 'backwards' },
        ),
      );
    row.querySelectorAll('img').forEach((image, j) => {
      effects.push(
        image.animate(
          { opacity: [0, 1] },
          {
            delay: delay + 125 + j * 65,
            duration: 320,
            fill: 'backwards',
            easing: 'ease-out',
          },
        ),
      );
    });
  });
}

export function observeFormation(frame: HTMLDivElement) {
  if (!window.IntersectionObserver || !window.ResizeObserver || !Element.prototype.animate) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const views = Array.from(
    frame.querySelectorAll<SVGSVGElement | HTMLOListElement>('.synapse-fibres, .synapse-mobile'),
  );
  const toggle = frame.querySelector<HTMLButtonElement>('#synapse-keys')!;
  let active: SVGSVGElement | HTMLOListElement | undefined;
  let signals: ReturnType<typeof createActivity> | undefined;
  let batch: Animation[] = [];
  let elapsed = 0;
  let visible = false;
  let started = false;
  let formed = motion.matches;
  let paused = false;
  let disposed = false;

  function cancelGrowth() {
    const old = batch;
    batch = [];
    for (const effect of old) effect.cancel();
  }
  function finish() {
    formed = true;
    cancelGrowth();
    frame.style.removeProperty('opacity');
  }

  function sync() {
    if (disposed) return;
    const view = views.find((view) => view.clientWidth);
    if (!view) return;
    if (motion.matches) {
      finish();
      signals?.dispose();
      signals = undefined;
      toggle.hidden = true;
      return;
    }
    toggle.hidden = false;
    if (!started && !formed) return;
    if (active !== view) {
      if (signals) elapsed = signals.dispose();
      signals = undefined;
      active = view;
      if (batch.length) {
        elapsed = Math.max(...batch.map((effect) => Number(effect.currentTime)));
        cancelGrowth();
      }
    }
    const running = visible && !document.hidden && !paused;
    if (!formed && visible && !document.hidden && !batch.length) {
      try {
        const current = batch;
        if (view instanceof HTMLOListElement) growTimeline(view, current);
        else grow(view, desktop, current);
        if (elapsed) for (const effect of current) effect.currentTime = elapsed;
        frame.style.removeProperty('opacity');
        const complete = () => {
          if (disposed || current !== batch) return;
          elapsed = 0;
          finish();
          sync();
        };
        void Promise.all(current.map((effect) => effect.finished)).then(complete, complete);
      } catch {
        finish();
      }
    }
    for (const effect of batch) {
      if (!running && effect.playState === 'running') effect.pause();
      if (running && effect.playState === 'paused') effect.play();
    }
    if (!formed || !running) {
      signals?.stop();
      return;
    }
    signals ??=
      view instanceof HTMLOListElement
        ? mobileActivity(view, elapsed)
        : createActivity(view, desktop, elapsed);
    signals.play();
  }
  function togglePause() {
    paused = !paused;
    toggle.toggleAttribute('data-paused', paused);
    if (paused && !formed) finish();
    sync();
  }
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      // Short landscape viewports may show only part of the timeline.
      const viewport = entry.rootBounds?.height ?? window.innerHeight;
      if (entry.intersectionRatio >= 0.22 || entry.intersectionRect.height >= viewport * 0.5)
        started = true;
      sync();
    },
    { threshold: [0, 0.01, 0.06, 0.1, 0.15, 0.22] },
  );
  const resize = new ResizeObserver(sync);
  observer.observe(frame);
  resize.observe(frame);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  toggle.addEventListener('click', togglePause);
  if (!formed) frame.style.opacity = '0';
  return () => {
    disposed = true;
    observer.disconnect();
    resize.disconnect();
    motion.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    toggle.removeEventListener('click', togglePause);
    cancelGrowth();
    signals?.dispose();
    frame.style.removeProperty('opacity');
  };
}
