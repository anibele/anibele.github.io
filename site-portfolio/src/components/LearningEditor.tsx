import { Check, ChevronRight, Sparkles, Terminal } from 'lucide-react';
import type { Copy } from '../i18n';
import '../styles/learning-editor.css';

type EditorCopy = Copy['learning']['editor'];

const declaration = 'function podeFechar(itens: Item[]) {';
const original = '  return itens.every(i => i.pago)';
const changes = [
  '  if (itens.length === 0) {',
  '    return false',
  '  }',
  '  return itens.every(item => item.pago)',
];
const finalCode = [declaration, ...changes, '}'].join('\n');

function syntax(line: string) {
  return line
    .split(/(\b(?:function|if|return|podeFechar|every|false|Item|0|length|pago)\b|===|=>)/)
    .map((token, i) => {
      if (i % 2 === 0) return token;
      const color = /^(podeFechar|every)$/.test(token)
        ? 'call'
        : /^(0|false|Item)$/.test(token)
          ? 'value'
          : /^(length|pago)$/.test(token)
            ? 'field'
            : 'keyword';
      return (
        <span key={i} className={'learn-' + color}>
          {token}
        </span>
      );
    });
}

function Line({
  n,
  text,
  kind = 'plain',
}: {
  n?: number;
  text: string;
  kind?: 'plain' | 'old' | 'add' | 'remove';
}) {
  const split = text === declaration || text.includes('.every(') ? text.indexOf('(') + 1 : 0;
  return (
    <div className="learn-line" data-kind={kind}>
      <span>{n}</span>
      <span>{kind === 'add' ? '+' : kind === 'remove' ? '−' : ''}</span>
      <code>
        {split ? (
          <>
            {syntax(text.slice(0, split))}
            <span className="learn-args">{syntax(text.slice(split))}</span>
          </>
        ) : (
          syntax(text)
        )}
      </code>
    </div>
  );
}

export function LearningEditor({ copy }: { copy: EditorCopy }) {
  return (
    <figure className="learn-editor" data-motion="editor">
      <figcaption className="learn-sr">
        {copy.demo} · comanda.ts. {copy.prompt}
        <pre>{finalCode}</pre>
        {copy.states[4]} · {copy.checks.join(', ')}. {copy.states[6]}.
      </figcaption>
      <div aria-hidden="true">
        <div className="learn-chrome">
          <span className="learn-lights">
            <i />
            <i />
            <i />
          </span>
          <span className="learn-file">
            <img src="/logos/typescript.svg" alt="" width="17" height="17" />
            comanda.ts
          </span>
          <span className="learn-agent">
            <Sparkles size={15} />
            {copy.agent}
          </span>
        </div>
        <div className="learn-prompt">
          <ChevronRight size={17} strokeWidth={2.2} />
          <div>
            {copy.prompt.split(' ').map((word, i) => (
              <span key={i} className="learn-word">
                {word}
                <i />
              </span>
            ))}
          </div>
        </div>
        <div className="learn-source">
          <Line n={1} text={declaration} />
          <div className="learn-layers">
            <div className="learn-before">
              <Line n={2} text={original} kind="old" />
              <Line n={3} text="}" />
            </div>
            <div className="learn-diff">
              <Line text={original} kind="remove" />
              {changes.map((text, i) => (
                <Line key={text} n={i + 2} text={text} kind="add" />
              ))}
              <Line n={6} text="}" />
            </div>
            <div className="learn-after">
              {changes.map((text, i) => (
                <Line key={text} n={i + 2} text={text} />
              ))}
              <Line n={6} text="}" />
            </div>
          </div>
        </div>
        <div className="learn-checks">
          {copy.checks.map((name) => (
            <span key={name}>
              <Check size={14} strokeWidth={2.6} />
              {name}
            </span>
          ))}
        </div>
        <div className="learn-footer">
          <Terminal size={15} />
          <div className="learn-layers learn-state">
            {copy.states.map((state, i) => (
              <span key={state}>
                {i === 6 && <Check size={15} />}
                {state}
              </span>
            ))}
          </div>
          <span>{copy.demo}</span>
        </div>
      </div>
    </figure>
  );
}
