import { email } from '../content/projects';
import { AnibeleLogo } from './AnibeleLogo';
import { useEffect, useState } from 'react';
import { ArrowUp, Sun, Moon } from 'lucide-react';
import { languages, htmlLanguage, type Language, type Copy } from '../i18n';
import { href, name, type Page } from '../app/routes';
export function Header({ lang, page, t }: { lang: Language; page: Page; t: Copy }) {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    function sync() {
      setDark(document.documentElement.dataset.theme === 'dark');
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);
  function toggle() {
    const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('gsa-theme', value);
    } catch {
      /* Storage is optional. */
    }
    setDark(value === 'dark');
  }
  const [hash, setHash] = useState('');
  useEffect(() => {
    const sync = () => {
      const selection = new URLSearchParams(window.location.search).get('flow');
      setHash(
        (page === 'home' && ['order', 'catalog', 'admin'].includes(selection ?? '')
          ? '?flow=' + selection
          : '') + window.location.hash,
      );
    };
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('architectureselection', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('architectureselection', sync);
    };
  }, [page]);
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header>
        <nav className="wrap" aria-label={t.nav}>
          <a className="brand" href={href(lang)} aria-label={'anibele. ' + name + ' · ' + t.home}>
            <AnibeleLogo animated />
          </a>
          <div className="navlinks">
            {[
              ['work', t.navWork],
              ['skills', t.skills],
              ['about', t.navAbout],
              ['contact', t.navContact],
            ].map(([id, label]) => (
              <a key={id} href={href(lang) + '#' + id}>
                {label}
              </a>
            ))}
          </div>
          <div className="tools">
            <div className="locales" role="group" aria-label={t.lang}>
              {languages.map((l) => (
                <a
                  key={l}
                  href={href(l, page) + hash}
                  lang={htmlLanguage(l)}
                  hrefLang={htmlLanguage(l)}
                  aria-label={
                    l.toUpperCase() + ' · ' + { pt: 'Português', es: 'Español', en: 'English' }[l]
                  }
                  aria-current={lang === l ? 'true' : undefined}
                >
                  {l.toUpperCase()}
                </a>
              ))}
            </div>
            <button
              className="theme"
              type="button"
              onClick={toggle}
              aria-label={dark ? t.switchLight : t.switchDark}
            >
              <Sun className="sun" aria-hidden="true" size={18} />
              <Moon className="moon" aria-hidden="true" size={18} />
            </button>
          </div>
        </nav>
      </header>
    </>
  );
}
export function Footer({ t, home }: { t: Copy; home: boolean }) {
  if (home) {
    const year = new Date().getFullYear();
    return (
      <footer className="wrap home-footer">
        <div>
          <span className="brand">
            <AnibeleLogo />
          </span>
          <span className="home-credit">
            ©{' '}
            <time
              suppressHydrationWarning
              ref={(el) => {
                // Update a static page even when it was built in a previous year.
                if (el && el.textContent !== String(year)) el.textContent = String(year);
              }}
            >
              {year}
            </time>{' '}
            Gustavo Anibele
          </span>
          <a href="#top">
            <ArrowUp size={16} aria-hidden="true" />
            {t.homeContact.top}
          </a>
        </div>
      </footer>
    );
  }
  return (
    <footer className="wrap">
      <div>
        <span>© Gustavo Anibele</span>
        <a href={'mailto:' + email}>{email}</a>
        <span>{t.projectMeta} · 2027</span>
      </div>
    </footer>
  );
}
export function Tags({ items }: { items: readonly string[] }) {
  return (
    <ul className="tags">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}
