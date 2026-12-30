---
title: Use environment variables
heading: Use environment variables in Thane
description: Give the app another API address for each environment. A variable that starts with THANE_ is put into the code when the app is built.
group: Tooling
order: 1700
status: built-in
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`import.meta.env.VITE_…` in Vite, or `NEXT_PUBLIC_…` in Next.js."
  vue: "`import.meta.env.VITE_…` in Vite, or `useRuntimeConfig` in Nuxt."
  svelte: "`$env/static/public` with the `PUBLIC_` prefix, or `import.meta.env.VITE_…`."
  solid: "`import.meta.env.VITE_…`."
  angular: "The files that `fileReplacements` swaps, such as `environment.ts`, or the `define` option of the builder."
related: [/docs/reference/configuration, /docs/recipes/feature-flags, /docs/recipes/deploy-to-a-static-host, /docs/guide/building]
---

The app on your machine talks to one server, and the published app to another. Name the address in a variable, and let each place set its own:

<Example id="environment-variables" codeOnly />

```sh title=".env.local"
THANE_API_URL=http://localhost:8080
```

```yaml title=".github/workflows/deploy.yml"
- run: bunx thane build --prod
  env:
    THANE_API_URL: https://api.example.com
```

## How it works {#how-it-works}

The build replaces the words `import.meta.env.THANE_API_URL` with the text of the variable. What reaches the browser is `"https://api.example.com"`, and nothing is looked up when the page runs.

The values come from the environment of the command. Bun reads `.env` and `.env.local` into it first, so both work without a setting. A common division is defaults in `.env`, which is in the repository, and your own machine's values in `.env.local`, which is not. The `.gitignore` of a new project does not list that file yet, so add it.

Only names with the prefix are put in. An app that reads `import.meta.env.DATABASE_PASSWORD` gets `undefined`, also when the variable is set on the machine that builds.

TypeScript sees `string | undefined`, since nobody can promise that the variable was set. The `??` in the example decides what happens then.

## Variations {#variations}

### A constant of the build {#a-constant}

For something that is no secret of an environment, such as a version number, the config file has `"define"`. The value is the source text to put in, so a string has quotes inside quotes:

```json title="thane.config.json"
{
  "define": { "__VERSION__": "\"1.4.2\"", "__MAX_SEATS__": "12" }
}
```

```ts title="src/globals.d.ts" unchecked="declarations for constants of the reader's own config file"
declare const __VERSION__: string;
declare const __MAX_SEATS__: number;
```

`"define"` can also stand under `"commands"`, with other values for `"build"` than for `"dev"`.

### A value that is known when the server starts {#at-run-time}

One build that is deployed to five customers cannot have five addresses in it. Let the server write the value into the page, and read it there:

```html title="index.html"
<meta name="api" content="https://api.example.com" />
```

```ts title="src/app/services/Api.ts" unchecked="it needs the page of the reader's own server"
export const api = document.querySelector<HTMLMetaElement>('meta[name="api"]')?.content ?? '/api';
```

### Another prefix {#another-prefix}

`"envPrefix": "SHOP_"` in the config file takes the variables that start with `SHOP_` instead. An empty prefix is refused, as it would put every variable of the machine within reach of the app.

## Pitfalls {#pitfalls}

- **Nothing here is secret.** The value stands in a script that every visitor downloads. A key that must stay private belongs on a server that the app calls.
- **Write the whole name.** The replacement looks for `import.meta.env.THANE_API_URL` in the source. With `const { THANE_API_URL } = import.meta.env` or `import.meta.env[name]` there is nothing to replace, and you get `undefined`.
- **Start `thane dev` again after a change.** It reads the variables as it starts, and a saved `.env` file does not start a new build.
- **There is no proxy in `thane dev`.** When the API runs on another port, it has to allow requests from `http://localhost:4200`, or you put a proxy in front of both.
