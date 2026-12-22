import { projects, type CaseId } from '../content/projects';
import { WorkflowExplorer } from './WorkflowExplorer';
import { useSyncExternalStore } from 'react';
import { dictionary, type Language } from '../i18n';
import { ArrowUpRight } from 'lucide-react';
import { href } from '../app/routes';
import { ArchitecturePlayer } from './ArchitecturePlayer';
import '../styles/architecture.css';
function ProjectDemo({
  project,
  lang,
  suspended,
}: {
  project: CaseId;
  lang: Language;
  suspended: boolean;
}) {
  const t = dictionary[lang];
  return (
    <article
      className="arch-project"
      id={'architecture-' + project}
      aria-labelledby={'arch-title-' + project}
    >
      <div className="arch-heading">
        <div>
          <h3 id={'arch-title-' + project}>{projects[project].title}</h3>
          <p>
            {project === 'pizzaria'
              ? 'React · Spring Boot · MySQL'
              : 'React · Supabase · PostgreSQL'}
          </p>
        </div>
      </div>
      <ArchitecturePlayer key={lang} project={project} lang={lang} suspended={suspended} />
      <div className="arch-bottom">
        <WorkflowExplorer project={project} lang={lang} />
        <a className="wf-launch" href={href(lang, project)}>
          <ArrowUpRight aria-hidden="true" size={18} />
          {t.caseLink}
        </a>
      </div>
    </article>
  );
}
function watchDialogs(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  return () => observer.disconnect();
}
const hasModal = () => !!document.querySelector('dialog[open]');
const noModal = () => false;
export function ArchitectureSection({ lang }: { lang: Language }) {
  const suspended = useSyncExternalStore(watchDialogs, hasModal, noModal);
  const a = dictionary[lang].architecture;
  return (
    <section id="architecture" aria-labelledby="architecture-title">
      <div className="eyebrow">02 / {a.label}</div>
      <h2 id="architecture-title">{a.title}</h2>
      <p className="arch-intro">{dictionary[lang].console.intro}</p>
      <ProjectDemo project="pizzaria" lang={lang} suspended={suspended} />
      <ProjectDemo project="dg7" lang={lang} suspended={suspended} />
    </section>
  );
}
