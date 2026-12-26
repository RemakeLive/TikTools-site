// Observe adapter strings the landing already queries. No new contexts,
// gl.getParameter round trips or device requests during a measurement.
export function observeAdapter() {
  if (window !== top) return;
  window.stageAdapters = [];
  const gl = WebGL2RenderingContext.prototype;
  const original = gl.getParameter;
  gl.getParameter = function (key) {
    const value = original.call(this, key);
    if ((key === this.RENDERER || key === 0x9246) && value && !stageAdapters.includes(value)) stageAdapters.push(value);
    return value;
  };
}
