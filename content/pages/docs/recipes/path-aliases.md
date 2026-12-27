---
title: Import with path aliases
heading: Use path aliases in Thane
description: Write @ui/button instead of four folders up. One entry under paths in tsconfig.json, which the editor, the check and the build all read.
group: Tooling
order: 1730
status: built-in
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`resolve.alias` in `vite.config.ts` together with `paths`, or `@/…` in Next.js."
  vue: "`resolve.alias` in `vite.config.ts` together with `paths`, where `@` is the `src` folder."
  svelte: "`$lib`, or the `alias` option of `svelte.config.js`."
  solid: "`resolve.alias` in `vite.config.ts` together with `paths`."
  angular: "`paths` in `tsconfig.json`, which works the same way here."
related: [/docs/start/project-layout, /docs/start/editor-setup, /docs/reference/configuration, /docs/guide/styling]
---

`import { Badge } from '../../../../ui/badge.component.js'` breaks when either file moves, and tells a reader little. With an alias it is `@ui/badge.component.js` from everywhere.

```json file=tsconfig.json
{
  "extends": "thane/tsconfig.json",
  "compilerOptions": {
    "paths": {
      "@ui/*": ["./src/app/ui/*"],
      "@services/*": ["./src/app/services/*"]
    }
  }
}
```

```ts file=src/app/pages/orders/orders.page.ts unchecked="the alias is in the tsconfig.json of the reader's project"
import { defineComponent, html } from 'thane';
import { orders } from '@services/orders.store.js';
import { Badge } from '@ui/badge.component.js';

export const OrdersPage = defineComponent(
  () => html`
    <h1>Orders</h1>
    ${Badge({ text: `${orders().length} open` })}
  `,
);
```

## How it works {#how-it-works}

There is one place to write it. TypeScript reads `paths`, and so do the editor, `thane check` and the bundler, so the four never disagree. The addresses are relative to the `tsconfig.json`, and start with `./`.

An import that ends in `.js` finds the `.ts` file, as it does without an alias.

A component behind an alias is compiled like any other, and its props are checked. Hot updates work through it as well.

## Variations {#variations}

### Code of another folder in the repository {#another-folder}

An alias may point outside `src`, to a package that is kept beside the app. Its files are then compiled as part of the app, which is a way to [share components between two apps](/docs/recipes/publish-a-component-library). List that folder under `include` as well, so that the type check reads it.

### One file {#one-file}

Without a star an alias stands for one module: `"@session": ["./src/app/services/session.store.ts"]`.

## Pitfalls {#pitfalls}

- **Import stylesheets by a relative path.** `import styles from './badge.css'` is given its scope while the app is built. Through an alias the same file still works, but the page does that work itself as it starts, and the bundle carries the code for it.
- **`baseUrl` is gone.** Older instructions set it next to `paths`. TypeScript 7 removed the option, and the check reports it.
- **One alias for each kind of thing is enough.** `@ui` and `@services` say something about what is behind them. An `@` for all of `src` saves the dots and says nothing.
