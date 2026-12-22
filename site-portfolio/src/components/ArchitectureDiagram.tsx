import type { Copy } from '../i18n';
import type { CaseId } from '../content/projects';

type Labels = Copy['architecture'];
type DiagramNode = { id: string; title: string; lines: string[]; logos: string[] };
function diagramNodes(project: CaseId, t: Labels): DiagramNode[] {
  if (project === 'pizzaria')
    return [
      {
        id: 'web',
        title: 'React · TypeScript',
        logos: ['react', 'typescript', 'axios', 'reactquery'],
        lines: [t.views, 'Axios · TanStack Query'],
      },
      {
        id: 'api',
        title: 'Spring Boot',
        logos: ['springboot', 'springsecurity', 'jwt'],
        lines: ['API REST · HTTP ↔', 'Spring Security · JWT'],
      },
      {
        id: 'service',
        title: t.layers,
        logos: ['spring', 'hibernate'],
        lines: ['Controllers → Services', 'Spring Data JPA · Hibernate'],
      },
      { id: 'db', title: 'MySQL', logos: ['mysql'], lines: [t.transactions, 'READ COMMITTED'] },
    ];
  return [
    {
      id: 'web',
      title: 'React · TypeScript',
      logos: ['react', 'typescript', 'reactquery', 'cloudflarepages'],
      lines: [t.visitor, t.staff, 'TanStack Query', t.host],
    },
    { id: 'auth', title: 'Supabase Auth', logos: ['supabase'], lines: [t.identity] },
    {
      id: 'db',
      title: 'PostgreSQL',
      logos: ['postgresql'],
      lines: ['RPC · Views', 'Row Level Security'],
    },
    { id: 'files', title: 'Supabase Storage', logos: ['supabase'], lines: [t.files] },
  ];
}
// Coordinates are percentages of the grid. Each route ends at the corresponding card boundary.
const paths: Record<CaseId, Record<string, string>> = {
  pizzaria: {
    'web-api': 'M45 22H55',
    'api-web': 'M55 22H45',
    'api-service': 'M77.5 44V56',
    'service-db': 'M55 78H45',
  },
  dg7: {
    'web-auth': 'M45 50C51 50 49 14 55 14',
    'auth-web': 'M55 14C49 14 51 50 45 50',
    'web-db': 'M45 50H55',
    'db-web': 'M55 50H45',
    'web-files': 'M45 50C51 50 49 86 55 86',
    'web-local': 'M45 44C51 39 51 46 45 48',
    'db-local': 'M55 53C49 55 49 61 55 59',
  },
};
const links = {
  pizzaria: ['web-api', 'api-service', 'service-db'],
  dg7: ['web-auth', 'web-db', 'web-files'],
};
export function ArchitectureDiagram({
  project,
  t,
  edge,
  pulses,
}: {
  project: CaseId;
  t: Labels;
  edge: string;
  pulses: { key: string; edge: string; progress: number }[];
}) {
  const [from, to] = edge.split('-'),
    marker = 'arch-direction-' + project;
  const routes = [
    ...new Set([
      ...links[project].filter((id) => id !== to + '-' + from),
      ...pulses.map((pulse) => pulse.edge),
      ...(edge ? [edge] : []),
    ]),
  ];
  return (
    <div
      className={'arch-map arch-map-' + project}
      role="group"
      aria-label={t.label + ' · ' + (project === 'pizzaria' ? 'Pizzaria Mauá' : 'DG7 Imóveis')}
    >
      <svg className="arch-svg" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker
            id={marker}
            markerUnits="userSpaceOnUse"
            markerWidth="1.8"
            markerHeight="2.8"
            refX="1.8"
            refY="1.4"
            orient="auto"
          >
            <path d="M0 0L1.8 1.4L0 2.8Z" fill="var(--accent)" />
          </marker>
        </defs>
        {routes.map((id) => {
          const active = id === edge,
            d = paths[project][id];
          return (
            <g key={id}>
              <path
                data-edge={id}
                data-active={active}
                d={d}
                vectorEffect="non-scaling-stroke"
                fill="none"
                stroke={active ? 'var(--accent)' : 'var(--muted)'}
                strokeWidth={active ? 2.2 : 1.1}
                markerEnd={'url(#' + marker + ')'}
              />
              {pulses
                .filter((pulse) => pulse.edge === id)
                .map((pulse) => (
                  <circle
                    key={pulse.key}
                    r=".75"
                    fill="var(--accent)"
                    style={{
                      offsetPath: 'path("' + d + '")',
                      offsetDistance: pulse.progress * 100 + '%',
                    }}
                  />
                ))}
            </g>
          );
        })}
      </svg>
      {diagramNodes(project, t).map((n) => (
        <div
          key={n.id}
          className={'arch-node arch-node-' + n.id}
          data-active={n.id === from || n.id === to}
        >
          <span className="arch-logos" aria-hidden="true">
            {n.logos.map((logo) => (
              <img key={logo} alt="" src={'/logos/' + logo + '.svg'} width="27" height="27" />
            ))}
          </span>
          <strong>{n.title}</strong>
          {n.lines.map((line) => (
            <small key={line}>{line}</small>
          ))}
        </div>
      ))}
    </div>
  );
}
