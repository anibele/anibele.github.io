import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, X, type LucideIcon } from 'lucide-react';
import type { Copy } from '../i18n';

export function EngineeringCards<K extends string>({
  ids,
  cards,
  existing,
  labels,
  close,
  exercise,
}: {
  ids: readonly K[];
  cards: Record<
    K,
    { title: string; problem: string; solution: string; tech: string; icon: LucideIcon }
  >;
  existing: string[][];
  labels: Copy['pizzaEngineering']['labels'];
  close: string;
  exercise: (id: K) => ReactNode;
}) {
  const [enhanced, enhance] = useState(false);
  const [id, select] = useState<K | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(
    () =>
      enhance(typeof HTMLDialogElement !== 'undefined' && !!HTMLDialogElement.prototype.showModal),
    [],
  );
  useLayoutEffect(() => {
    if (id === null || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [id]);
  if (!enhanced)
    return (
      <div className="case-decisions">
        {existing.map(([title, body]) => (
          <details key={title}>
            <summary>{title}</summary>
            <p>{body}</p>
          </details>
        ))}
        {ids.map((key) => (
          <details key={key}>
            <summary>{cards[key].title}</summary>
            <p>
              {cards[key].problem} {cards[key].solution}
            </p>
          </details>
        ))}
      </div>
    );
  return (
    <>
      <div className="eng-grid">
        {ids.map((key) => {
          const Icon = cards[key].icon;
          return (
            <button
              key={key}
              aria-haspopup="dialog"
              onClick={(e) => {
                trigger.current = e.currentTarget;
                select(key);
              }}
            >
              <Icon aria-hidden="true" />
              <strong>{cards[key].title}</strong>
              <span>{cards[key].problem}</span>
              <small>
                {labels.explore} <ArrowUpRight size={15} aria-hidden="true" />
              </small>
            </button>
          );
        })}
      </div>
      <dialog
        className="wf-dialog eng-dialog"
        ref={dialog}
        aria-labelledby="eng-title"
        onClose={() => {
          select(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return;
          const buttons = e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled),select',
          );
          if (
            e.shiftKey &&
            (document.activeElement === buttons[0] || document.activeElement === heading.current)
          ) {
            e.preventDefault();
            buttons[buttons.length - 1].focus();
          } else if (!e.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
            e.preventDefault();
            buttons[0].focus();
          }
        }}
      >
        {id !== null && (
          <>
            <div className="wf-bar">
              <span className="eyebrow">{labels.simulation}</span>
              <button aria-label={close} onClick={() => dialog.current?.close()}>
                <X aria-hidden="true" />
              </button>
            </div>
            <h3 id="eng-title" tabIndex={-1} ref={heading}>
              {cards[id].title}
            </h3>
            <p>{cards[id].problem}</p>
            <div key={id}>{exercise(id)}</div>
            <h4>{labels.solution}</h4>
            <p>{cards[id].solution}</p>
            <small>{cards[id].tech}</small>
            <div className="eng-actions">
              <button onClick={() => dialog.current?.close()}>{labels.back}</button>
              <button onClick={() => select(ids[(ids.indexOf(id) + 1) % ids.length])}>
                {labels.next} →
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
