export const flows = {
  order: {
    project: 'pizzaria',
    steps: [
      {
        op: 'GET /produtos/ativos\nGET /pedidos/mesa/{numero}/aberto\nPOST /pedidos',
        edge: 'web-api',
      },
      {
        op: 'PUT /pedidos/{id}/itens',
        edge: 'api-service',
      },
      {
        op: 'Spring Data JPA → MySQL',
        edge: 'service-db',
      },
      {
        op: 'GET /pedidos/cozinha',
        edge: 'web-api',
      },
      {
        op: 'PATCH /pedidos/itens/{itemId}/status',
        edge: 'api-service',
      },
      {
        op: 'PATCH /pedidos/{id}/finalizar',
        edge: 'web-api',
      },
      {
        op: 'PATCH /pedidos/{id}/confirmar',
        edge: 'service-db',
      },
      {
        op: 'GET /api/dashboard/resumo',
        edge: 'api-web',
      },
    ],
  },
  catalog: {
    project: 'dg7',
    steps: [
      {
        op: '/imoveis',
        edge: 'web-local',
      },
      {
        op: 'TanStack Query',
        edge: 'web-local',
      },
      {
        op: 'RPC',
        edge: 'web-db',
      },
      {
        op: 'PostgreSQL → RPC',
        edge: 'db-web',
      },
      {
        op: 'React',
        edge: 'web-local',
      },
      {
        op: 'vw_imovel_detalhe_publico\nvw_imovel_midia_publica',
        edge: 'web-db',
      },
    ],
  },
  admin: {
    project: 'dg7',
    steps: [
      {
        op: 'Supabase Auth',
        edge: 'web-auth',
      },
      {
        op: 'Supabase Auth → React',
        edge: 'auth-web',
      },
      {
        op: 'usuario_perfil_acesso',
        edge: 'web-db',
      },
      {
        op: 'PostgreSQL · RLS',
        edge: 'db-local',
      },
      {
        op: 'PostgreSQL',
        edge: 'web-db',
      },
      {
        op: 'Supabase Storage',
        edge: 'web-files',
      },
    ],
  },
} as const;
export type Flow = keyof typeof flows;
export const flowIds = Object.keys(flows) as Flow[];
