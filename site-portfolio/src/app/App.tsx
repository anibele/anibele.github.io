import { AdogteStudy } from '../pages/AdogteStudy';
import { GabrielStudy } from '../pages/GabrielStudy';
import { PizzaStudy } from '../pages/PizzaStudy';
import { Dg7Study } from '../pages/Dg7Study';
import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { dictionary, htmlLanguage } from '../i18n';
import { Header, Footer } from '../components/Layout';
import { Home } from '../pages/Home';
import { NotFound } from '../pages/Project';
import '../styles/case-study.css';
import { locationInfo, metadata } from './routes';
export function App() {
  const { pathname } = useLocation();
  const { lang, page } = locationInfo(pathname);
  const t = dictionary[lang];
  useEffect(() => {
    const meta = metadata(lang, page);
    document.documentElement.lang = htmlLanguage(lang);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', meta.description);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute('content', { pt: 'pt_BR', en: 'en_US', es: 'es_ES' }[lang]);
    try {
      localStorage.setItem('gsa-language', lang);
    } catch {
      /* Optional preference. */
    }
  }, [lang, page]);
  return (
    <>
      <Header lang={lang} page={page} t={t} />
      <main tabIndex={-1} className="wrap" id="main">
        {page === 'home' ? (
          <Home lang={lang} t={t} />
        ) : page === 'gabriel' ? (
          <GabrielStudy lang={lang} t={t} />
        ) : page === 'adogte' ? (
          <AdogteStudy lang={lang} t={t} />
        ) : page === 'dg7' ? (
          <Dg7Study lang={lang} t={t} />
        ) : page === 'pizzaria' ? (
          <PizzaStudy lang={lang} t={t} />
        ) : (
          <NotFound lang={lang} t={t} />
        )}
      </main>
      <Footer t={t} home={page !== 'missing'} />
    </>
  );
}
