const sources = {
  tablet: 'Fluxo de Mesa Tablet.mp4',
  desktop: 'Fluxo de Mesa no desktop.mp4',
  kitchen: 'Fluxo da cozinha desktop.mp4',
  cashier: 'Fluxo de caixa desktop.mp4',
  manager: 'Fluxo do Gerente desktop.mp4',
};

function clip(id: string, source: keyof typeof sources, start: number, end: number) {
  const base = '/media/pizzaria/operacao/' + id;
  const tablet = source === 'tablet';
  return {
    id,
    source: sources[source],
    environment: source,
    start,
    end,
    duration: end - start,
    src: base + '.mp4',
    poster: base + '.webp',
    width: tablet ? 1200 : 1440,
    height: tablet ? 804 : 810,
    demo: true,
  };
}

export const rooms = [
  clip('mesa', 'tablet', 9, 16),
  clip('cozinha', 'kitchen', 15, 23),
  clip('caixa', 'cashier', 18, 26),
  clip('gerencia', 'manager', 17, 25),
].map((f) => ({ ...f, thumb: f.poster.replace('.webp', '-thumb.webp') }));
export const library = [
  clip('mesa-tablet', 'tablet', 2, 43),
  clip('mesa-desktop', 'desktop', 21, 74),
  clip('cozinha-desktop', 'kitchen', 14, 44),
  clip('caixa-desktop', 'cashier', 11, 52),
  clip('gerencia-desktop', 'manager', 13, 86),
];
