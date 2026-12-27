import { FaceFilter } from './face.ts';
import {
  add, cross, normalize, orthographic, outside, product, through, times, vec, view,
  type Affine, type Camera, type Matrix, type Vec3,
} from './math.ts';
import { MAX_PIXELS } from './resolution.ts';
import { POSITION_STEPS, VERTEX_BYTES, type Mesh, type ModelPack } from './models.ts';
import { depthVertex, depthFragment, groundFragment, groundVertex, resolveFragment, resolveVertex, solidFragment, solidVertex } from './shaders.ts';

export type { Camera };

// The edge filter samples one row above each pixel. Defer the last row
// until its neighbor exists, except at the clamped top of the image.
export function resolvedRows(rendered: number, height: number): number {
  return rendered === height ? height : Math.max(0, rendered - 1);
}

export interface Light {
  key: Vec3;
  keyColor: Vec3;
  sky: Vec3;
  floor: Vec3;
  boxes: Vec3;
  exposure: number;
  softness: number;
  lantern?: { at: Vec3; color: Vec3; reach: number };
}

export interface Ground {
  y: number;
  color: Vec3;
  strength: number;
  center: Vec3;
  radius: number;
  foot?: [number, number, number, number];
  depth?: number;
}

export interface Shot {
  camera: Camera;
  light: Light;
  ground?: Ground;
  focus: { center: Vec3; radius: number };
}

export interface Instance {
  at: Affine;
  tint?: Vec3;
  glow?: number;
}

export interface Picture {
  texture: WebGLTexture;
  across: [number, number, number, number];
  upward: [number, number, number, number];
  area?: [number, number, number, number];
}

export interface Draw {
  pack: ModelPack;
  mesh: Mesh;
  instances: Instance[];
  picture?: Picture;
  glass?: boolean;
  casts?: boolean;
}

const INSTANCE_FLOATS = 16;
const COMPILE_WAIT = 4000;
const WHITE = vec(1, 1, 1);
const NOWHERE = vec();

class Program {
  readonly handle: WebGLProgram;
  private readonly places = new Map<string, WebGLUniformLocation | null>();

  constructor(private readonly gl: WebGL2RenderingContext, vertex: string, fragment: string) {
    this.handle = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('WebGL context lost');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(this.handle, shader);
    }
    gl.linkProgram(this.handle);
  }

  get ready(): boolean {
    const { gl, handle } = this;
    if (gl.getProgramParameter(handle, gl.LINK_STATUS)) return true;
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader));
    throw new Error([gl.getProgramInfoLog(handle), ...logs].filter(Boolean).join('\n'));
  }

  at(name: string): WebGLUniformLocation | null {
    let place = this.places.get(name);
    if (place === undefined) this.places.set(name, place = this.gl.getUniformLocation(this.handle, name));
    return place;
  }

  vector(name: string, { x, y, z }: Vec3): void {
    this.gl.uniform3f(this.at(name), x, y, z);
  }
}

interface Batch {
  first: number;
  count: number;
  shadowFirst: number;
  shadowCount: number;
}

/** Camera and light can see different subsets of the same mesh, in particular
 * falling coins. Pack just those instances, reusing the camera range when the
 * light sees exactly the same subset. Transparent instance order is stable. */
export class InstanceStream {
  data = new Float32Array(INSTANCE_FLOATS * 64);
  readonly batches: Batch[] = [];
  private readonly casters: Instance[] = [];

  fill(draws: Draw[], camera: Matrix, light: Matrix): number {
    const total = draws.reduce((sum, draw) => sum + draw.instances.length, 0);
    const needed = total * 2 * INSTANCE_FLOATS;
    if (this.data.length < needed) this.data = new Float32Array(needed * 2);
    const { casters, batches } = this;
    let count = 0;
    for (let i = 0; i < draws.length; i++) {
      const { mesh, glass, casts, instances } = draws[i]!;
      const batch = batches[i] ??= { first: 0, count: 0, shadowFirst: 0, shadowCount: 0 };
      batch.first = count;
      let same = true;
      for (const instance of instances) {
        const visible = !outside(camera, instance.at, mesh.min, mesh.size);
        const casting = !glass && casts !== false && !outside(light, instance.at, mesh.min, mesh.size);
        if (visible) this.write(count++, instance);
        if (casting) casters.push(instance);
        if (visible !== casting) same = false;
      }
      batch.count = count - batch.first;
      batch.shadowCount = casters.length;
      batch.shadowFirst = same ? batch.first : count;
      if (!same) for (const caster of casters) this.write(count++, caster);
      casters.length = 0;
    }
    return count * INSTANCE_FLOATS;
  }

  private write(index: number, { at: m, tint = WHITE, glow = 0 }: Instance): void {
    const o = index * INSTANCE_FLOATS;
    const data = this.data;
    data[o] = m.xx; data[o + 1] = m.xy; data[o + 2] = m.xz; data[o + 3] = m.x;
    data[o + 4] = m.yx; data[o + 5] = m.yy; data[o + 6] = m.yz; data[o + 7] = m.y;
    data[o + 8] = m.zx; data[o + 9] = m.zy; data[o + 10] = m.zz; data[o + 11] = m.z;
    data[o + 12] = tint.x; data[o + 13] = tint.y; data[o + 14] = tint.z; data[o + 15] = glow;
  }
}

function adapterName(gl: WebGL2RenderingContext): string {
  // Firefox already provides a sanitized renderer and deprecates the debug
  // extension. Only query it when the renderer is WebKit's generic placeholder.
  let name = gl.getParameter(gl.RENDERER);
  if (name === 'WebKit WebGL') {
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    if (debug) name = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  }
  return name;
}

export class Renderer {
  readonly canvas: HTMLCanvasElement | OffscreenCanvas;
  readonly sources = new WeakMap<WebGLTexture, HTMLCanvasElement>();
  readonly lightweight: boolean;
  private readonly gl: WebGL2RenderingContext;
  private readonly solid: Program;
  private readonly depth: Program;
  private readonly ground: Program;
  private readonly packs = new Map<ModelPack, { array: WebGLVertexArrayObject; indices: WebGLBuffer }>();
  private readonly faces?: FaceFilter;
  private motionMesh = false;
  private readonly instances: WebGLBuffer;
  private readonly corners: WebGLVertexArrayObject;
  private readonly shadowTarget: WebGLFramebuffer;
  private readonly shadowSize: number;
  private readonly blank: WebGLTexture;
  private readonly stream = new InstanceStream();
  private readonly multisampled: boolean;
  private readonly resolve?: Program;
  private readonly singleSample?: {
    target: WebGLFramebuffer;
    color: WebGLTexture;
    depth: WebGLRenderbuffer;
    width: number;
    height: number;
  };

  constructor(options: { detailed: boolean; onLost: () => void; canvas?: OffscreenCanvas }) {
    this.canvas = options.canvas ?? document.createElement('canvas');
    const preferred = this.canvas.getContext('webgl2', {
      alpha: true, antialias: true, preserveDrawingBuffer: !!options.canvas, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true,
    });
    // Some browsers reject the high-performance request even when they
    // can supply a usable default WebGL 2 context.
    const gl = preferred ?? this.canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: !!options.canvas });
    if (!gl) throw new Error('WebGL 2 unavailable');
    const adapter = adapterName(gl);
    this.lightweight = !preferred || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(adapter);
    // Only SwiftShader consistently paid back the CPU cost of projection
    // and index uploads on the live page. Leave native culling elsewhere.
    if (/swiftshader/i.test(adapter)) this.faces = new FaceFilter(gl);
    this.gl = gl;
    this.multisampled = !!gl.getContextAttributes()?.antialias;
    this.canvas.addEventListener('webglcontextlost', options.onLost, { once: true });
    const taps = this.lightweight ? 4 : options.detailed ? 14 : 8;
    this.solid = new Program(gl, solidVertex, solidFragment(taps));
    this.depth = new Program(gl, depthVertex, depthFragment);
    this.ground = new Program(gl, groundVertex, groundFragment(taps));
    // A software adapter can accept the high-performance context, including
    // MSAA. Rasterize the meshes once per pixel and smooth edges in one pass.
    if (this.lightweight) {
      this.resolve = new Program(gl, resolveVertex, resolveFragment);
      this.singleSample = {
        target: gl.createFramebuffer(), color: gl.createTexture(), depth: gl.createRenderbuffer(), width: 0, height: 0,
      };
    }
    this.instances = gl.createBuffer();
    this.corners = gl.createVertexArray();
    gl.bindVertexArray(this.corners);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    this.shadowSize = this.lightweight ? 512 : options.detailed ? 2048 : 1024;
    const map = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.shadowSize, this.shadowSize);
    for (const [name, value] of [
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
      // Filtering a depth comparison is implementation-defined in WebGL 2.
      // The disk filter in the shader handles soft shadows on every driver.
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
    this.shadowTarget = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.blank = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  }

  get lost(): boolean {
    return this.gl.isContextLost();
  }

  async compile(): Promise<void> {
    const { gl } = this;
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const programs = [this.solid, this.depth, this.ground];
    if (this.resolve) programs.push(this.resolve);
    // Privacy settings and some drivers never report completion. Asking for the
    // link status below waits for the compiler anyway.
    const deadline = performance.now() + COMPILE_WAIT;
    while (parallel && performance.now() < deadline && !programs.every(({ handle }) => gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR))) {
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    if (!programs.every((program) => program.ready)) throw new Error('Shaders did not link');
  }

  private upload(pack: ModelPack) {
    const known = this.packs.get(pack);
    if (known) return known;
    const { gl } = this;
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, pack.vertices, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, VERTEX_BYTES, 0);
    gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, false, VERTEX_BYTES, 6);
    gl.vertexAttribPointer(2, 3, gl.BYTE, true, VERTEX_BYTES, 8);
    gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, true, VERTEX_BYTES, 12);
    const indices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, pack.indices, gl.STATIC_DRAW);
    for (let i = 0; i < 8; i++) gl.enableVertexAttribArray(i);
    for (let i = 4; i < 8; i++) gl.vertexAttribDivisor(i, 1);
    // ARRAY_BUFFER is global state. Restore it here so subsequent batches
    // only need to update their instance offsets.
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    const uploaded = { array, indices };
    this.packs.set(pack, uploaded);
    return uploaded;
  }

  picture(source: HTMLCanvasElement | ImageBitmap, previous?: WebGLTexture): WebGLTexture {
    const { gl } = this;
    const texture = previous ?? gl.createTexture();
    if (this.lightweight && typeof HTMLCanvasElement !== 'undefined' && source instanceof HTMLCanvasElement) {
      this.sources.set(texture, source);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (!previous) {
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
      if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    return texture;
  }

  deletePicture(texture: WebGLTexture | undefined): void {
    if (texture) {
      this.sources.delete(texture);
      this.gl.deleteTexture(texture);
    }
  }

  private bindTarget(): void {
    const { gl, singleSample, canvas } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, singleSample?.target ?? null);
    if (!singleSample || (canvas.width === singleSample.width && canvas.height === singleSample.height)) return;
    const { width, height } = canvas;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, singleSample.color);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, singleSample.color, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, singleSample.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, singleSample.depth);
    singleSample.width = width;
    singleSample.height = height;
  }

  render(shot: Shot, draws: Draw[], width: number, height: number, resting = false, staged = false): void | Promise<void> {
    const { gl } = this;
    if (this.lost) return;
    // Independent maxima can retain a square after a portrait/landscape
    // switch. Shrink the stale axis before allocating the new long axis.
    const maxWidth = Math.max(width, this.canvas.width);
    const maxHeight = Math.max(height, this.canvas.height);
    // Only the Machine uses the lightweight renderer. Avoid resolving the
    // unused part of a larger backing store on every moving frame. Keep
    // the full-detail renderer shared across differently sized scenes.
    if ((this.lightweight && !resting) || maxWidth * maxHeight > MAX_PIXELS) {
      if (this.canvas.width > width) this.canvas.width = width;
      if (this.canvas.height > height) this.canvas.height = height;
    }
    if (this.canvas.width < width) this.canvas.width = width;
    if (this.canvas.height < height) this.canvas.height = height;
    // Keep full geometry on the detailed profile and every final still.
    this.motionMesh = this.lightweight && !resting;
    const { focus, light, camera } = shot;
    const key = normalize(light.key);
    const reach = focus.radius * 2;
    const lightView = product(
      orthographic(focus.radius, 1, reach * 2),
      view(add(focus.center, times(key, reach)), focus.center, Math.abs(key.y) > .98 ? vec(0, 0, 1) : vec(0, 1, 0)),
    );
    const viewProjection = through(camera, width / height);
    const softness = light.softness / (focus.radius * 2);

    const { stream } = this;
    if (resting) this.faces?.suspend();
    else this.faces?.update(viewProjection, lightView, width, height, this.shadowSize);
    const used = stream.fill(draws, viewProjection, lightView);
    if (used) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
      gl.bufferData(gl.ARRAY_BUFFER, stream.data, gl.STREAM_DRAW, 0, used);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget);
    gl.viewport(0, 0, this.shadowSize, this.shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.6, 3);
    gl.useProgram(this.depth.handle);
    gl.uniformMatrix4fv(this.depth.at('u_viewProjection'), false, lightView);
    draws.forEach((draw, i) => {
      const { shadowFirst, shadowCount } = stream.batches[i]!;
      if (shadowCount) this.instanced(this.depth, draw, shadowFirst, shadowCount);
    });
    gl.disable(gl.POLYGON_OFFSET_FILL);

    if (staged) {
      return this.refine(height, (bottom, rows) => this.color(shot, draws, width, height, resting, viewProjection, lightView, key, softness, bottom, rows));
    }
    this.color(shot, draws, width, height, resting, viewProjection, lightView, key, softness, 0, height);
  }

  // A canceled worker cannot retract work already submitted to a shared GPU.
  // Queue at most one strip and wait off the main thread before submitting more.
  private async refine(height: number, draw: (bottom: number, rows: number) => void): Promise<void> {
    const { gl } = this;
    const stride = Math.ceil(height / 16);
    for (let bottom = 0; bottom < height; bottom += stride) {
      const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!fence) throw Error('Still fence unavailable');
      gl.flush();
      try {
        while (true) {
          const status = gl.clientWaitSync(fence, 0, 0);
          if (status === gl.WAIT_FAILED || this.lost) throw Error('Lost still context');
          if (status !== gl.TIMEOUT_EXPIRED) break;
          await new Promise(resolve => setTimeout(resolve, 4));
        }
      } finally {
        gl.deleteSync(fence);
      }
      draw(bottom, Math.min(stride, height - bottom));
    }
    gl.disable(gl.SCISSOR_TEST);
  }

  private color(shot: Shot, draws: Draw[], width: number, height: number, resting: boolean, viewProjection: Matrix,
    lightView: Matrix, key: Vec3, softness: number, bottom: number, rows: number): void {
    const { gl, solid, stream } = this;
    const { focus, light, camera } = shot;
    // Restrict only the visibility test to this strip. Preserve the original
    // projection and fragment coordinates for lighting, derivatives and MSAA.
    const strip = rows === height ? undefined : viewProjection.slice();
    if (strip) {
      const scale = height / (rows + 4);
      const shift = (height - 2 * bottom - rows) / (rows + 4);
      for (let i = 1; i < 16; i += 4) strip[i] = scale * viewProjection[i]! + shift * viewProjection[i + 2]!;
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
    // Restore native multisampling for the final still when the browser
    // offers it. The cheaper motion pass also handles non-MSAA fallbacks.
    const resolve = resting && this.multisampled ? undefined : this.resolve;
    if (resolve) this.bindTarget();
    else gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.scissor(0, bottom, width, rows);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (rows === height) gl.disable(gl.SCISSOR_TEST);

    gl.useProgram(solid.handle);
    gl.activeTexture(gl.TEXTURE1);
    gl.uniform1i(solid.at('u_shadowMap'), 0);
    gl.uniform1i(solid.at('u_picture'), 1);
    gl.uniformMatrix4fv(solid.at('u_viewProjection'), false, viewProjection);
    gl.uniformMatrix4fv(solid.at('u_light'), false, lightView);
    gl.uniform1f(solid.at('u_lift'), focus.radius * 2.4 / this.shadowSize);
    gl.uniform1f(solid.at('u_softness'), softness);
    gl.uniform1f(solid.at('u_exposure'), light.exposure);
    solid.vector('u_eye', camera.eye);
    solid.vector('u_key', key);
    solid.vector('u_keySide', normalize(cross(vec(0, 1, 0), key)));
    solid.vector('u_keyColor', light.keyColor);
    solid.vector('u_sky', light.sky);
    solid.vector('u_floor', light.floor);
    solid.vector('u_boxes', light.boxes);
    solid.vector('u_lantern', light.lantern?.at ?? NOWHERE);
    solid.vector('u_lanternColor', light.lantern?.color ?? NOWHERE);
    gl.uniform1f(solid.at('u_lanternReach'), light.lantern?.reach ?? 1);
    draws.forEach((draw, i) => {
      const { first, count } = stream.batches[i]!;
      if (draw.glass || !count) return;
      if (strip && draw.instances.every(i => outside(strip, i.at, draw.mesh.min, draw.mesh.size))) return;
      this.instanced(solid, draw, first, count);
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    if (shot.ground) this.floor(shot.ground, viewProjection, lightView, softness);
    if (draws.some(({ glass }) => glass)) {
      gl.useProgram(solid.handle);
      draws.forEach((draw, i) => {
        const { first, count } = stream.batches[i]!;
        if (!draw.glass || !count) return;
        if (strip && draw.instances.every(i => outside(strip, i.at, draw.mesh.min, draw.mesh.size))) return;
        this.instanced(solid, draw, first, count);
      });
    }
    gl.depthMask(true);
    if (resolve) {
      if (strip) {
        const start = resolvedRows(bottom, height);
        gl.scissor(0, start, width, resolvedRows(bottom + rows, height) - start);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(resolve.handle);
      gl.uniform1i(resolve.at('u_frame'), 2);
      gl.uniform2i(resolve.at('u_last'), width - 1, height - 1);
      gl.bindVertexArray(this.corners);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  present(target: CanvasRenderingContext2D, width: number, height: number): void {
    target.clearRect(0, 0, width, height);
    target.drawImage(this.canvas, 0, this.canvas.height - height, width, height, 0, 0, width, height);
  }

  private instanced(program: Program, draw: Draw, first: number, count: number): void {
    const offset = first * INSTANCE_FLOATS * 4;
    const { gl } = this;
    const { pack, picture } = draw;
    const mesh = this.motionMesh && draw.mesh.motion ? draw.mesh.motion : draw.mesh;
    const { array, indices } = this.upload(pack);
    gl.bindVertexArray(array);
    for (let i = 0; i < 4; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, INSTANCE_FLOATS * 4, offset + i * 16);
    program.vector('u_min', mesh.min);
    gl.uniform3f(program.at('u_size'), mesh.size.x / POSITION_STEPS, mesh.size.y / POSITION_STEPS, mesh.size.z / POSITION_STEPS);
    if (program === this.solid) {
      gl.bindTexture(gl.TEXTURE_2D, picture?.texture ?? this.blank);
      gl.uniform1i(program.at('u_hasPicture'), picture ? 1 : 0);
      if (picture) {
        gl.uniform4f(program.at('u_across'), ...picture.across);
        gl.uniform4f(program.at('u_upward'), ...picture.upward);
        gl.uniform4f(program.at('u_pictureArea'), ...(picture.area ?? [0, 0, 1, 1]));
      }
    }
    if (count === 1 && this.faces?.draw(draw, this.stream.data, first * INSTANCE_FLOATS, program === this.depth, indices, mesh)) return;
    const bytes = pack.indices.BYTES_PER_ELEMENT;
    gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, bytes === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, mesh.first * bytes, count);
  }

  private floor(ground: Ground, viewProjection: Matrix, lightView: Matrix, softness: number): void {
    const { gl } = this;
    const program = this.ground;
    gl.useProgram(program.handle);
    gl.disable(gl.CULL_FACE);
    gl.uniform1i(program.at('u_shadowMap'), 0);
    gl.uniformMatrix4fv(program.at('u_viewProjection'), false, viewProjection);
    gl.uniformMatrix4fv(program.at('u_light'), false, lightView);
    gl.uniform4f(program.at('u_plane'), ground.center.x, ground.y, ground.center.z, ground.radius);
    gl.uniform4f(program.at('u_shade'), ground.color.x, ground.color.y, ground.color.z, ground.strength);
    gl.uniform4f(program.at('u_foot'), ...(ground.foot ?? [0, 0, 0, 0]));
    gl.uniform1f(program.at('u_softness'), softness);
    gl.uniform1f(program.at('u_depth'), ground.depth ?? 1e6);
    gl.bindVertexArray(this.corners);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.CULL_FACE);
  }
}
