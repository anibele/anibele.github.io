import { useEffect, useRef, type CSSProperties } from 'react';
import { RotateCcw } from 'lucide-react';
import { study } from '../content/dg7Study';
import { presentation } from '../content/dg7Presentation';
import type { Language } from '../i18n';

const components = [
  ['React', ['react']],
  ['TypeScript · React Query', ['typescript', 'reactquery']],
  ['Supabase', ['supabase']],
  ['PostgreSQL', ['postgresql']],
  ['Supabase Auth', ['supabase']],
  ['Supabase Storage', ['supabase']],
  ['Edge Functions', ['supabase']],
] as const;

function pointTime(ms: number) {
  return { '--arrival': ms + 'ms' } as CSSProperties;
}

// Each strand starts and ends at a port. The same curve carries the return signal.
function Strand({ d, send, reply }: { d: string; send?: number; reply?: number }) {
  return (
    <g>
      <path d={d} className="dg-wire" />
      {[send, reply].map((time, i) =>
        time === undefined ? null : (
          <path
            key={i}
            d={d}
            pathLength="1"
            className={'dg-signal' + (i ? ' dg-return' : '')}
            style={pointTime(time)}
          />
        ),
      )}
    </g>
  );
}
export function Dg7Architecture({ lang }: { lang: Language }) {
  const ref = useRef<HTMLDivElement>(null);
  const c = study[lang],
    copy = presentation[lang];
  useEffect(() => {
    const box = ref.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => {
      const play = visible && !document.hidden && !motion.matches;
      if (play) box.classList.add('dg-trace');
      box.classList.toggle('dg-animate', play);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(box);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    const replay = box.querySelector('button')!;
    replay.hidden = false;
    const restart = () => {
      for (const animation of box.getAnimations({ subtree: true })) animation.currentTime = 0;
    };
    replay.addEventListener('click', restart);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      replay.removeEventListener('click', restart);
    };
  }, []);
  function node(index: number) {
    const [name, logos] = components[index];
    return (
      <div
        className={'dg-node dg-node-' + index}
        key={name}
        style={pointTime([0, 670, 1350, 2010, 0, 3700, 0][index])}
      >
        <div>
          {logos.map((logo) => (
            <img key={logo} alt="" src={'/logos/' + logo + '.svg'} width="38" height="38" />
          ))}
        </div>
        <h3>{name}</h3>
        <p>
          {index === 0 ? copy.browser + ' · ' : index === 3 ? copy.data + ' · ' : ''}
          {copy.roles[index]}
        </p>
        {index < 3 && (
          <div className="dg-bridge" aria-hidden="true">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <Strand d="M0 20C32 -2 68 42 100 20" />
              <Strand d="M0 20C32 49 68 -9 100 20" />
              <Strand
                d="M0 20C40 4 60 36 100 20"
                send={300 + index * 660}
                reply={3180 - index * 310}
              />
            </svg>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="dg-network" ref={ref}>
      <div className="dg-infra">
        {[
          [copy.build, 'Vite', 'vitejs'],
          [copy.host, 'Cloudflare Pages', 'cloudflarepages'],
        ].map(([label, title, logo]) => (
          <div key={logo}>
            <img src={'/logos/' + logo + '.svg'} alt="" width="28" height="28" />
            <div>
              <small>{label}</small>
              <strong>{title}</strong>
            </div>
          </div>
        ))}
      </div>
      <div className="dg-path">{[0, 1, 2, 3].map(node)}</div>
      <svg
        className="dg-branch"
        aria-hidden="true"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
      >
        <Strand d="M637 0 C637 70 155 12 155 100" />
        <Strand d="M637 0 C637 80 845 18 845 100" />
        <Strand d="M637 0 C637 56 500 28 500 100" send={3500} reply={4040} />
      </svg>
      <div className="dg-support" role="group" aria-label={copy.other}>
        {[4, 5, 6].map(node)}
      </div>
      <div className="dg-query-title">
        <h3>{c.query}</h3>
        <button type="button" hidden>
          <RotateCcw size={15} />
          {c.again}
        </button>
      </div>
      <ol>
        {copy.steps.map((step, i) => (
          <li key={step} style={pointTime([0, 670, 1350, 2010, 2750, 3670][i])}>
            <span>0{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
