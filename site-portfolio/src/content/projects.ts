export const projects = {
  dg7: {
    slug: 'dg7-imoveis',
    title: 'DG7 Imóveis',
    stack: [
      'React',
      'TypeScript',
      'TanStack Query',
      'Vite',
      'PostgreSQL',
      'Supabase Auth / Storage',
      'Cloudflare Pages',
    ],
    cover: 1,
  },
  pizzaria: {
    slug: 'pizzaria-maua',
    title: 'Pizzaria Mauá',
    stack: [
      'React',
      'TypeScript',
      'Vite',
      'Axios',
      'TanStack Query',
      'Java',
      'Spring Boot',
      'Spring Security',
      'JPA',
      'MySQL',
    ],
    cover: 0,
  },
  gabriel: { slug: 'gabriel-conterato', title: 'Gabriel Conterato' },
  adogte: { slug: 'adogte', title: 'Adogte' },
} as const;
export type CaseId = 'dg7' | 'pizzaria';
export const links = {
  github: 'https://github.com/anibele',
  linkedin: 'https://www.linkedin.com/in/gustavoanibele/',
  dg7: 'https://dg7-imobiliaria-front.pages.dev/',
  gabriel: 'https://gabrielconterato.com.br/',
};
export const email = 'gustavoanibele@gmail.com';
