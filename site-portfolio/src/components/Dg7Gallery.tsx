import { useEffect, type RefObject } from 'react';
import {
  Pause,
  Play,
  Maximize2,
  X,
  Monitor,
  Smartphone,
  Fullscreen,
  Clapperboard,
} from 'lucide-react';
import { dg7Films, reviewCopy } from '../content/dg7Review';
import { study } from '../content/dg7Study';
import { chapters, presentation } from '../content/dg7Presentation';
import type { Language, Copy } from '../i18n';

// One queue across all shelves. Explicit playback wins over automatic previews.
export function useFilmQueue(root: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const node = root.current!;
    const players = Array.from(node.querySelectorAll<HTMLVideoElement>('.dg-frame video'));
    const narrow = matchMedia('(max-width: 760px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (
      navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }
    ).connection;
    const visible = new Map<HTMLVideoElement, number>();
    const areas = new Map<HTMLVideoElement, number>();
    const stopped = new Set<HTMLVideoElement>();
    const manual = new Set<HTMLVideoElement>();
    const dialog = node.querySelector<HTMLDialogElement>('dialog.dg-zoom')!;
    const large = dialog.querySelector('video')!;
    let preferred: HTMLVideoElement | undefined;
    let resume = false;
    let expanded: HTMLVideoElement | undefined;
    function update() {
      const automatic = !reduced.matches && !connection?.saveData;
      const selected =
        document.hidden || dialog.hasAttribute('open')
          ? []
          : players
              .filter(
                (v) =>
                  !stopped.has(v) &&
                  (manual.has(v)
                    ? (visible.get(v) ?? 0) > 0
                    : automatic && v.hasAttribute('data-preview') && (visible.get(v) ?? 0) >= 0.4),
              )
              .sort(
                (a, b) =>
                  Number(b === preferred) - Number(a === preferred) ||
                  Number(manual.has(b)) - Number(manual.has(a)) ||
                  (areas.get(b) ?? 0) - (areas.get(a) ?? 0),
              )
              .slice(0, narrow.matches ? 1 : 2);
      for (const v of players) if (!selected.includes(v) && !v.paused) v.pause();
      for (const v of selected)
        if (v.paused)
          void v.play().catch((error) => {
            if (error.name !== 'AbortError') stopped.add(v);
          });
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const v = entry.target as HTMLVideoElement;
          visible.set(v, entry.intersectionRatio);
          areas.set(v, entry.intersectionRect.width * entry.intersectionRect.height);
        }
        update();
      },
      { threshold: [0, 0.01, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    );
    function visibility() {
      if (document.hidden) {
        resume = !large.paused;
        large.pause();
      } else if (resume && dialog.hasAttribute('open')) void large.play().catch(() => {});
      update();
    }
    const clean = players.map((v) => {
      const figure = v.closest('figure')!;
      const bar = figure.querySelector<HTMLButtonElement>('.dg-toggle')!;
      const seek = figure.querySelector('input')!;
      const full = figure.querySelector<HTMLButtonElement>('.dg-full')!;
      const progress = () => {
        if (!Number.isFinite(v.duration)) return;
        seek.value = String(v.currentTime);
        seek.style.setProperty('--played', (100 * v.currentTime) / v.duration + '%');
        seek.setAttribute('aria-valuetext', clock(v.currentTime) + ' / ' + clock(v.duration));
      };
      const jump = () => {
        if (v.networkState === HTMLMediaElement.NETWORK_IDLE && v.readyState === 0)
          v.preload = 'metadata';
        v.currentTime = Number(seek.value);
        seek.style.setProperty('--played', (100 * Number(seek.value)) / Number(seek.max) + '%');
      };
      seek.addEventListener('input', jump);
      v.addEventListener('timeupdate', progress);
      seek.hidden = false;
      full.hidden = !document.fullscreenEnabled;
      const fullscreen = () => {
        figure.querySelector<HTMLAnchorElement>('.dg-open')!.click();
        if (dialog.hasAttribute('open')) void large.requestFullscreen().catch(() => {});
      };
      full.addEventListener('click', fullscreen);
      const toggle = () => {
        if (v.paused) {
          preferred = v;
          manual.add(v);
          stopped.delete(v);
          visible.set(v, Math.max(0.01, visible.get(v) ?? 0));
        } else {
          manual.delete(v);
          stopped.add(v);
        }
        update();
      };
      const ended = () => {
        stopped.add(v);
        manual.delete(v);
        update();
      };
      const sync = () => {
        if (!v.paused) figure.dataset.started = '';
        bar.dataset.playing = String(!v.paused);
      };
      bar.hidden = false;
      bar.addEventListener('click', toggle);
      v.addEventListener('play', sync);
      v.addEventListener('pause', sync);
      v.addEventListener('ended', ended);
      io.observe(v);
      return () => {
        bar.removeEventListener('click', toggle);
        full.removeEventListener('click', fullscreen);
        seek.removeEventListener('input', jump);
        v.removeEventListener('timeupdate', progress);
        v.removeEventListener('play', sync);
        v.removeEventListener('pause', sync);
        v.removeEventListener('ended', ended);
        v.pause();
      };
    });
    function enlarge(e: MouseEvent) {
      if (!(e.target instanceof Element) || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const link = e.target.closest<HTMLAnchorElement>('a.dg-open');
      if (!link || !dialog.showModal) return;
      e.preventDefault();
      if (dialog.open) return;
      if (expanded) close();
      const v = link.closest('figure')!.querySelector('video')!;
      expanded = v;
      large.poster = v.poster;
      large.src = v.src;
      large.currentTime = v.ended ? 0 : v.currentTime;
      large.setAttribute('aria-label', v.getAttribute('aria-label')!);
      dialog.setAttribute('aria-label', v.getAttribute('aria-label')!);
      dialog.showModal();
      update();
      void large.play().catch(() => {});
    }
    function close() {
      // A queued close event can arrive after another film has opened.
      if (dialog.open) return;
      if (expanded && large.readyState >= 1) {
        if (large.paused || large.ended) stopped.add(expanded);
        if (expanded.readyState >= 1) expanded.currentTime = large.currentTime;
      }
      expanded = undefined;
      large.pause();
      large.removeAttribute('src');
      large.load();
      resume = false;
      update();
    }
    dialog.addEventListener('close', close);
    node.addEventListener('click', enlarge);
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', update);
    narrow.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      io.disconnect();
      clean.forEach((fn) => fn());
      dialog.removeEventListener('close', close);
      node.removeEventListener('click', enlarge);
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', update);
      narrow.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, [root, enabled]);
}
export function FilmDialog({ t }: { t: Copy }) {
  return (
    <dialog className="dg-zoom">
      <button aria-label={t.close} onClick={(e) => e.currentTarget.closest('dialog')?.close()}>
        <X />
      </button>
      <video controls playsInline muted preload="none" />
    </dialog>
  );
}

function clock(time: number) {
  const seconds = Math.round(time);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export function Gallery({
  chapter,
  t,
  lang,
}: {
  chapter: (typeof chapters)[number];
  t: Copy;
  lang: Language;
}) {
  const captions = reviewCopy(t),
    labels = presentation[lang],
    tours = chapter.name === 'library';
  return (
    <div className={'dg-grid dg-' + chapter.name}>
      {chapter.ids.map((i, index) => {
        const film = dg7Films[i],
          name = captions.names[i],
          mobile = film.environment === 'mobile';
        return (
          <StudyFilm
            key={film.id}
            film={film}
            name={name}
            lang={lang}
            tours={tours}
            frame={mobile ? 'dg-handset' : ''}
            pair={chapter.name === 'commercial' ? labels.groups[Math.floor(index / 2)] : undefined}
            number={chapter.name === 'estate' ? index + 1 : undefined}
            description={
              chapter.name === 'preview'
                ? undefined
                : (labels.captions[i] ?? captions.descriptions[i])
            }
          />
        );
      })}
    </div>
  );
}

export type StudyMedia = {
  id: string;
  src: string;
  poster: string;
  width: number;
  height: number;
  duration: number;
};
export function StudyFilm({
  film,
  name,
  lang,
  tours,
  frame,
  pair,
  number,
  description,
}: {
  film: StudyMedia;
  name: string;
  lang: Language;
  tours?: boolean;
  frame?: string;
  pair?: string;
  number?: number;
  description?: string;
}) {
  const c = study[lang],
    labels = presentation[lang];
  const Device = tours ? Clapperboard : frame === 'dg-handset' ? Smartphone : Monitor;
  return (
    <figure className={frame}>
      {pair && <div className="dg-pair eyebrow">{pair}</div>}
      <div className="dg-window">
        <div className="dg-bezel" aria-hidden="true">
          <i />
          <Device size={14} />
        </div>
        <div className="dg-frame">
          <video
            aria-label={name}
            aria-describedby={!description ? undefined : 'desc-' + film.id}
            data-preview={tours ? undefined : ''}
            muted
            playsInline
            preload="none"
            width={film.width}
            height={film.height}
            src={film.src}
            poster={film.poster}
          />
        </div>
      </div>
      <div className="dg-controls">
        <button hidden className="dg-toggle" type="button">
          <span>
            <Play size={17} />
            <span className="dg-sr">
              {c.play} · {name}
            </span>
          </span>
          <span>
            <Pause size={17} />
            <span className="dg-sr">
              {c.pause} · {name}
            </span>
          </span>
        </button>
        <input
          hidden
          type="range"
          min="0"
          max={film.duration}
          step=".1"
          defaultValue="0"
          aria-label={labels.progress + ' · ' + name}
        />
        <time dateTime={'PT' + film.duration + 'S'}>{clock(film.duration)}</time>
        <a className="dg-open" href={film.src} aria-label={c.zoom + ' · ' + name} title={c.zoom}>
          <Maximize2 size={16} />
        </a>
        <button
          type="button"
          hidden
          className="dg-full"
          aria-label={labels.screen + ' · ' + name}
          title={labels.screen}
        >
          <Fullscreen size={17} />
        </button>
      </div>
      <figcaption>
        <h3>
          {number && <small>0{number}</small>}
          {name}
        </h3>
        {description && <p id={'desc-' + film.id}>{description}</p>}
      </figcaption>
    </figure>
  );
}
