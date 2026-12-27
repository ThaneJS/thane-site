/**
 * Takes the pictures of the example apps that `/examples` and the home page show, and keeps them in `src/static/images/`.
 * Run it after `bun run build` when an app looks different. It needs an installed Chrome.
 */
import { chromium, type Page } from '@playwright/test';
import { SITE, write } from './lib/paths.js';
import { serveSite } from './serve.js';

const server = serveSite(0);
const address = `http://localhost:${server.port}`;
const browser = await chromium.launch({ channel: 'chrome' });
/** Every picture has 1280 by 800 pixels: the wider the window, the smaller what is in it */
const open = (width: number): Promise<Page> =>
  browser.newPage({ viewport: { width, height: width / 1.6 }, deviceScaleFactor: 1280 / width });

/** PNG as WebP, which the browser writes */
const webp = async (png: Buffer): Promise<Uint8Array> => {
  const tab = await browser.newPage();
  const url = await tab.evaluate(
    async (data) => {
      const image = new Image();
      image.src = data;
      await image.decode();
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [image.width, image.height];
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', 0.82);
    },
    `data:image/png;base64,${png.toString('base64')}`,
  );
  await tab.close();
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
};

const PICTURES: [id: string, width: number, show: (page: Page) => Promise<unknown>][] = [
  [
    'counter',
    720,
    async (page) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto(`${address}/embed?example=counter`);
      const button = page.getByRole('button', { name: /clicked/i });
      for (let press = 0; press < 5; press++) await button.click();
    },
  ],
  [
    'basic-store',
    960,
    async (page) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(`${address}/apps/basic-store/`);
      const add = page.getByRole('button', { name: /add to basket/i });
      for (const at of [0, 1, 1]) await add.nth(at).click();
    },
  ],
  [
    'advanced-store',
    960,
    async (page) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto(`${address}/apps/advanced-store/`);
      await page.locator('main li').first().waitFor();
    },
  ],
];
for (const [id, width, show] of PICTURES) {
  const page = await open(width);
  await show(page);
  await page.waitForTimeout(1200);
  await page.mouse.move(0, 0);
  write(`${SITE}/src/static/images/${id}.webp`, await webp(await page.screenshot()));
}
await browser.close();
await server.stop(true);
console.log('src/static/images/ has the pictures of the apps');
