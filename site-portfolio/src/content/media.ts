import { library } from './pizzaClips';
import type { CaseId } from './projects';
export type Photo = {
  id: string;
  src: string;
  smallSrc: string;
  width: number;
  height: number;
  smallWidth: number;
  demo: boolean;
};
function photo(group: CaseId, id: string, width = 1920, height = 1080, demo = false): Photo {
  const base = '/media/' + group + '/' + id;
  return {
    id,
    src: base + '.webp',
    smallSrc: base + '-small.webp',
    width,
    height,
    smallWidth: width === 390 ? 256 : 768,
    demo,
  };
}
function film(group: CaseId, id: string, width: number, height: number, demo = false) {
  const base = '/media/' + group + '/' + id;
  return { id, src: base + '.mp4', poster: base + '-poster.webp', width, height, demo };
}
export const media = {
  dg7: {
    images: [
      photo('dg7', 'inicio'),
      photo('dg7', 'catalogo'),
      photo('dg7', 'detalhe'),
      ...['catalogo-mobile', 'filtros-mobile', 'detalhe-mobile'].map((id) =>
        photo('dg7', id, 390, 844),
      ),
    ],
    videos: [film('dg7', 'navegacao-catalogo', 1440, 900), film('dg7', 'filtros-mobile', 390, 844)],
  },
  pizzaria: {
    images: [
      photo('pizzaria', 'cardapio'),
      photo('pizzaria', 'painel-gerencial'),
      photo('pizzaria', 'gestao-de-produtos'),
      photo('pizzaria', 'detalhe-do-produto', 390, 844),
      ...['fila-com-itens', 'recebimento', 'acompanhamento'].map((id) =>
        photo('pizzaria', id, 1440, 900, true),
      ),
    ],
    videos: library,
  },
};
