import { projects } from '../content/projects';
import { dictionary, isLanguage, type Language } from '../i18n';
export const name = 'Gustavo Schopf Anibele';
export type Page = keyof typeof projects | 'home' | 'missing';
export function locationInfo(path: string): { lang: Language; page: Page } {
  const parts = path.replace(/\/+$/, '').split('/').slice(1);
  const [locale, section, slug] = parts;
  const lang = isLanguage(locale) ? locale : 'pt';
  if (!locale || (isLanguage(locale) && parts.length === 1)) return { lang, page: 'home' };
  if (isLanguage(locale) && parts.length === 3 && section === 'projetos') {
    for (const id of ['dg7', 'pizzaria', 'adogte', 'gabriel'] as const)
      if (projects[id].slug === slug) return { lang, page: id };
  }
  return { lang, page: 'missing' };
}
export function href(lang: Language, page: Page = 'home') {
  if (page === 'home') return '/' + lang;
  if (page === 'missing') return '/' + lang + '/404';
  return '/' + lang + '/projetos/' + projects[page].slug;
}
export function metadata(lang: Language, page: Page) {
  const t = dictionary[lang];
  const subject =
    page === 'home'
      ? t.role.replace('\n', ' ').replace(/\.$/, '')
      : page === 'missing'
        ? t.notFound
        : projects[page].title + ' · ' + t.navWork;
  const description =
    page === 'home'
      ? t.intro
      : page === 'missing'
        ? t.missing
        : page === 'adogte'
          ? t.socialBody
          : page === 'gabriel'
            ? t.showcase.gabriel
            : t[page === 'dg7' ? 'dg' : 'pizza'];
  return { title: subject + ' · ' + name, description };
}
