import { useEffect, useRef, useId } from 'react';
import { courses, learningTools } from '../content/learning';
import { dictionary, type Copy, type Language } from '../i18n';
import { LearningEditor } from './LearningEditor';
import { observeLearning } from './learningMotion';
import '../styles/learning.css';

function Tools({ title }: { title: string }) {
  return (
    <div className="learn-tools" data-motion="tools">
      <h3>{title}</h3>
      <ul>
        {learningTools.map((tool) => (
          <li key={tool.id} data-tool={tool.id}>
            {'light' in tool && (
              <>
                <img src={'/logos/' + tool.light + '.svg'} alt="" className="learn-light" />
                <img src={'/logos/' + tool.dark + '.svg'} alt="" className="learn-dark" />
              </>
            )}
            <span>{tool.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The four outputs share the same vertical centers as the rows in the outline.
const traces = {
  wide: [
    'M13 84H77L137 24H300',
    'M45 96H146L170 72H300',
    'M11 109H93L114 130H185L195 120H300',
    'M64 121H86L133 168H300',
  ],
  narrow: [
    'M4 84H14L34 64V36L46 24H72',
    'M8 94H29L51 72H72',
    'M3 104H35L51 120H72',
    'M12 115H18L31 128V153L46 168H72',
  ],
};
function Circuit({ compact = false }: { compact?: boolean }) {
  const prefix = useId();
  const width = compact ? 72 : 300;
  return (
    <svg
      aria-hidden="true"
      className={compact ? 'learn-narrow' : 'learn-wide'}
      viewBox={'0 0 ' + width + ' 192'}
      fill="none"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={prefix + '-metal'}>
          <stop stopColor="var(--accent)" stopOpacity=".38" />
          <stop offset=".52" stopColor="var(--wire)" stopOpacity=".84" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <g className="learn-etching" stroke="currentColor">
        {compact ? (
          <path d="M4 69L24 49V25L39 10H57M27 93L39 81H59M10 135L21 146V164L36 179H51" />
        ) : (
          <path d="M28 70H69L126 13H212M41 76H74L125 25M111 64H142L170 36H247L263 20H279M105 86H142L167 61H213M156 98H212L228 82H269M119 118H172L182 108H233M45 132H80L127 179H226M105 110L139 144H202L215 157H261M54 141H75L99 165" />
        )}
      </g>
      {traces[compact ? 'narrow' : 'wide'].map((d, i) => {
        const id = prefix + '-' + i;
        return (
          <g className="learn-trace" key={d}>
            <defs>
              <path id={id} d={d} pathLength="100" />
            </defs>
            <use href={'#' + id} className="learn-metal" stroke={'url(#' + prefix + '-metal)'} />
            <use href={'#' + id} className="learn-signal" />
          </g>
        );
      })}
    </svg>
  );
}
function StudyCourse({
  course,
  copy,
}: {
  course: (typeof courses)[number];
  copy: Copy['learning'];
}) {
  return (
    <article className="learn-course" data-motion="course">
      <div className="learn-course-copy">
        <div className="learn-course-meta">
          <strong>{course.provider}</strong>
          <span>{copy.inProgress}</span>
        </div>
        <h3 lang="pt-BR">{course.title}</h3>
        <p>{course.author}</p>
      </div>
      <div className="learn-board">
        <div className="learn-tracks">
          <Circuit />
          <Circuit compact />
        </div>
        <ol>
          {copy.courses[course.key].map((topic, i) => (
            <li key={topic}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              {topic}
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
export function LearningSection({ lang }: { lang: Language }) {
  const copy = dictionary[lang].learning;
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (section.current) return observeLearning(section.current);
  }, [lang]);
  return (
    <section id="learning" aria-labelledby="learning-title" ref={section}>
      <div className="eyebrow">05 / {copy.label}</div>
      <h2 id="learning-title">{copy.title}</h2>
      <button type="button" className="learn-pause" hidden aria-pressed="false">
        <span>{copy.pause}</span>
        <span>{copy.resume}</span>
      </button>
      <div className="learn-focus">
        <div className="learn-intro">
          <h3>
            {copy.heading} <em>{copy.accent}</em>
          </h3>
          <p>{copy.intro}</p>
          <p>{copy.extra}</p>
        </div>
        <LearningEditor copy={copy.editor} />
      </div>
      <Tools title={copy.tools} />
      {courses.map((course) => (
        <StudyCourse key={course.key} course={course} copy={copy} />
      ))}
    </section>
  );
}
