import { it, expect } from 'vitest';
import { languages } from '../../src/i18n';
import { chapters, presentation } from '../../src/content/dg7Presentation';
import { study } from '../../src/content/dg7Study';

it('distribui os 25 recortes uma única vez e reserva as cinco montagens para a biblioteca', () => {
  const ids = chapters.flatMap(chapter => [...chapter.ids]);
  expect(ids.sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i));
  expect(chapters.map(chapter => chapter.ids.length)).toEqual([4, 4, 4, 4, 4, 5]);
  expect(chapters[5].ids).toEqual([16, 19, 17, 24, 18]);
});

it.each(languages)('mantém a leitura contínua do estudo da DG7 em %s', lang => {
  expect(presentation[lang].captions).toHaveLength(16);
  expect(presentation[lang].steps).toHaveLength(6);
  expect(study[lang].headings).toHaveLength(3);
  expect(study[lang].titles).toHaveLength(7);
  expect(study[lang].details).toHaveLength(7);
});
