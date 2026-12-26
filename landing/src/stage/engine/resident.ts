// Keep a byte-exact mirror of the active prefix. One changed span avoids
// dozens of tiny driver calls. A shorter unchanged prefix needs no write.
export class ResidentRange {
  private previous = new Uint16Array(0);
  private valid = 0;
  private source?: Uint16Array | Float32Array;
  private words = new Uint16Array(0);

  update(gl: WebGL2RenderingContext, target: number, source: Uint16Array | Float32Array,
         count: number, reallocated = false): void {
    if (this.source !== source) {
      this.source = source;
      this.words = new Uint16Array(source.buffer as ArrayBuffer, source.byteOffset, source.byteLength / 2);
    }
    const { words } = this;
    const length = count * source.BYTES_PER_ELEMENT / 2;
    if (length > this.previous.length) {
      this.previous = new Uint16Array(Math.max(this.previous.length * 2, length));
      this.valid = 0;
    }
    const { previous } = this;
    const retained = reallocated ? 0 : Math.min(length, this.valid);
    this.valid = length;
    let first = 0, end = length;
    while (first < retained && previous[first] === words[first]) ++first;
    if (first === length) return;
    if (length === retained) while (end > first && previous[end - 1] === words[end - 1]) --end;
    gl.bufferSubData(target, first * 2, words, first, end - first);
    previous.set(words.subarray(first, end), first);
  }
}
