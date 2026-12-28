// Run from the site root when the brand artwork or captions change.
// The static build consumes the committed JPEGs without installing a browser.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { docLocales } from '../docs/locales.ts';
import { cardCaptions, socialImage } from '../docs/scripts/social.ts';

const artwork = await Promise.all(['design/signal.svg', ...['television', 'heart', 'coin']
  .map(name => `landing/src/pictures/${name}.webp`)].map(async path => {
    const mime = path.endsWith('.svg') ? 'svg+xml' : 'webp';
    return `data:image/${mime};base64,${await readFile(path, 'base64')}`;
  }));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(`<style>${await readFile('design/font.css', 'utf8')}</style><canvas width="1200" height="630"></canvas>`);
  for (const locale of docLocales) {
    const data = await page.evaluate(async ({ artwork, locale, caption }) => {
      document.documentElement.lang = locale;
      const ctx = document.querySelector('canvas')?.getContext('2d');
      if (!ctx) throw new Error('Missing canvas');
      await document.fonts.load('850 109px "Public Sans"');
      const glow = ctx.createRadialGradient(934, 315, 10, 934, 315, 510);
      glow.addColorStop(0, '#303449');
      glow.addColorStop(1, '#0b0b14');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1200, 630);
      ctx.letterSpacing = '-5px';
      ctx.font = '850 109px "Public Sans"';
      ctx.fillStyle = '#fff';
      ctx.fillText('RemakeLive', 69, 294);
      ctx.fillStyle = '#35e3d9';
      ctx.fillText('Studio', 69, 400);
      ctx.letterSpacing = '-0.4px';
      ctx.fillStyle = '#e2e3ef';
      ctx.font = '620 34px "Public Sans", "Noto Sans CJK JP", sans-serif';
      if (ctx.measureText(caption).width > 598) throw new Error(`Caption too wide for ${locale}`);
      ctx.fillText(caption, 74, 511);
      const layout = [[74, 66, 82], [719, 61, 428], [982, 48, 146], [694, 406, 125]] as const;
      for (const [i, [x, y, width]] of layout.entries()) {
        const image = new Image();
        image.src = artwork[i]!;
        await image.decode();
        ctx.drawImage(image, x, y, width, width * image.height / image.width);
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = 8;
      for (let i = 0; i < 19; i++) {
        const x = 803 + i * 14;
        const height = 14 + Math.abs(Math.sin(i * .68)) * 75 * Math.sin(i * .165);
        ctx.strokeStyle = i < 9 ? '#24d6cd' : '#ff3754';
        ctx.beginPath();
        ctx.moveTo(x, 340 - height / 2);
        ctx.lineTo(x, 340 + height / 2);
        ctx.stroke();
      }
      return ctx.canvas.toDataURL('image/jpeg', .94).split(',')[1]!;
    }, { artwork, locale, caption: cardCaptions[locale] });
    await writeFile('docs/content/public/' + socialImage(locale), Buffer.from(data, 'base64'));
  }
} finally {
  await browser.close();
}
