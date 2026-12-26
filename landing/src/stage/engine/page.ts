import { VERTEX_BYTES, type ModelPack } from './models.ts';
import { STRIDE } from './packed.ts';

// Software WebGL often pays more to launch a subpixel triangle than to
// determine that it spans no sample. Keep triangle order, attribute formats
// and shader arithmetic intact. Pack only vertices referenced by surviving
// triangles into bounded pages. Do not use this on accelerated adapters.
const WORDS = VERTEX_BYTES / 4;
const RECORD = WORDS + STRIDE;
const MAX_VERTICES = 16384;
const MAX_INDICES = MAX_VERTICES * 6;
export class TrianglePage {
  private readonly array: WebGLVertexArrayObject;
  private readonly buffer: WebGLBuffer;
  private readonly words = new Uint32Array(MAX_VERTICES * RECORD);
  private readonly data = new Float32Array(this.words.buffer);
  private readonly indices = new Uint16Array(MAX_INDICES);
  private readonly source: Uint32Array;
  private readonly remap: Uint32Array;
  private used = 0;
  private vertices = 0;
  private stamp = 0;
  // Updated for the duration of each draw, including partial pages.
  instances = 0;

  constructor(private readonly gl: WebGL2RenderingContext, pack: ModelPack) {
    this.source = new Uint32Array(pack.vertices);
    this.remap = new Uint32Array(pack.vertices.byteLength / VERTEX_BYTES);
    this.array = gl.createVertexArray();
    gl.bindVertexArray(this.array);
    const stride = RECORD * 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer = gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, this.words.byteLength, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, stride, 0);
    gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, false, stride, 6);
    gl.vertexAttribPointer(2, 3, gl.BYTE, true, stride, 8);
    gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, true, stride, 12);
    for (let i = 4; i < 8; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, stride, VERTEX_BYTES + (i - 4) * 16);
    for (let i = 0; i < 8; i++) gl.enableVertexAttribArray(i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices.byteLength, gl.DYNAMIC_DRAW);
  }

  append(rows: Float32Array, offset: number, indices: Uint16Array, count: number): void {
    if (!count) return;
    if (this.used + count > MAX_INDICES || this.vertices + count > MAX_VERTICES) this.flush();
    if (++this.stamp > 65535) {
      this.remap.fill(0);
      this.stamp = 1;
    }
    const { source, remap, words, data, stamp } = this;
    for (let i = 0; i < count; i++) {
      const index = indices[i]!;
      let mapped = remap[index]!;
      if ((mapped >>> 16) !== stamp) {
        const dst = this.vertices * RECORD;
        const src = index * WORDS;
        words[dst] = source[src]!;
        words[dst + 1] = source[src + 1]!;
        // The two padding bytes store a page-local instance ID for the
        // independent visibility audit. Neither shader consumes the padding.
        words[dst + 2] = (source[src + 2]! & 0xffffff) | (this.instances << 24);
        words[dst + 3] = (source[src + 3]! & 0xffffff) | ((this.instances >>> 8) << 24);
        for (let k = 0; k < STRIDE; k++) data[dst + WORDS + k] = rows[offset + k]!;
        remap[index] = mapped = (stamp << 16) | this.vertices++;
      }
      this.indices[this.used++] = mapped;
    }
    this.instances++;
  }

  flush(): void {
    if (!this.used) return;
    const { gl } = this;
    try {
      gl.bindVertexArray(this.array);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.words, 0, this.vertices * RECORD);
      gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.indices, 0, this.used);
      gl.drawElements(gl.TRIANGLES, this.used, gl.UNSIGNED_SHORT, 0);
    } finally {
      this.instances = this.used = this.vertices = 0;
    }
  }
}
