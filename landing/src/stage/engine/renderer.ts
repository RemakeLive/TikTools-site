import { ResidentRange } from './resident.ts';
import type { FaceFilter } from './face.ts';
import {
  add, cross, normalize, orthographic, outside, product, through, times, vec, view,
  type Affine, type Camera, type Matrix, type Vec3,
} from './math.ts';
import { bounds, PackedVisibility, STRIDE as INSTANCE_FLOATS, writeInstance, type Batch, type PackedInstances } from './packed.ts';
import { MAX_PIXELS } from './resolution.ts';
import { ShadowCache } from './shadow.ts';
import { POSITION_STEPS, VERTEX_BYTES, type Mesh, type ModelPack } from './models.ts';
import { depthVertex, depthFragment, groundFragment, groundVertex, labelVertex, material, resolveFragment, resolveVertex, solidFragment, solidVertex } from './shaders.ts';

export type { Camera };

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
  texture: WebGLTexture | number;
  across: [number, number, number, number];
  upward: [number, number, number, number];
  area?: [number, number, number, number];
  layers?: Int32Array<ArrayBuffer>;
}

/** GPU-generated rows use the same layout as PackedInstances. WebGL renderer only. */
export interface InstanceMotion {
  readonly count: number;
  readonly buffer: WebGLBuffer;
  update(gl: WebGL2RenderingContext): void;
}

export interface Draw {
  pack: ModelPack;
  mesh: Mesh;
  instances: Instance[];
  /** Optional dense representation. Leave instances empty when supplying this. */
  packed?: PackedInstances;
  /** Caller-cull a fixed group conservatively for both camera and shadow. */
  motion?: InstanceMotion;
  picture?: Picture;
  glass?: boolean;
  casts?: boolean;
}

const COMPILE_WAIT = 4000;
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

/** Camera and light can see different subsets of the same mesh, in particular
 * falling coins. Pack just those instances, reusing the camera range when the
 * light sees exactly the same subset. Transparent instance order is stable. */
export class InstanceStream {
  data = new Float32Array(INSTANCE_FLOATS * 64);
  readonly batches: Batch[] = [];
  hasMotion = false;
  private readonly visibility = new PackedVisibility();
  private readonly casters: Instance[] = [];

  fill(draws: Draw[], camera: Matrix, light: Matrix): number {
    let total = 0;
    let packed = false;
    this.hasMotion = false;
    for (const draw of draws) {
      if (draw.motion) {
        if (draw.instances.length || draw.packed) throw Error('Motion cannot share a CPU instance range');
        if (!Number.isSafeInteger(draw.motion.count) || draw.motion.count < 0) throw RangeError('Invalid motion count');
        this.hasMotion = true;
        continue;
      }
      if (draw.packed) {
        if (draw.instances.length) throw new Error('Expected either packed or object instances');
        bounds(draw.packed);
        packed = true;
      }
      total += draw.packed?.count ?? draw.instances.length;
    }
    if (packed) this.visibility.update(camera, light);
    const needed = total * 2 * INSTANCE_FLOATS;
    if (this.data.length < needed) this.data = new Float32Array(Math.max(needed, this.data.length * 2));
    const { casters, batches } = this;
    let count = 0;
    for (let i = 0; i < draws.length; i++) {
      const { mesh, glass, casts, instances } = draws[i]!;
      const batch = batches[i] ??= { first: 0, count: 0, shadowFirst: 0, shadowCount: 0 };
      const motion = draws[i]!.motion;
      if (motion) {
        batch.first = batch.shadowFirst = 0;
        batch.count = motion.count;
        batch.shadowCount = glass || casts === false ? 0 : motion.count;
        continue;
      }
      batch.first = count;
      const dense = draws[i]!.packed;
      if (dense) {
        count = this.visibility.compact(dense, mesh.min, mesh.size, !glass && casts !== false, this.data, batch);
        continue;
      }
      let same = true;
      for (const instance of instances) {
        const visible = !outside(camera, instance.at, mesh.min, mesh.size);
        const casting = !glass && casts !== false && !outside(light, instance.at, mesh.min, mesh.size);
        if (visible) writeInstance(this.data, count++ * INSTANCE_FLOATS, instance);
        if (casting) casters.push(instance);
        if (visible !== casting) same = false;
      }
      batch.count = count - batch.first;
      batch.shadowCount = casters.length;
      batch.shadowFirst = same ? batch.first : count;
      if (!same) for (const caster of casters) writeInstance(this.data, count++ * INSTANCE_FLOATS, caster);
      casters.length = 0;
    }
    return count * INSTANCE_FLOATS;
  }

}

// Pack buffers are immutable after upload. Check all indexed vertices once,
// including mixed-material meshes, without hardcoding assets or draw order.
const surfaces = new WeakMap<Mesh, { pack: ModelPack; plain: boolean; hasLabel: boolean }>();
export function plainSurface(pack: ModelPack, mesh: Mesh, textured = true): boolean {
  let cached = surfaces.get(mesh);
  if (cached?.pack !== pack) {
    const vertices = new Uint8Array(pack.vertices);
    cached = { pack, plain: true, hasLabel: false };
    for (let i = mesh.first; i < mesh.first + mesh.count; i++) {
      const code = vertices[pack.indices[i]! * VERTEX_BYTES + 6]!;
      // An untextured label uses its base color and has zero translucency.
      if (code === material.label) cached.hasLabel = true;
      else if (code > material.rubber) {
        cached.plain = false;
        break;
      }
    }
    surfaces.set(mesh, cached);
  }
  return cached.plain && (!textured || !cached.hasLabel);
}

function drawsInSoftware(gl: WebGL2RenderingContext): boolean {
  // Firefox already provides a sanitized renderer and deprecates the debug
  // extension. Only query it when the renderer is WebKit's generic placeholder.
  let name = gl.getParameter(gl.RENDERER);
  if (name === 'WebKit WebGL') {
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    if (debug) name = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  }
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

function openContext(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const preferred = canvas.getContext('webgl2', {
    alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true,
  });
  // Some browsers reject the high-performance request even when they
  // can supply a usable default WebGL 2 context.
  const gl = preferred ?? canvas.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) throw new Error('WebGL 2 unavailable');
  return { gl, lightweight: !preferred || drawsInSoftware(gl) };
}

export class Renderer {
  private readonly onLost: () => void;
  private disposed = false;
  readonly canvas: HTMLCanvasElement | OffscreenCanvas;
  readonly lightweight: boolean;
  /** Context for preparing context-local motions and texture layers. */
  readonly gl: WebGL2RenderingContext;
  private solid: Program;
  private layers?: number;
  private ordinarySolid?: () => Program;
  get supportsLayers(): boolean { return !!this.layers; }
  private readonly plain: Program;
  private readonly depth: Program;
  private readonly ground: Program;
  private readonly packs = new Map<ModelPack, WebGLVertexArrayObject>();
  private readonly instances: WebGLBuffer;
  private readonly corners: WebGLVertexArrayObject;
  private readonly shadowTarget: WebGLFramebuffer;
  private readonly shadowSize: number;
  private shadowCache?: ShadowCache;
  private readonly blank: WebGLTexture;
  private readonly stream = new InstanceStream();
  private readonly faces?: FaceFilter;
  private resident?: ResidentRange;
  private readonly colorWork: boolean;
  private readonly lanternWork: boolean;
  private capacity = 0;
  private readonly multisampled: boolean;
  private readonly resolve?: Program;
  private readonly singleSample?: {
    target: WebGLFramebuffer;
    color: WebGLTexture;
    depth: WebGLRenderbuffer;
    width: number;
    height: number;
  };

  constructor(options: {
    detailed: boolean;
    onLost: () => void;
    canvas?: HTMLCanvasElement | OffscreenCanvas;
    filter?: (gl: WebGL2RenderingContext) => FaceFilter;
    fragment?: typeof solidFragment;
    layers?: number;
    colorWork?: boolean;
    lanternWork?: boolean;
    shadowSize?: 512 | 1024 | 2048;
    retain?: boolean;
    /** Reuse this renderer’s full depth map while its caster inputs are unchanged. */
    shadowWork?: boolean;
  }) {
    this.canvas = options.canvas ?? document.createElement('canvas');
    const { gl, lightweight } = openContext(this.canvas);
    this.lightweight = lightweight;
    this.onLost = options.onLost;
    this.gl = gl;
    if (options.retain) this.resident = new ResidentRange();
    if (lightweight) this.faces = options.filter?.(gl);
    this.colorWork = !!(this.faces && options.colorWork);
    this.multisampled = !!gl.getContextAttributes()?.antialias;
    const taps = this.lightweight ? 4 : options.detailed ? 14 : 8;
    const fragment = options.fragment ?? solidFragment;
    const vertex = this.faces?.vertex(solidVertex) ?? solidVertex;
    this.layers = options.layers;
    const layered = this.layers ? labelVertex(this.layers) : undefined;
    this.solid = new Program(gl, layered ? this.faces?.vertex(layered) ?? layered : vertex,
      fragment(taps, false, this.colorWork, { layers: this.layers }));
    if (layered) this.ordinarySolid = () => new Program(gl, vertex, fragment(taps, false, this.colorWork));
    this.lanternWork = !!options.lanternWork;
    this.plain = new Program(gl, vertex, fragment(taps, true, this.colorWork, { lantern: this.lanternWork }));
    this.depth = new Program(gl, this.faces?.vertex(depthVertex) ?? depthVertex, depthFragment);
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

    this.shadowSize = options.shadowSize ?? (this.lightweight ? 512 : options.detailed ? 2048 : 1024);
    if (options.shadowWork) this.shadowCache = new ShadowCache();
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
    // A constructor failure must not notify a surface that never mounted.
    this.canvas.addEventListener('webglcontextlost', options.onLost, { once: true });
  }

  // useStage needs the adapter policy before it decides which canvases to
  // mount. This probe owns no programs or scene data and never draws.
  static probeLightweight(): boolean {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const { gl, lightweight } = openContext(canvas);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return lightweight;
  }

  private linkFence?: WebGLSync;

  /** Submit the queued links now, while scene data is still loading. */
  warmLinks(): void {
    if (this.disposed || this.linkFence) return;
    const { gl } = this;
    if (!gl.getExtension('KHR_parallel_shader_compile')) {
      this.linkFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) ?? undefined;
    }
    gl.flush();
  }

  private releaseLinkFence(): void {
    if (!this.linkFence) return;
    this.gl.deleteSync(this.linkFence);
    this.linkFence = undefined;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.releaseLinkFence();
    // Remove the callback before voluntary loss so navigating away cannot
    // disable the other scenes. Losing this context releases all of its GL
    // resources, including mesh buffers and pictures belonging to this slot.
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.canvas.width = this.canvas.height = 1;
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.packs.clear();
    this.shadowCache = undefined;
    this.resident = undefined;
  }

  get lost(): boolean {
    return this.disposed || this.gl.isContextLost();
  }

  async compile(): Promise<void> {
    const { gl } = this;
    // Drivers without parallel compile can block the UI at LINK_STATUS. Give
    // queued commands time to drain first. A signaled fence is not proof of
    // successful linking. Timeout and WAIT_FAILED use the same checks below.
    if (this.linkFence) {
      const until = performance.now() + 12_000;
      try {
        while (this.linkFence && performance.now() < until &&
            gl.clientWaitSync(this.linkFence, 0, 0) === gl.TIMEOUT_EXPIRED) {
          await new Promise(resolve => setTimeout(resolve, 16));
        }
      } finally { this.releaseLinkFence(); }
    }
    if (this.disposed) return;
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const programs = [this.solid, this.plain, this.depth, this.ground];
    if (this.resolve) programs.push(this.resolve);
    // Privacy settings and some drivers never report completion. Asking for the
    // link status below waits for the compiler anyway.
    const deadline = performance.now() + COMPILE_WAIT;
    while (!this.disposed && parallel && performance.now() < deadline && !programs.every(({ handle }) => gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR))) {
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    if (this.disposed) return;
    for (const program of programs) {
      try {
        if (!program.ready) throw Error('Shaders did not link');
      } catch (error) {
        // A driver can reject the optional array program while all standard
        // materials still work. Keep this canvas and the other slots alive.
        if (program !== this.solid || !this.ordinarySolid || this.lost) throw error;
        gl.deleteProgram(program.handle);
        this.layers = undefined;
        this.solid = this.ordinarySolid();
        this.ordinarySolid = undefined;
        return this.compile();
      }
    }
    this.ordinarySolid = undefined;
  }

  private upload(pack: ModelPack): WebGLVertexArrayObject {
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
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, pack.indices, gl.STATIC_DRAW);
    for (let i = 0; i < 8; i++) gl.enableVertexAttribArray(i);
    for (let i = 4; i < 8; i++) gl.vertexAttribDivisor(i, 1);
    // ARRAY_BUFFER is global state. Restore it here so subsequent batches
    // only need to update their instance offsets.
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    this.packs.set(pack, array);
    return array;
  }

  // ImageBitmap bypasses WebGL unpack flags. Create bitmaps with flipY and
  // unpremultiplied alpha before transferring them to the rendering worker.
  picture(source: HTMLCanvasElement | OffscreenCanvas | ImageBitmap, previous?: WebGLTexture): WebGLTexture {
    const { gl } = this;
    const texture = previous ?? gl.createTexture();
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
    if (texture) this.gl.deleteTexture(texture);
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

  render(shot: Shot, draws: Draw[], width: number, height: number, resting = false): void {
    const { gl } = this;
    if (this.lost) return;
    // Independent maxima can retain a square after a portrait/landscape
    // switch. Shrink the stale axis before allocating the new long axis.
    const maxWidth = Math.max(width, this.canvas.width);
    const maxHeight = Math.max(height, this.canvas.height);
    if (maxWidth * maxHeight > MAX_PIXELS) {
      if (this.canvas.width > width) this.canvas.width = width;
      if (this.canvas.height > height) this.canvas.height = height;
    }
    if (this.canvas.width < width) this.canvas.width = width;
    if (this.canvas.height < height) this.canvas.height = height;
    const { focus, light, camera } = shot;
    const key = normalize(light.key);
    const reach = focus.radius * 2;
    const lightView = product(
      orthographic(focus.radius, 1, reach * 2),
      view(add(focus.center, times(key, reach)), focus.center, Math.abs(key.y) > .98 ? vec(0, 0, 1) : vec(0, 1, 0)),
    );
    const viewProjection = through(camera, width / height);
    const softness = light.softness / (focus.radius * 2);

    if (resting) this.faces?.suspend();
    else this.faces?.update(viewProjection, lightView, width, height, this.shadowSize);
    const { stream } = this;
    const used = stream.fill(draws, viewProjection, lightView);
    if (stream.hasMotion) for (const draw of draws) draw.motion?.update(gl);
    const needed = this.faces?.capacity(used) ?? used;
    if (needed) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
      const allocate = needed > this.capacity;
      if (allocate) {
        this.capacity = Math.max(needed, this.capacity * 2);
        gl.bufferData(gl.ARRAY_BUFFER, this.capacity * Float32Array.BYTES_PER_ELEMENT, gl.DYNAMIC_DRAW);
      }
      // A linked page program requires a valid block even for an ordinary draw.
      if (this.faces?.pages) gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.instances);
      if (this.resident) this.resident.update(gl, gl.ARRAY_BUFFER, stream.data, used, allocate);
      else if (used) gl.bufferSubData(gl.ARRAY_BUFFER, 0, stream.data, 0, used);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    const filtered = !resting && !!this.faces;
    if (!this.shadowCache?.reuse(lightView, filtered, draws, stream)) {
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
      this.shadowCache?.store(lightView, filtered, draws, stream);
    }

    // Restore native multisampling for the final still when the browser
    // offers it. The cheaper motion pass also handles non-MSAA fallbacks.
    const resolve = resting && this.multisampled ? undefined : this.resolve;
    if (resolve) this.bindTarget();
    else gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.scissor(0, 0, width, height);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.SCISSOR_TEST);

    const { solid, plain } = this;
    gl.activeTexture(gl.TEXTURE1);
    const configure = (program: Program) => {
      gl.useProgram(program.handle);
      gl.uniform1i(program.at('u_shadowMap'), 0);
      gl.uniformMatrix4fv(program.at('u_viewProjection'), false, viewProjection);
      gl.uniformMatrix4fv(program.at('u_light'), false, lightView);
      gl.uniform1f(program.at('u_lift'), focus.radius * 2.4 / this.shadowSize);
      gl.uniform1f(program.at('u_softness'), softness);
      gl.uniform1f(program.at('u_exposure'), light.exposure);
      program.vector('u_eye', camera.eye);
      program.vector('u_key', key);
      program.vector('u_keySide', normalize(cross(vec(0, 1, 0), key)));
      program.vector('u_keyColor', light.keyColor);
      program.vector('u_sky', light.sky);
      program.vector('u_floor', light.floor);
      program.vector('u_boxes', light.boxes);
    };
    configure(solid);
    gl.uniform1i(solid.at('u_picture'), 1);
    const configureLantern = (program: Program) => {
      program.vector('u_lantern', light.lantern?.at ?? NOWHERE);
      program.vector('u_lanternColor', light.lantern?.color ?? NOWHERE);
      gl.uniform1f(program.at('u_lanternReach'), light.lantern?.reach ?? 1);
    };
    configureLantern(solid);
    const lamp = light.lantern?.color;
    const dark = !lamp || (lamp.x === 0 && lamp.y === 0 && lamp.z === 0);
    // A custom fragment factory may not implement the optional mode.
    const toggle = this.lanternWork && plain.at('u_lanternOn');
    const direct = dark || !!toggle;
    if (direct) {
      configure(plain);
      if (toggle) {
        gl.uniform1i(toggle, dark ? 0 : 1);
        if (!dark) configureLantern(plain);
      }
    }
    let active = direct ? plain : solid;
    draws.forEach((draw, i) => {
      const { first, count } = stream.batches[i]!;
      if (draw.glass || !count) return;
      const program = direct && plainSurface(draw.pack, draw.mesh, !!draw.picture) ? plain : solid;
      if (active !== program) gl.useProgram(program.handle);
      active = program;
      this.instanced(program, draw, first, count);
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    if (shot.ground) this.floor(shot.ground, viewProjection, lightView, softness);
    if (draws.some(({ glass }) => glass)) {
      gl.useProgram(solid.handle);
      draws.forEach((draw, i) => {
        const { first, count } = stream.batches[i]!;
        if (draw.glass && count) this.instanced(solid, draw, first, count);
      });
    }
    gl.depthMask(true);
    if (resolve) {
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

  present(target: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, width: number, height: number): void {
    target.clearRect(0, 0, width, height);
    target.drawImage(this.canvas, 0, this.canvas.height - height, width, height, 0, 0, width, height);
  }

  private instanced(program: Program, draw: Draw, first: number, count: number): void {
    const { pack, mesh, picture } = draw;
    const offset = first * INSTANCE_FLOATS * 4;
    const { gl } = this;
    program.vector('u_min', mesh.min);
    gl.uniform3f(program.at('u_size'), mesh.size.x / POSITION_STEPS, mesh.size.y / POSITION_STEPS, mesh.size.z / POSITION_STEPS);
    if (program === this.solid) {
      if (typeof picture?.texture === 'number') throw new Error('Unresolved picture handle');
      if (picture?.layers && (!this.layers || picture.layers.length > this.layers || picture.layers.length < count)) {
        throw Error('Incompatible label array');
      }
      if (this.layers) {
        gl.uniform1i(program.at('u_labels'), 3);
        gl.uniform1i(program.at('u_layered'), picture?.layers ? 1 : 0);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, picture?.layers ? picture.texture : null);
        if (picture?.layers) gl.uniform1iv(program.at('u_layers[0]'), picture.layers);
        gl.activeTexture(gl.TEXTURE1);
      }
      gl.bindTexture(gl.TEXTURE_2D, picture?.layers ? this.blank : picture?.texture ?? this.blank);
      gl.uniform1i(program.at('u_hasPicture'), picture ? 1 : 0);
      if (picture) {
        gl.uniform4f(program.at('u_across'), ...picture.across);
        gl.uniform4f(program.at('u_upward'), ...picture.upward);
        gl.uniform4f(program.at('u_pictureArea'), ...(picture.area ?? [0, 0, 1, 1]));
      }
    }
    // Both filters can restart gl_InstanceID in the middle of the layer table.
    if (!picture?.layers && count > 1 && !draw.motion && this.faces?.repeated(draw, this.stream.data,
      first * INSTANCE_FLOATS, count, program === this.depth, this.instances,
      this.faces.pages ? program.at('u_page') : null)) return;
    // Page draws own their tiled VAO. Upload the full pack only on demand.
    gl.bindVertexArray(this.upload(pack));
    if (draw.motion) gl.bindBuffer(gl.ARRAY_BUFFER, draw.motion.buffer);
    for (let i = 0; i < 4; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, INSTANCE_FLOATS * 4, offset + i * 16);
    if (draw.motion) gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    if (!picture?.layers && this.faces && !draw.motion && (count === 1 || this.faces.split(draw, count))) {
      const shadow = program === this.depth;
      const seed = this.colorWork && !shadow ? program.at('u_depthOnly') : null;
      for (let j = 0; j < count; j++) {
        const row = (first + j) * INSTANCE_FLOATS;
        if (j) for (let k = 0; k < 4; k++) gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, INSTANCE_FLOATS * 4, row * 4 + k * 16);
        if (!this.faces.draw(draw, this.stream.data, row, shadow, seed, j)) {
          gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, mesh.first * 4, 1);
        }
      }
      return;
    }
    gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, mesh.first * 4, count);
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
