import { useRef } from 'react';
import { ArrowUpRight, ArrowDown, House, MessageSquareText, Database } from 'lucide-react';
import type { Copy, Language } from '../i18n';
import { href } from '../app/routes';
import { study } from '../content/dg7Study';
import { publicMediaNote } from '../content/publicMediaNote';
import { presentation } from '../content/dg7Presentation';
import { dg7Review, reviewCopy } from '../content/dg7Review';
import { links } from '../content/projects';
import { media } from '../content/media';
import { RelatedStudies, ReadingProgress, ReturnLink } from '../components/StudyNavigation';
import { Technologies } from '../components/Showcase';
import { ProjectReflection } from '../components/ProjectReflection';
import { Dg7Decisions } from '../components/Dg7Decision';
import { Contact } from '../components/ProfileSections';
import { Dg7Architecture } from '../components/Dg7Architecture';
import { chapters } from '../content/dg7Presentation';
import '../styles/dg7-architecture.css';
import { WorkflowExplorer } from '../components/WorkflowExplorer';
import { Gallery, FilmDialog, useFilmQueue } from '../components/Dg7Gallery';
import '../styles/dg7-study.css';
import '../styles/dg7-gallery.css';

type Props = { lang: Language; t: Copy };

function Engineering({ t, lang }: Props) {
  const c = study[lang];
  return (
    <>
      <section id="engineering">
        <ReturnLink t={t} />
        <div className="eyebrow">06 / {c.query}</div>
        <h2>{c.inside}</h2>
        <p>{t.cases.dg7.solution}</p>
        <Dg7Architecture lang={lang} />
        <WorkflowExplorer project="dg7" lang={lang} />
      </section>
      <section id="decisions">
        <ReturnLink t={t} />
        <div className="eyebrow">07 / DG7</div>
        <h2>{c.decisions}</h2>
        <Dg7Decisions t={t} />
      </section>
    </>
  );
}
export function Dg7Study({ lang, t }: Props) {
  const c = study[lang],
    copy = reviewCopy(t);
  const article = useRef<HTMLElement>(null);
  useFilmQueue(article, dg7Review);
  return (
    <>
      <article className="dg-study" ref={article}>
        <ReadingProgress t={t} />
        <a className="quiet" href={href(lang) + '#work'}>
          ← {t.back}
        </a>
        <div className="dg-hero">
          <div>
            <div className="eyebrow">{c.status}</div>
            <h1>
              DG7 <br />
              <em>Imóveis</em>
            </h1>
            <p>{c.intro}</p>
            <Technologies id="dg7" />
            <div className="dg-actions">
              <a className="primary" href={links.dg7} target="_blank" rel="noopener">
                {c.visit}
                <ArrowUpRight size={17} />
              </a>
              <a href="#features">
                {c.explore}
                <ArrowDown size={16} />
              </a>
            </div>
          </div>
          <div className="dg-scene">
            {[0, 3].map((n) => {
              const photo = media.dg7.images[n];
              return (
                <div key={n}>
                  <img
                    width={photo.width}
                    height={photo.height}
                    src={photo.src}
                    alt={t.cases.dg7.images[n]}
                  />
                </div>
              );
            })}
          </div>
        </div>
        <section id="overview">
          <div className="dg-context">
            {[c.challenge, c.solution].map((title, i) => (
              <div key={title}>
                <h2>{title}</h2>
                <p>{i ? c.answer : c.need}</p>
              </div>
            ))}
          </div>
          <dl className="dg-facts">
            {c.labels.map((label, i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {
                    [
                      'Full Stack · Freelancer',
                      c.nature,
                      c.role,
                      'React · TypeScript · PostgreSQL',
                      'Supabase · Cloudflare Pages',
                    ][i]
                  }
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section id="features">
          <div className="eyebrow">{c.highlights}</div>
          <h2>{c.explore}</h2>
          <p>{copy.featureIntro}</p>
          {dg7Review ? (
            <Gallery chapter={chapters[0]} t={t} lang={lang} />
          ) : (
            <>
              <p role="note">{publicMediaNote[lang]}</p>
              <div className="dg-grid">
                {media.dg7.videos.map((film, i) => (
                  <figure key={film.id}>
                    <video
                      controls
                      preload="none"
                      poster={film.poster}
                      src={film.src}
                      width={film.width}
                      height={film.height}
                      aria-label={t.showMedia.films.dg7[i]}
                    />
                    <figcaption>
                      <h3>{t.showMedia.films.dg7[i]}</h3>
                      <p>{t.cases.dg7.videos[i]}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          )}
        </section>
        {chapters.slice(1, 5).map((chapter, i) => (
          <section key={chapter.name} id={chapter.name}>
            <ReturnLink t={t} />
            <div className="eyebrow">
              0{i + 1} / {copy.groups[i]}
            </div>
            <h2>{c.areas[i]}</h2>
            <p>{copy.introductions[i]}</p>
            <p className="dg-rule">
              <Database size={16} aria-hidden="true" />
              {copy.rules[[0, 14, 12, 15][i]]}
            </p>
            {dg7Review ? (
              <Gallery chapter={chapter} t={t} lang={lang} />
            ) : (
              <div className="dg-grid">
                {chapter.ids.map((id) => (
                  <div key={id}>
                    <h3>{copy.names[id]}</h3>
                    <p>{presentation[lang].captions[id] ?? copy.descriptions[id]}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
        <section id="demos">
          <ReturnLink t={t} />
          <div className="eyebrow">05 / DG7</div>
          <h2>{c.tours}</h2>
          <p>
            {c.tourIntro} {t.languageNote}
          </p>
          {dg7Review ? (
            <Gallery chapter={chapters[5]} t={t} lang={lang} />
          ) : (
            <div className="dg-grid">
              {chapters[5].ids.map((id) => (
                <div key={id}>
                  <h3>{copy.names[id]}</h3>
                  <p>{copy.descriptions[id]}</p>
                </div>
              ))}
            </div>
          )}
        </section>
        {dg7Review && <FilmDialog t={t} />}
        <Engineering lang={lang} t={t} />
        <section id="results" aria-labelledby="dg-results-title">
          <div className="eyebrow">08 / DG7</div>
          <h2 id="dg-results-title">{c.end}</h2>
          <div className="dg-results">
            <div>
              <h3>
                <House aria-hidden="true" strokeWidth={1.6} />
                {c.deliveryTitle}
              </h3>
              <p>{c.delivery}</p>
            </div>
            <div>
              <h3>
                <MessageSquareText aria-hidden="true" strokeWidth={1.6} />
                {c.learningTitle}
              </h3>
              <p>{c.learned}</p>
            </div>
          </div>
          <ProjectReflection text={c.reflection} replayLabel={c.replay} />
        </section>
        <RelatedStudies project="dg7" t={t} lang={lang} />
      </article>
      <Contact t={t} />
    </>
  );
}
