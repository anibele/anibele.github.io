import { expect, test } from 'vitest';
import { flows, flowIds } from '../../src/content/architecture';
import { frame, timeline, timing } from '../../src/content/consoleTimeline';
import { dictionary, languages } from '../../src/i18n';
test('every documented flow retains its full translated transcript', () => {
  for (const lang of languages)
    for (const id of flowIds) {
      expect(dictionary[lang].architecture.steps[id]).toHaveLength(flows[id].steps.length);
      expect(flows[id].steps.every((s) => s.edge && s.op)).toBe(true);
    }
});
for (const lang of languages)
  test('synchronized and bounded cyclic logs in ' + lang, () => {
    for (const project of ['pizzaria', 'dg7'] as const) {
      const script = timeline(project, dictionary[lang].console);
      expect(script.duration).toBeGreaterThan(15000);
      expect(script.duration).toBeLessThan(25000);
      for (const cycle of [0, 1, 5, 10000])
        for (const event of script.lines) {
          const snapshot = frame(script, cycle * script.duration + event.at);
          expect(snapshot.active).toBe(event);
          expect(snapshot.history.length).toBeLessThanOrEqual(timing.maxLines);
          expect(snapshot.history.at(-1)?.line).toBe(event);
          expect(event.text.length).toBeGreaterThan(0);
        }
      expect(frame(script, script.duration).history.at(-2)?.line.kind).toBe('separator');
    }
  });
