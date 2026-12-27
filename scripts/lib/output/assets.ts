/** The files of the site that are no pages: styles, fonts, icons, the examples' modules */
import { cpSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { site } from '../../../site.config.js';
import { moduleAddress } from '../directives.js';
import type { Example } from '../examples.js';
import { appIds } from '../apps.js';
import { appOf } from '../generators/apps.js';
import { iconStyles } from '../icons.js';
import { zip } from '../../../src/app/services/zip.service.js';
import { PUBLIC, SITE, WORK, hash, read, write, writeIfChanged } from '../paths.js';

const FONTS = {
  'archivo.woff2': '@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2',
  'geist-mono.woff2': '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
};

const minifyCss = async (name: string, css: string): Promise<string> => {
  const file = `${WORK}/styles/${name}.css`;
  write(file, css);
  const built = await Bun.build({ entrypoints: [file], minify: true, external: ['/fonts/*'] });
  if (!built.success) throw new Error(`${name}.css does not build: ${built.logs.join('\n')}`);
  return built.outputs[0]!.text();
};

/** The one stylesheet of the site. The light colours are written once, and put in where the system asks for them */
export const siteStyles = async (): Promise<string> => {
  const folder = `${SITE}/src/styles`;
  const names = readdirSync(folder)
    .filter((name) => /^\d-.*\.css$/.test(name))
    .sort();
  const css = names.map((name) => read(`${folder}/${name}`)).join('\n');
  const light = /:root\[data-theme='light'\] \{([^}]*)\}/.exec(css);
  if (!light) throw new Error("src/styles/1-tokens.css has no `:root[data-theme='light']`");
  return minifyCss('site', `${css.replace('/*light*/', light[1]!)}\n${iconStyles()}`);
};

export const exampleStyles = (): Promise<string> => minifyCss('example', read(`${SITE}/src/styles/example.css`));

/** The script that is in every page, before anything is painted */
export const inlineScript = async (): Promise<string> => {
  const built = await Bun.build({
    entrypoints: [`${SITE}/src/preferences.inline.js`],
    minify: true,
    format: 'iife',
    target: 'browser',
  });
  return (await built.outputs[0]!.text()).trim();
};

export const writeAssets = async (): Promise<void> => {
  writeIfChanged(`${PUBLIC}/site.css`, await siteStyles());
  writeIfChanged(`${PUBLIC}/example.css`, await exampleStyles());
  for (const [name, from] of Object.entries(FONTS)) {
    write(`${PUBLIC}/fonts/${name}`, readFileSync(`${SITE}/node_modules/${from}`));
  }
  if (existsSync(`${SITE}/src/static`)) cpSync(`${SITE}/src/static`, PUBLIC, { recursive: true });
  write(
    `${PUBLIC}/manifest.webmanifest`,
    JSON.stringify({
      name: site.fullName,
      short_name: site.name,
      start_url: '/',
      display: 'browser',
      background_color: site.themeColour.dark,
      theme_color: site.themeColour.dark,
      icons: [
        { src: '/logo.svg', sizes: 'any', type: 'image/svg+xml' },
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
  );
};

/** The example apps: each built, as its files for the playground, and as a zip */
export const writeApps = async (problems: string[]): Promise<void> => {
  for (const id of appIds()) {
    const app = await appOf(id).catch((error: unknown) => void problems.push(String(error)));
    if (!app) continue;
    for (const [file, text] of Object.entries(app.site)) write(`${PUBLIC}/apps/${id}/${file}`, text);
    for (const [file, bytes] of Object.entries(app.pictures))
      write(`${PUBLIC}/apps/${id}/${file.replace(/^public\//, '')}`, bytes);
    write(`${PUBLIC}/apps/${id}.json`, JSON.stringify({ id, title: app.title, files: app.files }));
    write(`${PUBLIC}/apps/${id}.zip`, zip({ ...app.files, ...app.pictures }, id));
  }
};

/** What the pages mount: a module for each side of an example that runs, and the built site of a framed one */
export const writeExamples = (examples: Iterable<Example>): void => {
  for (const example of examples) {
    for (const side of example.sides) {
      if (side.site) {
        for (const [file, text] of Object.entries(side.site)) write(`${PUBLIC}/x/${example.id}/${file}`, text);
      } else if (side.module) write(`${PUBLIC}${moduleAddress(example, side)}`, side.module.code);
    }
  }
};

export const contentHash = (text: string | Uint8Array): string => hash(text).slice(0, 10);
