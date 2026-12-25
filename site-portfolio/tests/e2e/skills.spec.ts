import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import type { AxeStatic } from 'axe-core';
import { atlas } from '../../src/content/atlas';
import { technologyGroups } from '../../src/content/technologyGroups';
import { highlights } from '../../src/components/CompetencyRing';
import { languages } from '../../src/i18n';
const require = createRequire(import.meta.url);

for (const lang of languages)
  test('ring, complete skill inventory and stable modals · ' + lang, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/' + lang + '/#skills');
    const t = atlas[lang],
      section = page.locator('#skills');
    const wheel = section.locator('.competency-wheel'),
      sectors = wheel.locator('.wheel-label button');
    const panel = section.locator('.atlas-highlight:visible'),
      dialog = section.getByRole('dialog');
    await expect(wheel).toHaveAttribute('data-complete', 'true');
    const geometry = () =>
      page.evaluate(() => [
        scrollX,
        scrollY,
        ...['.competency-wheel', '.atlas-highlights', '#technology-ecosystem', '#contact'].flatMap(
          (selector) => {
            const r = document.querySelector(selector)!.getBoundingClientRect();
            return [r.x, r.y, r.width, r.height];
          },
        ),
      ]);
    const stable = (before: number[], after: number[]) =>
      expect(Math.max(...before.map((n, i) => Math.abs(n - after[i])))).toBeLessThanOrEqual(0.5);
    for (const [i, pillar] of t.pillars.entries()) {
      const sector = sectors.nth(i);
      await sector.focus();
      await expect(wheel.locator('.wheel-knowledge').nth(i).locator('span')).toHaveText(
        t.wheelSkills[i],
      );
      await expect(sector.locator('.wheel-full-title')).toHaveCSS('text-decoration-line', 'none');
      await expect(sector).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter');
      await expect(panel.getByRole('heading')).toHaveText(pillar.title);
      await expect(panel.locator('.atlas-highlight-cards strong')).toHaveText(
        highlights[i].map((j) => pillar.skills[j].name),
      );
      for (const [j, index] of highlights[i].entries()) {
        await panel.locator('.atlas-highlight-cards button').nth(j).click();
        await expect(dialog).toHaveAccessibleName(pillar.skills[index].name);
        await page.keyboard.press('Escape');
      }
      const trigger = panel.locator('.atlas-all');
      await trigger.focus();
      const before = await geometry();
      await page.keyboard.press('Enter');
      for (const skill of pillar.skills) {
        await expect(dialog).toHaveAccessibleName(skill.name);
        await expect(dialog.getByRole('heading')).toBeFocused();
        await expect(dialog.getByText(skill.practice, { exact: true })).toBeVisible();
        stable(before, await geometry());
        await page.keyboard.press('Shift+Tab');
        await expect(dialog.getByRole('button').last()).toBeFocused();
        await page.keyboard.press('Enter');
      }
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      stable(before, await geometry());
    }
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
      const sectorColor = await wheel
        .locator('.wheel-piece[data-state="active"]')
        .evaluate((el) => getComputedStyle(el).getPropertyValue('--pillar'));
      expect(await panel.evaluate((el) => getComputedStyle(el).getPropertyValue('--pillar'))).toBe(
        sectorColor,
      );
      expect(
        await page.evaluate(async () =>
          (await (window as Window & { axe: AxeStatic }).axe.run('#skills')).violations.map(
            (v) => v.id,
          ),
        ),
      ).toEqual([]);
      for (const width of [320, 360, 390, 414, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const { overflow, children } = await section.evaluate((el) => ({
          overflow: el.scrollWidth - el.clientWidth,
          children: Array.from(el.children, (item) => [
            item.id || item.className,
            item.scrollWidth - item.clientWidth,
          ]),
        }));
        expect(
          overflow,
          lang + ' ' + theme + ' ' + width + ' ' + JSON.stringify(children),
        ).toBeLessThanOrEqual(1);
        const boxes = () =>
          panel.locator('.atlas-highlight-cards button').evaluateAll((nodes) =>
            nodes.flatMap((node) => {
              const { x, y, width, height } = node.getBoundingClientRect();
              return [x, y, width, height];
            }),
          );
        const before = await boxes();
        for (const sector of await sectors.all()) {
          await sector.evaluate((el) => (el as HTMLElement).click());
          stable(before, await boxes());
        }
      }
    }
    const repertoire = section.locator('.tech-repertoire');
    const summary = repertoire.locator('summary');
    await expect(summary).toHaveAccessibleName(t.ecosystem.expand);
    await summary.click();
    await expect(summary).toHaveAccessibleName(t.ecosystem.collapse);
    await expect(repertoire.locator('li > span:last-child')).toHaveText(
      technologyGroups.flatMap((group) => group.items.map((item) => item.name)),
    );
    await summary.press('Enter');
    await expect(summary).toHaveAccessibleName(t.ecosystem.expand);
    await expect(dialog).not.toBeVisible();
  });

test('extruded sectors keep their walls, hit areas and labels together', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto('/pt/#skills');
  const pieces = page.locator('.wheel-piece');
  await expect(pieces).toHaveCount(6);

  for (const [index, piece] of (await pieces.all()).entries()) {
    await expect(piece.locator('.wheel-wall')).toHaveCount(4);
    await expect(piece.locator('.wheel-sector > g')).toHaveAttribute(
      'clip-path',
      /^url\(#wheel-cap-/,
    );
    const point = await piece.evaluate((el) => {
      const surface = el.querySelector<SVGPathElement>('.wheel-surface')!;
      const walls = [...el.querySelectorAll<SVGPathElement>('.wheel-wall:not([visibility])')];
      if (!walls.length || walls.some((wall) => wall.getBBox().height < 29)) return null;
      const box = surface.getBBox();
      for (let y = box.y + 8; y < box.y + box.height; y += 8) {
        for (let x = box.x + 8; x < box.x + box.width; x += 8) {
          const local = new DOMPoint(x, y);
          if (!surface.isPointInFill(local)) continue;
          const hit = local.matrixTransform(surface.getScreenCTM()!);
          if (document.elementFromPoint(hit.x, hit.y) === surface) return { x: hit.x, y: hit.y };
        }
      }
      return null;
    });
    expect(point).not.toBeNull();
    await page.mouse.click(point!.x, point!.y);
    await expect(page.locator('.competency-wheel')).toHaveAttribute('data-active', String(index));
  }

  const measured = await page.locator('.wheel-piece[data-state="active"]').evaluate((el) => {
    const wheel = el.closest<HTMLElement>('.competency-wheel')!;
    const parts = ['.wheel-wall:not([visibility])', '.wheel-surface', '.wheel-label'];
    const positions = () =>
      parts.map((selector) => el.querySelector(selector)!.getBoundingClientRect().top);
    const before = positions();
    wheel.removeAttribute('data-manual');
    wheel.style.setProperty('--lift', '-9px');
    return positions().map((y, index) => y - before[index]);
  });
  for (const delta of measured) expect(delta).toBeCloseTo(-9, 1);
});

test('automatic clockwise cycle, transient geometry and pause · desktop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.clock.install();
  await page.goto('/pt/');
  const wheel = page.locator('.competency-wheel');
  await wheel.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(
    () =>
      Number(
        getComputedStyle(document.querySelector('.competency-wheel')!).getPropertyValue(
          '--wheel-emphasis',
        ),
      ) > 0,
  );
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
  await page.clock.runFor(1000);
  const panel = page.locator('.atlas-highlight:visible');
  const measure = () =>
    page.locator('#skills').evaluate((el) =>
      [
        ...el.querySelectorAll(
          '.competency-wheel,.atlas-highlights,#technology-ecosystem,.atlas-highlight[data-current="true"] .atlas-highlight-cards button',
        ),
      ].map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height];
      }),
    );
  const baseline = await measure();
  await page.mouse.move(700, 350);
  const pose = () =>
    wheel.evaluate((el) => {
      const active = el.querySelector('.wheel-piece[data-state="active"] .wheel-cap-layer')!;
      const style = getComputedStyle(active);
      return [getComputedStyle(el).getPropertyValue('--fill-offset'), style.translate, style.scale];
    });
  const paused = await pose();
  await page.clock.runFor(8200);
  expect(await pose()).toEqual(paused);
  await page.mouse.move(0, 0);
  await page.clock.runFor(2300);
  for (let i = 1; i <= 5; i++) {
    await expect(wheel).toHaveAttribute('data-active', String(i));
    await expect(panel.getByRole('heading')).toHaveText(atlas.pt.pillars[i].title);
    await page.clock.runFor(320);
    expect(await measure()).toEqual(baseline);
    await page.clock.runFor(700);
    const emphasis = await wheel.evaluate((el) => {
      const active = el.querySelector('.wheel-piece[data-state="active"]')!;
      const cap = active.querySelector('.wheel-cap-layer')!;
      const selected = getComputedStyle(cap);
      const [x, y] = selected.translate.split(' ').map(parseFloat);
      const radialX = Number(selected.getPropertyValue('--radial-x'));
      const radialY = Number(selected.getPropertyValue('--radial-y'));
      const lift = parseFloat(selected.getPropertyValue('--lift'));
      return {
        movement: x * radialX + (y - lift) * radialY,
        scale: Number(selected.scale),
        depth: Number(getComputedStyle(active.querySelector('.wheel-wall-layer')!).zIndex),
        capOrder: Number(selected.zIndex),
        shadow: getComputedStyle(active.querySelector('.wheel-shadow')!).filter,
      };
    });
    expect(emphasis.movement).toBeGreaterThan(15);
    expect(emphasis.scale).toBeCloseTo(1.034, 3);
    expect(emphasis.depth).toBeLessThan(emphasis.capOrder);
    expect(emphasis.shadow).not.toBe('none');
    expect(await measure()).toEqual(baseline);
    await page.clock.runFor(1980);
  }
  await expect(wheel).toHaveAttribute('data-complete', 'true');
  await page.clock.runFor(2000);
  await expect(wheel).toHaveAttribute('data-active', '0');
  for (let i = 1; i <= 5; i++) {
    await page.clock.runFor(3000);
    await expect(wheel).toHaveAttribute('data-active', String(i));
    await expect(panel.getByRole('heading')).toHaveText(atlas.pt.pillars[i].title);
  }
  await page.clock.runFor(5000);
  await expect(wheel).toHaveAttribute('data-active', '0');
});

test('three cycles finish each fill as the return starts and keep the cards in phase', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.clock.install();
  await page.goto('/pt/');
  const wheel = page.locator('.competency-wheel');
  await wheel.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(
    () =>
      Number(
        getComputedStyle(document.querySelector('.competency-wheel')!).getPropertyValue(
          '--wheel-emphasis',
        ),
      ) > 0,
  );

  type Sample = {
    index: number;
    time: number;
    old: number;
    incoming: number;
    title: string;
    sameGeometry: boolean;
  };
  type FillFrame = { index: number; offset: number; emphasis: number; time: number };
  await wheel.evaluate((el: HTMLElement) => {
    let previous = Number(el.dataset.active);
    const surfaces = [...el.querySelectorAll('.wheel-surface')];
    const samples: Sample[] = [];
    const presentation = el.closest<HTMLElement>('.atlas-interactive')!;
    const frames: FillFrame[] = [];
    let recording = true;
    function record(time: number) {
      frames.push({
        index: Number(el.dataset.active),
        offset: Number(presentation.style.getPropertyValue('--fill-offset')),
        emphasis: Number(presentation.style.getPropertyValue('--wheel-emphasis')),
        time,
      });
      if (recording) requestAnimationFrame(record);
    }
    requestAnimationFrame(record);
    const observer = new MutationObserver(() => {
      const index = Number(el.dataset.active);
      const outgoing = el.querySelectorAll<HTMLElement>('.wheel-piece')[previous];
      previous = index;
      requestAnimationFrame(() =>
        requestAnimationFrame((time) => {
          samples.push({
            index,
            time,
            old: Number(outgoing.style.getPropertyValue('--return-emphasis')),
            incoming: Number(getComputedStyle(el).getPropertyValue('--wheel-emphasis')),
            title: document.querySelector('.atlas-highlight[data-current="true"] h3')!.textContent!,
            sameGeometry: surfaces.every(
              (surface, i) => surface === el.querySelectorAll('.wheel-surface')[i],
            ),
          });
          if (samples.length === 18) {
            observer.disconnect();
            recording = false;
            el.dataset.fillFrames = JSON.stringify(frames);
            el.dataset.transitionSamples = JSON.stringify(samples);
          }
        }),
      );
    });
    observer.observe(el, { attributes: true, attributeFilter: ['data-active'] });
  });
  await page.clock.runFor(61000);
  const samples = JSON.parse(
    (await wheel.getAttribute('data-transition-samples')) ?? '[]',
  ) as Sample[];
  expect(samples.map(({ index }) => index)).toEqual(
    Array.from({ length: 18 }, (_, i) => (i + 1) % 6),
  );
  for (const sample of samples) {
    // The sixth return has already finished during the complete-ring hold.
    if (sample.index === 0) expect(sample.old).toBe(0);
    else expect(sample.old).toBeGreaterThan(0);
    expect(sample.incoming).toBeGreaterThan(0);
    expect(sample.title).toBe(atlas.pt.pillars[sample.index].title);
    expect(sample.sameGeometry).toBe(true);
  }
  for (let i = 1; i < samples.length; i++) {
    const expected = samples[i].index === 0 ? 5000 : 3000;
    expect(Math.abs(samples[i].time - samples[i - 1].time - expected)).toBeLessThanOrEqual(32);
  }
  const frames = JSON.parse((await wheel.getAttribute('data-fill-frames')) ?? '[]') as FillFrame[];
  const completions = frames.flatMap((frame, i) =>
    frame.offset === 0 && frames[i - 1]?.offset > 0 && frame.index === frames[i - 1].index
      ? [i]
      : [],
  );
  expect(completions.map((i) => frames[i].index)).toEqual(
    Array.from({ length: 18 }, (_, i) => i % 6),
  );
  for (const i of completions) {
    const before = frames[i - 1];
    const filled = frames[i];
    const after = frames[i + 1];
    expect(before.emphasis).toBe(1);
    expect(after.index).toBe(filled.index);
    expect(after.offset).toBe(0);
    expect(after.emphasis).toBeLessThan(filled.emphasis);
    const midFill = frames.find((frame) => frame.time >= filled.time - 1080);
    expect(midFill?.index).toBe(filled.index);
    expect(midFill?.offset).toBeGreaterThan(0.4);
    expect(midFill?.offset).toBeLessThan(0.5);
  }
});

test('manual handoffs settle on the last selection and restart that pillar after hover', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.clock.install();
  await page.goto('/pt/');
  const wheel = page.locator('.competency-wheel');
  await wheel.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(
    () =>
      Number(
        getComputedStyle(document.querySelector('.competency-wheel')!).getPropertyValue(
          '--wheel-emphasis',
        ),
      ) > 0,
  );
  await page.clock.runFor(1400);
  const ringBounds = (await wheel.boundingBox())!;
  await page.mouse.move(
    ringBounds.x + ringBounds.width - 35,
    ringBounds.y + ringBounds.height * 0.495,
  );
  await wheel
    .locator('.wheel-cap-layer')
    .first()
    .dispatchEvent('pointerleave', { pointerType: 'mouse' });
  const settledBefore = await wheel.evaluate((el) => el.getAttribute('data-active'));
  await page.clock.runFor(8000);
  await expect(wheel).toHaveAttribute('data-active', settledBefore!);
  const buttons = wheel.locator('.wheel-label button');
  await buttons.nth(2).click({ force: true });
  await page.clock.runFor(180);
  const phase = () =>
    wheel.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--card-phase')));
  const beforeRepeat = await phase();
  await buttons.nth(2).click({ force: true });
  expect(await phase()).toBeGreaterThanOrEqual(beforeRepeat);
  await buttons.nth(4).click({ force: true });
  await page.clock.runFor(80);
  await buttons.nth(3).click({ force: true });
  await page.clock.runFor(600);
  await expect(wheel).toHaveAttribute('data-active', '3');
  await expect(wheel.locator('.wheel-piece[data-state="active"] .wheel-cap-layer')).toHaveCSS(
    'scale',
    '1.034',
  );
  const returned = await wheel
    .locator('.wheel-piece:not([data-state="active"]) .wheel-cap-layer')
    .evaluateAll((pieces) => pieces.map((piece) => getComputedStyle(piece).scale));
  expect(returned).toEqual(Array(5).fill('1'));
  const panel = page.locator('.atlas-highlight:visible');
  await expect(panel.getByRole('heading')).toHaveText(atlas.pt.pillars[3].title);
  await expect(panel.locator('.atlas-highlight-cards strong')).toHaveText(
    highlights[3].map((i) => atlas.pt.pillars[3].skills[i].name),
  );
  await page.clock.runFor(9000);
  await expect(wheel).toHaveAttribute('data-active', '3');
  await page.mouse.move(0, 0);
  await page.clock.runFor(2650);
  await expect(wheel).toHaveAttribute('data-active', '3');
  await page.clock.runFor(550);
  await expect(wheel).toHaveAttribute('data-active', '4');
  await expect(panel.getByRole('heading')).toHaveText(atlas.pt.pillars[4].title);
  const card = panel.locator('.atlas-highlight-cards button').first();
  await card.click();
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
  await page.mouse.move(0, 0);
  await page.clock.runFor(3000);
  await expect(wheel).toHaveAttribute('data-active', '5');
});

test('the projected caps hide neighboring walls throughout extraction and return', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto('/pt/');
  const wheel = page.locator('.competency-wheel');
  await wheel.scrollIntoViewIfNeeded();
  const counts = await wheel.evaluate((element) => {
    const root = element as HTMLElement;
    const pieces = [...root.querySelectorAll<HTMLElement>('.wheel-piece')];
    const caps = pieces.map((piece) => piece.querySelector<SVGPathElement>('.wheel-surface')!);
    const walls = pieces.flatMap((piece, index) =>
      [...piece.querySelectorAll<SVGPathElement>('.wheel-wall:not([visibility])')].map((wall) => ({
        wall,
        owner: index,
      })),
    );
    const strengths = [0, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25, 0];
    let overlaps = 0;
    let uncovered = 0;
    let intersectingCaps = 0;
    // Hit testing rounds to the display pixel. Exclude antialiased boundary samples.
    const inset = [
      [-0.6, 0],
      [0.6, 0],
      [0, -0.6],
      [0, 0.6],
    ];
    const inside = (cap: SVGPathElement, inverse: DOMMatrix, p: DOMPoint) =>
      inset.every(([x, y]) =>
        cap.isPointInFill(new DOMPoint(p.x + x, p.y + y).matrixTransform(inverse)),
      );
    delete root.dataset.complete;
    for (let active = 0; active < pieces.length; active++) {
      pieces.forEach((piece, index) => {
        piece.dataset.state = index === active ? 'active' : 'built';
      });
      for (const strength of strengths) {
        root.style.setProperty('--wheel-emphasis', String(strength));
        root.style.setProperty('--lift', `${-10 * strength}px`);
        const capAreas = caps.map((cap) => ({
          cap,
          inverse: cap.getScreenCTM()!.inverse(),
          bounds: cap.getBoundingClientRect(),
        }));
        for (const { wall, owner } of walls) {
          const matrix = wall.getScreenCTM()!;
          const box = wall.getBBox();
          const capMatrix = capAreas[owner].inverse;
          for (let x = box.x + 2; x < box.x + box.width; x += 9) {
            for (let y = box.y + 2; y < box.y + box.height; y += 7) {
              const local = new DOMPoint(x, y);
              if (!wall.isPointInFill(local)) continue;
              const p = local.matrixTransform(matrix);
              for (const [index, area] of capAreas.entries()) {
                if (
                  index === owner ||
                  p.x <= area.bounds.left ||
                  p.x >= area.bounds.right ||
                  p.y <= area.bounds.top ||
                  p.y >= area.bounds.bottom ||
                  !inside(area.cap, area.inverse, p)
                )
                  continue;
                overlaps++;
                if (inside(caps[owner], capMatrix, p)) intersectingCaps++;
                if (document.elementFromPoint(p.x, p.y) === wall) uncovered++;
              }
            }
          }
        }
      }
    }
    return { overlaps, uncovered, intersectingCaps };
  });
  expect(counts.overlaps).toBeGreaterThan(0);
  expect(counts.uncovered).toBe(0);
  expect(counts.intersectingCaps).toBe(0);
});

test('complete competency and technology reading in pre-rendered HTML', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const lang of languages) {
    await page.goto('http://127.0.0.1:4176/' + lang + '/');
    const section = page.locator('#skills');
    const skills = section.locator('.atlas-fallback summary:visible');
    await expect(skills).toHaveCount(24);
    await section.locator('.tech-repertoire summary').click();
    await expect(section.locator('.tech-repertoire li:visible')).toHaveCount(71);
    for (const summary of await skills.all()) {
      await summary.click();
      await expect(summary.locator('..').locator('p').first()).toBeVisible();
    }
  }
  await context.close();
});
