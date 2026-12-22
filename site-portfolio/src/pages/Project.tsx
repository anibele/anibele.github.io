import { href } from '../app/routes';
import type { Language, Copy } from '../i18n';
type Props = { lang: Language; t: Copy };
export function NotFound({ lang, t }: Props) {
  return (
    <div className="case-intro missing">
      <div className="eyebrow">404</div>
      <h1>{t.notFound}</h1>
      <p className="intro">{t.missing}</p>
      <div className="actions">
        <a className="primary" href={href(lang)}>
          {t.home}
        </a>
      </div>
    </div>
  );
}
