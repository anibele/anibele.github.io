import pt from '../i18n/pt-atlas.json' with { type: 'json' };
import en from '../i18n/en-atlas.json' with { type: 'json' };
import es from '../i18n/es-atlas.json' with { type: 'json' };
import type { Language } from '../i18n';

export const atlas: Record<Language, typeof pt> = { pt, en, es };
export const pillarIds = [
  'development',
  'engineering',
  'computing',
  'innovation',
  'business',
  'people',
] as const;
