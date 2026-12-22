import { test, expect } from 'vitest';
import { flows, flowIds } from '../../src/content/architecture';
import { workflows } from '../../src/content/workflows';
test('all twenty original operations belong to exactly one process in their project', () => {
  for (const project of ['pizzaria', 'dg7'] as const) {
    const cards = workflows[project];
    expect(cards).toHaveLength(6);
    const mapped = cards.flatMap((card) => card.steps.map((index) => card.flow + '/' + index));
    const expected = flowIds
      .filter((flow) => flows[flow].project === project)
      .flatMap((flow) => flows[flow].steps.map((_, i) => flow + '/' + i));
    expect(mapped.sort()).toEqual(expected.sort());
  }
});
