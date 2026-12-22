import { expect, test } from 'vitest';
import { existsSync } from 'node:fs';
import { atlas, pillarIds } from '../../src/content/atlas';
import { technologyGroups } from '../../src/content/technologyGroups';
import { languages } from '../../src/i18n';

for (const lang of languages)
  test('complete competency atlas · ' + lang, () => {
    const t = atlas[lang];
    expect(new Set(pillarIds).size).toBe(6);
    expect(t.pillars.map((p) => p.skills.length)).toEqual([4, 5, 4, 3, 4, 4]);
    const skills = t.pillars.flatMap((p) => p.skills);
    expect(new Set(skills.map((s) => s.name)).size).toBe(24);
    for (const skill of skills)
      for (const field of Object.values(skill)) expect(field.trim().length).toBeGreaterThan(5);
    expect(t.nodes.length).toBe(6);
    expect(technologyGroups.map((group) => group.items.length)).toEqual([
      8, 9, 8, 7, 10, 16, 4, 6, 3,
    ]);
    const names = new Set<string>();
    for (const { id, items } of technologyGroups) {
      expect(t.ecosystem.groups[id]).toBeTruthy();
      for (const tech of items) {
        names.add(tech.name);
        if ('logo' in tech && tech.logo) {
          expect(existsSync('public/logos/' + tech.logo + '.svg')).toBe(true);
          if ('darkLogo' in tech)
            expect(existsSync('public/logos/' + tech.darkLogo + '.svg')).toBe(true);
        } else if ('mark' in tech) expect(tech.mark).toBeTruthy();
        else expect(tech.textOnly).toBeTruthy();
      }
    }
    expect(names.size).toBe(71);
  });
