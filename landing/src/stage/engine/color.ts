// Only the larger singletons have enough opaque self-overlap to justify an
// extra draw. Areas below are in backing pixels, measured before rasterization.
export const MIN_SEED_INDICES = 8192 * 3;
export const MIN_DOUBLE_AREA = 2 * 12;

export class DepthSeeds {
  private readonly indices: Uint16Array;
  private count = 0;
  private buffer?: WebGLBuffer;
  private dirty = false;

  constructor(maxIndices: number) {
    this.indices = new Uint16Array(maxIndices);
  }

  reset(): void {
    this.count = 0;
    this.dirty = true;
  }

  add(a: number, b: number, c: number): void {
    this.indices[this.count++] = a;
    this.indices[this.count++] = b;
    this.indices[this.count++] = c;
  }

  draw(gl: WebGL2RenderingContext, original: WebGLBuffer, depthOnly: WebGLUniformLocation): void {
    if (this.count < 128 * 3) return;
    const allocate = !this.buffer;
    this.buffer ??= gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.buffer);
    try {
      if (allocate) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices.byteLength, gl.DYNAMIC_DRAW);
      if (this.dirty) gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.indices, 0, this.count);
      this.dirty = false;

      // Keep the same program, VAO, projection, depth writes and LESS test.
      // The preceding shadow pass sets a positive polygonOffset(1.6, 3).
      // Re-enable it briefly so every seed lies behind its own surface. A
      // seed saturated at depth 1 fails LESS against the cleared depth. The
      // original ordered draw still decides equal-depth ties and final color.
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.colorMask(false, false, false, false);
      gl.uniform1i(depthOnly, 1);
      gl.drawElementsInstanced(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0, 1);
    } finally {
      gl.uniform1i(depthOnly, 0);
      gl.colorMask(true, true, true, true);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, original);
    }
  }
}
