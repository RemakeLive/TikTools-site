const FONT = '"Public Sans", system-ui, sans-serif';

function sheet(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
}

function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, width: number, x: number, y: number): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const wide = ctx.measureText(text).width;
  if (wide > width) ctx.font = `${weight} ${size * width / wide}px ${FONT}`;
  ctx.fillText(text, x, y);
}

const brandBars = [7, 22, 12, 18, 6];

export function drawBars(ctx: CanvasRenderingContext2D, x: number, y: number, unit: number): void {
  brandBars.forEach((length, i) => {
    ctx.fillStyle = i < 2 ? '#0aa7a4' : '#ff334f';
    ctx.beginPath();
    ctx.roundRect(x + (i * 7 - 16.7) * unit, y - length / 2 * unit, 5.4 * unit, length * unit, 2.7 * unit);
    ctx.fill();
  });
}

export interface Broadcast { name: string; message: string; count?: number; icon?: CanvasImageSource; tone: [string, string] }

export function broadcast({ name, message, count, icon, tone }: Broadcast): HTMLCanvasElement {
  const ctx = sheet(640, 512);
  const sky = ctx.createLinearGradient(0, 0, 640, 512);
  sky.addColorStop(0, tone[0]);
  sky.addColorStop(1, tone[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 512);
  ctx.translate(320, 215);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.fillStyle = i % 2 ? '#ffffff16' : '#00000010';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(560, -73);
    ctx.lineTo(560, 73);
    ctx.fill();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (icon) ctx.drawImage(icon, 205, 62, 230, 230);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#00000066';
  ctx.shadowBlur = 14;
  fit(ctx, name, 800, 92, 540, 320, 372);
  fit(ctx, message, 600, 50, 560, 320, 434);
  if (count) {
    ctx.fillStyle = '#ffd84f';
    fit(ctx, `×${count}`, 850, 96, 170, 498, 190);
  }
  return ctx.canvas;
}

const INK = '#1d1a33';
const PAPER = '#fff1dc';

type Pictogram = (ctx: CanvasRenderingContext2D) => void;

function polygons(ctx: CanvasRenderingContext2D, color: string, ...shapes: number[][]): void {
  ctx.fillStyle = color;
  for (const points of shapes) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i]!, points[i + 1]!);
    ctx.closePath();
    ctx.fill();
  }
}

function pill(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number, round = Math.min(width, height) / 2): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, round);
  ctx.fill();
}

function disc(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, radius: number): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

const pictograms = {
  brand: (ctx) => drawBars(ctx, 0, 0, 3.2),
  hotkeys: (ctx) => {
    pill(ctx, INK, -52, -44, 104, 100, 22);
    pill(ctx, PAPER, -42, -48, 84, 78, 16);
    ctx.fillStyle = INK;
    ctx.font = `850 58px ${FONT}`;
    ctx.fillText('G', 0, 12);
  },
  minecraft: (ctx) => {
    polygons(ctx, '#4fc98d', [0, -62, 56, -32, 0, -2, -56, -32]);
    polygons(ctx, '#8a5a3b', [-56, -32, 0, -2, 0, 62, -56, 30]);
    polygons(ctx, '#5f3b26', [56, -32, 0, -2, 0, 62, 56, 30]);
    polygons(ctx, '#17a673', [-56, -32, 0, -2, 0, 18, -14, 10, -14, 0, -28, -8, -28, 6, -42, -2, -42, -12, -56, -20]);
    polygons(ctx, '#0f8a60', [56, -32, 0, -2, 0, 18, 14, 10, 14, 2, 28, -6, 28, 4, 42, -4, 42, -14, 56, -20]);
  },
  peak: (ctx) => {
    disc(ctx, '#ffbf3a', 34, -36, 17);
    polygons(ctx, '#3f7f8f', [14, 54, 42, -6, 70, 54]);
    polygons(ctx, INK, [-68, 54, -12, -58, 44, 54]);
    polygons(ctx, '#ffffff', [-12, -58, 10, -14, -2, -22, -12, -8, -22, -22, -34, -14]);
  },
  repo: (ctx) => {
    pill(ctx, INK, -58, -44, 13, 78);
    pill(ctx, INK, -58, 24, 108, 13);
    pill(ctx, '#ff334f', -36, -38, 48, 56, 9);
    pill(ctx, '#ffbf3a', 18, -10, 32, 28, 7);
    pill(ctx, PAPER, -36, -16, 48, 9, 0);
    disc(ctx, INK, -32, 50, 13);
    disc(ctx, INK, 34, 50, 13);
  },
  sonora: (ctx) => {
    disc(ctx, INK, 0, 0, 62);
    for (const radius of [52, 43, 34]) {
      ctx.strokeStyle = '#ffffff26';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    disc(ctx, '#ff334f', 0, 0, 24);
    disc(ctx, PAPER, 0, 0, 6);
  },
  textintel: (ctx) => {
    pill(ctx, INK, -62, -50, 124, 82, 30);
    polygons(ctx, INK, [-38, 20, -8, 28, -42, 60]);
    pill(ctx, '#ffffff', -40, -30, 46, 11);
    pill(ctx, '#ffbf3a', 12, -30, 28, 11);
    pill(ctx, '#58f0e8', -40, -8, 26, 11);
    pill(ctx, '#ffffff', -8, -8, 48, 11);
  },
  own: (ctx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.setLineDash([13, 15]);
    ctx.beginPath();
    ctx.roundRect(-58, -50, 116, 100, 26);
    ctx.stroke();
    ctx.setLineDash([]);
    pill(ctx, '#ff334f', -30, -6.5, 60, 13);
    pill(ctx, '#ff334f', -6.5, -30, 13, 60);
  },
} satisfies Record<string, Pictogram>;

export type CartridgeMark = keyof typeof pictograms;

export function cartridgeLabel(mark: CartridgeMark, tone: string, title = ''): HTMLCanvasElement {
  const ctx = sheet(460, 340);
  const middle = title ? 105 : 170;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 460, 340);
  ctx.fillStyle = tone;
  ctx.fillRect(0, 0, 460, title ? 210 : 340);
  ctx.textAlign = 'center';
  disc(ctx, PAPER, 230, middle, title ? 92 : 146);
  ctx.translate(230, middle);
  if (!title) ctx.scale(1.62, 1.62);
  pictograms[mark](ctx);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = INK;
  if (title) fit(ctx, title, 780, 62, 420, 230, 296);
  return ctx.canvas;
}
