import { VERTEX_BYTES, type ModelPack } from './models.ts';
import { STRIDE } from './packed.ts';

// 256 affine+tint records fit WebGL 2's minimum uniform block (16 KiB).
// Their four vec4s have the same layout as InstanceStream. Bind a window of
// the original upload directly, including a padded tail for the last block.
const SLOTS = 256;
const BLOCK = SLOTS * STRIDE;
export const PAGE_BYTES = BLOCK * Float32Array.BYTES_PER_ELEMENT;
export const pageCapacity = (used: number) => Math.max(1, Math.ceil(used / BLOCK)) * BLOCK;

// Installed only for the software page experiment. Regular draws retain
// the existing attributes. Decode, lighting, depth and normal math are shared.
export function pageVertex(source: string): string {
  const tint = source.includes('in vec4 i_tint;');
  return source.replace(/in vec4 (i_x|i_y|i_z|i_tint);/g, 'in vec4 a_$1;')
    .replace('void main() {', /* glsl */`
  layout(std140) uniform InstancePage { mat4 u_poses[${SLOTS}]; };
  uniform ivec2 u_page;
  void main() {
    mat4 rows;
    if (u_page.x > 0) rows = u_poses[u_page.y + gl_VertexID / u_page.x];
    else rows = mat4(a_i_x, a_i_y, a_i_z, ${tint ? 'a_i_tint' : 'vec4(0.)'});
    vec4 i_x = rows[0], i_y = rows[1], i_z = rows[2], i_tint = rows[3];`);
}

// Tile the original mesh once. A page slot is the position in the instance
// range, including culled holes. Only compact u16 indices change each pass.
export class TrianglePage {
  private readonly array: WebGLVertexArrayObject;
  private readonly indices: Uint16Array;
  private readonly limit: number;
  private used = 0;
  readonly width: number;
  // Exposed to the untimed ID audit and draw counters during submission.
  start = 0;
  slots = 0;
  instances = 0;

  constructor(private readonly gl: WebGL2RenderingContext, pack: ModelPack,
    private readonly first: number, end: number, indexCount: number) {
    this.width = end - first;
    // Never issue restart index 0xffff. Bound sparse meshes and the scratch EBO.
    this.limit = Math.min(SLOTS, Math.floor(65535 / this.width), Math.floor(98304 / indexCount));
    this.indices = new Uint16Array(this.limit * indexCount);
    const tile = new Uint8Array(pack.vertices, first * VERTEX_BYTES, this.width * VERTEX_BYTES);
    const data = new Uint8Array(this.limit * tile.length);
    for (let i = 0; i < this.limit; i++) data.set(tile, i * tile.length);
    this.array = gl.createVertexArray();
    gl.bindVertexArray(this.array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, VERTEX_BYTES, 0);
    gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, false, VERTEX_BYTES, 6);
    gl.vertexAttribPointer(2, 3, gl.BYTE, true, VERTEX_BYTES, 8);
    gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, true, VERTEX_BYTES, 12);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices.byteLength, gl.DYNAMIC_DRAW);
  }

  begin(first: number, remaining: number): number {
    this.used = this.instances = 0;
    this.start = first % SLOTS;
    return this.slots = Math.min(remaining, this.limit, SLOTS - this.start);
  }

  append(slot: number, indices: Uint16Array, count: number): void {
    if (!count) return;
    const shift = slot * this.width - this.first;
    const dst = this.indices;
    let j = this.used;
    for (let i = 0; i < count; i++) dst[j++] = indices[i]! + shift;
    this.used = j;
    this.instances++;
  }

  flush(buffer: WebGLBuffer, first: number, location: WebGLUniformLocation): void {
    if (!this.used) return;
    const { gl } = this;
    gl.bindVertexArray(this.array);
    gl.bindBufferRange(gl.UNIFORM_BUFFER, 0, buffer, (first - this.start) * STRIDE * 4, PAGE_BYTES);
    gl.uniform2i(location, this.width, this.start);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.indices, 0, this.used);
    gl.drawElements(gl.TRIANGLES, this.used, gl.UNSIGNED_SHORT, 0);
  }
}
