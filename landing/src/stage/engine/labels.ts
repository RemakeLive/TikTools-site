import { outside, through } from './math.ts';
import type { Draw, Shot } from './renderer.ts';

// The small fixed table maps compacted camera instances to texture layers.
// Shadow compaction is independent and never samples a label.
export const MAX_LABELS = 16;

export class LabelAtlas {
  private texture?: WebGLTexture;
  private sources: (HTMLCanvasElement | undefined)[] = [];
  private width = 0;
  private height = 0;
  private readonly layers = new Int32Array(MAX_LABELS);
  private failed = false;

  constructor(private readonly gl: WebGL2RenderingContext) {}

  changed(source: HTMLCanvasElement): void {
    this.sources.forEach((old, i) => { if (old === source) this.sources[i] = undefined; });
  }

  invalidate(source?: HTMLCanvasElement): void {
    if (source && !this.sources.includes(source)) return;
    if (this.texture) this.gl.deleteTexture(this.texture);
    this.texture = undefined;
    this.sources = [];
  }

  private upload(images: HTMLCanvasElement[]): WebGLTexture | undefined {
    if (this.texture && images.length === this.sources.length && images.every((image, i) => image === this.sources[i])) {
      return this.texture;
    }
    const { gl } = this;
    const { width, height } = images[0]!;
    const target = gl.TEXTURE_2D_ARRAY;
    if (width !== this.width || height !== this.height || images.length !== this.sources.length) this.invalidate();
    const texture = this.texture ?? gl.createTexture();
    if (!texture) { this.failed = true; return; }
    try {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(target, texture);
      if (!this.texture) gl.texStorage3D(target, 1 + Math.floor(Math.log2(Math.max(width, height))), gl.RGBA8, width, height, images.length);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      for (const [layer, image] of images.entries()) {
        if (image !== this.sources[layer]) gl.texSubImage3D(target, 0, 0, 0, layer, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, image);
      }
      gl.generateMipmap(target);
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
      if (sharp) gl.texParameteri(target, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      // Check allocation and updates only. Unchanged labels never query the driver.
      if (gl.getError() !== gl.NO_ERROR) throw Error('Texture array unavailable');
      this.width = width;
      this.height = height;
      this.sources = images;
      return this.texture = texture;
    } catch {
      gl.deleteTexture(texture);
      this.texture = undefined;
      this.sources = [];
      this.failed = true;
      return;
    } finally {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.activeTexture(gl.TEXTURE1);
    }
  }

  /** Merge only a contiguous tail of compatible opaque, single-instance labels. */
  batch(draws: Draw[], pictures: Map<number, HTMLCanvasElement>, shot: Shot, aspect: number): Draw[] | undefined {
    if (this.failed) return;
    const start = draws.findIndex(draw => draw.picture);
    if (start < 0 || draws.length - start < 2 || draws.length - start > MAX_LABELS) return;
    const first = draws[start]!;
    const mapping = first.picture!;
    const images: HTMLCanvasElement[] = [];
    const instances: Draw['instances'] = [];
    const camera = through(shot.camera, aspect);
    let visible = 0;
    for (let i = start; i < draws.length; i++) {
      const draw = draws[i]!;
      const { picture, mesh } = draw;
      if (draw.pack !== first.pack || mesh !== first.mesh || draw.casts !== first.casts || draw.glass ||
          draw.motion || draw.packed || draw.instances.length !== 1 || typeof picture?.texture !== 'number' ||
          picture.area || !picture.upward.every((n, j) => n === mapping.upward[j]) ||
          !picture.across.every((n, j) => n === mapping.across[j])) return;
      const image = pictures.get(picture.texture);
      if (!image || !image.width || !image.height ||
          (images.length && (images[0]!.width !== image.width || images[0]!.height !== image.height))) return;
      const instance = draw.instances[0]!;
      if (!outside(camera, instance.at, mesh.min, mesh.size)) this.layers[visible++] = i - start;
      images.push(image);
      instances.push(instance);
    }
    const texture = this.upload(images);
    if (!texture) { this.failed = true; return; }
    return [...draws.slice(0, start), { ...first, instances, picture: { ...mapping, texture, layers: this.layers } }];
  }
}
