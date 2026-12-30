# Basic store in React

The twin of the [basic store](../basic-store): the same features, markup, styles and data, in React 19 with Vite and
React Router. It is there to compare the two, side by side and by size.

```sh
npm install
npm run dev
npm run build
```

The basket is a context that a provider at the root holds, and every component that reads it renders again when it
changes. The stylesheets are the Thane app's as CSS modules, with a class where the Thane app has `:host`.
