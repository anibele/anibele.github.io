import { useEffect, useRef } from 'react';
import photo from '../assets/images/gustavo-mineral-v2.webp';
import '../styles/janus-greeting.css';

type Props = { greeting: string };
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function JanusGreeting({ greeting }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const hello = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const text = hello.current;
    if (!text) return;
    const entrance = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      entrance.disconnect();
      text.classList.add('janus-visible');
    });
    entrance.observe(text);
    return () => entrance.disconnect();
  }, []);

  useEffect(() => {
    if (!root.current || !stack.current) return;
    const welcome = root.current,
      card = stack.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    let frame = 0,
      progress = -1;
    function ease(value: number) {
      const x = clamp(value);
      return x * x * (3 - 2 * x);
    }
    function paintCard() {
      frame = 0;
      // Measure the untransformed slot. A tall viewport can already show part
      // of the slot at scrollY = 0, so keep the full reveal available then.
      if ((reduce.matches || mobile.matches) && progress === 1) return;
      const top = welcome.getBoundingClientRect().top;
      const start = innerHeight * 0.88;
      const travel = Math.min(innerHeight * 0.52, 455);
      const origin = Math.min(start, top + scrollY);
      const distance = Math.max(1, Math.min(travel, origin - innerHeight * 0.26));
      const t = reduce.matches || mobile.matches ? 1 : clamp((origin - top) / distance);
      if (progress === t) return;
      if (progress >= 0.82 && t < 0.82) tilt();
      progress = t;
      const remaining = (1 - clamp(t / 0.58)) ** 3;
      const develop = ease((t - 0.16) / 0.4);
      const sweep = clamp((t - 0.84) / 0.16);
      const vars = {
        '--appear': ease((t - 0.06) / 0.29),
        '--lift': remaining * 108 + 'px',
        '--yaw': remaining * -42 + 'deg',
        '--tilt': remaining * 20 + 'deg',
        '--size-card': 1 - remaining * 0.2,
        '--sweep': ease(sweep) * 220 - 110 + '%',
        '--glow': t === 1 ? 0 : Math.sin(Math.PI * sweep),
        '--veil': 0.82 * (1 - develop),
        '--develop':
          develop === 1
            ? 'none'
            : 'saturate(' + (0.2 + 0.8 * develop) + ') contrast(' + (0.52 + 0.48 * develop) + ')',
      };
      for (const [key, value] of Object.entries(vars)) card.style.setProperty(key, String(value));
    }

    function tilt(x = 0, y = 0, active = false) {
      card.style.setProperty('--rx', -y * 2.5 + 'deg');
      card.style.setProperty('--ry', x * 3.8 + 'deg');
      card.style.setProperty('--bx', -x * 6 + 'px');
      card.style.setProperty('--by', -y * 4 + 'px');
      card.style.setProperty('--paper', active ? '#fafbf9' : '#f1f2ef');
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(paintCard);
    }
    function reset() {
      tilt();
      queue();
    }
    function pointer(e: PointerEvent) {
      if (!fine.matches || mobile.matches || reduce.matches || e.pointerType !== 'mouse' || progress < 0.82) return;
      // Only the inner planes tilt. The pointer stays on the stationary stack.
      const b = card.getBoundingClientRect();
      tilt(
        2 * clamp((e.clientX - b.left) / b.width) - 1,
        2 * clamp((e.clientY - b.top) / b.height) - 1,
        true,
      );
    }
    const controller = new AbortController();
    const { signal } = controller;
    card.addEventListener('pointermove', pointer, { signal });
    card.addEventListener('pointerleave', reset, { signal });
    card.addEventListener('pointercancel', reset, { signal });
    reduce.addEventListener('change', reset, { signal });
    mobile.addEventListener('change', reset, { signal });
    fine.addEventListener('change', reset, { signal });
    const onScroll = () => {
      if (!reduce.matches && !mobile.matches) queue();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting)
          window.addEventListener('scroll', onScroll, { passive: true, signal });
        else window.removeEventListener('scroll', onScroll);
        queue();
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(welcome);
    window.addEventListener('resize', queue, { signal });
    window.addEventListener('pageshow', queue, { signal });
    paintCard();
    welcome.classList.add('janus-scrolling');
    return () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      welcome.classList.remove('janus-scrolling');
    };
  }, []);
  return (
    <div className="janus-welcome" ref={root}>
      <div className="janus-stack" ref={stack} aria-hidden="true">
        <div className="janus-mount">
          <div className="janus-film">
            <img src={photo} width={840} height={840} alt="" decoding="async" />
          </div>
        </div>
      </div>
      <div className="janus-hello" ref={hello}>
        <div className="janus-reveal">
          <p className="janus-title">{greeting}</p>
        </div>
        <span role="img" aria-label="Gustavo Anibele">
          <svg
            className="janus-ink"
            aria-hidden="true"
            focusable="false"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 432 66"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              pathLength="1"
              d="M41 19 C45 -5 9 8 6 40 C4 65 32 59 40 33 L24 36 Q34 33 40 33 L35 56"
            />
            <path pathLength="1" d="M51 30 C48 43 42 57 53 55 Q62 54 69 30 Q60 63 73 53" />
            <path
              pathLength="1"
              d="M97 33 C96 24 79 30 81 37 C83 42 96 42 92 50 C88 58 76 57 76 51"
            />
            <path pathLength="1" d="M116 14 Q110 32 106 48 Q104 60 117 51" />
            <path pathLength="1" d="M102 31 L124 29" />
            <path
              pathLength="1"
              d="M144 34 C139 22 122 36 124 50 C126 61 140 53 145 30 Q136 65 151 51"
            />
            <path pathLength="1" d="M157 30 Q158 48 161 55 Q169 50 178 30" />
            <path pathLength="1" d="M194 30 C182 30 174 57 188 55 C200 56 207 28 194 30" />
            <path pathLength="1" d="M225 57 Q242 25 264 7 Q258 29 258 56" />
            <path pathLength="1" d="M230 40 L270 37" />
            <path pathLength="1" d="M280 30 L273 55 Q287 24 295 30 C302 34 284 65 302 51" />
            <path pathLength="1" d="M314 30 Q303 65 320 51" />
            <path pathLength="1" d="M317 18 l.6 -1" />
            <path
              pathLength="1"
              d="M327 53 C335 27 348 0 339 7 Q330 14 327 52 C340 15 359 32 344 49 Q337 58 330 53"
            />
            <path pathLength="1" d="M356 45 C374 43 381 25 368 30 C351 36 350 67 376 50" />
            <path pathLength="1" d="M383 43 C397 27 404 -2 395 9 C385 21 371 71 395 51" />
            <path pathLength="1" d="M400 45 C419 43 425 25 412 30 C395 36 395 67 424 48" />
            <defs>
              <clipPath id="janus-ink-taper">
                <path
                  fill="currentColor"
                  stroke="none"
                  d="M10 76 C105 63.3 269 63.75 422 71 C269 66.25 105 66.7 10 76Z"
                />
              </clipPath>
            </defs>
            <path
              className="janus-underline"
              clipPath="url(#janus-ink-taper)"
              pathLength="1"
              d="M10 76 C105 65 269 65 422 71"
              strokeLinecap="butt"
              opacity="0.82"
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
