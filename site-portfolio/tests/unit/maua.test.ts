import { expect, test } from 'vitest';
import { kitchenQueues, orders } from '../../src/content/mauaQueue';
test('arrival changes only the quick lead', () => {
  expect(kitchenQueues(orders, 34).map((l) => l.map((x) => x.table))).toEqual([[1], [1]]);
  const result = kitchenQueues(orders, 35);
  expect(result.map((l) => l.map((x) => x.table))).toEqual([
    [2, 1],
    [1, 2],
  ]);
  expect(result.flatMap((l) => l.flatMap((x) => x.lines.map((i) => i.left)))).toEqual([
    2, 5, 10, 20, 22,
  ]);
});
test('inclusive cutoff, rounding, overdue priority and opening tie break', () => {
  const tabs = [3, 1, 2].map((table) => ({
    table,
    opened: table,
    items: [15, 16].map((minutes) => ({ name: 'item', minutes, added: table === 2 ? 2 : 62 })),
  }));
  const [quick, slow] = kitchenQueues(tabs, 962);
  expect(quick.map((c) => c.deadline)).toEqual([-1, 0, 0]);
  expect(quick.map((c) => c.table)).toEqual([2, 1, 3]);
  expect(slow.map((c) => c.deadline)).toEqual([0, 1, 1]);
  expect(kitchenQueues(tabs, 961)[0][0].deadline === 0).toBe(true);
});
