// Timings in seconds. Every layer uses the same browser timeline and cycle.
const duration = 15;
function editorSequence(root: HTMLElement) {
  const animations: Animation[] = [];
  function play(node: Element, keys: Keyframe[]) {
    const animation = node.animate(keys, { duration: duration * 1000, iterations: Infinity });
    animation.pause();
    animations.push(animation);
  }
  // The last and first frames meet at the same opacity across the loop seam.
  function fade(node: Element, ...points: [number, number][]) {
    play(
      node,
      points.map(([time, opacity]) => ({
        offset: time / duration,
        opacity,
        easing: 'ease-in-out',
      })),
    );
  }
  const layer = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  root.setAttribute('data-typing', '');
  const words = Array.from(root.querySelectorAll<HTMLElement>('.learn-word'));
  const step = 1.85 / words.reduce((sum, w) => sum + (w.textContent?.length ?? 0), 0);
  let at = 0.05;
  for (const word of words) {
    const length = word.textContent!.length;
    const start = at;
    at += step * length;
    const cover = word.querySelector('i')!;
    play(cover, [
      { offset: 0, transform: 'translateX(0)' },
      { offset: start / duration, transform: 'translateX(0)', easing: 'steps(' + length + ',end)' },
      { offset: at / duration, transform: 'translateX(100%)' },
      { offset: 1, transform: 'translateX(100%)' },
    ]);
    play(cover, [
      { offset: 0, borderColor: 'transparent' },
      { offset: start / duration, borderColor: 'transparent', easing: 'step-start' },
      { offset: at / duration, borderColor: 'currentColor', easing: 'step-start' },
      { offset: 1, borderColor: 'transparent' },
    ]);
  }
  fade(layer('.learn-prompt > div'), [0, 1], [14.4, 1], [14.97, 0], [15, 0]);
  fade(
    layer('.learn-agent svg'),
    [0, 0.8],
    [1.9, 0.8],
    [2.5, 1],
    [3.2, 0.6],
    [4, 1],
    [8, 0.8],
    [15, 0.8],
  );
  fade(layer('.learn-before'), [0, 1], [3.94, 1], [4.15, 0], [14.64, 0], [15, 1]);
  play(layer('[data-kind="old"]'), [
    { offset: 0, backgroundColor: 'transparent' },
    { offset: 1.9 / duration, backgroundColor: 'transparent' },
    { offset: 2.25 / duration, backgroundColor: 'var(--ed-analysis)' },
    { offset: 4 / duration, backgroundColor: 'var(--ed-analysis)' },
    { offset: 4.3 / duration, backgroundColor: 'transparent' },
    { offset: 1, backgroundColor: 'transparent' },
  ]);
  fade(layer('.learn-diff'), [0, 0], [3.98, 0], [4.2, 1], [7.8, 1], [8.12, 0], [15, 0]);
  const starts = [4.32, 5.45, 6.26, 6.55];
  root.querySelectorAll('[data-kind="add"]').forEach((row, i) => {
    const start = starts[i];
    fade(row, [0, 0], [start, 0], [start + 0.19, 1], [15, 1]);
    const code = row.querySelector('code')!;
    if (i === 3) return; // This line can wrap on small screens.
    play(code, [
      { offset: 0, clipPath: 'inset(0 100% 0 0)' },
      {
        offset: start / duration,
        clipPath: 'inset(0 100% 0 0)',
        easing: 'steps(' + code.textContent!.length + ',end)',
      },
      { offset: (starts[i + 1] - 0.08) / duration, clipPath: 'inset(0 0% 0 0)' },
      { offset: 1, clipPath: 'inset(0 0% 0 0)' },
    ]);
  });
  fade(layer('.learn-after'), [0, 0], [7.9, 0], [8.2, 1], [14.4, 1], [14.8, 0], [15, 0]);
  root.querySelectorAll('.learn-checks svg').forEach((check, i) => {
    const time = 8.25 + i * 0.69;
    fade(check, [0, 0], [time, 0], [time + 0.27, 1], [14.35, 1], [14.83, 0], [15, 0]);
  });
  const states = [0, 2, 4, 8, 10, 11.5, 13.15, duration];
  root.querySelectorAll('.learn-state span').forEach((state, i) => {
    const start = states[i],
      end = states[i + 1];
    fade(state, [0, 0], [start, 0], [start + 0.17, 1], [end - 0.16, 1], [end, 0], [15, 0]);
  });
  return animations;
}

export function observeLearning(section: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const trigger = section.querySelector('button')!;
  const groups = section.querySelectorAll<HTMLElement>('[data-motion]');
  const inView = new Set<Element>();
  let paused = false;
  let editor: Animation[] = [];
  function sync() {
    for (const group of groups) {
      const running = inView.has(group) && !document.hidden && !paused;
      if (group.hasAttribute('data-running') === running) continue;
      group.toggleAttribute('data-running', running);
      if (group.dataset.motion === 'editor') {
        if (!editor.length) editor = editorSequence(group);
        for (const animation of editor) {
          if (running) animation.play();
          else animation.pause();
        }
      }
    }
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    sync();
  });
  function toggle() {
    paused = !paused;
    trigger.setAttribute('aria-pressed', String(paused));
    section.toggleAttribute('data-paused', paused);
    sync();
  }
  function reset() {
    observer.disconnect();
    paused = false;
    section.removeAttribute('data-paused');
    trigger.setAttribute('aria-pressed', 'false');
    inView.clear();
    editor.forEach((a) => a.cancel());
    editor = [];
    groups.forEach((group) => {
      group.removeAttribute('data-running');
      group.removeAttribute('data-typing');
    });
    section.removeAttribute('data-animated');
    trigger.hidden = true;
  }
  function init() {
    reset();
    if (reduced.matches) return;
    trigger.hidden = false;
    section.setAttribute('data-animated', '');
    groups.forEach((group) => observer.observe(group));
  }
  init();
  trigger.addEventListener('click', toggle);
  reduced.addEventListener('change', init);
  document.addEventListener('visibilitychange', sync);
  return () => {
    reset();
    trigger.removeEventListener('click', toggle);
    reduced.removeEventListener('change', init);
    document.removeEventListener('visibilitychange', sync);
  };
}
