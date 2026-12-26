// Separate, untimed ID pass. Replay only opaque color geometry on an RGBA8
// target with one sample at the center. Using the actual VAOs preserves
// packed offsets, culled indices and GPU-generated instance transforms.
// The floor, depth seeds, glass, MSAA edge samples and FXAA are excluded.
import { solidVertex } from '@stage/engine/shaders.ts';

export function coverage(bytes, submitted) {
  const ids = new Uint8Array(submitted + 1);
  let pixels = 0, covered = 0;
  for (let i = 0; i < bytes.length; i += 4) {
    const id = bytes[i] + (bytes[i + 1] << 8) + (bytes[i + 2] << 16);
    if (!id) continue;
    if (id > submitted) throw Error('Invalid visibility ID');
    if (!ids[id]) { covered++; ids[id] = 1; }
    pixels++;
  }
  return { samples: 1, submitted, covered, pixels };
}

export function visibility(gl, width, height, page) {
  const program = gl.createProgram();
  const id = 'flat out highp int instanceId;';
  const vertex = solidVertex.replace('void main() {', `
    ${id}
    uniform int u_first;
    layout(location=8) in float idLo;
    layout(location=9) in float idHi;
    void main() {
      instanceId = u_first + gl_InstanceID + int(idLo) + int(idHi) * 256;`);
  const fragment = `#version 300 es
    precision highp float;
    precision highp int;
    flat in int instanceId;
    out vec4 color;
    void main() {
      color = vec4(ivec4(instanceId & 255, (instanceId >> 8) & 255, instanceId >> 16, 255)) / 255.;
    }`;
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const first = gl.getUniformLocation(program, 'u_first');
  const fbo = gl.createFramebuffer();
  const previous = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo);
  for (const [attachment, format] of [[gl.COLOR_ATTACHMENT0, gl.RGBA8], [gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24]]) {
    const rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, format, width, height);
    gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER, attachment, gl.RENDERBUFFER, rb);
  }
  if (gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('ID framebuffer incomplete');
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, previous);
  const bytes = new Uint8Array(width * height * 4);
  return async draw => {
    const instanced = gl.drawElementsInstanced;
    const indexed = gl.drawElements;
    const dither = gl.isEnabled(gl.DITHER);
    const old = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.DEPTH, 0, [1]);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, old);
    let submitted = 0;
    const audit = (original, args, batch) => {
      original.apply(gl, args);
      if (gl.isEnabled(gl.POLYGON_OFFSET_FILL) || gl.isEnabled(gl.BLEND) ||
          !gl.getParameter(gl.COLOR_WRITEMASK)[0]) return;
      const active = gl.getParameter(gl.CURRENT_PROGRAM);
      const target = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      const uniform = name => gl.getUniform(active, gl.getUniformLocation(active, name));
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo);
      gl.disable(gl.DITHER);
      gl.useProgram(program);
      gl.uniform1i(first, 1 + submitted);
      for (const name of ['u_min', 'u_size']) gl.uniform3fv(gl.getUniformLocation(program, name), uniform(name));
      gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_viewProjection'), false, uniform('u_viewProjection'));
      if (batch) {
        const bound = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));
        const stride = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_STRIDE);
        gl.vertexAttribPointer(8, 1, gl.UNSIGNED_BYTE, false, stride, 11);
        gl.vertexAttribPointer(9, 1, gl.UNSIGNED_BYTE, false, stride, 15);
        gl.enableVertexAttribArray(8);
        gl.enableVertexAttribArray(9);
        gl.bindBuffer(gl.ARRAY_BUFFER, bound);
      }
      original.apply(gl, args);
      submitted += batch ? batch.instances : args[4];
      if (batch) {
        gl.disableVertexAttribArray(8);
        gl.disableVertexAttribArray(9);
      }
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target);
      if (dither) gl.enable(gl.DITHER);
      gl.useProgram(active);
    };
    gl.drawElementsInstanced = (...args) => audit(instanced, args);
    gl.drawElements = (...args) => audit(indexed, args, page?.());
    try {
      await draw();
      const read = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, read);
      if (gl.getError() !== gl.NO_ERROR || !submitted) throw Error('Visibility audit failed');
      return coverage(bytes, submitted);
    } finally {
      gl.drawElementsInstanced = instanced;
      gl.drawElements = indexed;
    }
  };
}
