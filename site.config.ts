/**
 * What the site says of itself, in one place. A value that is the owner's to decide has a default here and an entry
 * in `project/OPEN-QUESTIONS.md`.
 */
export const site = {
  name: 'Thane',
  /** What titles and descriptions call it: a bare "Thane" is also a city in India */
  fullName: 'Thane, the TypeScript UI framework',
  tagline: 'If it builds, it updates.',
  /**
   * The address the site is served from, without a slash at its end. It is in every canonical link, preview image and
   * feed. `.example` is reserved and leads nowhere: set SITE_URL before a build that is deployed.
   */
  url: (process.env['SITE_URL'] ?? 'https://thane.example').replace(/\/+$/, ''),
  /**
   * The origin that playground previews are served from. Empty: the site's own, in a frame without `allow-same-origin`,
   * which the browser gives an origin of its own.
   */
  previewOrigin: (process.env['PREVIEW_ORIGIN'] ?? '').replace(/\/+$/, ''),
  repository: 'https://github.com/thanejs/thane',
  /** The site's own source, where its pages are edited */
  source: 'https://github.com/ThaneJS/thane-site',
  /** The branch that "Edit on GitHub" and "Source" links point into, in both repositories */
  branch: 'master',
  npm: 'https://www.npmjs.com/package/thane',
  author: 'Tim Louw',
  locale: 'en_GB',
  language: 'en-GB',
  themeColour: { dark: '#060814', light: '#ffffff' },
} as const;

/** The frameworks that a "Coming from" box names, in the order it names them */
export const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'] as const;
export type Framework = (typeof FRAMEWORKS)[number];
export const FRAMEWORK_NAMES: Record<Framework, string> = {
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  solid: 'Solid',
  angular: 'Angular',
};
