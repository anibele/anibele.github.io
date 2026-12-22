import type { Language } from '../i18n';
import portrait from '../assets/images/about/mineral.webp';

type ApprovedAssets = {
  portrait: { src: string; alt: Record<Language, string> };
  resume: Partial<Record<Language, string>>;
};
// Populate only after the owner has approved the exact files for publication.
export const approvedAssets: ApprovedAssets = {
  portrait: {
    src: portrait,
    alt: {
      pt: 'Gustavo Anibele trabalhando em seu notebook.',
      en: 'Gustavo Anibele working on his laptop.',
      es: 'Gustavo Anibele trabajando en su computadora portátil.',
    },
  },
  resume: {},
};
export const resumeLabel: Record<Language, string> = {
  pt: 'Currículo (PDF)',
  es: 'Currículum (PDF)',
  en: 'Résumé (PDF)',
};
