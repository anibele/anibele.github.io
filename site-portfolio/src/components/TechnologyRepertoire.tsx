import { atlas } from '../content/atlas';
import { technologyGroups } from '../content/technologyGroups';
import type { Language } from '../i18n';
import '../styles/technology-repertoire.css';

// The public build retains the existing text treatments until brand approval.
const reviewIcons: Record<string, string> = import.meta.env.MODE === 'dg7-review'
  ? {
      claude: 'claudecode-color.svg',
      gemini: 'gemini-color.svg',
      copilot: 'github.svg',
      grok: 'grok.svg',
    }
  : {};

export function TechnologyRepertoire({ lang }: { lang: Language }) {
  const { expand, collapse, groups } = atlas[lang].ecosystem;
  return (
    <details className="tech-repertoire">
      <summary>
        <span>{expand}</span>
        <span>{collapse}</span>
      </summary>
      {technologyGroups.map(({ id, items }) => (
        <div className="repertoire-group" key={id}>
          <h4>{groups[id]}</h4>
          <ul>
            {items.map((item) => {
              const { name } = item;
              const wordmark = 'textOnly' in item ? item.textOnly : undefined;
              const icon = wordmark && reviewIcons[wordmark];
              return (
                <li key={name} className={name.length > 14 ? 'repertoire-wide' : undefined}>
                  {'logo' in item && item.logo && (
                    <>
                      <img
                        src={`/logos/${item.logo}.svg`}
                        className={'darkLogo' in item ? 'repertoire-light' : undefined}
                        alt=""
                        width="28"
                        height="28"
                        loading="lazy"
                      />
                      {'darkLogo' in item && (
                        <img
                          src={`/logos/${item.darkLogo}.svg`}
                          className="repertoire-dark"
                          alt=""
                          width="28"
                          height="28"
                          loading="lazy"
                        />
                      )}
                    </>
                  )}
                  {'mark' in item && (
                    <span aria-hidden="true" className="repertoire-type">
                      {item.mark}
                    </span>
                  )}
                  {icon && (
                    <span
                      aria-hidden="true"
                      className="repertoire-icon"
                      data-icon={wordmark}
                      style={
                        wordmark === 'copilot' || wordmark === 'grok'
                          ? { maskImage: `url(/ai-review/${icon})` }
                          : { backgroundImage: `url(/ai-review/${icon})` }
                      }
                    />
                  )}
                  <span data-wordmark={icon ? undefined : wordmark}>{name}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </details>
  );
}
