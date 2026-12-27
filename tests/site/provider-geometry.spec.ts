import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`provider plugs, shared junction and travelling light stay aligned in ${theme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'no-preference' });
    await page.goto('landing/es/#providers');
    const deck = page.locator('.provider-deck');
    await page.evaluate(() => document.fonts.ready);
    const geometry = () => deck.evaluate(root => {
      const center = (element: Element) => {
        const box = element.getBoundingClientRect();
        return new DOMPoint(box.left + box.width / 2, box.top + box.height / 2);
      };
      const delta = (a: DOMPoint, b: DOMPoint) => Math.hypot(a.x - b.x, a.y - b.y);
      const at = (path: SVGPathElement, length: number) =>
        path.getPointAtLength(length).matrixTransform(path.getScreenCTM()!);
      const bridge = root.querySelector<SVGPathElement>('path.bridge')!;
      const cap = root.querySelector('.wire-joint')!;
      const hub = center(cap);
      const output = center(root.querySelector('.output-socket')!);
      const errors = [delta(at(bridge, 0), hub), delta(at(bridge, bridge.getTotalLength()), output)];
      const lights: string[] = [];
      for (const name of ['tiktok', 'twitch', 'sdk']) {
        const path = root.querySelector<SVGPathElement>('path.' + name)!;
        const jack = center(root.querySelector('.' + (name === 'sdk' ? 'expansion' : name) + ' .provider-jack')!);
        const size = path.getTotalLength();
        errors.push(delta(at(path, 0), jack), delta(at(path, size), hub));
        const bounds = root.getBoundingClientRect();
        for (let i = 0; i <= 20; i++) {
          const p = at(path, size * i / 20);
          if (Math.min(p.x - bounds.left, bounds.right - p.x, p.y - bounds.top, bounds.bottom - p.y) < 5) {
            throw new Error('Wire outline clipped: ' + name);
          }
        }
        const pulse = root.querySelector('.pulse.' + name);
        if (!pulse) continue;
        lights.push(name);
        const [animation] = pulse.getAnimations();
        if (!animation) continue;
        // Sample both bends and the shared lead using the real CSS animation clock.
        animation.pause();
        const timing = animation.effect!.getTiming();
        const length = size + bridge.getTotalLength();
        for (let i = 0; i <= 20; i++) {
          const fraction = i / 20;
          animation.currentTime = Number(timing.delay) + Number(timing.duration) * .22 * fraction;
          const distance = length * fraction;
          const expected = distance < size ? at(path, distance) : at(bridge, distance - size);
          errors.push(delta(center(pulse), expected));
        }
      }
      return { lights, worst: Math.max(...errors), gap: delta(hub, output) };
    });
    for (const width of [1366, 561, 560, 390, 320, 1024]) {
      await test.step(`${width}px`, async () => {
        await page.setViewportSize({ width, height: 844 });
        await page.mouse.move(0, 0);
        await deck.scrollIntoViewIfNeeded();
        await expect(deck.locator(width <= 560 ? '.down' : '.across')).toBeVisible();
        await expect(page.locator('.provider-console')).toHaveAttribute('data-running', 'true');
        await expect.poll(async () => (await geometry()).worst).toBeLessThan(.65);
        const { gap, lights } = await geometry();
        expect(gap).toBeGreaterThan(24);
        expect(lights).toEqual(['tiktok', 'twitch']);
      });
    }
    await deck.locator('a.tiktok').hover();
    await expect(deck.locator('.pulse.twitch')).toHaveCount(0);
    expect((await geometry()).worst).toBeLessThan(.65);
    await deck.locator('a.twitch').focus();
    await expect(deck.locator('.pulse.tiktok')).toHaveCount(0);
    expect((await geometry()).worst).toBeLessThan(.65);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.provider-console')).not.toHaveAttribute('data-running');
    expect((await geometry()).worst).toBeLessThan(.65);
  });
}
