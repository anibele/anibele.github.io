import { useEffect, useRef } from 'react';
import {
  BookOpen,
  CodeXml,
  GraduationCap,
  Headset,
  Languages,
  Laptop,
  MapPin,
  Store,
} from 'lucide-react';
import type { Copy, Language } from '../i18n';
import { approvedAssets, resumeLabel } from '../content/profile';
import '../styles/about.css';

const experience = [
  ['success', Store],
  ['support', Headset],
  ['monitor', BookOpen],
  ['freelance', CodeXml],
] as const;
const languageOrder = ['pt', 'es', 'en'] as const;

function ProfileArtwork({ lang }: { lang: Language }) {
  const { portrait } = approvedAssets;
  const frame = useRef<SVGSVGElement>(null);
  const imageProps = { href: portrait.src, decoding: 'async' };

  useEffect(() => {
    const svg = frame.current;
    if (!svg) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const photo = svg.querySelector('image')!;
    let nearby: IntersectionObserver | undefined;
    let arrival: IntersectionObserver | undefined;
    let visible = !window.IntersectionObserver;
    let ready = false;
    let disposed = false;
    const reveal = () => {
      if (disposed || !ready || (!visible && !motion.matches)) return;
      arrival?.disconnect();
      svg.dataset.entrance = motion.matches ? 'static' : 'running';
    };
    // The prerendered SVG starts the request. Decode that same image ahead of the viewport.
    const prepare = async () => {
      nearby?.disconnect();
      try {
        if ('decode' in photo && typeof photo.decode === 'function') {
          await photo.decode();
        } else {
          const fallback = new Image();
          fallback.src = photo.href.baseVal;
          await fallback.decode();
        }
        ready = true;
        reveal();
      } catch {
        // Leave native rendering available, without drawing outlines around a failed image.
        if (!disposed) svg.dataset.entrance = 'fallback';
        arrival?.disconnect();
      }
    };
    svg.dataset.entrance = 'waiting';
    if (window.IntersectionObserver) {
      nearby = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) void prepare();
        },
        { rootMargin: '800px 0px' },
      );
      arrival = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        reveal();
      });
      nearby.observe(svg);
      arrival.observe(svg);
    } else void prepare();
    const reduce = () => {
      if (motion.matches) reveal();
    };
    motion.addEventListener('change', reduce);
    return () => {
      disposed = true;
      nearby?.disconnect();
      arrival?.disconnect();
      motion.removeEventListener('change', reduce);
    };
  }, []);

  return (
    <svg
      ref={frame}
      className="about-art"
      viewBox="0 0 500 600"
      width="500"
      height="600"
      role="img"
      aria-label={portrait.alt[lang]}
      focusable="false"
    >
      <defs>
        <mask
          id="about-portrait-mask"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="500"
          height="600"
        >
          <path
            d="M48 276 Q48 250 69 229 L231 67 Q250 48 276 48 H346 Q456 48 456 158 V455 Q456 480 432 492 L292 560 Q275 568 252 568 H119 Q48 568 48 497Z"
            fill="white"
          />
        </mask>
      </defs>
      <g className="about-contours" fill="none" strokeWidth="1.5" aria-hidden="true">
        <path pathLength="1" d="M26 347V276Q26 241 53 214L178 89" />
        <path pathLength="1" d="M335 566L445 511Q476 495 476 466V367" />
      </g>
      <g mask="url(#about-portrait-mask)">
        <image {...imageProps} x="1" y="-49" width="458" height="814.22222" />
      </g>
    </svg>
  );
}

// A passive scroll listener is needed only while the timeline is in view.
// The high-water mark keeps previously read entries lit on the way back up.
function observeCareer(list: HTMLOListElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.IntersectionObserver || !window.ResizeObserver) return;
  const rows = Array.from(list.querySelectorAll<HTMLLIElement>('li'));
  const pins = Array.from(list.querySelectorAll<HTMLElement>('.career-pin'));
  let reached = -1;
  let frame = 0;
  let visible = false;
  function advance() {
    frame = 0;
    const edge = window.innerHeight * 0.86;
    const positions = pins.map((pin) => pin.getBoundingClientRect().top);
    const i = positions.filter((y) => y <= edge).length - 1;
    if (i < 0) return;
    const fraction =
      i === rows.length - 1 ? 0 : (edge - positions[i]) / (positions[i + 1] - positions[i]);
    if (i + fraction <= reached) return;
    for (let n = Math.max(0, Math.floor(reached)); n <= i; n++) {
      rows[n].dataset.read = 'true';
      rows[n].style.setProperty('--career-fill', String(n < i ? 1 : fraction));
    }
    reached = i + fraction;
    if (i === rows.length - 1) stop();
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(advance);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      window.addEventListener('scroll', schedule, { passive: true });
      schedule();
    } else window.removeEventListener('scroll', schedule);
  });
  const resize = new ResizeObserver(schedule);
  function stop() {
    window.removeEventListener('scroll', schedule);
    reduced.removeEventListener('change', stop);
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    rows.forEach((row) => row.style.removeProperty('--career-fill'));
    delete list.dataset.progress;
  }
  list.dataset.progress = 'true';
  observer.observe(list);
  resize.observe(list);
  reduced.addEventListener('change', stop);
  return stop;
}

function Career({ profile }: { profile: Copy['profile'] }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (list.current) return observeCareer(list.current);
  }, []);
  return (
    <div className="about-career">
      <h3>{profile.career}</h3>
      <ol ref={list} className="career-list">
        {experience.map(([id, Icon]) => {
          const item = profile.jobs[id];
          return (
            <li key={id}>
              <span className="career-pin" aria-hidden="true" />
              <div className="career-entry">
                <h4>
                  <Icon size={24} strokeWidth={1.65} aria-hidden="true" />
                  {item.title}
                </h4>
                <div className="career-context">
                  <strong>{item.org}</strong>
                  <span>{item.period}</span>
                </div>
                <p>{item.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function AboutSection({ lang, t }: { lang: Language; t: Copy }) {
  const profile = t.profile;
  const [name, role] = t.janus.identity.split(' · ');
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="about-intro">
        <div className="about-heading">
          <div className="eyebrow">{t.aboutLabel}</div>
          <h2 id="about-title">{name}</h2>
          <p>{role}</p>
        </div>
        <ProfileArtwork lang={lang} />
        <div className="about-story">
          <p>{profile.intro}</p>
          <p>{profile.story}</p>
          <div className="about-meta">
            <span>
              <MapPin aria-hidden="true" size={17} />
              {profile.location}
            </span>
            <span>
              <Laptop aria-hidden="true" size={18} />
              {profile.work}
            </span>
            {approvedAssets.resume[lang] && (
              <a className="quiet" href={approvedAssets.resume[lang]}>
                {resumeLabel[lang]}
              </a>
            )}
          </div>
        </div>
      </div>
      <Career profile={profile} />
      <div className="about-background">
        <article className="about-academic">
          <h3>
            <GraduationCap aria-hidden="true" />
            {profile.education}
          </h3>
          <h4>{profile.degree}</h4>
          <p>
            Universidade Franciscana · UFN <span>· {profile.since}</span>
          </p>
          <div className="about-study">
            <p>{profile.expected}</p>
          </div>
        </article>
        <article className="about-languages">
          <h3>
            <Languages aria-hidden="true" />
            {t.languages}
          </h3>
          <dl>
            {languageOrder.map((code) => (
              <div key={code}>
                <dt>
                  <span aria-hidden="true">{code.toUpperCase()}</span>
                  {profile.languages[code]}
                </dt>
                <dd>{code === 'pt' ? profile.native : profile.intermediate}</dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
}
