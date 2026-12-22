import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Workflow as FlowIcon, X } from 'lucide-react';
import { flows } from '../content/architecture';
import { projects, type CaseId } from '../content/projects';
import { workflows, type Workflow } from '../content/workflows';
import { dictionary, type Language } from '../i18n';
import '../styles/workflows.css';

function ProcessDetail({ item, lang }: { item: Workflow; lang: Language }) {
  const { architecture: a, workflows: w } = dictionary[lang];
  return (
    <div className="wf-detail">
      <p>{w.cards[item.id][1]}</p>
      <p className="wf-tech">{item.tech}</p>
      <ol>
        {item.steps.map((index) => (
          <li key={index}>
            <code>{flows[item.flow].steps[index]!.op}</code>
            <p>{a.steps[item.flow][index]}</p>
          </li>
        ))}
      </ol>
      <h4>{w.decision}</h4>
      <p>{w.cards[item.id][2]}</p>
      <small>{item.flow === 'admin' ? a.adminNote : w.evidence[item.flow]}</small>
    </div>
  );
}

export function WorkflowExplorer({ project, lang }: { project: CaseId; lang: Language }) {
  const t = dictionary[lang],
    w = t.workflows,
    items: readonly Workflow[] = workflows[project];
  const [enhanced, enhance] = useState(false),
    [item, select] = useState<Workflow | null>(null);
  const next = item && items[items.indexOf(item) + 1];
  const dialog = useRef<HTMLDialogElement>(null),
    title = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement>(null),
    lastCard = useRef<string | null>(null);
  useEffect(
    () =>
      enhance(typeof HTMLDialogElement !== 'undefined' && !!HTMLDialogElement.prototype.showModal),
    [],
  );
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el?.open) return;
    const target =
      !item && lastCard.current
        ? el.querySelector<HTMLButtonElement>('[data-process="' + lastCard.current + '"]')
        : title.current;
    target?.focus({ preventScroll: true });
    if (item) el.scrollTop = 0;
    else target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [item]);
  if (!enhanced)
    return (
      <details className="wf-fallback">
        <summary>{w.open}</summary>
        {items.map((entry) => (
          <div key={entry.id}>
            <h4>{w.cards[entry.id][0]}</h4>
            <ProcessDetail item={entry} lang={lang} />
          </div>
        ))}
      </details>
    );
  return (
    <>
      <button
        className="wf-launch"
        ref={opener}
        aria-haspopup="dialog"
        onClick={() => {
          lastCard.current = null;
          select(null);
          dialog.current?.showModal();
          title.current?.focus();
        }}
      >
        <FlowIcon aria-hidden="true" size={18} />
        {w.open}
      </button>
      <dialog
        className="wf-dialog"
        ref={dialog}
        aria-labelledby={'wf-title-' + project}
        onClose={() => {
          select(null);
          opener.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return;
          const controls = e.currentTarget.querySelectorAll<HTMLButtonElement>('button');
          const first = controls[0],
            last = controls[controls.length - 1];
          if (
            e.shiftKey &&
            (document.activeElement === first || document.activeElement === title.current)
          ) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }}
      >
        <div className="wf-bar">
          <span className="eyebrow">{projects[project].title}</span>
          <button aria-label={t.close} onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <h3 tabIndex={-1} ref={title} id={'wf-title-' + project}>
          {item ? w.cards[item.id][0] : w.title}
        </h3>
        {item ? (
          <>
            <ProcessDetail item={item} lang={lang} />
            <div className="wf-navigation">
              <button className="wf-back" onClick={() => select(null)}>
                <ArrowLeft size={16} />
                {w.back}
              </button>
              {next && (
                <button
                  className="wf-back"
                  onClick={() => {
                    lastCard.current = next.id;
                    select(next);
                  }}
                >
                  {w.next}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <p>{w.intro}</p>
            <div className="wf-grid">
              {items.map((entry) => (
                <button
                  data-process={entry.id}
                  key={entry.id}
                  onClick={() => {
                    lastCard.current = entry.id;
                    select(entry);
                  }}
                >
                  <span className="wf-icons">
                    <entry.icon size={23} />
                    <ArrowUpRight size={16} />
                  </span>
                  <strong>{w.cards[entry.id][0]}</strong>
                  <span>{w.cards[entry.id][1]}</span>
                  <small>{entry.tech}</small>
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
