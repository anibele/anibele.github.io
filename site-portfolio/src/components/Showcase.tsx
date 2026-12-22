import '../styles/complementary.css';
import { adogteStudy } from '../content/adogteStudy';
import { AdogteArt } from './AdogteArt';
import { dg7Review } from '../content/dg7Review';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { href } from '../app/routes';
import { MediaPanel, DemoAction } from './ShowcaseMedia';
import { links, projects, type CaseId } from '../content/projects';
import type { Copy, Language } from '../i18n';
import '../styles/showcase.css';

const marks: Record<CaseId | 'gabriel', readonly string[]> = {
  gabriel: ['React'],
  dg7: ['React', 'TypeScript', 'Supabase', 'PostgreSQL'],
  pizzaria: ['Java', 'Spring Boot', 'React', 'TypeScript', 'MySQL'],
};

export function Technologies({ id }: { id: CaseId | 'gabriel' }) {
  return (
    <ul className="show-marks">
      {marks[id].map((name) => (
        <li key={name}>
          <img
            alt=""
            width="24"
            height="24"
            src={'/logos/' + (name === 'Spring Boot' ? 'spring' : name.toLowerCase()) + '.svg'}
          />
          {name}
        </li>
      ))}
    </ul>
  );
}
function Action({
  url,
  label,
  external = false,
}: {
  url: string;
  label: string;
  external?: boolean;
}) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a href={url} className="show-link">
      {label}
      <Icon size={17} aria-hidden="true" />
    </a>
  );
}
type Props = { lang: Language; t: Copy };
function Feature({ id, lang, t }: Props & { id: CaseId }) {
  const copy = t.showcase[id];
  const [demoVisited, setDemoVisited] = useState(false);
  return (
    <article className={'show-feature show-' + id} aria-labelledby={'work-' + id}>
      <MediaPanel id={id} t={t} stopped={demoVisited} />
      <div className="show-copy">
        <div className="eyebrow">{id === 'dg7' ? t.commercial : t.academic}</div>
        <h3 id={'work-' + id}>{projects[id].title}</h3>
        <p>{copy.description}</p>
        <h4>{t.showcase.contribution}</h4>
        <p>{copy.role}</p>
        <ul className="show-features">
          {copy.features.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        <Technologies id={id} />
        <div className="show-actions">
          <Action url={href(lang, id)} label={t.caseLink} />
          {id === 'dg7' && <Action url={links.dg7} label={t.visit} external />}
          <DemoAction id={id} t={t} onOpen={() => setDemoVisited(true)} />
        </div>
      </div>
    </article>
  );
}
function Secondary({
  title,
  kind,
  notice,
  body,
  url,
  label,
}: {
  title: string;
  kind: string;
  notice: string;
  body: string;
  url: string;
  label: string;
}) {
  return (
    <article>
      <div className="eyebrow">{kind}</div>
      <div className="show-update">
        <h3>{title}</h3>
        <span>{notice}</span>
      </div>
      <p>{body}</p>
      <div className="show-actions">
        <Action url={url} label={label} />
      </div>
      <AdogteArt thumbnail />
    </article>
  );
}
export function Showcase({ lang, t }: Props) {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="eyebrow">{t.workLabel}</div>
      <h2 id="work-title">{t.workTitle}</h2>
      <Feature id="dg7" lang={lang} t={t} />
      <Feature id="pizzaria" lang={lang} t={t} />
      <article className="show-feature show-gabriel" aria-labelledby="work-gabriel">
        {dg7Review ? (
          <MediaPanel id="gabriel" t={t} />
        ) : (
          <div className="gabriel-wordmark" aria-hidden="true">
            Gabriel
            <br />
            Conterato
          </div>
        )}
        <div className="show-copy">
          <div className="eyebrow">{t.commercial}</div>
          <h3 id="work-gabriel">{projects.gabriel.title}</h3>
          <p>{t.complementary.subtitle}</p>
          <h4>{t.showcase.contribution}</h4>
          <p>{t.showcase.gabriel}</p>
          <div className="show-actions">
            <Action url={href(lang, 'gabriel')} label={t.caseLink} />
            <Action url={links.gabriel} label={t.visit} external />
          </div>
        </div>
      </article>
      <div className="show-secondary show-adogte">
        <Secondary
          title={projects.adogte.title}
          kind={t.social + ' · ' + adogteStudy[lang].status}
          notice={t.showcase.updatesSoon}
          body={t.showcase.adogte}
          url={href(lang, 'adogte')}
          label={t.caseLink}
        />
      </div>
      <aside className="private-work">
        <div className="show-update">
          <h3>{t.complementary.privateTitle}</h3>
          <span>{t.showcase.detailsSoon}</span>
        </div>
        <p>{t.complementary.privateBody}</p>
      </aside>
    </section>
  );
}
