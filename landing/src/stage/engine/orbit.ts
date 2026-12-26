import type { Vec3 } from './math.ts';
import { STRIDE } from './packed.ts';
import type { InstanceMotion } from './renderer.ts';

// One vertex per orbit. The two mesh passes consume the resulting affine rows
// directly, so neither pass evaluates trigonometry per vertex or per triangle.
const advance = /* glsl */`#version 300 es
  layout(location = 0) in vec4 a_origin; // XY, sin(phase), cos(phase)
  layout(location = 1) in vec4 a_shade;  // RGB, maximum Y rotation in radians
  uniform vec2 u_time;                  // cos(t), sin(t)
  uniform vec3 u_shape;                 // scale, XY radius, Z radius
  uniform vec3 u_pivot;
  out vec4 rowX;
  out vec4 rowY;
  out vec4 rowZ;
  out vec4 tint;

  // Some adapters' native trig loses precision at large model pivots. On
  // [-1, 1] the omitted cosine and sine terms are <= 1/12! before f32 rounding.
  vec2 rotation(float a) {
    if (abs(a) > 1.) return vec2(cos(a), sin(a));
    float t = a * a;
    vec2 p = vec2(-1. / 3628800., -1. / 39916800.);
    p = vec2(1. / 40320., 1. / 362880.) + t * p;
    p = vec2(-1. / 720., -1. / 5040.) + t * p;
    p = vec2(1. / 24., 1. / 120.) + t * p;
    p = vec2(-.5, -1. / 6.) + t * p;
    return vec2(1., a) * (1. + t * p);
  }

  void main() {
    float s = dot(a_origin.zw, u_time);
    float c = dot(a_origin.wz, vec2(u_time.x, -u_time.y));
    vec2 pair = u_shape.x * rotation(s * a_shade.w);
    float xx = pair.x, xz = pair.y;
    vec2 center = a_origin.xy + u_shape.y * vec2(c, s);
    rowX = vec4(xx, 0., xz, center.x - xx * u_pivot.x - xz * u_pivot.z);
    rowY = vec4(0., u_shape.x, 0., center.y - u_shape.x * u_pivot.y);
    rowZ = vec4(-xz, 0., xx, u_shape.z * c + xz * u_pivot.x - xx * u_pivot.z);
    tint = vec4(a_shade.rgb, 0.);
    gl_Position = vec4(0., 0., 0., 1.);
  }
`;

interface OrbitShape {
  pivot: Vec3;
  scale: number;
  radius: number;
  depth: number;
}

function create(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  const vao = gl.createVertexArray();
  const input = gl.createBuffer(), output = gl.createBuffer();
  function dispose() {
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(input);
    gl.deleteBuffer(output);
    gl.deleteProgram(program);
  }
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, advance],
      [gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float; void main() {}']] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw Error('WebGL context lost');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.transformFeedbackVaryings(program, ['rowX', 'rowY', 'rowZ', 'tint'], gl.INTERLEAVED_ATTRIBS);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw Error(gl.getProgramInfoLog(program) || 'Cannot link orbit feedback program');
    }
    const clock = gl.getUniformLocation(program, 'u_time');
    return { gl, program, vao, input, output, clock, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

/**
 * One fixed group of equally scaled orbits, shared by both projections.
 * The caller owns visibility. Keep all potential casters, even if off camera.
 * Supply immutable compact records [x,y,sin(phase),cos(phase),r,g,b,amplitude].
 * Set phase in radians before each render. Dispose before replacing the group.
 */
export class OrbitMotion implements InstanceMotion {
  phase = 0;
  readonly count: number;
  private seeds?: Float32Array;
  private resources?: ReturnType<typeof create>;
  private previous = NaN;

  constructor(seeds: Float32Array, private readonly shape: OrbitShape) {
    if (!seeds.length || seeds.length % 8) throw RangeError('Expected complete orbit records');
    this.count = seeds.length / 8;
    this.seeds = seeds;
  }

  /** Optional preflight to allow selection of a CPU fallback before the first render. */
  compile(gl: WebGL2RenderingContext): void {
    if (!this.resources && !this.seeds) throw Error('Orbit motion disposed');
    if (this.resources && this.resources.gl !== gl) throw Error('Orbit motion belongs to another context');
    this.resources ??= create(gl);
  }

  get buffer(): WebGLBuffer {
    if (!this.resources || this.seeds) throw Error('Orbit motion not initialized');
    return this.resources.output;
  }

  update(gl: WebGL2RenderingContext): void {
    this.compile(gl);
    if (!Number.isFinite(this.phase)) throw RangeError('Invalid orbit phase');
    if (this.previous === this.phase) return;
    const { program, vao, input, output, clock } = this.resources!;
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    if (this.seeds) {
      const { pivot, scale, radius, depth } = this.shape;
      gl.uniform3f(gl.getUniformLocation(program, 'u_pivot'), pivot.x, pivot.y, pivot.z);
      gl.uniform3f(gl.getUniformLocation(program, 'u_shape'), scale, radius, depth);
      gl.bindBuffer(gl.ARRAY_BUFFER, input);
      gl.bufferData(gl.ARRAY_BUFFER, this.seeds, gl.STATIC_DRAW);
      for (let i = 0; i < 2; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, output);
      gl.bufferData(gl.ARRAY_BUFFER, this.count * STRIDE * 4, gl.DYNAMIC_COPY);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      this.seeds = undefined;
    }
    // Compute one shared phase on the CPU to avoid long-running f32 clock drift.
    gl.uniform2f(clock, Math.cos(this.phase), Math.sin(this.phase));
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, output);
    gl.enable(gl.RASTERIZER_DISCARD);
    try {
      gl.beginTransformFeedback(gl.POINTS);
      try { gl.drawArrays(gl.POINTS, 0, this.count); }
      finally { gl.endTransformFeedback(); }
      this.previous = this.phase;
    } finally {
      gl.disable(gl.RASTERIZER_DISCARD);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      gl.bindVertexArray(null);
    }
  }

  dispose(): void {
    this.resources?.dispose();
    this.resources = undefined;
    this.seeds = undefined;
  }
}
