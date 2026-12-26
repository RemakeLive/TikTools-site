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
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
