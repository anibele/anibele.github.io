import { flows } from './architecture';
import type { CaseId } from './projects';
import type { Copy } from '../i18n';
export const timing = {
  character: 22,
  messageGap: 250,
  travel: 640,
  hold: 650,
  cycleGap: 1350,
  tick: 44,
  pairedDelay: 110,
  maxLines: 24,
};
const order = flows.order.steps,
  catalog = flows.catalog.steps,
  admin = flows.admin.steps;
type Operation = { op: string; edge: string; resultEdge: string; tag: string; paired?: boolean };
const menu = order[0].op.split('\n');
const operations: Record<CaseId, Operation[]> = {
  pizzaria: [
    { op: menu[0], edge: 'web-api', resultEdge: 'api-web', tag: 'api' },
    { op: menu.slice(1).join('\n'), edge: 'web-api', resultEdge: 'api-service', tag: 'auth' },
    { op: order[1].op, edge: 'web-api', resultEdge: 'api-service', tag: 'tx' },
    { op: order[2].op, edge: 'api-service', resultEdge: 'service-db', tag: 'tx' },
    { op: order[3].op, edge: 'web-api', resultEdge: 'api-web', tag: 'api' },
    { op: order[4].op, edge: 'web-api', resultEdge: 'api-service', tag: 'tx' },
    { op: order[5].op, edge: 'web-api', resultEdge: 'api-service', tag: 'tx' },
    { op: order[6].op, edge: 'api-service', resultEdge: 'service-db', tag: 'db' },
    { op: order[7].op, edge: 'web-api', resultEdge: 'api-web', tag: 'api' },
  ],
  dg7: [
    { op: catalog[1].op, edge: 'web-local', resultEdge: 'web-local', tag: 'ui' },
    { op: catalog[2].op, edge: 'web-db', resultEdge: 'db-web', tag: 'rpc' },
    { op: catalog[5].op, edge: 'web-db', resultEdge: 'db-web', tag: 'db', paired: true },
    { op: 'Supabase Storage', edge: 'web-local', resultEdge: 'web-files', tag: 'storage' },
    { op: admin[0].op, edge: 'web-auth', resultEdge: 'auth-web', tag: 'auth' },
    { op: admin[2].op, edge: 'web-db', resultEdge: 'db-web', tag: 'db' },
    { op: admin[3].op, edge: 'web-db', resultEdge: 'db-local', tag: 'rls' },
    { op: admin[4].op, edge: 'web-db', resultEdge: 'db-local', tag: 'db' },
    { op: admin[5].op, edge: 'web-files', resultEdge: 'web-files', tag: 'storage' },
  ],
};
export type Line = {
  at: number;
  text: string;
  kind: 'prompt' | 'operation' | 'info' | 'validation' | 'result' | 'separator';
  edge: string;
  paired?: boolean;
};
export function timeline(project: CaseId, copy: Copy['console']) {
  let at = 0;
  const lines: Line[] = [];
  operations[project].forEach((op, i) => {
    const index = project === 'dg7' ? operations.pizzaria.length + i : i;
    const prompt = copy.commands[index];
    lines.push({ at, text: prompt, kind: 'prompt', edge: op.edge });
    at += prompt.length * timing.character + timing.messageGap;
    for (const part of op.op.split('\n')) {
      lines.push({ at, text: part, kind: 'operation', edge: op.edge, paired: op.paired });
      at += timing.messageGap;
    }
    lines.push({
      at,
      text: '[' + op.tag + '] ' + copy.results[index],
      kind: ['tx', 'auth', 'rls'].includes(op.tag)
        ? 'validation'
        : op.tag === 'ui'
          ? 'info'
          : 'result',
      edge: op.resultEdge,
    });
    at += timing.travel + timing.hold;
  });
  lines.push({ at, text: '───', kind: 'separator', edge: '' });
  return { lines, duration: at + timing.cycleGap };
}
export function frame(script: ReturnType<typeof timeline>, clock: number) {
  const elapsed = clock % script.duration,
    cycle = Math.floor(clock / script.duration);
  const count = script.lines.findIndex((line) => line.at > elapsed);
  const current = script.lines.slice(0, count < 0 ? undefined : count);
  const active = current[current.length - 1],
    age = elapsed - active.at;
  const remaining = timing.maxLines - current.length;
  const previous = cycle && remaining > 0 ? script.lines.slice(-remaining) : [];
  const history = [
    ...previous.map((line) => ({
      line,
      start: (cycle - 1) * script.duration + line.at,
      key: cycle - 1 + '-' + line.at,
    })),
    ...current.map((line) => ({
      line,
      start: cycle * script.duration + line.at,
      key: cycle + '-' + line.at,
    })),
  ].slice(-timing.maxLines);
  return { active, age, history, cycle };
}
