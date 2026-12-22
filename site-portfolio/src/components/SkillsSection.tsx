import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ArrowUpRight, Wrench, X, Layers } from 'lucide-react';
import { atlas, pillarIds } from '../content/atlas';
import { dictionary, type Language } from '../i18n';
import { href } from '../app/routes';
import { projects } from '../content/projects';
import {
  CompetencyRing,
  competencyLabel,
  highlights,
  pillarColorStyle,
  pillarIcons,
  useRing,
} from './CompetencyRing';
import '../styles/skills.css';
import { Training } from './Training';
import { Synapses } from './Synapses';

const ordinal = (index: number) => String(index + 1).padStart(2, '0');
const references: Partial<Record<string, keyof typeof projects>> = {
  'development-0': 'pizzaria',
  'development-1': 'gabriel',
  'engineering-2': 'dg7',
  'engineering-3': 'dg7',
  'engineering-4': 'pizzaria',
  'business-1': 'adogte',
  'people-0': 'adogte',
};

const labels = {
  pt: { previous: 'Anterior', next: 'Próxima' },
  en: { previous: 'Previous', next: 'Next' },
  es: { previous: 'Anterior', next: 'Siguiente' },
};
type Selection = { skill: number };
type Open = (selection: Selection, trigger: HTMLButtonElement) => void;

function SkillReading({ lang, pillar, index }: { lang: Language; pillar: number; index: number }) {
  const t = atlas[lang];
  const skill = t.pillars[pillar].skills[index];
  const ref = references[pillarIds[pillar] + '-' + index];
  return (
    <div className="atlas-reading">
      <p>{skill.description}</p>
      <dl>
        {[skill.foundations, skill.practice, skill.evidence].map((value, i) => {
          const Icon = [Layers, Wrench, BookOpen][i];
          return (
            <div key={i}>
              <dt>
                <Icon size={18} aria-hidden="true" />
                {t.detailLabels[i]}
              </dt>
              <dd>
                {value}
                {i === 2 && ref && (
                  <>
                    <br />
                    <a className="quiet" href={href(lang, ref)}>
                      {projects[ref].title} ↗
                    </a>
                  </>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function SkillFallback({ lang }: { lang: Language }) {
  return (
    <div className="atlas-fallback">
      {atlas[lang].pillars.map((pillar, i) => (
        <article key={pillar.title}>
          <h3>{pillar.title}</h3>
          <p>{pillar.intro}</p>
          {pillar.skills.map((skill, j) => (
            <details key={skill.name}>
              <summary>{skill.name}</summary>
              <SkillReading lang={lang} pillar={i} index={j} />
            </details>
          ))}
        </article>
      ))}
    </div>
  );
}

const explore = {
  pt: 'Todas as competências do pilar',
  en: 'All competencies in this pillar',
  es: 'Todas las competencias del pilar',
};

function HighlightCards({ lang, active, open }: { lang: Language; active: number; open: Open }) {
  return (
    <div className="atlas-highlights">
      {atlas[lang].pillars.map((pillar, i) => {
        const PillarIcon = pillarIcons[i];
        const cardIcons = [Layers, Wrench, BookOpen];
        return (
          <article
            key={pillar.title}
            className="atlas-highlight"
            data-current={active === i}
            inert={active !== i}
            style={pillarColorStyle(i) as CSSProperties}
          >
            <h3>
              <PillarIcon size={24} aria-hidden="true" />
              {pillar.title}
            </h3>
            <div className="atlas-highlight-cards">
              {highlights[i].map((j, column) => {
                const skill = pillar.skills[j],
                  Icon = cardIcons[column];
                return (
                  <button
                    key={skill.name}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(e) => open({ skill: j }, e.currentTarget)}
                    style={{ '--entry-offset': column * 0.1 } as CSSProperties}
                  >
                    <span className="atlas-card-icons">
                      <Icon size={22} aria-hidden="true" />
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </span>
                    <strong>{skill.name}</strong>
                    <span>{skill.description}</span>
                  </button>
                );
              })}
            </div>
            <button
              className="atlas-all quiet"
              type="button"
              aria-haspopup="dialog"
              onClick={(e) => open({ skill: 0 }, e.currentTarget)}
            >
              {explore[lang]} <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </article>
        );
      })}
    </div>
  );
}

export function SkillsSection({ lang }: { lang: Language }) {
  const t = atlas[lang];
  const [selection, setSelection] = useState<Selection | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusBeforeDialog = useRef(false);
  const restoringFocus = useRef(false);
  const ring = useRing(selection !== null);
  const { active } = ring;
  const open: Open = (item, button) => {
    trigger.current = button;
    focusBeforeDialog.current = ring.focused;
    setSelection(item);
  };
  function closeDialog() {
    restoringFocus.current = true;
    dialog.current?.close();
    setSelection(null);
    trigger.current?.focus({ preventScroll: true });
    restoringFocus.current = false;
    ring.setFocused(focusBeforeDialog.current);
  }
  useLayoutEffect(() => {
    if (!selection || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    if (scroll.current) scroll.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [selection]);
  const pillar = t.pillars[active];
  const index = selection?.skill ?? null;
  function stepSkill(delta: number) {
    if (index === null) return;
    setSelection({ skill: (index + delta + pillar.skills.length) % pillar.skills.length });
  }

  return (
    <section id="skills" className="atlas" aria-labelledby="skills-title">
      <div className="eyebrow">03 / {competencyLabel(lang)}</div>
      <h2 id="skills-title">{t.title}</h2>
      <div
        className="atlas-interactive atlas-js"
        ref={ring.presentation}
        onPointerDown={() => ring.setFocused(false)}
        onFocus={(event) => {
          if (!restoringFocus.current) ring.setFocused(event.target.matches(':focus-visible'));
        }}
        onKeyDown={(event) => {
          if (event.target instanceof Element && event.target.matches(':focus-visible')) {
            ring.setFocused(true);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) ring.setFocused(false);
        }}
      >
        <CompetencyRing lang={lang} ring={ring} />
        <HighlightCards lang={lang} active={active} open={open} />
      </div>
      <SkillFallback lang={lang} />
      <Synapses lang={lang} />
      <Training lang={lang} />

      <dialog
        className="wf-dialog eng-dialog atlas-dialog"
        ref={dialog}
        aria-labelledby="atlas-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>('button,a[href]');
          const first = controls[0],
            last = controls[controls.length - 1];
          if (
            event.shiftKey &&
            (document.activeElement === first || document.activeElement === heading.current)
          ) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="wf-bar">
          <span className="eyebrow">{pillar.title}</span>
          <button aria-label={dictionary[lang].close} onClick={closeDialog}>
            <X aria-hidden="true" />
          </button>
        </div>
        <h3 id="atlas-dialog-title" ref={heading} tabIndex={-1}>
          {index === null ? '' : pillar.skills[index].name}
        </h3>
        {index !== null && (
          <>
            <div
              className="atlas-scroll"
              ref={scroll}
              tabIndex={0}
              role="region"
              aria-labelledby="atlas-dialog-title"
            >
              <SkillReading lang={lang} pillar={active} index={index} />
            </div>
            <div className="eng-actions atlas-toolbar">
              <span className="atlas-count">
                {ordinal(index)} / {ordinal(pillar.skills.length - 1)}
              </span>
              <button aria-label={labels[lang].previous} onClick={() => stepSkill(-1)}>
                <ArrowLeft size={18} />
              </button>
              <button aria-label={labels[lang].next} onClick={() => stepSkill(1)}>
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
