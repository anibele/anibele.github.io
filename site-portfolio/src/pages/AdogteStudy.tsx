import { useEffect, useRef } from 'react';
import { href } from '../app/routes';
import type { Copy, Language } from '../i18n';
import { adogteStudy } from '../content/adogteStudy';
import { study } from '../content/dg7Study';
import { AdogteArt } from '../components/AdogteArt';
import { ProjectReflection } from '../components/ProjectReflection';
import { RelatedStudies } from '../components/StudyNavigation';
import { Contact } from '../components/ProfileSections';
import styles from '../styles/adogte.css?inline';

export function AdogteStudy({ lang, t }: { lang: Language; t: Copy }) {
  const c = adogteStudy[lang];
  const timeline = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const line = timeline.current;
    if (!line || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          line.dataset.entered = 'true';
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    observer.observe(line);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <style>{styles}</style>
      <article className="dg-study ado-study">
        <a className="quiet" href={href(lang) + '#work'}>
          ← {t.back}
        </a>
        <section className="ado-hero">
          <div>
            <small>{c.label}</small>
            <h1>Adogte</h1>
            <div className="ado-tag">{c.tag}</div>
            <p>{c.intro}</p>
            <div className="ado-status">{c.status}</div>
          </div>
          <AdogteArt label={c.alt} />
        </section>
        {c.sections.map((section) => {
          const evolution = section.kind === 'line';
          return (
            <section className="ado-section" key={section.kind}>
              <small>{section.label}</small>
              <h2>{section.title}</h2>
              {section.body && <p>{section.body}</p>}
              <ol
                className={'ado-list ado-' + section.kind}
                ref={evolution ? timeline : null}
                role="list"
              >
                {section.items.map((item, index) => (
                  <li key={item.title} aria-current={evolution && index === 1 ? 'step' : undefined}>
                    {item.label && <small>{item.label}</small>}
                    {section.kind === 'work' && <strong aria-hidden="true">0{index + 1}</strong>}
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </li>
                ))}
              </ol>
              {evolution && <ProjectReflection text={c.quote} replayLabel={study[lang].replay} />}
            </section>
          );
        })}
        <RelatedStudies project="adogte" lang={lang} t={t} />
      </article>
      <Contact t={t} />
    </>
  );
}
