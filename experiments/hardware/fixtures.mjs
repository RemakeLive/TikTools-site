import { Machine } from '@stage/machine.ts';
import { Shelf } from '@stage/shelf.ts';
import { Pit } from '@stage/pit.ts';
import { CoinStacks } from '@stage/coins.ts';
import { broadcast, cartridgeLabel } from '@stage/pictures.ts';
import { decodePack } from '@stage/engine/models.ts';

export async function models() {
  return Object.fromEntries(await Promise.all(['machine', 'gifts', 'shelf'].map(async name => {
    const response = await fetch(name + '.raw');
    if (!response.ok) throw Error(name + ' ' + response.status);
    return [name, decodePack(await response.arrayBuffer())];
  })));
}

export async function artwork() {
  const icon = async name => {
    const image = new Image();
    image.src = name + '.webp';
    await image.decode();
    return image;
  };
  const [rose, heart, faces] = await Promise.all([icon('rose'), icon('heart'), document.fonts.load('800 92px "Public Sans"')]);
  if (!faces.length) throw Error('Public Sans unavailable');
  return { rose, heart };
}

// Capture once before creating any context. Draws may point to mutable physics state.
export function record(packs, css, trajectory = false, pointer = false, art) {
  const pictures = [cartridgeLabel('brand', '#ffbf3a', 'TikTools'),
    broadcast({ name: 'ReMake', message: 'TikTools', icon: art.rose, count: 3, tone: ['#ff3f6b', '#5b1aa8'] })];
  const names = new Map(Object.entries(packs).map(([name, pack]) => [pack, name]));
  const frames = [];
  function capture(scene, target) {
    const { shot, draws } = scene.shoot(css);
    frames.push(structuredClone({ target, shot, draws: draws.map(({ mesh, pack, ...rest }) =>
      ({ mesh: mesh.name, pack: names.get(pack), ...rest })) }));
  }
  const { machine, gifts } = packs;
  const story = new Machine(machine, gifts);
  story.label = { texture: 0, ...Machine.labelMap };
  story.screen = { texture: 1, ...Machine.screenMap };
  story.resize(css);
  story.prepare(Infinity);
  if (trajectory || pointer) {
    // Run the same Machine, easing and collision clocks once at 60 Hz.
    // Take a sample every 12 updates, outside the API and GPU timers.
    function advance(name, count, input) {
      for (let i = 0; i < count * 12; i++) {
        input((i + 1) / (count * 12));
        story.update(1 / 60, false);
        if (i % 12 === 11) capture(story, name + '-' + Math.floor(i / 12));
      }
    }
    if (!pointer) {
      story.target = 0;
      story.jump();
      advance('scroll', 28, t => { story.target = t * 5.8; });
    }
    story.target = 2;
    story.jump();
    for (let i = 0; i < 120; i++) story.update(1 / 60, false);
    advance('pointer', 14, t => story.lean(Math.sin(t * Math.PI * 2) * .85, Math.cos(t * Math.PI * 2) * .6));
    if (pointer) return { frames, pictures };
    story.target = 6;
    story.jump();
    story.lean(0, 0);
    pictures.push(broadcast({ name: 'ReMake', message: 'TikTools', icon: art.heart, tone: ['#ff7a45', '#c9155f'] }));
    story.throw('heart', { bell: true, screen: true, coins: true, showAlert() {
      story.submittedScreen = { texture: 2, ...Machine.screenMap };
    } });
    advance('gift', 14, () => {});
    const lit = frames.slice(42).filter(frame => frame.draws.some(d => d.mesh === 'tv_screen' && d.picture?.texture === 2));
    if (!lit.length || !frames.slice(42).some(frame => frame.draws.some(d => d.mesh === 'coin' && d.instances.length))) {
      throw Error('Incomplete gift replay');
    }
    return { frames, pictures };
  }
  for (const target of [.7, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]) {
    story.target = target;
    story.jump();
    story.update(1 / 30, false);
    capture(story, target);
  }
  const coins = new CoinStacks(gifts, () => css.width < 900);
  coins.set(5, 5);
  coins.update(1 / 60, true);
  capture(coins, 'coins');
  const shelf = new Shelf(packs.shelf, ['#eeffee', '#eebbee', '#eeddee'].map(color => ({ color, label: 0 })));
  shelf.arrange([.25, .5, .75].map(x => ({ x: css.width * x, y: css.height * .3, width: css.width * .2 })));
  shelf.update(1 / 60, true);
  capture(shelf, 'shelf');
  const pit = new Pit(gifts, { seed: 9, floorColor: () => ({ x: 1, y: .3, z: .5 }) });
  pit.arrange(css, { floor: 0, size: 1, boxes: [], closed: true });
  pit.rain(Array.from({ length: 28 }, (_, i) => ['heart', 'coin', 'bubble', 'rose'][i % 4]), .05);
  for (let i = 0; i < 49; i++) pit.update(1 / 60, false);
  capture(pit, 'pit');
  return { frames, pictures };
}
