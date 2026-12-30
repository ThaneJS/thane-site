/** The release notes, from Thane's changelog */
import type { Page } from '../content.js';
import { THANE_TEXTS, read } from '../paths.js';
import { fromDocs } from '../repo-docs.js';
import { site } from '../../../site.config.js';

export const projectPages = (): Page[] => {
  const text = read(`${THANE_TEXTS}/CHANGELOG.md`);
  const parts = text.split(/^(?=## \[\d)/m).slice(1);
  const used = new Map<string, number>();
  const body = parts
    .map((part) => {
      const [, name = '', date = ''] = /^## \[([^\]]+)\](?: - (\S+))?/.exec(part) ?? [];
      const id = `v${name.replaceAll('.', '-')}`;
      const inside = fromDocs(part.split('\n').slice(1).join('\n'), { from: '../CHANGELOG.md' })
        // The same headings come back in every release: each has its release in its id
        .replace(/^(#{3,6}) (.+?)(?: \{#[^}]+\})?$/gm, (_all, marks: string, title: string) => {
          const name = `${id}-${title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')}`;
          const count = (used.get(name) ?? 0) + 1;
          used.set(name, count);
          return `${marks} ${title} {#${name}${count > 1 ? `-${count}` : ''}}`;
        });
      return `## ${name}, ${date} {#${id}}\n\n${inside}`;
    })
    .join('\n\n');
  return [
    {
      path: '/docs/project/releases',
      section: 'project',
      front: {
        title: 'Releases',
        heading: 'What changed in each release',
        description:
          'Every release of Thane: what an app has to change, what is new, and what was wrong and is right now.',
        kind: 'release',
        order: 10,
        related: ['/docs/project/upgrading', '/docs/project/versioning'],
      },
      body,
      edit: `${site.repository}/blob/${site.branch}/CHANGELOG.md`,
      file: 'CHANGELOG.md',
      generated: true,
    },
  ];
};
