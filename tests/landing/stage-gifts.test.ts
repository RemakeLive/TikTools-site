import { expect, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('each standalone Stage gift contains only local triangles and fits a quick template', async () => {
  const out = await mkdtemp(join(tmpdir(), 'stage-gifts-'));
  try {
    const pack = Bun.spawn([process.execPath, 'scripts/release/pack-stage-gifts.ts', out]);
    expect(await pack.exited).toBe(0);
    const gifts: Record<string, string> = await Bun.file(join(out, 'gifts.json')).json();
    expect(Object.keys(gifts).sort()).toEqual(['bubble', 'coin', 'heart', 'rose']);
    for (const encoded of Object.values(gifts)) {
      expect(encoded.length).toBeLessThan(48000);
      const bytes = gunzipSync(Buffer.from(encoded, 'base64'));
      const count = bytes.readUInt16LE(0);
      const start = 2 + 10 * count;
      expect(start).toBeLessThan(bytes.length);
      expect((bytes.length - start) % 6).toBe(0);
      let max = 0;
      for (let i = start; i < bytes.length; i += 2) max = Math.max(max, bytes.readUInt16LE(i));
      expect(max).toBeLessThan(count);
    }
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});
