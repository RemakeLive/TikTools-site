// Intrusive proof-of-output replay only. The 32 cells encode a 12-bit pose ID
// plus a 4-bit prefix. Every bit has complementary white and black cells.
// Mark the actual destination in the same task, never an independent DOM layer.
import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

function install(source) {
  const canvas = document.querySelector(window.markedRun ? '#stage canvas' : '.story-stage canvas');
  const scratch = source === 'bitmap' ? new OffscreenCanvas(1, 1) : null;
  const ctx = scratch ? scratch.getContext('2d') : canvas.getContext(source === 'visible-gl' ? 'webgl2' : source === 'visible-webgpu' ? 'webgpu' : '2d');
  let device;
  if (source === 'visible-webgpu') {
    const config = ctx.getConfiguration();
    ctx.configure({ ...config, usage: config.usage | GPUTextureUsage.COPY_DST });
    device = config.device;
  }
  const black = new Float32Array([0, 0, 0, 1]);
  const white = new Float32Array([1, 1, 1, 1]);
  const draw = item => {
    if (item.id >= 4096) throw Error('Marker ID overflow');
    const { width, height } = canvas;
    const pitch = Math.max(2, Math.round(8 * width / canvas.clientWidth));
    const w = pitch * 32, h = Math.max(4, Math.round(18 * height / canvas.clientHeight));
    const x = Math.round((width - w) / 2), y = Math.round(height * .18);
    const rect = canvas.getBoundingClientRect();
    item.tag = [(rect.x + (x + pitch / 2) * rect.width / width), rect.y + (y + h / 2) * rect.height / height, pitch * rect.width / width];
    const bit = i => (((0xa000 | item.id) >> (15 - (i >> 1))) ^ i) & 1;
    if (source === 'visible-gl') {
      // Both direct WebGL paths finish on the default framebuffer with the
      // scissor disabled. Its origin is the lower left.
      ctx.enable(ctx.SCISSOR_TEST);
      for (let i = 0; i < 32; i++) {
        ctx.scissor(x + pitch * i, height - y - h, pitch, h);
        ctx.clearBufferfv(ctx.COLOR, 0, bit(i) ? white : black);
      }
      ctx.disable(ctx.SCISSOR_TEST);
    } else if (device) {
      const pixels = new Uint32Array(w * h);
      for (let i = 0; i < 32; i++) pixels.fill(bit(i) ? 0xffffffff : 0xff000000, i * pitch, (i + 1) * pitch);
      for (let i = 1; i < h; i++) pixels.copyWithin(i * w, 0, w);
      device.queue.writeTexture({ texture: ctx.getCurrentTexture(), origin: [x, y] }, pixels, { bytesPerRow: w * 4 }, [w, h]);
    } else {
      ctx.save();
      ctx.resetTransform();
      for (let i = 0; i < 32; i++) {
        ctx.fillStyle = bit(i) ? 'white' : 'black';
        ctx.fillRect(x + pitch * i, y, pitch, h);
      }
      ctx.restore();
    }
    item.marked = performance.now();
  };
  if (!scratch) {
    window.markPose = draw;
    return;
  }
  // bitmaprenderer consumes its ImageBitmap. Only in this diagnostic pass,
  // insert a marked blit immediately before the actual transfer. This costs
  // an extra copy, so compare IDs, never the speed of the tagged transfer.
  const destination = canvas.getContext('bitmaprenderer');
  const transfer = destination.transferFromImageBitmap.bind(destination);
  destination.transferFromImageBitmap = image => {
    const item = window.poseRecords.findLast(p => p.accepted !== undefined &&
      p.submitted === undefined && p.canceled === undefined);
    if (!item || image.width !== canvas.width || image.height !== canvas.height) throw Error('Unmatched worker image');
    if (scratch.width !== image.width) scratch.width = image.width;
    if (scratch.height !== image.height) scratch.height = image.height;
    ctx.drawImage(image, 0, 0);
    draw(item);
    transfer(scratch.transferToImageBitmap());
  };
}

// Pillow is already used for the cold-frame classifier. Decode after timing,
// require a complete prefixed Manchester code and the recorded pose's pitch.
const decode = String.raw`
from PIL import Image
from io import BytesIO
import json,base64,sys
j=json.load(sys.stdin)
poses={p["id"]:p for p in j["poses"] if "tag" in p}
tags={tuple(p["tag"]) for p in poses.values()}
out=[]
for frame in j["frames"]:
    img=Image.open(BytesIO(base64.b64decode(frame["data"]))).convert("L")
    sx=img.width/j["width"]
    sy=img.height/j["height"]
    for tag in tags:
        x,y,pitch=tag
        if not (0<=x and x+31*pitch<j["width"] and 0<=y<j["height"]): continue
        row=[img.getpixel((int((x+i*pitch)*sx),int(y*sy))) for i in range(32)]
        if any(min(a,b)>65 or max(a,b)<190 for a,b in zip(row[::2],row[1::2])):continue
        code=int(''.join('1' if n>127 else '0' for n in row[::2]),2)
        p=poses.get(code&4095)
        if (code>>12)!=10 or not p or tuple(p["tag"])!=tag:continue
        out.append({"frame":frame["index"],"id":p["id"],"at":frame["at"],"age":frame["at"]-p["offered"],"afterSubmit":frame["at"]-p["submitted"]})
        break
print(json.dumps(out))
`;

export async function markers(page, session, viewport, duration, source, out, id) {
  await page.evaluate(() => scrollTo({ top: stops[0], behavior: 'instant' }));
  await page.waitForFunction(() => restState()?.verified && Math.abs(restState().target) < .01, undefined, { timeout: 60000 });
  return stageMarkers(page, session, viewport, duration, source, out, id);
}

export async function stageMarkers(page, session, viewport, duration, source, out, id, fixed = 0) {
  await page.evaluate(install, source);
  const frames = [];
  const origin = await page.evaluate(() => performance.timeOrigin);
  const receive = ({ sessionId, data, metadata }) => {
    void session.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (metadata.timestamp) frames.push({ index: frames.length, at: 1000 * metadata.timestamp - origin, data });
  };
  session.on('Page.screencastFrame', receive);
  await session.send('Page.startScreencast', { format: 'jpeg', quality: 91, everyNthFrame: 1,
    maxWidth: viewport.width, maxHeight: viewport.height });
  const { start, end } = await page.evaluate(async ([duration, fixed]) => {
    const start = performance.now();
    if (window.markedRun) {
      window.poseRecords = [];
      while (true) {
        await new Promise(requestAnimationFrame);
        const offered = performance.now();
        if (poseRecords.length >= fixed) break;
        const pose = { id: poseRecords.length + 1, offered };
        pose.target = await window.markedRun(pose.id - 1);
        pose.submitted = performance.now();
        markPose(pose);
        poseRecords.push(pose);
      }
      await window.markedEnd();
      return { start, end: performance.now() };
    }
    while (true) {
      await new Promise(requestAnimationFrame);
      const t = Math.min(1, (performance.now() - start) / duration) * 5;
      const i = Math.min(4, Math.floor(t));
      scrollTo({ top: stops[i] + (stops[i + 1] - stops[i]) * (t - i), behavior: 'instant' });
      if (t === 5) break;
    }
    return { start, end: performance.now() };
  }, [duration, fixed]);
  // Allow the last completed pose to reach the sampled compositor. This
  // diagnostic has a fixed pose count. Never use its duration for throughput.
  if (fixed) duration = end - start + 500;
  await page.waitForTimeout(800);
  await session.send('Page.stopScreencast');
  session.off('Page.screencastFrame', receive);
  const poses = await page.evaluate(() => {
    delete window.markPose;
    return poseRecords.filter(p => p.tag);
  });
  const proc = spawnSync('python3', ['-c', decode], { input: JSON.stringify({ poses, frames, ...viewport }), encoding: 'utf8', maxBuffer: 128 << 20 });
  if (proc.status !== 0) throw Error(proc.stderr || 'Could not read compositor samples');
  const observations = JSON.parse(proc.stdout).sort((a, b) => a.at - b.at);
  const within = t => t >= start && t < start + duration;
  const eligible = new Set(poses.filter(p => within(p.offered) && within(p.submitted) && within(p.marked)).map(p => p.id));
  const first = new Map();
  for (const item of observations) {
    if (eligible.has(item.id) && within(item.at) && item.afterSubmit >= 0 && !first.has(item.id)) first.set(item.id, item);
  }
  const fresh = [...first.values()];
  const ages = fresh.map(item => item.age).sort((a, b) => a - b);
  const evidence = { id, source, extraBitmapBlit: source === 'bitmap', method: 'Intrusive replay, sampled compositor frames. No physical display or scanout timing.',
    start, end, duration, fixed, samples: frames.filter(f => within(f.at)).length, marked: eligible.size,
    outOfOrderTimes: observations.filter(p => p.afterSubmit < 0).length,
    distinct: fresh.length, offerToFirstSample: [.5, .95, .99].map(q => ages[Math.ceil(q * ages.length) - 1] ?? null),
    poses, observations, viewport, receipt: frames.map(({ index, at }) => ({ index, at })) };
  for (const item of new Set([fresh[0], fresh[Math.floor(fresh.length / 2)], fresh.at(-1)])) {
    if (item) await writeFile(join(out, id + '-sample-' + item.frame + '.jpg'), Buffer.from(frames[item.frame].data, 'base64'));
  }
  await writeFile(join(out, id + '-markers.json'), JSON.stringify(evidence, null, 2));
  if (!fresh.length) throw Error('No visible markers sampled');
}
