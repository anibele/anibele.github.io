import '../styles/temporal-quote.css';
import { useEffect, useRef } from 'react';
import { motion, cycleSeconds, readingStart, type QuoteGeometry } from './temporalQuoteMotion';
import type { Language } from '../i18n';
import credit from '../assets/temporal-quote/credit.json' with { type: 'json' };

const load = {
  pt: () => import('../assets/temporal-quote/pt.json'),
  en: () => import('../assets/temporal-quote/en.json'),
  es: () => import('../assets/temporal-quote/es.json'),
};

type Props = { lang: Language; text: string; author: string };

export function TemporalQuote({ lang, text, author }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const context = el?.getContext('2d');
    if (
      !el ||
      !context ||
      typeof IntersectionObserver === 'undefined' ||
      typeof Path2D === 'undefined' ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    const figure = el.parentElement!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let visible = false;
    let paused = false;
    let frame = 0;
    let timer = 0;
    let elapsed = 0;
    let since: number | null = null;
    let draw: ReturnType<typeof motion> | undefined;
    let data: QuoteGeometry | undefined;
    const still = () => reduced.matches || paused;
    function time(now: number) {
      return since === null ? elapsed : (elapsed + Math.max(0, now - since) / 1000) % cycleSeconds;
    }
    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      elapsed = time(performance.now());
      since = null;
    }
    function tick(now: number) {
      if (!draw || disposed || since === null) return;
      const t = time(now);
      draw(t);
      // No frames are needed while all three words are at rest.
      if (t >= readingStart)
        timer = window.setTimeout(
          () => {
            frame = requestAnimationFrame(tick);
          },
          (cycleSeconds - t) * 1000,
        );
      else frame = requestAnimationFrame(tick);
    }
    function sync() {
      stop();
      if (!draw || disposed || document.hidden) return;
      if (still()) {
        draw(readingStart);
        return;
      }
      if (visible) {
        since = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const rebuild = () => {
      if (!data || disposed || !el.clientWidth) return;
      stop();
      const width = el.getBoundingClientRect().width;
      const mobile = width <= 620;
      el.width = Math.round(width * Math.min(window.devicePixelRatio || 1, 3));
      el.height = Math.round(el.width * (mobile ? 642 / 640 : 440 / 1080));
      draw = motion(context, data, mobile, document.documentElement.dataset.theme === 'light');
      draw(still() ? readingStart : elapsed);
      figure.classList.add('tq-ready');
      sync();
    };
    const keydown = (event: KeyboardEvent) => {
      if (
        !visible ||
        reduced.matches ||
        event.code !== 'KeyP' ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest('input, textarea, select, [role="dialog"]')))
      )
        return;
      paused = !paused;
      sync();
    };
    const ro = new ResizeObserver(rebuild);
    const theme = new MutationObserver(rebuild);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: [0, 0.25] },
    );
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preload.disconnect();
        load[lang]()
          .then((asset) => {
            if (disposed) return;
            data = asset.default as QuoteGeometry;
            rebuild();
          })
          .catch(() => {
            if (!disposed) figure.classList.remove('tq-ready');
          });
      },
      { rootMargin: '600px 0px' },
    );
    preload.observe(el);
    ro.observe(el);
    io.observe(el);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('keydown', keydown);
    return () => {
      disposed = true;
      stop();
      preload.disconnect();
      ro.disconnect();
      io.disconnect();
      theme.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      document.removeEventListener('keydown', keydown);
      figure.classList.remove('tq-ready');
    };
  }, [lang]);
  return (
    <figure className="temporal-quote" aria-keyshortcuts="P">
      <canvas aria-hidden="true" ref={canvas} />
      <blockquote>{text}</blockquote>
      <figcaption>
        <span>{author}</span>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`25 100 ${credit.w} 25`}
          fill="currentColor"
        >
          <path d={credit.d} />
        </svg>
      </figcaption>
    </figure>
  );
}
