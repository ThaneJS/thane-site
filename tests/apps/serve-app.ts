/**
 * Builds an example app with the site's Thane and serves its `dist` on a free port, whose address it prints:
 *
 *   bun tests/apps/serve-app.ts basic-store
 */
import { existsSync, mkdirSync, symlinkSync } from 'node:fs';
import { resolve } from 'node:path';

const name = process.argv[2];
const app = resolve(import.meta.dir, '../../content/examples/apps', name ?? '');
if (!name || !existsSync(`${app}/src/main.ts`)) throw new Error(`There is no app ${name}`);
const thane = resolve(import.meta.dir, '../../node_modules/thane');

// A junction needs no privilege on Windows; elsewhere the type is ignored
if (!existsSync(`${app}/node_modules/thane`)) {
  mkdirSync(`${app}/node_modules`, { recursive: true });
  symlinkSync(thane, `${app}/node_modules/thane`, 'junction');
}

// The app's own build script, run with the Thane it is linked to
const { scripts } = (await Bun.file(`${app}/package.json`).json()) as { scripts: { build: string } };
const build = Bun.spawnSync(
  ['bun', `${thane}/dist/compiler/cli/thane.js`, ...scripts.build.replace(/^thane /, '').split(' ')],
  { cwd: app, stdout: 'pipe', stderr: 'inherit', env: { ...process.env, NO_COLOR: '1' } },
);
if (build.exitCode !== 0) throw new Error(`${name} does not build:\n${build.stdout.toString()}`);

const dist = `${app}/dist`;
// A page with its content is `basket/index.html`, and `200.html` is the page for an address that has none
const fallback = existsSync(`${dist}/200.html`) ? '200.html' : 'index.html';
const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path.includes('..')) return new Response(null, { status: 400 });
    for (const file of [path, `${path.replace(/\/$/, '')}/index.html`]) {
      const found = Bun.file(dist + file);
      if (!file.endsWith('/') && (await found.exists())) return new Response(found);
    }
    return request.headers.get('accept')?.includes('text/html')
      ? new Response(Bun.file(`${dist}/${fallback}`))
      : new Response(null, { status: 404 });
  },
});
console.log(`http://127.0.0.1:${server.port}`);
