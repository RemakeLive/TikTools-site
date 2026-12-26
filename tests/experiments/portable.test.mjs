import { expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dir, '../..');
test('portable ESM decodes the bundled model and constructs a conservative opaque batch without Vue or a DOM', async () => {
  const out = mkdtempSync(join(tmpdir(), 'portable-stage-'));
  try {
    execFileSync(process.execPath, [join(root, 'experiments/hardware/build.mjs'), out]);
    const mod = await import(pathToFileURL(join(out, 'stage.mjs')).href);
    expect(mod.createStage).toBeFunction();
    expect(mod.Renderer).toBeFunction();
    expect(mod.LabelAtlas).toBeFunction();
    expect(mod.MAX_LABELS).toBe(16);
    expect(mod.swiftOptions.fragment).toBeFunction();
    expect(mod.packetOptions.filter).toBeFunction();
    expect(mod.leanOptions.fragment).toBe(mod.projectedFragment);
    expect(mod.leanOptions.filter).toBeFunction();
    expect(mod.leanOptions.shadowWork).toBe(true);
    expect(mod.leanOptions.colorWork).toBe(true);
    expect(mod.shadedOptions).toEqual({ ...mod.leanOptions, colorWork: false });
    const machine = mod.decodePack(new Uint8Array(readFileSync(join(out, 'machine.raw'))).buffer);
    const config = { width: 544, height: 306, count: 1000, packed: true };
    const shot = mod.gridShot(config.width / config.height);
    const pack = mod.gridPack(machine, shot, config, { shadowSize: 512 });
    const { draws } = mod.grid({ machine: pack }, config).frame(17);
    expect(draws[0].packed.count).toBe(1000);
    expect(draws[0].mesh.count).toBe(180);
    expect(draws[0].packed.data.length).toBe(1000 * mod.STRIDE);

    for (const [width, height] of [[544, 306], [298, 323]]) {
      for (const count of [1, 1000, 5000, 10000, 10003]) for (const mixed of [false, true]) {
        const settings = { width, height, count, mixed, packed: true };
        const scene = mod.orbitGrid({ machine }, settings);
        const motion = scene.motion;
        expect(motion).toBeInstanceOf(mod.OrbitMotion);
        expect(motion.count).toBe(mixed ? Math.ceil(count / 4) : count);
        const reference = mod.grid({ machine }, settings).frame(17);
        const frame = scene.frame(17);
        expect(frame.target).toBe(reference.target);
        expect(frame.shot).toEqual(reference.shot);
        expect(frame.draws[0].motion).toBe(motion);
        expect(frame.draws[0].mesh).toBe(reference.draws[0].mesh);
        expect(frame.draws[0].mesh.count).toBe(360);
        expect(motion.phase).toBe(17 * .05);
        expect(scene.frame(111).draws).toBe(frame.draws);
        expect(motion.phase).toBe(111 * .05);
        motion.dispose();
      }
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
