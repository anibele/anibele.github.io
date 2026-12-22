import { AdogteArt } from './AdogteArt';
import { useRef, useEffect } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import type { Copy, Language } from '../i18n';
import { href } from '../app/routes';
import { study } from '../content/dg7Study';
import { projects } from '../content/projects';
import { media } from '../content/media';
import { dg7Review } from '../content/dg7Review';
import { gabrielPreviews } from '../content/gabrielReview';
export function ReturnLink({ t }: { t: Copy }) {
  return (
    <a className="dg-top" href="#top" aria-label={t.homeContact.top}>
      <ArrowUp size={17} />
    </a>
  );
}

export function ReadingProgress({ t }: { t: Copy }) {
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = progress.current!;
    const article = bar.closest('article')!;
    let pending = 0;
    function paint() {
      pending = 0;
      const bottom = article.getBoundingClientRect().bottom;
      const total = bottom + scrollY - innerHeight;
      bar.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1, total)) + ')';
      bar.toggleAttribute('data-advanced', scrollY > innerHeight * 1.4 && bottom > innerHeight);
    }
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(paint);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    paint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return (
    <>
      <div ref={progress} className="dg-progress" aria-hidden="true" />
      <ReturnLink t={t} />
    </>
  );
}

export function RelatedStudies({
  lang,
  t,
  project,
}: {
  lang: Language;
  t: Copy;
  project: 'adogte' | 'pizzaria' | 'dg7' | 'gabriel';
}) {
  const c = study[lang];
  const related =
    project === 'adogte'
      ? (['dg7', 'pizzaria', 'gabriel'] as const)
      : project === 'dg7'
        ? (['pizzaria', 'adogte', 'gabriel'] as const)
        : project === 'gabriel'
          ? (['dg7', 'pizzaria', 'adogte'] as const)
          : (['dg7', 'gabriel', 'adogte'] as const);
  const previews = {
    pizzaria: media.pizzaria.images[0].smallSrc,
    dg7: media.dg7.images[0].smallSrc,
    gabriel: gabrielPreviews[0].poster,
  };
  return (
    <section>
      <h2>{c.related}</h2>
      <div className="dg-related">
        {related.map((id) => (
          <a key={id} href={href(lang, id)}>
            {id === 'adogte' ? (
              <AdogteArt thumbnail />
            ) : id === 'gabriel' && !dg7Review ? (
              <div className="related-wordmark" aria-hidden="true">
                Gabriel Conterato
              </div>
            ) : (
              <img alt="" src={previews[id]} width="480" height="270" />
            )}
            <h3>
              {projects[id].title}
              <ArrowUpRight aria-hidden="true" />
            </h3>
            <p>{id === 'pizzaria' || id === 'dg7' ? t.showcase[id].description : t.showcase[id]}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
