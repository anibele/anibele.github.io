import { JanusFragments } from './JanusFragments';
import { JanusGreeting } from './JanusGreeting';
import { TemporalQuote } from './TemporalQuote';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { Copy, Language } from '../i18n';
import mesh from './janus-mesh.svg?raw';
import '../styles/janus.css';

export function Janus({ lang, t }: { lang: Language; t: Copy['janus'] }) {
  const salute = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const message = salute.current!;
    const observer = new IntersectionObserver(([entry]) => {
      message.toggleAttribute('data-visible', entry.isIntersecting);
    });
    observer.observe(message);
    return () => observer.disconnect();
  }, []);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const gradient = el.querySelector('#pointerLight')!;
    const light = el.querySelector('#light')!;
    let visible = false;
    function schedule() {
      el.dataset.moving = String(visible && !document.hidden && !motion.matches);
    }
    function pointer(e: PointerEvent) {
      if (!fine.matches || motion.matches || e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 1536;
      gradient.setAttribute('cx', String(x));
      gradient.setAttribute('cy', String(((e.clientY - rect.top) / rect.height) * 1024));
      light.setAttribute('opacity', x > 750 ? '.65' : '0');
    }
    function leave() {
      light.setAttribute('opacity', '0');
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(el);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    el.addEventListener('pointermove', pointer);
    el.addEventListener('pointerleave', leave);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
      el.removeEventListener('pointermove', pointer);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);
  const [person, role] = t.identity.split(' · ');
  const comma = t.caption.indexOf(',');
  return (
    <section className="janus">
      <h1>
        {person} <small>· {role}</small>
      </h1>
      <figure className="janus-visual">
        <div ref={stage} className="janus-stage">
          <img src="/janus-base.webp" width="1536" height="1024" fetchPriority="high" alt={t.alt} />
          <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: mesh }} />
        </div>
        <JanusFragments />
        <figcaption>
          <strong>{t.caption.slice(0, comma)}</strong>
          {t.caption.slice(comma)}
        </figcaption>
      </figure>
      <JanusGreeting greeting={t.greeting} />
      <TemporalQuote lang={lang} text={t.quote} author={t.author} />
      <p className="janus-reflection">{t.reflection}</p>
      <p className="janus-salute" ref={salute}>
        {t.welcome}
        {'\u00a0'}
        {/* Original symbol and expression paths from Anibele's animated master. */}
        <svg aria-hidden="true" viewBox="0 0 95.4 44.5" fill="currentColor">
          <g transform="translate(0 1.3) scale(.9)">
            <path d="M14 0H0V48H14V44H4V4H14Z M92 0H106V48H92V44H102V4H92Z M13 17H28V21H13Z M13 25H28V29H13Z M33 12H55V34H33Z" />
            <rect x="74" y="12" width="22" height="22" />
            <path
              className="janus-smile"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              d="M58 36Q64.5 36 71 36"
            />
          </g>
        </svg>
      </p>
      <div className="janus-actions">
        <a className="primary" href="#work">
          {t.projects}
          <ArrowDown />
        </a>
        <a href="#contact">
          {t.contact}
          <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
