# Basic store

A small pottery shop: a list of products, a page for each, and a basket that is still there after a reload. It is what
a reader could write after the tutorial, and nothing in it is more advanced than that.

```sh
bun install
bun run dev      # http://localhost:4200
bun run check    # type errors and Thane's own rules
bun run test     # the basket, without a browser
bun run build    # dist/, ready for any static host
```

| File                               | What it is                                                              |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `src/main.ts`                      | Mounts the shell and starts the router                                  |
| `src/app/routes.ts`                | Three addresses, and the page for any other                             |
| `src/app/products.json`            | The products, with the paths their pictures are drawn from              |
| `src/app/services/basket.store.ts` | The basket: one signal, what is worked out from it, and what changes it |
| `src/app/ui/`                      | The shell, the product card and the picture                             |
| `src/app/views/`                   | The pages                                                               |

The [advanced store](../advanced-store) is the same shop with the whole framework in use. The
[React version](../basic-store-react) has the same features, markup and styles.
