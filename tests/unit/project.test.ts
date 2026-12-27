import { beforeAll, expect, test } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** What the playground's files read from the browser when they are loaded */
beforeAll(() => {
  Object.assign(globalThis, { location: new URL('https://site.invalid/playground') });
});
const project = () => import('../../src/app/playground/project.service.js');

test('a shared link holds the whole project', async () => {
  const { shareLink, loadProject } = await project();
  const files = { 'src/main.ts': "const tea = 'Ceylon — £3';\n", 'src/a.css': 'b { color: red }' };
  const link = new URL(await shareLink({ id: 'x', title: 'Teas', files }));
  expect(link.pathname).toBe('/playground');
  const again = await loadProject({ hash: link.hash }, new AbortController().signal);
  expect(again).toEqual({ id: 'shared', title: 'Teas', files });
});

test('a link that holds something else is refused', async () => {
  const { shareLink, loadProject } = await project();
  const files = { '../../outside.ts': 'x' };
  const link = new URL(await shareLink({ id: 'x', title: 'Teas', files }));
  expect(loadProject({ hash: link.hash }, new AbortController().signal)).rejects.toThrow('holds no project');
});

test('names of files', async () => {
  const { nameProblem } = await project();
  expect(nameProblem('src/app/cart.store.ts')).toBe('');
  for (const wrong of ['', 'a b.ts', '/src/a.ts', 'src/../a.ts', 'src//a.ts', 'src/a', 'src/a.exe'])
    expect(nameProblem(wrong)).not.toBe('');
});

test('a zip that other programs open', async () => {
  const { zip } = await import('../../src/app/services/zip.service.js');
  const folder = mkdtempSync(join(tmpdir(), 'zip-'));
  try {
    const picture = Uint8Array.from({ length: 300 }, (_, index) => index % 256);
    await Bun.write(
      join(folder, 'shop.zip'),
      zip({ 'src/main.ts': 'const é = 1;\n', 'public/a.png': picture }, 'shop'),
    );
    // Windows has no `unzip`, and its own `tar` opens a zip
    const command = Bun.which('unzip') ? ['unzip', '-q'] : [`${process.env['SystemRoot']}/System32/tar.exe`, '-xf'];
    const made = Bun.spawnSync([...command, 'shop.zip'], { cwd: folder });
    expect(made.exitCode).toBe(0);
    expect(readFileSync(join(folder, 'shop/src/main.ts'), 'utf8')).toBe('const é = 1;\n');
    expect(new Uint8Array(readFileSync(join(folder, 'shop/public/a.png')))).toEqual(picture);
  } finally {
    rmSync(folder, { recursive: true });
  }
});
