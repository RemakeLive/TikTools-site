/**
 * Test the first direct frame without forcing a full-canvas 2D copy.
 * Queue one horizontal scanline before the compositor can clear the default
 * framebuffer. A transparent row is inconclusive, especially on off-centre
 * scenes. Studio then uses the full existing check on the next valid frame.
 */
export async function visibleRow(canvas: HTMLCanvasElement, end: number, mounted: () => boolean): Promise<boolean> {
  const gl = canvas.getContext('webgl2');
  if (!gl || gl.isContextLost()) return false;
  const { width, height } = canvas;
  const buffer = gl.createBuffer();
  if (!buffer) return false;
  let fence: WebGLSync | null = null;
  try {
    const bytes = new Uint8Array(width * 4);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, bytes.byteLength, gl.STREAM_READ);
    gl.readPixels(0, height >> 1, width, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) return false;
    gl.flush();
    while (performance.now() < end) {
      await new Promise(resolve => setTimeout(resolve, 16));
      if (performance.now() >= end || !mounted() || gl.isContextLost()) return false;
      const state = gl.clientWaitSync(fence, 0, 0);
      if (state === gl.TIMEOUT_EXPIRED) continue;
      if (state !== gl.CONDITION_SATISFIED && state !== gl.ALREADY_SIGNALED) return false;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, bytes);
      for (let i = 3; i < bytes.length; i += 4) if (bytes[i]! > 8) return true;
      return false;
    }
    return false;
  } finally {
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    if (fence) gl.deleteSync(fence);
    gl.deleteBuffer(buffer);
  }
}
