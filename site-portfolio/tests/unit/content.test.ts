import { describe, it, expect } from 'vitest';
import { dictionary, languages } from '../../src/i18n';
import { href, locationInfo, metadata } from '../../src/app/routes';
import { media } from '../../src/content/media';
function shape(value: unknown, prefix = ''): string[] {
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => shape(v, prefix + '.' + k));
  return [prefix];
}
describe.each(languages)('conteúdo e rotas %s', (lang) => {
  it('mantém a estrutura completa das traduções', () =>
    expect(shape(dictionary[lang]).sort()).toEqual(shape(dictionary.pt).sort()));
  for (const id of ['home', 'dg7', 'pizzaria', 'adogte', 'gabriel', 'missing'] as const)
    it('resolve ' + id, () => {
      expect(locationInfo(href(lang, id) + '/')).toEqual({ lang, page: id });
      expect(metadata(lang, id).description.length).toBeGreaterThan(20);
    });
  it('fornece descrição para cada imagem e vídeo', () => {
    for (const id of ['dg7', 'pizzaria'] as const) {
      expect(dictionary[lang].cases[id].images.length).toBe(media[id].images.length);
      expect(dictionary[lang].cases[id].videos.length).toBe(media[id].videos.length);
    }
  });
});
it('rejeita idioma ou caminho desconhecidos', () => {
  for (const path of ['/fr', '/pt/outro', '/en/projetos/adogte/extra', '/es/projetos/ausente'])
    expect(locationInfo(path).page).toBe('missing');
});
