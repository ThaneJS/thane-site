/** The numbered reactivity rules, a page for each group, from Thane's own list */
import type { Page } from '../content.js';
import { RULE_GROUPS, docFile, fromDocs, sectionOf, withoutDashes } from '../repo-docs.js';
import { site } from '../../../site.config.js';

export interface Rule {
  id: string;
  title: string;
  href: string;
}

export const allRules = (): Rule[] =>
  [...docFile('reactivity-rules.md').matchAll(/^### ([A-Z]{2}-\d+)\. (.+)$/gm)].map(([, id = '', title = '']) => ({
    id,
    title: withoutDashes(title),
    href: `/docs/reference/${RULE_GROUPS.find(({ prefix }) => prefix === id.slice(0, 2).toLowerCase())!.slug}#${id.toLowerCase()}`,
  }));

const DESCRIPTIONS: Record<string, string> = {
  'rules-signals':
    'Eight rules for signals, computeds, effects and linked state, each with code that builds and code the build refuses.',
  'rules-templates':
    'What a template and a child component follow, as numbered rules, each with code that builds and code the build refuses.',
  'rules-conditionals-and-lists':
    'The rules of when() and repeat(), each with code that builds and code the build refuses.',
  'rules-async-computeds':
    'Eight rules for data that is loaded, each with code that builds and code the build refuses.',
  'rules-actions': 'Seven rules for changes that are saved, each with code that builds and code the build refuses.',
};

export const rulePages = (): Page[] => {
  const text = docFile('reactivity-rules.md');
  const slugs = [...new Set(RULE_GROUPS.map(({ slug }) => slug))];
  return slugs.map((slug, index) => {
    const groups = RULE_GROUPS.filter((group) => group.slug === slug);
    const body = groups
      .map(({ heading }) => {
        const section = sectionOf(text, new RegExp(`^## ${heading}$`), 2)
          .split('\n')
          .slice(1)
          .join('\n');
        // One group is the page itself, and its rules are its sections
        return groups.length === 1
          ? fromDocs(section, { from: 'reactivity-rules.md', shift: -1 })
          : `## ${heading} {#${heading.toLowerCase()}}\n\n${fromDocs(section, { from: 'reactivity-rules.md' })}`;
      })
      .join('\n\n');
    return {
      path: `/docs/reference/${slug}`,
      section: 'reference',
      front: {
        title: groups[0]!.title,
        description: DESCRIPTIONS[slug]!,
        kind: 'reference',
        group: 'Reactivity rules',
        order: 500 + index,
        related: ['/docs/reference/reactivity-rules', '/errors'],
      },
      body: `Each example here is a whole file. Thane's own tests build every one, and compare what the build prints with the output shown.\n\n${body}`,
      edit: `${site.repository}/edit/${site.branch}/docs/reactivity-rules.md`,
      file: 'docs/reactivity-rules.md',
      generated: true,
    };
  });
};
