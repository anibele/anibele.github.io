import { useLayoutEffect, useMemo, useRef } from 'react';
import { Pause, Play } from 'lucide-react';
import { frame, timeline, timing } from '../content/consoleTimeline';
import type { CaseId } from '../content/projects';
import { projects } from '../content/projects';
import { dictionary, type Language } from '../i18n';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { usePlayback } from './usePlayback';
export function ArchitecturePlayer({
  project,
  lang,
  suspended,
}: {
  project: CaseId;
  lang: Language;
  suspended: boolean;
}) {
  const t = dictionary[lang];
  const script = useMemo(() => timeline(project, t.console), [project, t]);
  const { clock, panel, paused, reduced, running, toggle } = usePlayback(suspended);
  const snapshot = frame(script, reduced ? script.lines[3].at - 1 : clock);
  const { active, history, age } = snapshot;
  const log = useRef<HTMLDivElement>(null);
  const partial =
    active.kind === 'prompt' && !reduced
      ? active.text.slice(0, 1 + Math.floor(age / timing.character))
      : active.text;
  useLayoutEffect(() => {
    if (running && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [running, active, partial]);
  return (
    <div
      ref={panel}
      className="architecture-player"
      data-cycle={snapshot.cycle}
      data-duration={script.duration}
    >
      <div className="arch-panels">
        <figure>
          <ArchitectureDiagram
            project={project}
            t={t.architecture}
            edge={active.edge}
            pulses={
              reduced
                ? []
                : history.flatMap(({ key, line, start }) => {
                    const elapsed = clock - start;
                    return (line.paired ? [0, timing.pairedDelay] : [0]).flatMap((delay) => {
                      const progress = (elapsed - delay) / timing.travel;
                      return line.edge && progress >= 0 && progress < 1
                        ? [{ key: key + '-' + delay, edge: line.edge, progress }]
                        : [];
                    });
                  })
            }
          />
        </figure>
        <div
          className="arch-terminal"
          role="group"
          aria-label={projects[project].title}
          aria-describedby={project + '-simulation'}
        >
          <div className="console-bar">
            <span>
              <i aria-hidden="true">❯</i> {projects[project].title} · demo
            </span>
            {!reduced && (
              <button
                type="button"
                onClick={toggle}
                aria-label={
                  (paused ? t.console.resume : t.architecture.pause) +
                  ' · ' +
                  projects[project].title
                }
              >
                {paused ? (
                  <>
                    <Play size={14} />
                    {t.console.paused}
                  </>
                ) : (
                  <Pause size={15} />
                )}
              </button>
            )}
          </div>
          <div className="console-lines" ref={log} aria-hidden="true">
            {history.map(({ line, key }, i) => (
              <div className={'console-' + line.kind} key={key}>
                {line.kind === 'prompt' ? '$ ' : ''}
                {i === history.length - 1 ? partial : line.text}
                {i === history.length - 1 && line.kind === 'prompt' && <b>▏</b>}
              </div>
            ))}
          </div>
          <div className="arch-sr" id={project + '-simulation'}>
            <strong>{t.architecture.notice}</strong> <small>{t.architecture.local}</small>
          </div>
        </div>
      </div>
    </div>
  );
}
