// Test-only public bundle hook. Install after the real Studio has opened and
// before the measured scroll. No changes to either build or renderer inputs.
export async function traceStage() {
  const path = performance.getEntriesByType('resource').find(e => /\/studio-[^/]+\.js$/.test(e.name))?.name;
  if (!path) throw Error('Missing Studio chunk');
  const { openStudio } = await import(path);
  const studio = await openStudio(() => {});
  if (!studio || typeof studio.paint !== 'function') throw Error('Missing Studio.paint');
  const renderer = studio.renderer;
  window.restState = () => {
    const slot = [...studio.slots.values()].find(slot => slot.canvas.parentElement?.classList.contains('story-stage'));
    if (!slot) return null;
    const { target, seen } = slot.scene;
    const atTarget = Math.abs(target - seen) < .0005;
    const idle = !slot.pending && !slot.dirty && !slot.active;
    const restored = slot.quality === undefined && slot.canvas.width === (slot.width ?? slot.canvas.width) &&
      slot.canvas.height === (slot.height ?? slot.canvas.height);
    return { target, seen, idle, restored, atTarget, verified: idle && restored && atTarget };
  };
  const records = window.poseRecords = [];
  let active;
  const now = () => performance.now();
  const paint = studio.paint;
  studio.paint = function (slot) {
    if (!slot.canvas.parentElement?.classList.contains('story-stage')) return paint.call(this, slot);
    const previous = active;
    const item = active = {
      id: records.length, offered: now(), target: slot.scene.target, seen: slot.scene.seen,
      width: slot.width ?? slot.canvas.width, height: slot.height ?? slot.canvas.height,
    };
    records.push(item);
    try {
      return paint.call(this, slot);
    } catch (error) {
      item.canceled = now();
      item.reason = 'paint failed';
      throw error;
    } finally {
      active = previous;
    }
  };
  function submitted(item) {
    item.submitted = now();
    item.age = item.submitted - item.offered;
  }
  if (!renderer.submit) {
    // The published implementation invokes render followed by present in
    // the same task. The copy's return is not proof of compositor delivery.
    const render = renderer.render, present = renderer.present;
    renderer.render = function (...args) {
      if (active) active.accepted = now();
      return render.apply(this, args);
    };
    renderer.present = function (...args) {
      const result = present.apply(this, args);
      if (active) submitted(active);
      return result;
    };
    return;
  }
  const submit = renderer.submit;
  renderer.submit = function (...args) {
    const item = active;
    if (!item) return submit.apply(this, args);
    const present = args.at(-1);
    args[args.length - 1] = fn => {
      const result = present((...paintArgs) => {
        const painted = fn(...paintArgs);
        submitted(item);
        return painted;
      });
      if (item.submitted === undefined) {
        item.canceled = now();
        item.reason = 'superseded or hidden';
      }
      return result;
    };
    item.accepted = now();
    const cancel = submit.apply(this, args);
    if (!cancel) return;
    return () => {
      if (item.submitted === undefined) {
        item.canceled = now();
        item.reason = 'canceled before response';
      }
      cancel();
    };
  };
}

export function summarizePoses(records, end) {
  const submitted = records.filter(p => p.submitted !== undefined && p.submitted <= end);
  const byAge = submitted.map(p => p.age).sort((a, b) => a - b);
  const accepted = records.filter(p => p.accepted !== undefined && p.accepted <= end).length;
  const canceled = records.filter(p => p.canceled !== undefined && p.canceled <= end).length;
  return {
    offered: records.length, accepted, canceled, submitted: submitted.length,
    pending: records.length - canceled - submitted.length,
    age: [.5, .95, .99].map(q => byAge[Math.ceil(byAge.length * q) - 1] ?? null),
  };
}
