import { Database, GitBranch, ShieldCheck } from 'lucide-react';
import { dictionary, type Copy } from '../i18n';
import { study } from '../content/dg7Study';
import '../styles/dg7-decisions.css';

const groups = [
  { Icon: ShieldCheck, items: [2, 3] },
  { Icon: GitBranch, items: [0, 1] },
  { Icon: Database, items: [4, 5, 6] },
];

export function Dg7Decisions({ t }: { t: Copy }) {
  const copy = study[t === dictionary.en ? 'en' : t === dictionary.es ? 'es' : 'pt'];
  return (
    <ol className="dg-principles">
      {groups.map(({ Icon, items }, i) => (
        <li key={i}>
          <div className="eyebrow">
            <Icon size={22} aria-hidden="true" /> 0{i + 1}
          </div>
          <h3>{copy.headings[i]}</h3>
          {items.map((index) => (
            <div key={index}>
              <h4>{copy.titles[index]}</h4>
              <p>{index === 2 ? t.cases.dg7.decisions[0][1] : copy.details[index]}</p>
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}
