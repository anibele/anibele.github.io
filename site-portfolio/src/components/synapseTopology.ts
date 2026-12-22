import { technologyGroups } from '../content/technologyGroups';

const catalogue = technologyGroups.flatMap((group) => [...group.items]);
type Brand = Extract<(typeof catalogue)[number], { logo: string }>;

// Optical sizes in the drawing's coordinate system. Long product names
// keep their full spelling and wrap only at word boundaries.
function brand(name: Brand['name'], size: number) {
  const item = catalogue.find((entry): entry is Brand => entry.name === name)!;
  return { name, logo: item.logo, size, lines: name.split(' ') };
}

export const phases = [
  {
    id: 'plan',
    tone: 'blue',
    period: 10,
    brands: [brand('Trello', 29), brand('Figma', 34), brand('Markdown', 36)],
  },
  {
    id: 'design',
    tone: 'blue',
    period: 12,
    brands: [
      brand('PostgreSQL', 34),
      brand('MySQL', 39),
      brand('SQL Server', 38),
      brand('UML', 37),
    ],
  },
  {
    id: 'develop',
    tone: 'blue',
    period: 10,
    brands: [
      brand('React', 37),
      brand('TypeScript', 29),
      brand('Java', 40),
      brand('Spring Boot', 35),
      brand('Python', 35),
    ],
  },
  {
    id: 'integrate',
    tone: 'green',
    period: 8,
    brands: [
      brand('Postman', 31),
      brand('Vitest', 36),
      brand('JUnit', 36),
      brand('Axios', 34),
      brand('ESLint', 32),
    ],
  },
  {
    id: 'deliver',
    tone: 'green',
    period: 12,
    brands: [
      brand('Git', 34),
      brand('GitHub Actions', 32),
      brand('Docker', 45),
      brand('Cloudflare Pages', 40),
    ],
  },
  {
    id: 'operate',
    tone: 'green',
    period: 8,
    brands: [
      brand('Linux', 37),
      brand('Portainer', 36),
      brand('Bash', 34),
      brand('PowerShell', 34),
    ],
  },
] as const;
export type PhaseId = (typeof phases)[number]['id'];
