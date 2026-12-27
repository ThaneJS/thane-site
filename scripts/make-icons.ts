/**
 * Makes the site's icons from the logo, `src/static/brand/thane-logo.svg`, and keeps them in `src/static/`. Run it again
 * when the logo changes. It needs an installed Chrome.   bun scripts/make-icons.ts
 */
import { chromium } from '@playwright/test';
import { read, SITE, write } from './lib/paths.js';

const FOLDER = `${SITE}/src/static`;
/** Where the drawing is in the logo's 320 by 320: the room around it is for print, and an icon has none to give away */
const DRAWING = '7.75 17 286 286';

const logo = read(`${FOLDER}/brand/thane-logo.svg`);
const icon = logo
  .replace(/<!--[\s\S]*?-->\s*/g, '')
  .replace(/width="320" height="320" viewBox="0 0 320 320"/, `viewBox="${DRAWING}"`)
  .replace(/>\s+</g, '><')
  .trim();
if (!icon.includes(`viewBox="${DRAWING}"`)) throw new Error('The logo has another size: look where its drawing is now');
write(`${FOLDER}/logo.svg`, `${icon}\n`);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
/** The logo as a PNG, `room` pixels from the edge, on a colour or on nothing */
const png = async (size: number, room = 0, background = ''): Promise<Buffer> => {
  const url = await page.evaluate(
    async ({ svg, size, room, background }) => {
      const image = new Image();
      image.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', `<svg width="${size}" height="${size}" `))}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const context = canvas.getContext('2d')!;
      if (background) {
        context.fillStyle = background;
        context.fillRect(0, 0, size, size);
      }
      context.drawImage(image, room, room, size - 2 * room, size - 2 * room);
      return canvas.toDataURL('image/png');
    },
    { svg: icon, size, room, background },
  );
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
};

/** `favicon.ico`: PNGs behind a list of their sizes. A browser that asks for no other icon asks for this one */
const ico = (pictures: [size: number, data: Buffer][]): Buffer => {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let at = head.length;
  pictures.forEach(([size, data], index) => {
    const entry = 6 + 16 * index;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(data.length, entry + 8);
    head.writeUInt32LE(at, entry + 12);
    at += data.length;
  });
  return Buffer.concat([head, ...pictures.map(([, data]) => data)]);
};

write(
  `${FOLDER}/favicon.ico`,
  ico([
    [16, await png(16)],
    [32, await png(32)],
    [48, await png(48)],
  ]),
);
// A phone fills what is transparent with black
write(`${FOLDER}/icons/apple-touch-icon.png`, await png(180, 14, '#fff'));
write(`${FOLDER}/icons/icon-192.png`, await png(192));
write(`${FOLDER}/icons/icon-512.png`, await png(512));
// Android cuts a shape out of this one: what counts is inside a circle of four fifths
write(`${FOLDER}/icons/icon-maskable-512.png`, await png(512, 84, '#fff'));
await browser.close();
