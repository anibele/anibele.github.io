import { adogteStudy } from '../content/adogteStudy';
import esWorkflows from './es-workflows.json' with { type: 'json' };
import enWorkflows from './en-workflows.json' with { type: 'json' };
import ptWorkflows from './pt-workflows.json' with { type: 'json' };
import esConsole from './es-console.json' with { type: 'json' };
import enConsole from './en-console.json' with { type: 'json' };
import ptConsole from './pt-console.json' with { type: 'json' };
import esLearning from './es-learning.json' with { type: 'json' };
import enLearning from './en-learning.json' with { type: 'json' };
import ptLearning from './pt-learning.json' with { type: 'json' };
import enSkills from './en-skills.json' with { type: 'json' };
import esSkills from './es-skills.json' with { type: 'json' };
import ptSkills from './pt-skills.json' with { type: 'json' };
import pt from './pt.json' with { type: 'json' };
import en from './en.json' with { type: 'json' };
import es from './es.json' with { type: 'json' };
import ptUI from './pt-interface.json' with { type: 'json' };
import enUI from './en-interface.json' with { type: 'json' };
import esUI from './es-interface.json' with { type: 'json' };
import ptCases from './pt-cases.json' with { type: 'json' };
import enCases from './en-cases.json' with { type: 'json' };
import esCases from './es-cases.json' with { type: 'json' };
import ptArchitecture from './pt-architecture.json' with { type: 'json' };
import enArchitecture from './en-architecture.json' with { type: 'json' };
import esArchitecture from './es-architecture.json' with { type: 'json' };
export const languages = ['pt', 'es', 'en'] as const;
export type Language = (typeof languages)[number];
export type Copy = typeof pt &
  typeof ptUI & {
    learning: typeof ptLearning;
    console: typeof ptConsole;
    workflows: typeof ptWorkflows;
    architecture: typeof ptArchitecture;
    foundation: typeof ptSkills;
    cases: typeof ptCases;
  };
export const dictionary: Record<Language, Copy> = {
  pt: {
    workflows: ptWorkflows,
    console: ptConsole,
    learning: ptLearning,
    architecture: ptArchitecture,
    ...pt,
    ...ptUI,
    foundation: ptSkills,
    cases: ptCases,
  },
  en: {
    workflows: enWorkflows,
    console: enConsole,
    learning: enLearning,
    architecture: enArchitecture,
    ...en,
    ...enUI,
    foundation: enSkills,
    cases: enCases,
  },
  es: {
    workflows: esWorkflows,
    console: esConsole,
    learning: esLearning,
    architecture: esArchitecture,
    ...es,
    ...esUI,
    foundation: esSkills,
    cases: esCases,
  },
};
export function isLanguage(value: unknown): value is Language {
  return languages.some((lang) => lang === value);
}
export function htmlLanguage(lang: Language) {
  return lang === 'pt' ? 'pt-BR' : lang;
}

for (const lang of languages) {
  const t = dictionary[lang];
  const { intro } = adogteStudy[lang];
  dictionary[lang] = {
    ...t,
    socialBody: intro,
    showcase: { ...t.showcase, adogte: intro },
  };
}
