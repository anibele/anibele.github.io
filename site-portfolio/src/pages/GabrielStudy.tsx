import { useEffect, useRef } from 'react';
import { ArrowUpRight, ArrowDown, Play, Pause, RotateCcw } from 'lucide-react';
import { href } from '../app/routes';
import type { Copy, Language } from '../i18n';
import { links } from '../content/projects';
import { study } from '../content/dg7Study';
import { dg7Review } from '../content/dg7Review';
import { publicMediaNote } from '../content/publicMediaNote';
import { gabrielStudy } from '../content/gabrielStudy';
import { ProjectReflection } from '../components/ProjectReflection';
import { RelatedStudies } from '../components/StudyNavigation';
import { Contact } from '../components/ProfileSections';
import privateStyles from '../styles/gabriel.css?inline';

const base = '/gabriel-review/v2/';
const screens = [
  ['desktop', 1440, 900],
  ['tablet', 768, 1024],
  ['smartphone', 390, 844],
] as const;
const tools = [
  ['React 19', '/logos/react.svg'],
  ['Vite', '/logos/vitejs.svg'],
  ['Tailwind CSS', base + 'tailwind.svg'],
  ['Motion', base + 'motion.svg'],
  ['Lucide React', base + 'lucide.svg'],
  ['Embla Carousel', base + 'embla.svg'],
];
const colors = ['#071B1E', '#286957', '#B9F1D4', '#F5F8F5'];
const duration = 26.56;
function Journey({ lang }: { lang: Language }) {
  const root = useRef<HTMLDivElement>(null);
  const c = gabrielStudy[lang],
    labels = study[lang];
  useEffect(() => {
    const node = root.current!;
    const videos = Array.from(node.querySelectorAll('video'));
    const [master, ...others] = videos;
    const gallery = Array.from(
      node.closest('article')!.querySelectorAll<HTMLVideoElement>('.gc-gallery video'),
    );
    const controls = node.querySelector<HTMLDivElement>('.gc-controls')!;
    const button = controls.querySelector('button')!,
      reset = controls.querySelectorAll('button')[1],
      input = controls.querySelector('input')!,
      time = controls.querySelector('time')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const save = (navigator as Navigator & { connection?: { saveData: boolean } }).connection
      ?.saveData;
    const abort = new AbortController(),
      opt = { signal: abort.signal };
    let playing = false,
      started = false,
      generation = 0;
    const display = (value: number) => {
      input.value = String(value);
      time.textContent = '0:' + String(Math.floor(value)).padStart(2, '0') + ' / 0:26';
    };
    function seek(value: number) {
      videos.forEach((v) => {
        v.currentTime = value;
      });
      display(value);
    }
    function stop() {
      generation++;
      playing = false;
      videos.forEach((v) => v.pause());
      button.removeAttribute('data-playing');
    }
    function start() {
      started = true;
      if (master.ended || master.currentTime >= duration - 0.05) seek(0);
      gallery.forEach((v) => v.pause());
      const id = ++generation;
      playing = true;
      button.setAttribute('data-playing', '');
      Promise.all(
        videos.map((v) => {
          v.muted = true;
          return v.play();
        }),
      ).catch(() => {
        if (id !== generation) return;
        stop();
        // Keep the shared button available for a trusted user gesture.
        videos.forEach((v) => (v.controls = true));
      });
    }
    function sync() {
      display(master.currentTime);
      if (!playing || master.seeking || master.paused) return;
      for (const v of others) {
        if (v.readyState < 2 || v.seeking) continue;
        if (Math.abs(v.currentTime - master.currentTime) > 0.18) v.currentTime = master.currentTime;
      }
    }
    controls.hidden = false;
    videos.forEach((v) => {
      v.controls = false;
      v.addEventListener(
        'play',
        () => {
          if (!playing && !v.paused) start();
        },
        opt,
      );
      v.addEventListener(
        'pause',
        () => {
          if (playing && v.paused && !v.ended) stop();
        },
        opt,
      );
    });
    master.addEventListener('timeupdate', sync, opt);
    master.addEventListener('ended', stop, opt);
    button.addEventListener('click', () => (playing ? stop() : start()), opt);
    reset.addEventListener(
      'click',
      () => {
        started = true;
        stop();
        seek(0);
      },
      opt,
    );
    input.addEventListener(
      'input',
      () => {
        started = true;
        seek(input.valueAsNumber);
      },
      opt,
    );
    gallery.forEach((v) =>
      v.addEventListener(
        'play',
        () => {
          stop();
          for (const x of gallery) if (x !== v) x.pause();
        },
        opt,
      ),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target !== node) {
            if (!e.isIntersecting) (e.target as HTMLVideoElement).pause();
            continue;
          }
          if (!e.isIntersecting) stop();
          else if (
            e.intersectionRatio >= 0.55 &&
            !started &&
            !motion.matches &&
            !save &&
            !document.hidden
          )
            start();
        }
      },
      { threshold: [0, 0.55] },
    );
    observer.observe(node);
    gallery.forEach((v) => observer.observe(v));
    motion.addEventListener('change', stop, opt);
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) {
          stop();
          gallery.forEach((v) => v.pause());
        }
      },
      opt,
    );
    return () => {
      observer.disconnect();
      abort.abort();
      stop();
    };
  }, []);
  return (
    <div className="gc-stage" ref={root}>
      <div className="gc-screens">
        {screens.map(([key, w, h], i) => (
          <figure key={key}>
            <video
              controls
              muted
              playsInline
              preload="none"
              width={w}
              height={h}
              aria-label={c.screens[i][0]}
              src={base + key + '.mp4'}
              poster={base + key + '.webp'}
            />
            <figcaption>
              {c.screens[i][0]} · {w} px
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="gc-controls" hidden>
        <button type="button">
          <span>
            <Play size={15} />
            {labels.play}
          </span>
          <span>
            <Pause size={15} />
            {labels.pause}
          </span>
        </button>
        <input
          type="range"
          min="0"
          max={duration}
          defaultValue="0"
          step=".01"
          aria-label={c.seek}
        />
        <time>0:00 / 0:26</time>
        <button type="button">
          <RotateCcw size={15} />
          {c.restart}
        </button>
      </div>
    </div>
  );
}
function Columns({ items }: { items: string[][] }) {
  return (
    <div className={items.length === 2 ? 'gc-two' : 'gc-three'}>
      {items.map(([title, body]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      ))}
    </div>
  );
}
export function GabrielStudy({ t, lang }: { t: Copy; lang: Language }) {
  const c = gabrielStudy[lang],
    common = study[lang];
  function heading(i: number) {
    return (
      <>
        <div className="gc-label">
          0{i + 1} / {c.sections[i]}
        </div>
        <h2>{c.titles[i] ?? common.end}</h2>
        {c.leads[i] && <p>{c.leads[i]}</p>}
      </>
    );
  }
  return (
    <>
      <style>{privateStyles}</style>
      <article className="dg-study gc-study">
        <a className="quiet" href={href(lang) + '#work'}>
          ← {t.back}
        </a>
        <section className="gc-hero">
          <div>
            <div className="gc-label">{c.status}</div>
            <h1>
              Gabriel <em>Conterato</em>
            </h1>
            <p>{c.intro}</p>
            <div className="gc-actions">
              <a href={links.gabriel} target="_blank" rel="noopener noreferrer">
                {common.visit}
                <ArrowUpRight size={16} />
              </a>
              <a href="#telas">
                {c.view}
                <ArrowDown size={16} />
              </a>
            </div>
          </div>
          {dg7Review ? (
            <div className="gc-art">
              <img src={base + 'wide.webp'} width="1440" height="900" alt={c.alt[0]} />
              <img src={base + 'phone.webp'} width="390" height="844" alt={c.alt[1]} />
            </div>
          ) : (
            <div className="gabriel-wordmark" aria-hidden="true">
              Gabriel
              <br />
              Conterato
            </div>
          )}
        </section>
        <section id="overview" className="gc-two">
          {c.context.map(([title, body]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </div>
          ))}
        </section>
        <section id="telas">
          {heading(0)}
          {dg7Review ? <Journey lang={lang} /> : <p role="note">{publicMediaNote[lang]}</p>}
          <Columns items={c.screens} />
        </section>
        <section>
          {heading(1)}
          <div className="gc-palette">
            {colors.map((color, i) => (
              <div key={color} style={{ backgroundColor: color }}>
                <b>{c.colors[i]}</b>
                {color}
              </div>
            ))}
          </div>
          <p className="gc-note">{c.type}</p>
        </section>
        <section id="features">
          {heading(2)}
          <div className="gc-gallery">
            {c.gallery.map(([title, body], i) => (
              <figure key={title}>
                {dg7Review &&
                  (i === 3 ? (
                    <img
                      loading="lazy"
                      src={base + 'map.webp'}
                      alt={c.alt[2]}
                      width="1440"
                      height="944"
                    />
                  ) : (
                    <video
                      controls
                      muted
                      playsInline
                      preload="none"
                      width="1440"
                      height="900"
                      aria-label={title}
                      aria-describedby={'gc-' + i}
                      src={base + (i + 2) + '.mp4'}
                      poster={base + (i + 2) + '.webp'}
                    />
                  ))}
                <figcaption>
                  <h3>{title}</h3>
                  <p id={'gc-' + i}>{body}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          {dg7Review && (
            <p className="gc-note">
              {c.credit[0]} <a href="https://www.geonames.org/">GeoNames ↗</a> (
              <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), {c.credit[1]}
            </p>
          )}
        </section>
        <section id="engineering">
          {heading(3)}
          <ul className="gc-tech">
            {tools.map(([label, url]) => (
              <li key={label}>
                {(dg7Review || !url.startsWith(base)) && (
                  <img width="27" height="27" src={url} alt="" />
                )}
                {label}
              </li>
            ))}
          </ul>
          <Columns items={c.decisions} />
        </section>
        <section id="results">
          {heading(4)}
          <Columns
            items={[
              [common.deliveryTitle, c.results[0]],
              [common.learningTitle, c.results[1]],
            ]}
          />
          <ProjectReflection text={c.quote} replayLabel={common.replay} />
        </section>
        <RelatedStudies t={t} lang={lang} project="gabriel" />
      </article>
      <Contact t={t} />
    </>
  );
}
